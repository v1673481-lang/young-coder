import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { createShowroom } from './scene.js';
import { PAINTS, WHEELS, CALIPERS, FINISHES, SCENES } from './data.js';

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, ScrollToPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const config = { paint: 'rosso', wheel: 'diamantato', caliper: 'giallo', finish: 'gloss' };
let showroom = null;
let ready = false;
let currentScene = 'hero';
let heroPlayed = false;
let loadingDone = false;

function svgIconCheck() {
  return '<svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2 6.2l2.5 2.4L10 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function buildSwatches(container, simple = false) {
  PAINTS.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.dataset.paint = p.id;
    b.style.background = p.hex;
    b.setAttribute('aria-label', p.name);
    b.setAttribute('aria-pressed', 'false');
    b.title = p.name;
    if (!simple) b.innerHTML = `<span class="swatch__tick">${svgIconCheck()}</span>`;
    container.appendChild(b);
  });
}

function buildConfigurator() {
  buildSwatches($('#paintSwatches'));
  buildSwatches($('#heroSwatches'), true);
  const wheels = $('#wheelChips');
  WHEELS.forEach((w, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.wheel = w.id;
    b.setAttribute('aria-pressed', 'false'); b.title = w.sub;
    b.innerHTML = `<i class="dot" style="background:${w.hex}"></i>${w.name}`;
    wheels.appendChild(b);
  });
  const calipers = $('#caliperChips');
  CALIPERS.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.caliper = c.id;
    b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `Суппорты ${c.name}`); b.title = c.name;
    b.innerHTML = `<i class="dot" style="background:${c.hex}"></i><span class="sr-only">${c.name}</span>`;
    calipers.appendChild(b);
  });
  const finishes = $('#finishChips');
  FINISHES.forEach((f) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.finish = f.id;
    b.setAttribute('aria-pressed', 'false'); b.textContent = f.short;
    finishes.appendChild(b);
  });
}

function currentItems() {
  return {
    paint: PAINTS.find((p) => p.id === config.paint),
    wheel: WHEELS.find((w) => w.id === config.wheel),
    caliper: CALIPERS.find((c) => c.id === config.caliper),
    finish: FINISHES.find((f) => f.id === config.finish),
  };
}

function updateConfigUI() {
  const { paint, wheel, caliper, finish } = currentItems();
  $$('.swatch').forEach((el) => {
    const on = el.dataset.paint === config.paint;
    el.classList.toggle('is-active', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  $$('[data-wheel]').forEach((el) => { const on = el.dataset.wheel === config.wheel; el.classList.toggle('is-active', on); el.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  $$('[data-caliper]').forEach((el) => { const on = el.dataset.caliper === config.caliper; el.classList.toggle('is-active', on); el.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  $$('[data-finish]').forEach((el) => { const on = el.dataset.finish === config.finish; el.classList.toggle('is-active', on); el.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  $('#paintName').textContent = paint.name;
  $('#heroPaintName').textContent = paint.name;
  $('#paintSub').textContent = paint.sub;
  $('#paintCode').textContent = paint.code;
  $('#wheelName').textContent = wheel.name;
  $('#caliperName').textContent = caliper.name;
  $('#finishName').textContent = finish.name;
  updateReserveSpec();
}

function updateReserveSpec() {
  const { paint, wheel, caliper, finish } = currentItems();
  const spec = `Ferrari F8 Tributo · ${paint.name} · ${wheel.name} · ${caliper.name} · ${finish.short}`;
  const el = $('#reserveSpec');
  if (el) el.textContent = spec;
  return spec;
}

function applyConfig(part, id, animate = true) {
  const lists = { paint: PAINTS, wheel: WHEELS, caliper: CALIPERS, finish: FINISHES };
  const item = lists[part]?.find((x) => x.id === id);
  if (!item) return;
  config[part] = id;
  updateConfigUI();
  if (!showroom) return;
  const dur = animate && !reduced ? 0.65 : 0;
  if (part === 'paint') {
    const c = new THREE.Color(item.hex);
    if (animate) gsap.to(showroom.paintMat.color, { r: c.r, g: c.g, b: c.b, duration: dur, ease: 'power2.out', overwrite: 'auto' });
    else showroom.paintMat.color.copy(c);
    if (animate) gsap.to(showroom.paintMat, { metalness: item.metalness, duration: dur, ease: 'power2.out', overwrite: 'auto' });
    else showroom.paintMat.metalness = item.metalness;
  }
  if (part === 'finish') {
    if (animate) gsap.to(showroom.paintMat, { roughness: item.rough, clearcoat: item.coat, clearcoatRoughness: item.coatRough, duration: dur, ease: 'power2.out', overwrite: 'auto' });
    else { showroom.paintMat.roughness = item.rough; showroom.paintMat.clearcoat = item.coat; showroom.paintMat.clearcoatRoughness = item.coatRough; }
  }
  if (part === 'wheel' && showroom.rimMat) {
    const c = new THREE.Color(item.hex);
    if (animate) gsap.to(showroom.rimMat.color, { r: c.r, g: c.g, b: c.b, duration: dur, ease: 'power2.out', overwrite: 'auto' });
    else showroom.rimMat.color.copy(c);
  }
  if (part === 'caliper' && showroom.caliperMat) {
    const c = new THREE.Color(item.hex);
    if (animate) gsap.to(showroom.caliperMat.color, { r: c.r, g: c.g, b: c.b, duration: dur, ease: 'power2.out', overwrite: 'auto' });
    else showroom.caliperMat.color.copy(c);
  }
  if (animate) showroom.paintMat.needsUpdate = true;
}

/* loader --------------------------------------------------------------- */
let loadTarget = 0;
let loadShown = 0;
const loader = $('#loader');
function setLoad(p, label) {
  loadTarget = Math.max(loadTarget, clamp(p));
  if (label) $('#loaderStatus').textContent = label;
}
function animateLoader() {
  loadShown += (loadTarget - loadShown) * 0.2;
  if (loadTarget >= 1 && loadShown > 0.93) loadShown = 1;
  $('#loaderBar').style.width = `${(loadShown * 100).toFixed(1)}%`;
  $('#loaderPct').textContent = String(Math.round(loadShown * 100)).padStart(2, '0');
  if (loadShown >= 1 && loadTarget >= 1 && !loadingDone && ready) finishLoading();
  requestAnimationFrame(animateLoader);
}

function finishLoading() {
  if (loadingDone) return;
  loadingDone = true;
  gsap.to(loader, {
    autoAlpha: 0, duration: 0.85, ease: 'power2.inOut', delay: 0.12,
    onComplete: () => { loader.classList.add('is-done'); },
  });
  document.body.classList.add('is-ready');
  if (showroom) showroom.setIntro(1);
  playHeroIntro();
  ScrollTrigger.refresh();
}

/* text + chapters ------------------------------------------------------ */
function scrambleText(el, duration = 1.1, delay = 0) {
  if (!el) return;
  const text = el.dataset.text || el.textContent.trim();
  gsap.to(el, {
    duration, delay, ease: 'none',
    scrambleText: { text, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#—+', revealDelay: duration * 0.38, speed: 0.38 },
  });
}

function playHeroIntro() {
  if (heroPlayed) return;
  heroPlayed = true;
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.eyebrow[data-intro]', { opacity: 0, y: 18, duration: 0.8 }, 0.05)
    .from('.hero__f8-in', { y: 135, opacity: 0, duration: 1.35 }, 0.1)
    .from('.hero__badge', { opacity: 0, x: -16, duration: 0.85 }, 0.45)
    .from('.hero__tributo-in', { yPercent: 108, opacity: 0, duration: 1.25 }, 0.28)
    .from('.hero__script', { opacity: 0, y: 22, duration: 0.9 }, 0.55)
    .from('.hero__lede', { opacity: 0, y: 24, duration: 0.95 }, 0.66)
    .from('.hero__meta', { opacity: 0, y: 12, duration: 0.8 }, 0.72)
    .from('.hero__roundel', { opacity: 0, scale: 0.6, duration: 1.0 }, 0.64)
    .from('.color-dock', { opacity: 0, y: 26, duration: 0.9 }, 0.84)
    .from('.scroll-cue', { opacity: 0, duration: 0.9 }, 0.98);
  scrambleText($('.hero__f8-in'), 1.25, 0.24);
  scrambleText($('.hero__tributo-in'), 1.25, 0.34);
}

const bgLayers = $$('.atmosphere__layer');
function setScene(name) {
  if (!SCENES.includes(name) || name === currentScene) return;
  const previous = currentScene;
  currentScene = name;
  document.body.dataset.scene = name;
  document.body.dataset.theme = name === 'atelier' ? 'light' : 'dark';
  bgLayers.forEach((layer) => layer.classList.toggle('is-active', layer.dataset.bg === name));
  $$('[data-nav]').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === name));
  $$('[data-rail]').forEach((a) => a.classList.toggle('is-active', a.dataset.rail === name));
  if (!showroom) return;
  if (name === 'atelier' || previous === 'atelier') showroom.resetOrbit();
  showroom.setScene(name);
  if (name === 'atelier') showroom.setT(4);
  if (name === 'finale') showroom.setT(5);
  if (name === 'hero') showroom.setT(0);
}

function runCounters(root) {
  $$('.js-count', root).forEach((el) => {
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const proxy = { v: 0 };
    gsap.to(proxy, {
      v: target, duration: 1.9, ease: 'power3.out', delay: 0.18,
      onUpdate: () => { el.textContent = prefix + proxy.v.toFixed(decimals); },
      onComplete: () => { el.textContent = prefix + target.toFixed(decimals); },
    });
  });
}

function setupMotion() {
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  setScene('hero');
  bgLayers.forEach((l) => l.classList.toggle('is-active', l.dataset.bg === 'hero'));
  if (reduced) {
    $$('.js-scramble').forEach((el) => { el.style.transform = 'none'; });
    return;
  }

  // hero dissolves while the camera pulls the cover away
  gsap.to('.hero__copy', {
    y: -95, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 },
  });
  gsap.to(['.color-dock', '.hero__meta', '.hero__roundel', '.scroll-cue'], {
    y: 42, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 },
  });
  gsap.to('.hero-backword', {
    x: '-11vw', opacity: 0.15, ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 },
  });

  // scroll → camera orbit, one continuous master scrub across chapters 2–4
  ScrollTrigger.create({
    trigger: '#hero', start: 'top top', end: 'bottom top',
    onUpdate: (self) => { if (showroom) showroom.setT(clamp(self.progress)); },
  });
  ScrollTrigger.create({
    trigger: '#engineering', start: 'top top', endTrigger: '#interior', end: 'bottom bottom',
    invalidateOnRefresh: true,
    onUpdate: (self) => { if (showroom) showroom.setT(1 + self.progress * 3); },
  });

  const revealEls = $$('[data-reveal]');
  revealEls.forEach((el) => {
    gsap.set(el, { opacity: 0, y: 26 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }),
    });
  });

  $$('.js-scramble').forEach((el) => {
    if (el.closest('#hero')) return;
    const trigger = el.closest('.clip') || el.parentElement || el;
    gsap.set(el, { yPercent: 110 });
    ScrollTrigger.create({
      trigger, start: 'top 86%', once: true,
      onEnter: () => {
        gsap.to(el, { yPercent: 0, duration: 1.02, ease: 'expo.out' });
        scrambleText(el, 1.15, 0.08);
      },
    });
  });
  $$('.interior__script em, .finale__title-script em').forEach((el) => {
    const trigger = el.closest('.clip') || el;
    gsap.set(el, { yPercent: 112 });
    ScrollTrigger.create({
      trigger, start: 'top 86%', once: true,
      onEnter: () => gsap.to(el, { yPercent: 0, duration: 1.08, ease: 'expo.out' }),
    });
  });

  // telemetry counters fire when each pinned chapter lands
  [['#engineering', runCounters], ['#aerodynamics', runCounters]].forEach(([sel, fn]) => {
    ScrollTrigger.create({ trigger: sel, start: 'top top', once: true, onEnter: () => fn($(sel)) });
  });

  ScrollTrigger.refresh();
}

/* pointer: orbit, custom cursor, hotspot projection ------------------- */
let dragging = false;
let dragMoved = 0;
let lastPointer = { x: 0, y: 0 };
let cursorXTo = null, cursorYTo = null;

function interactive(target) {
  return target instanceof Element && !!target.closest('a, button, input, textarea, select, label, dialog, .hotspot, .swatch, .chip');
}

function setupPointer() {
  const cursor = $('#cursor');
  const cursorDot = $('#cursorDot');
  const cursorLabel = $('#cursorLabel');
  const fine = window.matchMedia('(pointer: fine)').matches;
  if (fine) {
    document.body.classList.add('has-cursor');
    cursorXTo = gsap.quickTo(cursor, 'x', { duration: 0.28, ease: 'power3' });
    cursorYTo = gsap.quickTo(cursor, 'y', { duration: 0.28, ease: 'power3' });
  }
  window.addEventListener('pointermove', (e) => {
    lastPointer.x = e.clientX; lastPointer.y = e.clientY;
    if (fine) {
      cursorXTo(e.clientX); cursorYTo(e.clientY);
      gsap.set(cursorDot, { x: e.clientX, y: e.clientY });
      cursor.classList.add('is-ready'); cursorDot.classList.add('is-ready');
    }
    if (!dragging || !showroom) return;
    const dx = e.clientX - lastPointer.x; // set below from stored drag coordinates
  });

  let dragX = 0, dragY = 0;
  window.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (interactive(e.target) || document.querySelector('dialog[open]') || !showroom) return;
    if (e.clientY < 88) return;
    dragging = true; dragMoved = 0;
    lastPointer.x = dragX = e.clientX; lastPointer.y = dragY = e.clientY;
    showroom.setDragging(true);
    cursor.classList.add('is-drag', 'is-down'); cursorLabel.textContent = 'Drag';
    document.body.classList.add('is-dragging');
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('pointermove', (e) => {
    if (!dragging || !showroom) return;
    const dx = e.clientX - dragX, dy = e.clientY - dragY;
    if (Math.abs(dx) + Math.abs(dy) < 0.1) return;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    dragX = e.clientX; dragY = e.clientY;
    showroom.orbitBy(dx, dy);
    cursor.classList.remove('is-down');
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (showroom) {
      showroom.setDragging(false);
      if (currentScene !== 'atelier') showroom.resetOrbit();
    }
    cursor.classList.remove('is-drag', 'is-down'); cursorLabel.textContent = '';
    document.body.classList.remove('is-dragging');
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', endDrag);

  document.addEventListener('pointerover', (e) => {
    if (!fine || dragging) return;
    const target = interactive(e.target) ? e.target.closest('a, button, .hotspot, input, textarea, label') : null;
    if (target) {
      cursor.classList.add('is-hover');
      cursorLabel.textContent = target.dataset.cursor || (target.classList.contains('hotspot') ? 'Info' : 'Open');
    } else {
      cursor.classList.remove('is-hover');
      cursorLabel.textContent = '';
    }
  });
  window.addEventListener('pointerleave', () => {
    cursor.classList.remove('is-ready', 'is-hover', 'is-drag'); cursorDot.classList.remove('is-ready');
  });
  window.addEventListener('dblclick', (e) => {
    if (interactive(e.target) || !showroom || currentScene !== 'atelier' || dragMoved > 8) return;
    showroom.resetOrbit(); showToast('Автомобиль возвращён в исходный ракурс');
  });
}

function setProgress(target, progress) {
  if (target) target.style.width = `${clamp(progress) * 100}%`;
}

function animateUI() {
  const sections = $$('#siteMain > section');
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const y = window.scrollY;
  setProgress($('#progressBar'), docH > 0 ? y / docH : 0);
  // Chapter changes happen when the next section reaches the header line, not
  // when it reaches mid-viewport. That keeps the theme in step with the actual
  // edge between two chapters (a sticky pin is already under the header by then).
  const headerLine = 86;
  let active = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= headerLine + 0.5) active = i; });
  setScene(SCENES[active]);

  sections.forEach((s, i) => {
    const track = $('.pin-bottom__track i', s);
    if (!track) return;
    const span = Math.max(1, s.offsetHeight - window.innerHeight);
    setProgress(track, (y - s.offsetTop) / span);
  });
  const aero = $('#aerodynamics');
  const aeroP = clamp((y - aero.offsetTop) / Math.max(1, aero.offsetHeight - window.innerHeight));
  $$('.aero-path').forEach((p, i) => { p.style.strokeDashoffset = (1 - clamp(aeroP * 1.28 - i * 0.05)).toFixed(3); });
  $$('.aero-orbit').forEach((p) => { p.style.strokeDashoffset = (-aeroP * 90).toFixed(2); });

  if (showroom) {
    const guards = [];
    if (['engine', 'aero', 'interior'].includes(currentScene)) {
      const range = document.createRange();
      $$('.engine__copy, .engine__aside, .telemetry, .aero__copy, .aero__aside, .aero__foot, .interior__copy, .interior__aside, .interior__hint, .sticky-pin .pin-bottom, .progress-rail')
        .forEach((el) => {
          if (el.matches('.telemetry, .progress-rail')) { guards.push(el.getBoundingClientRect()); return; }
          // Glyph rects only: block containers and headings span far beyond their ink.
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            if (!node.nodeValue.trim()) continue;
            range.selectNodeContents(node);
            guards.push(...range.getClientRects());
          }
        });
    }
    // 3D labels belong to the pinned composition only. Once a sticky pin is
    // released and scrolls under the header, its labels leave with it.
    const sceneId = { engine: '#engineering', aero: '#aerodynamics', interior: '#interior' }[currentScene];
    const pin = sceneId ? $(`${sceneId} .sticky-pin`) : null;
    const pinGone = pin ? pin.getBoundingClientRect().top < -2 : false;
    const clearance = 8;
    $$('.hotspot').forEach((el) => {
      const [x, y3, z] = el.dataset.point.split(',').map(Number);
      const p = showroom.project(x, y3, z);
      el.style.left = `${p.x.toFixed(1)}px`;
      el.style.top = `${p.y.toFixed(1)}px`;
      el.style.visibility = p.visible && p.x > 120 && p.x < window.innerWidth - 120 && p.y > 110 && p.y < window.innerHeight - 80 ? '' : 'hidden';
      // Keep 3D-anchored labels from landing on editorial copy, telemetry or the rail.
      const r = el.getBoundingClientRect();
      const blocked = pinGone || (guards.length > 0 && el.dataset.scene === currentScene && r.width > 0 && guards.some((g) =>
        r.left < g.right + clearance && r.right > g.left - clearance && r.top < g.bottom + clearance && r.bottom > g.top - clearance));
      el.classList.toggle('is-occluded', blocked);
    });
  }
  requestAnimationFrame(animateUI);
}

function bindNavigation() {
  $$('[data-scroll]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const sel = link.dataset.scroll;
      scrollToSection(sel);
    });
  });
  $$('[data-noop]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  $$('.hotspot').forEach((h) => h.addEventListener('click', () => {
    showToast(h.querySelector('strong')?.textContent || 'Деталь F8');
  }));
  document.addEventListener('click', (e) => {
    const paint = e.target.closest('[data-paint]');
    const wheel = e.target.closest('[data-wheel]');
    const caliper = e.target.closest('[data-caliper]');
    const finish = e.target.closest('[data-finish]');
    if (paint) applyConfig('paint', paint.dataset.paint);
    if (wheel) applyConfig('wheel', wheel.dataset.wheel);
    if (caliper) applyConfig('caliper', caliper.dataset.caliper);
    if (finish) applyConfig('finish', finish.dataset.finish);
  });
}

function scrollToSection(selector) {
  const el = $(selector);
  if (!el) return;
  const y = selector === '#hero' ? 0 : el.offsetTop;
  gsap.to(window, { duration: reduced ? 0.01 : 1.25, ease: 'power3.inOut', scrollTo: { y, autoKill: false }, overwrite: 'auto' });
}

let toastTimer = 0;
function showToast(text) {
  const toast = $('#toast');
  toast.textContent = text;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

/* private viewing dialog ---------------------------------------------- */
function bindModal() {
  const dialog = $('#reserveDialog');
  const form = $('#reserveForm');
  const body = $('#reserveBody');
  const success = $('#reserveSuccess');
  const error = $('#reserveError');
  const nameInput = $('#guestName');
  const phoneInput = $('#guestPhone');
  const consent = $('#guestConsent');

  function clearInvalid() {
    $$('.is-invalid', form).forEach((n) => n.classList.remove('is-invalid'));
    error.textContent = '';
  }
  function openModal() {
    form.reset();
    clearInvalid();
    body.hidden = false;
    success.hidden = true;
    updateReserveSpec();
    if (!dialog.open) dialog.showModal();
    setTimeout(() => nameInput.focus(), 60);
  }
  function closeModal() {
    if (dialog.open) dialog.close();
  }
  $$('.js-open-reserve').forEach((btn) => btn.addEventListener('click', openModal));
  $('#reserveClose').addEventListener('click', closeModal);
  $('#reserveDone').addEventListener('click', closeModal);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeModal(); });
  dialog.addEventListener('close', () => clearInvalid());
  [nameInput, phoneInput, consent].forEach((input) => input.addEventListener('input', clearInvalid));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearInvalid();
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const digits = phone.replace(/\D/g, '');
    let firstInvalid = null;
    if (name.length < 2) { nameInput.classList.add('is-invalid'); firstInvalid ||= nameInput; }
    if (digits.length < 10 || digits.length > 15) { phoneInput.classList.add('is-invalid'); firstInvalid ||= phoneInput; }
    if (!consent.checked) { firstInvalid ||= consent; }
    if (firstInvalid) {
      error.textContent = name.length < 2 ? 'Пожалуйста, укажите имя.' : digits.length < 10 || digits.length > 15 ? 'Проверьте номер телефона — нужно от 10 до 15 цифр.' : 'Подтвердите согласие на обработку данных.';
      (firstInvalid === consent ? consent : firstInvalid).focus();
      return;
    }
    $('#successName').textContent = name.split(/\s+/)[0];
    $('#successSummary').textContent = updateReserveSpec();
    body.hidden = true;
    success.hidden = false;
    $('#reserveDone').focus();
  });
  dialog.addEventListener('cancel', () => clearInvalid());
}

/* boot ----------------------------------------------------------------- */
async function init() {
  buildConfigurator();
  updateConfigUI();
  bindNavigation();
  bindModal();
  setupPointer();
  animateLoader();
  setLoad(0.03, 'Загружаем 3D-модель');

  try {
    showroom = await createShowroom({
      canvas: $('#webgl'),
      onProgress: (p) => setLoad(p, p < 0.55 ? 'Загружаем 3D-модель F8 Tributo' : p < 0.98 ? 'Настраиваем свет и материалы' : 'Полируем кузов'),
      onReady: () => setLoad(1, 'Готовим шоурум'),
    });
    const { paint, wheel, caliper, finish } = currentItems();
    applyConfig('paint', paint.id, false);
    applyConfig('wheel', wheel.id, false);
    applyConfig('caliper', caliper.id, false);
    applyConfig('finish', finish.id, false);
    window.__f8 = showroom;
    window.__corsa = {
      showroom, config, applyConfig, scrollToSection,
      get scene() { return currentScene; },
      setT: (t) => showroom.setT(t),
      snapT: (t) => showroom.snapT(t),
      resetOrbit: () => showroom.resetOrbit(true),
    };
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, 120));
    ready = true;
    setLoad(1, 'Готово');
    setupMotion();
    animateUI();
    window.__f8Ready = true;
  } catch (err) {
    console.error('[F8] showroom init failed', err);
    window.__f8Error = String(err && err.stack ? err.stack : err);
    $('#loaderStatus').textContent = `Не удалось запустить 3D: ${err.message || err}`;
    $('#loaderStatus').style.color = '#ff6575';
    $('#loaderStatus').style.fontSize = '13px';
  }
}

init();
