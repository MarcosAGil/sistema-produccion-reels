// El motor del look voxel: three.js sin posproceso. Una maqueta de cubos de color liso fotografiada en un estudio: fondo
// en degradado de un solo color (sin cielo ni horizonte), una luz principal cálida con sombra blanda, una luz de
// relleno fría y suave por el otro lado, y una luz de ambiente del color del fondo. Tone mapping neutro (respeta el
// color de la paleta). Los planos son los SHOTS de shots.js (el contrato de la carpeta: renderAt, SHOT_SPANS, ready).
// La caída de bloques, el polvo y la cámara vienen adaptados de claude-animation-skills (MIT:
// LICENCIA-claude-animation-skills.txt).
import * as THREE from 'three';
import { SHOTS, DURATION, FADES } from './shots.js';
import { texFondo } from './texturas.js';

export const W = 1080, H = 1920;
const qs = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
document.getElementById('stage').prepend(renderer.domElement);

// Los fondos de estudio del look: un color cada uno, de claro (arriba) a hondo (abajo).
//   arriba / abajo: el degradado; ambiente: el color de la luz de ambiente (el suelo la devuelve con 'rebote');
//   luz / fuerza: la luz principal; relleno: la de relleno; sombra: lo oscura que es la sombra en el suelo (0 a 1)
export const ESTUDIOS = {
  crema: { arriba: '#f7ecda', abajo: '#e7cfa9', ambiente: '#fff6e8', rebote: '#d9b98c', fuerzaAmb: 1.55, luz: '#ffe6c7', fuerza: 2.5, relleno: '#cfe3ff', sombra: 0.22 },
  coral: { arriba: '#fbe1d6', abajo: '#eca995', ambiente: '#fff1ea', rebote: '#d98f78', fuerzaAmb: 1.5, luz: '#ffe3c8', fuerza: 2.5, relleno: '#d6e6ff', sombra: 0.22 },
  menta: { arriba: '#e6f4ec', abajo: '#b2d8c3', ambiente: '#f3fff8', rebote: '#8fbfa5', fuerzaAmb: 1.5, luz: '#fff0d9', fuerza: 2.4, relleno: '#d8ecff', sombra: 0.2 },
  mostaza: { arriba: '#fcefc9', abajo: '#efc768', ambiente: '#fff8e6', rebote: '#d7a947', fuerzaAmb: 1.5, luz: '#fff0d6', fuerza: 2.4, relleno: '#d6e6ff', sombra: 0.22 },
  lila: { arriba: '#efe8f6', abajo: '#c8b8de', ambiente: '#fbf6ff', rebote: '#a995c4', fuerzaAmb: 1.5, luz: '#ffeedd', fuerza: 2.4, relleno: '#dfe6ff', sombra: 0.2 },
  petroleo: { arriba: '#2f7584', abajo: '#163f4a', ambiente: '#d9f0f2', rebote: '#1d4c57', fuerzaAmb: 1.25, luz: '#ffe2bf', fuerza: 2.9, relleno: '#9fd3e0', sombra: 0.35 },
  noche: { arriba: '#2b3946', abajo: '#141c24', ambiente: '#b9c7d6', rebote: '#1c2630', fuerzaAmb: 0.95, luz: '#ffd3a1', fuerza: 2.4, relleno: '#7fa3c9', sombra: 0.4 },
};
// los nombres de antes (dia, tarde, estudio) caen en un fondo del look
const ALIAS = { dia: 'crema', tarde: 'coral', estudio: 'menta' };

// Un escenario vacío: el fondo, la luz y nada más (el suelo lo pone la peana: mundo.js).
//   fondo: un nombre de ESTUDIOS o un objeto como los suyos ({ ...ESTUDIOS.crema, arriba: '#...' })
//   sol: de dónde viene la luz principal (dirección); sombra: medio lado del cuadrado que cubre la sombra (bloques)
//   centro: a dónde apunta la luz (se mueve en cada fotograma con { sombraEn } en update)
export function makeStage({ fondo = null, cielo = 'crema' /* nombre antiguo de fondo */, sol = [-20, 34, 26], sombra = 19, centro = [0, 4, 0] } = {}) {
  const nombre = fondo ?? cielo;
  const C = typeof nombre === 'string' ? ESTUDIOS[ALIAS[nombre] || nombre] || ESTUDIOS.crema : { ...ESTUDIOS.crema, ...nombre };
  const scene = new THREE.Scene();
  scene.background = texFondo(C.arriba, C.abajo);
  const hemi = new THREE.HemisphereLight(new THREE.Color(C.ambiente), new THREE.Color(C.rebote), C.fuerzaAmb); scene.add(hemi);
  const key = new THREE.DirectionalLight(new THREE.Color(C.luz), C.fuerza);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -sombra, right: sombra, top: sombra, bottom: -sombra, near: 1, far: 160 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 9; key.shadow.blurSamples = 16;
  scene.add(key, key.target);
  const relleno = new THREE.DirectionalLight(new THREE.Color(C.relleno), C.fuerza * 0.28);
  relleno.position.set(-sol[0], sol[1] * 0.4, sol[2] * 0.6); scene.add(relleno);
  const dir = new THREE.Vector3(...sol).normalize();
  const ponSol = (c = centro) => { key.target.position.set(...c); key.position.copy(key.target.position).addScaledVector(dir, 58); };
  ponSol(centro);
  scene.userData = { key, hemi, relleno, C, ponSol };
  return scene;
}

// ---------- la línea de tiempo ----------
const fadeEl = document.getElementById('fade');
const hud = document.getElementById('hud');
const built = new Map();
function getShot(i) {
  if (!built.has(i)) built.set(i, SHOTS[i].build({ makeStage, renderer, W, H }));
  return built.get(i);
}
window.DURATION = DURATION;
window.SHOTS = SHOTS; window.FADES = FADES; window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.renderAt = (t) => {
  let idx = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const shot = getShot(idx), lt = t - SHOTS[idx].start;
  const r = shot.update(lt, t) || {};
  const cam = shot.camera, sc = shot.scene;
  cam.aspect = W / H; cam.updateProjectionMatrix();
  if (r.sombraEn && sc.userData.ponSol) sc.userData.ponSol(r.sombraEn);
  renderer.render(sc, cam);
  let f = 0;
  for (const [a, b, c2, d] of FADES) if (t >= a && t < d) f = Math.max(f, t < b ? (t - a) / (b - a) : t < c2 ? 1 : (d - t) / (d - c2));
  fadeEl.style.opacity = f;
  hud.textContent = `t=${t.toFixed(2)} plano ${idx}`;
  return idx;
};

// las letras del look (rótulos, pantallas) tienen que estar cargadas antes de dibujar nada
window.ready = Promise.all(['700 40px "Inter Tight"', '800 40px "Inter Tight"', '500 40px "JetBrains Mono"'].map((f) => document.fonts.load(f)))
  .then(() => document.fonts.ready).then(() => true);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const t0 = performance.now();
  const loop = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
