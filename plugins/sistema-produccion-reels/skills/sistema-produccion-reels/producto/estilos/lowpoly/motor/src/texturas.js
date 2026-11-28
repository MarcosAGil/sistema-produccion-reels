// texturas.js: texturas pequeñas (de 16 a 64 px) pintadas píxel a píxel en código, con filtro de vecino más próximo:
// se ve cada píxel de la textura. Nunca imágenes de fuera. Cada una se pinta una vez y se guarda.
// Varias son de la fuente (claude-animation-skills, MIT): hormigón, madera, yeso, zócalo, techo, cielo.
import * as THREE from 'three';
import { azar } from './anim.js';

export const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const cl = (x) => Math.max(0, Math.min(255, x)) | 0;
// el color h oscurecido o aclarado (k < 1 oscurece, k > 1 aclara), como cadena para el canvas
export const col = (h, k = 1) => { const [r, g, b] = rgb(h); return `rgb(${cl(r * k)},${cl(g * k)},${cl(b * k)})`; };
export const px = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

// Una textura nueva: tex(ancho, alto, (g, w, h, r) => { ...pinta con px() y col()... }, semilla)
// r() es el azar con semilla de esta textura (siempre sale igual).
export function tex(w, h, pinta, semilla = 7) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const r = azar(semilla);
  const ruido = (x0, y0, ww, hh, base, j) => { for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + ww; x++) px(g, x, y, col(base, 1 + (r() * 2 - 1) * j)); };
  pinta(g, w, h, r, ruido);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Las del kit. Se piden por nombre: textura('madera'). Todas se repiten sin costura.
const RECETAS = {
  hormigon: () => tex(32, 32, (g, w, h, r, ruido) => {       // losas de 2 × 2 por textura
    ruido(0, 0, 32, 32, 0x9c9282, 0.07);
    for (let i = 0; i < 32; i++) { px(g, i, 0, col(0x6c6355)); px(g, 0, i, col(0x6c6355)); px(g, i, 16, col(0x766c5e)); px(g, 16, i, col(0x766c5e)); }
    for (let k = 0; k < 14; k++) px(g, r() * 32 | 0, r() * 32 | 0, col(0x857b6c));
  }, 3),
  madera: () => tex(32, 32, (g, w, h, r) => {                  // tablas cálidas, veta a lo largo
    for (let y = 0; y < 32; y++) { const b = [0x8a5a34, 0x7a4e2c, 0x956238, 0x815330][(y / 8) | 0]; for (let x = 0; x < 32; x++) px(g, x, y, col(b, 0.9 + r() * 0.14 + 0.05 * Math.sin(x * 0.6 + y))); }
    for (let y = 7; y < 32; y += 8) for (let x = 0; x < 32; x++) px(g, x, y, col(0x4a2e18));
    for (let k = 0; k < 4; k++) px(g, r() * 30 | 0, r() * 30 | 0, col(0x4f3019), 2, 1);
  }, 5),
  parquet: () => tex(32, 32, (g, w, h, r) => {                 // suelo de casa: tablillas claras escalonadas
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) px(g, x, y, col(0xc08a58, 0.9 + r() * 0.12 + 0.04 * Math.sin(x * 0.9)));
    for (let y = 0; y < 32; y += 8) for (let x = 0; x < 32; x++) px(g, x, y, col(0x7a5232));
    for (let f = 0; f < 4; f++) { const x0 = (f % 2 ? 6 : 22); for (let y = f * 8; y < f * 8 + 8; y++) px(g, x0, y, col(0x7a5232)); }
  }, 6),
  yeso: () => tex(32, 32, (g, w, h, r, ruido) => { ruido(0, 0, 32, 32, 0xd9be8f, 0.045); for (let k = 0; k < 20; k++) px(g, r() * 32 | 0, r() * 32 | 0, col(0xc8ab7b)); }, 8),
  zocalo: () => tex(32, 32, (g, w, h, r) => {                  // tablas verticales de la parte baja de una pared
    for (let x = 0; x < 32; x++) { const b = (x % 8 === 0) ? 0x3f2716 : 0x6b4427; for (let y = 0; y < 32; y++) px(g, x, y, col(b, 0.92 + r() * 0.14)); }
    for (let x = 0; x < 32; x++) { px(g, x, 0, col(0x2e1c10)); px(g, x, 1, col(0x8b5c36)); }
  }, 9),
  techo: () => tex(32, 32, (g, w, h, r, ruido) => {            // placas moteadas
    ruido(0, 0, 32, 32, 0xe4d8c2, 0.04);
    for (let k = 0; k < 70; k++) px(g, r() * 32 | 0, r() * 32 | 0, col(r() < 0.5 ? 0xc3b49b : 0xb0a188));
    for (let i = 0; i < 32; i++) { px(g, i, 0, col(0x9c8e78)); px(g, 0, i, col(0x9c8e78)); }
  }, 10),
  ladrillo: () => tex(32, 32, (g, w, h, r) => {
    px(g, 0, 0, col(0x8f7f6c), 32, 32);
    for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) {
      const x0 = c * 16 - (f % 2 ? 8 : 0), base = [0xb5523b, 0xa4472f, 0xc0603f][(f + c) % 3];
      for (let y = f * 8 + 1; y < f * 8 + 8; y++) for (let x = x0 + 1; x < x0 + 16; x++) px(g, (x + 32) % 32, y, col(base, 0.9 + r() * 0.16));
    }
  }, 11),
  baldosa: () => tex(32, 32, (g, w, h, r, ruido) => {          // baldosas blancas de cocina o baño
    ruido(0, 0, 32, 32, 0xe9edf0, 0.03);
    for (let i = 0; i < 32; i++) { px(g, i, 0, col(0xa9b3ba)); px(g, 0, i, col(0xa9b3ba)); px(g, i, 16, col(0xa9b3ba)); px(g, 16, i, col(0xa9b3ba)); }
    for (let k = 0; k < 4; k++) { px(g, 2 + 16 * (k % 2), 2 + 16 * (k >> 1), col(0xffffff), 3, 1); }
  }, 12),
  damero: () => tex(16, 16, (g, w, h, r) => {                  // suelo de estudio: cuadros de dos tonos
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, x, y, col(((x >> 3) + (y >> 3)) % 2 ? 0xe9dcc0 : 0xc9b48f, 0.95 + r() * 0.08));
  }, 13),
  hierba: () => tex(32, 32, (g, w, h, r) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const q = r(); px(g, x, y, col(q < 0.5 ? 0x6f9e3e : q < 0.8 ? 0x5e8a34 : q < 0.95 ? 0x86b44c : 0xa8cf62)); }
    for (let k = 0; k < 6; k++) px(g, r() * 32 | 0, r() * 32 | 0, col([0xf4f0d8, 0xf6d24a, 0xe88aa8][k % 3]));
  }, 14),
  tierra: () => tex(32, 32, (g, w, h, r) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const q = r(); px(g, x, y, col(q < 0.5 ? 0x8a6440 : q < 0.8 ? 0x7a5636 : q < 0.95 ? 0x9c7650 : 0x5e4028)); } }, 15),
  asfalto: () => tex(32, 32, (g, w, h, r) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const q = r(); px(g, x, y, col(q < 0.6 ? 0x4a4a4e : q < 0.9 ? 0x55555a : 0x3c3c40)); } }, 16),
  nieve: () => tex(32, 32, (g, w, h, r) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const q = r(); px(g, x, y, col(q < 0.7 ? 0xeef2f5 : q < 0.92 ? 0xd5dde4 : 0xbac6d0)); } }, 17),
  agua: () => tex(32, 32, (g, w, h, r) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) px(g, x, y, col(0x2f6fa6, 0.92 + 0.1 * Math.sin((x + y * 2) * 0.4) + r() * 0.05));
    for (let k = 0; k < 10; k++) { const x = r() * 28 | 0, y = r() * 32 | 0; px(g, x, y, col(0x9fd0f0), 4, 1); }
  }, 18),
  metal: () => tex(16, 16, (g, w, h, r) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, x, y, col(0xa8acb0, 0.9 + 0.12 * ((x + y) % 7 === 0 ? 1 : 0) + r() * 0.05)); }, 19),
  tela: () => tex(16, 16, (g, w, h, r) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, x, y, col(0xffffff, ((x + y) % 2 ? 0.9 : 1) - r() * 0.06)); }, 20),
  carton: () => tex(32, 32, (g, w, h, r, ruido) => { ruido(0, 0, 32, 32, 0xc69a62, 0.05); for (let y = 2; y < 32; y += 4) for (let x = 0; x < 32; x++) if (r() < 0.6) px(g, x, y, col(0xb48852)); }, 21),
  papel: () => tex(16, 16, (g, w, h, r, ruido) => { ruido(0, 0, 16, 16, 0xf1ece0, 0.025); }, 22),
  pelo: () => tex(16, 16, (g, w, h, r) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, x, y, col(0xffffff, 0.86 + r() * 0.14)); for (let k = 0; k < 10; k++) px(g, r() * 16 | 0, r() * 15 | 0, col(0xffffff, 0.78), 1, 2); }, 23),
};
const HECHAS = {};
export const TEXTURAS = Object.keys(RECETAS);
export function textura(nombre) {
  if (!RECETAS[nombre]) throw new Error(`No hay textura «${nombre}». Hay: ${TEXTURAS.join(', ')}`);
  return HECHAS[nombre] || (HECHAS[nombre] = RECETAS[nombre]());
}
// La misma textura repetida rx × ry veces sobre una cara (comparte la imagen; solo cambia la repetición)
export function repetida(nombre, rx = 1, ry = 1) {
  const t = textura(nombre).clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t;
}

// Un cielo de tarde en franjas con trama, con siluetas de edificios abajo (para lo que se ve por una ventana)
export function cieloVentana(franjas = [0xffd27a, 0xffc06a, 0xf8a65f, 0xee8f5c, 0xdb7a5e, 0xc0695f, 0x9e5c63, 0x7f5268], silueta = 0x4b3040) {
  return tex(16, 32, (g) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) { const f = (31 - y) / 31 * (franjas.length - 1) + (((x + y) & 1) ? 0.35 : -0.35); px(g, x, y, col(franjas[Math.max(0, Math.min(franjas.length - 1, Math.round(f)))])); }
    if (silueta != null) for (let x = 0; x < 16; x++) { const hgt = 3 + (Math.sin(x * 1.7) > 0 ? 3 : 1) + (x % 5 === 0 ? 3 : 0); px(g, x, 32 - hgt, col(silueta), 1, hgt); }
  }, 30);
}

// Una textura que se redibuja en cada fotograma (una pantalla que cambia, un contador en una pared):
//   const p = viva(64, 96, (g, w, h, t) => { ... }); mat = brillo(0xffffff, { map: p.tex }); en update: p.pinta(t)
export function viva(w, h, pinta) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  return { tex: t, g, pinta(...a) { g.clearRect(0, 0, w, h); pinta(g, w, h, ...a); t.needsUpdate = true; } };
}
