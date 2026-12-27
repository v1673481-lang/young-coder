export const PAINTS = [
  { id: 'rosso', name: 'Rosso Corsa', hex: '#C90B1F', sub: 'Классика Маранелло', code: '322', metalness: 0.54, roughness: 0.18 },
  { id: 'giallo', name: 'Giallo Modena', hex: '#E8B000', sub: 'Тёплый трёхслойный', code: '102', metalness: 0.5, roughness: 0.19 },
  { id: 'nero', name: 'Nero Daytona', hex: '#17191D', sub: 'Глубокий металлик', code: 'NER', metalness: 0.74, roughness: 0.2 },
  { id: 'argento', name: 'Argento Nürburgring', hex: '#A4AAB1', sub: 'Холодный металлик', code: '700', metalness: 0.8, roughness: 0.23 },
  { id: 'blu', name: 'Blu Tour de France', hex: '#173B73', sub: 'Исторический синий', code: 'BDF', metalness: 0.58, roughness: 0.2 },
  { id: 'bianco', name: 'Bianco Avus', hex: '#E9E3D5', sub: 'Тёплый белый', code: 'BIANCO', metalness: 0.22, roughness: 0.2 },
];

export const WHEELS = [
  { id: 'diamantato', name: 'Diamantati', hex: '#B9BDC3', sub: 'Diamantato' },
  { id: 'grafite', name: 'Grafite', hex: '#40454D', sub: 'Grafite satinato' },
  { id: 'oro', name: 'Oro Corsa', hex: '#B99855', sub: 'Oro lucido' },
];

export const CALIPERS = [
  { id: 'giallo', name: 'Giallo', hex: '#F0C000' },
  { id: 'rosso', name: 'Rosso', hex: '#D10A1E' },
  { id: 'argento', name: 'Argento', hex: '#B6BBC2' },
  { id: 'nero', name: 'Nero', hex: '#24262B' },
];

export const FINISHES = [
  { id: 'gloss', name: 'Gloss · Lucido', short: 'Gloss', rough: 0.18, coat: 1.0, coatRough: 0.025 },
  { id: 'satin', name: 'Satin · Satinato', short: 'Satin', rough: 0.36, coat: 0.45, coatRough: 0.16 },
];

// Camera choreography. t is a scroll-driven keyframe (0 hero, 1–4 experience, 5 finale).
// Distances in metres; azimuth 0 = head-on at the nose (+Z), PI = behind the car.
export const CAMERA_SHOTS = [
  { t: 0.0, az: 0.63, polar: 1.40, dist: 9.0, target: [-2.05, 0.50, 0.05], fov: 29, glass: 0.9, engine: 0.0, env: 1.0 },
  { t: 1.0, az: 3.86, polar: 1.20, dist: 7.5, target: [0.48, 0.52, -0.10], fov: 29, glass: 0.85, engine: 0.25, env: 1.05 },
  { t: 1.42, az: 3.90, polar: 1.08, dist: 5.05, target: [0.25, 0.72, -0.55], fov: 30, glass: 0.36, engine: 1.0, env: 1.1 },
  { t: 1.78, az: 7.743, polar: 1.43, dist: 7.35, target: [0.0, 0.48, 0.05], fov: 28, glass: 0.55, engine: 0.5, env: 1.08 },
  { t: 2.44, az: 10.143, polar: 1.34, dist: 7.2, target: [0.30, 0.50, -0.10], fov: 30, glass: 0.62, engine: 0.3, env: 1.08 },
  { t: 2.82, az: 10.903, polar: 1.35, dist: 3.55, target: [-0.02, 0.83, 0.10], fov: 31, glass: 0.14, engine: 0.15, env: 1.15 },
  { t: 3.42, az: 11.103, polar: 1.31, dist: 2.92, target: [-0.06, 0.85, 0.10], fov: 32, glass: 0.07, engine: 0.1, env: 1.2 },
  { t: 4.0, az: 11.963, polar: 1.40, dist: 10.80, target: [-1.70, 0.48, 0.0], fov: 29, glass: 0.9, engine: 0.0, env: 1.0 },
  { t: 5.0, az: 13.306, polar: 1.45, dist: 8.5, target: [-0.52, 0.48, 0.02], fov: 28, glass: 0.9, engine: 0.0, env: 1.0 },
];

export const SCENES = ['hero', 'engine', 'aero', 'interior', 'atelier', 'finale'];
