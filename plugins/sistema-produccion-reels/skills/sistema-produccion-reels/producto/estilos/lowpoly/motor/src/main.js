// main.js: el motor del look lowpoly. Dibuja cada plano a 360 × 640 sin suavizar y lo enseña ×3 (1080 × 1920) con
// píxel gordo; encima, el HUD (texto.js) en la misma rejilla de píxeles. Los planos son los SHOTS de shots.js (el
// contrato de la carpeta: renderAt, SHOT_SPANS, ready). No se toca para un vídeo: lo de cada vídeo va en shots.js.
import * as THREE from 'three';
import { SHOTS, FADES } from './shots.js';
import { RW, RH, U } from './materiales.js';
import { mundo } from './luz.js';
import { Hud } from './texto.js';

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(RW, RH, false);
renderer.toneMapping = THREE.NoToneMapping;
const hud = new Hud(document.getElementById('hud'));

const hechos = new Map();
const plano = (i) => { if (!hechos.has(i)) hechos.set(i, SHOTS[i].build({ mundo, RW, RH })); return hechos.get(i); };

window.SHOTS = SHOTS; window.FADES = FADES; window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.DURATION = SHOTS.length ? SHOTS[SHOTS.length - 1].end : 0;
window.renderAt = (t) => {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = SHOTS.length - 1;
  const def = SHOTS[i], p = plano(i), c = p.camera;
  c.aspect = RW / RH; c.updateProjectionMatrix();
  hud.limpia(); hud.camara = c;
  const r = p.update(t - def.start, t, hud) || {};
  U.uSnap.value = r.temblor ?? 1;          // 1 normal; 0,5 tiembla más; 0,25 mucho
  U.uAfin.value = r.afin ?? 0.5;           // texturas que se doblan
  U.uNiv.value = r.niveles ?? 31;          // niveles de color por canal
  c.updateMatrixWorld();
  if (p.scene.userData.cielo) p.scene.userData.cielo.position.copy(c.position);
  renderer.render(p.scene, c);
  // fundidos: [empieza, lleno, sigue lleno, acaba, color?]. Con trama de píxeles, no con transparencia.
  let f = 0, fc = '#000000';
  for (const [a, b, c2, d, color] of FADES) if (t >= a && t < d) { const k = t < b ? (t - a) / (b - a) : t < c2 ? 1 : (d - t) / (d - c2); if (k > f) { f = k; fc = color || '#000000'; } }
  hud.trama(f, fc);
  return i;
};

// vista previa: ?t=2.4 un fotograma; sin nada, en bucle
const qs = new URLSearchParams(location.search);
window.ready = document.fonts.ready.then(() => true);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const t0 = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - t0) / 1000) % Math.max(0.1, window.DURATION)); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
