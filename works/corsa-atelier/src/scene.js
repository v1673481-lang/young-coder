import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { CAMERA_SHOTS } from './data.js';

const clamp = THREE.MathUtils.clamp;
const damp = (current, target, lambda, dt) => THREE.MathUtils.damp(current, target, lambda, dt);
const smooth = (x) => x * x * (3 - 2 * x);

function makeStudioEnvironment(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x030405);
  const add = (w, h, pos, rot, hex, power) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(hex).multiplyScalar(power),
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    room.add(m);
  };
  // hand-built softbox studio: no HDR / stock image, just light geometry.
  add(5.5, 15, [0, 6.6, 0], [Math.PI / 2, 0, 0], '#ffffff', 5.2);
  add(3.0, 12, [-3.2, 6.7, 0], [Math.PI / 2, 0, 0.13], '#e7edff', 3.6);
  add(13, 2.2, [-6.8, 2.6, 0], [0, Math.PI / 2, 0], '#dbe8ff', 4.4);
  add(10, 1.55, [6.8, 2.0, 0], [0, Math.PI / 2, 0], '#fff0d8', 5.0);
  add(8, 1.5, [0, 3.0, 7.4], [0, Math.PI, 0], '#ffffff', 3.8);
  add(8, 1.7, [0, 2.8, -7.6], [0, 0, 0], '#ff4326', 3.5);
  add(5, 0.55, [-5.8, 1.0, 2.8], [0, Math.PI / 2, 0.22], '#8cacff', 2.8);
  add(4.5, 0.42, [5.9, 0.85, -2.0], [0, -Math.PI / 2, -0.15], '#fff3dc', 3.1);
  add(2.2, 7, [4.9, 4.2, 4.7], [-0.5, -0.8, 0], '#fff9ee', 2.8);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.035);
  pmrem.dispose();
  room.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return target;
}

function prepareMaterial(material, maxAnisotropy, bucket) {
  if (!material || material.userData.__prepared) return;
  material.userData.__prepared = true;
  bucket.set(material.name, material);
  const name = material.name || '';
  const isDisplay = name.startsWith('Display_');
  const isLight = name.startsWith('Light_');

  for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) {
    const tex = material[key];
    if (!tex) continue;
    tex.anisotropy = Math.min(8, maxAnisotropy);
    if (isDisplay) {
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    } else {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    }
    tex.needsUpdate = true;
  }

  if (name === 'Glass_Tint') {
    material.transparent = true;
    material.opacity = 0.9;
    material.depthWrite = false;
    material.side = THREE.DoubleSide;
    material.metalness = 0.32;
    material.roughness = 0.055;
    material.envMapIntensity = 1.6;
    material.clearcoat = 1;
    material.clearcoatRoughness = 0.025;
  }
  if (name === 'Paint_Rosso') {
    material.metalness = 0.54;
    material.roughness = 0.2;
    material.clearcoat = 1;
    material.clearcoatRoughness = 0.025;
    material.envMapIntensity = 1.16;
    if (material.normalScale) material.normalScale.set(0.035, 0.035);
  }
  if (name === 'Rim_Forged') {
    material.envMapIntensity = 1.25;
  }
  if (name === 'Caliper_Yellow') {
    material.envMapIntensity = 1.0;
  }
  if (isDisplay) {
    material.toneMapped = false;
    material.emissiveIntensity = name === 'Display_Cluster' ? 1.6 : 1.25;
    material.side = THREE.DoubleSide;
  }
  if (isLight) {
    material.toneMapped = false;
    material.emissiveIntensity = name === 'Light_White' ? 3.2 : 2.1;
  }
  material.needsUpdate = true;
}

export async function createShowroom({ canvas, onProgress = () => {}, onReady = () => {} }) {
  const state = {
    t: 0, tTarget: 0, intro: 0, introTarget: 0, carSpin: 0,
    yaw: 0, pitch: 0, yawTarget: 0, pitchTarget: 0,
    dragging: false, scene: 'hero', ready: false, time: 0,
    width: window.innerWidth, height: window.innerHeight,
  };
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, alpha: true, powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(state.width, state.height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, state.width / state.height, 0.08, 90);
  const envTarget = makeStudioEnvironment(renderer);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 1.02;

  const hemi = new THREE.HemisphereLight(0xaab9cf, 0x160d0c, 0.55);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1de, 2.3);
  key.position.set(3.8, 8.2, 3.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5.4;
  key.shadow.camera.right = 5.4;
  key.shadow.camera.top = 5.4;
  key.shadow.camera.bottom = -5.4;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 25;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.035;
  key.shadow.radius = 3;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff4b34, 1.25);
  rim.position.set(-4.2, 2.4, -4.2);
  scene.add(rim);
  const cool = new THREE.DirectionalLight(0x78a6ff, 1.55);
  cool.position.set(-3.5, 2.8, 4.6);
  scene.add(cool);
  const engineLight = new THREE.PointLight(0xff7a3d, 0, 3.2, 2);
  engineLight.position.set(0, 1.22, -0.78);
  scene.add(engineLight);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.44, transparent: true }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.003;
  ground.receiveShadow = true;
  scene.add(ground);

  onProgress(0.06);
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_url, loaded, total) => onProgress(0.08 + 0.82 * clamp(loaded / Math.max(total, 1), 0, 1));
  const draco = new DRACOLoader();
  draco.setDecoderPath('./draco/');
  const loader = new GLTFLoader(manager);
  loader.setDRACOLoader(draco);
  const gltf = await loader.loadAsync('./assets/f8-tributo.glb');
  draco.dispose();
  onProgress(1);

  const car = gltf.scene;
  const materials = new Map();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  car.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = false;
    const list = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of list) prepareMaterial(mat, maxAniso, materials);
  });
  scene.add(car);
  const bounds = new THREE.Box3().setFromObject(car);
  const size = bounds.getSize(new THREE.Vector3());
  console.info('[F8] model bounds', bounds.min.toArray().map((v) => +v.toFixed(2)), bounds.max.toArray().map((v) => +v.toFixed(2)));

  const glassMat = materials.get('Glass_Tint');
  const paintMat = materials.get('Paint_Rosso');
  const rimMat = materials.get('Rim_Forged');
  const caliperMat = materials.get('Caliper_Yellow');
  const center = new THREE.Vector3();
  const desired = new THREE.Vector3();

  function sampleCamera(t) {
    const last = CAMERA_SHOTS[CAMERA_SHOTS.length - 1];
    const tt = clamp(t, 0, last.t);
    let i = 0;
    for (let k = 0; k < CAMERA_SHOTS.length - 1; k++) {
      if (tt >= CAMERA_SHOTS[k].t && tt <= CAMERA_SHOTS[k + 1].t) { i = k; break; }
    }
    const a = CAMERA_SHOTS[i];
    const b = CAMERA_SHOTS[i + 1];
    const u = smooth(clamp((tt - a.t) / (b.t - a.t), 0, 1));
    const lerp = (x, y) => x + (y - x) * u;
    return {
      az: lerp(a.az, b.az), polar: lerp(a.polar, b.polar), dist: lerp(a.dist, b.dist), fov: lerp(a.fov, b.fov),
      target: [lerp(a.target[0], b.target[0]), lerp(a.target[1], b.target[1]), lerp(a.target[2], b.target[2])],
      glass: lerp(a.glass, b.glass), engine: lerp(a.engine, b.engine), env: lerp(a.env, b.env),
    };
  }

  function project(x, y, z) {
    const p = new THREE.Vector3(x, y, z).project(camera);
    return { x: (p.x * 0.5 + 0.5) * state.width, y: (-p.y * 0.5 + 0.5) * state.height, z: p.z, visible: p.z > -1 && p.z < 1 };
  }

  function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(state.width, state.height, false);
    camera.aspect = state.width / state.height;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  state.ready = true;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.time += dt;
    state.t = damp(state.t, state.tTarget, 8.5, dt);
    state.intro = damp(state.intro, state.introTarget, 3.0, dt);
    state.yaw = damp(state.yaw, state.yawTarget, 8.5, dt);
    state.pitch = damp(state.pitch, state.pitchTarget, 8.5, dt);
    const atAtelier = state.scene === 'atelier';
    state.carSpin = damp(state.carSpin, atAtelier ? state.yaw : 0, 9, dt);
    car.rotation.y = state.carSpin;

    const shot = sampleCamera(state.t);
    const introK = 1 - state.intro;
    const drift = Math.sin(state.time * 0.24 + state.t * 0.6) * 0.011;
    const az = shot.az + (atAtelier ? 0 : state.yaw) + drift + introK * 0.26;
    const polar = clamp(shot.polar + state.pitch - introK * 0.012, 0.35, 1.56);
    const dist = shot.dist * (1 + introK * 0.24);
    const tx = shot.target[0];
    const ty = shot.target[1] + introK * 0.07;
    const tz = shot.target[2];
    center.set(tx, ty, tz);
    desired.set(
      tx + dist * Math.sin(polar) * Math.sin(az),
      ty + dist * Math.cos(polar),
      tz + dist * Math.sin(polar) * Math.cos(az),
    );
    camera.position.copy(desired);
    camera.lookAt(center);
    camera.fov = shot.fov + introK * 2.4;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    if (glassMat) {
      glassMat.opacity = clamp(shot.glass + introK * 0.05, 0, 1);
      glassMat.visible = glassMat.opacity > 0.016;
    }
    engineLight.intensity = shot.engine * (4.4 + Math.sin(state.time * 2.7) * 0.35);
    rim.intensity = 1.15 + shot.engine * 0.95;
    scene.environmentIntensity = shot.env;
    renderer.toneMappingExposure = 1.1 + shot.engine * 0.045;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  onReady();

  return {
    state, renderer, scene, camera, car, materials, bounds, size, paintMat, rimMat, caliperMat, glassMat,
    setT(t) { state.tTarget = t; },
    snapT(t) { state.t = state.tTarget = t; },
    setIntro(v) { state.introTarget = v; },
    setScene(name) { state.scene = name; },
    orbitBy(dx, dy) {
      state.yawTarget -= dx * 0.0042;
      state.pitchTarget = clamp(state.pitchTarget - dy * 0.0024, -0.27, 0.19);
    },
    resetOrbit(instant = false) {
      state.yawTarget = 0;
      state.pitchTarget = 0;
      if (instant) { state.yaw = 0; state.pitch = 0; state.carSpin = 0; }
    },
    setDragging(v) { state.dragging = v; },
    project,
    resize,
    getInfo() {
      return {
        ready: state.ready, t: +state.t.toFixed(3), tTarget: state.tTarget, yaw: +state.yaw.toFixed(3),
        proof: +state.carSpin.toFixed(3), width: state.width, height: state.height,
        renderer: renderer.info.render, memory: renderer.info.memory,
        gl: renderer.getContext().getParameter(renderer.getContext().VERSION),
        bounds: { min: bounds.min.toArray(), max: bounds.max.toArray() },
        scene: state.scene, glassOpacity: glassMat ? +glassMat.opacity.toFixed(2) : null,
        paintColor: paintMat ? '#' + paintMat.color.getHexString() : null,
      };
    },
    sampleCamera,
  };
}
