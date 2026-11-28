// Texturas hechas en canvas, una vez (arriba del archivo o en el build del plano, nunca en update): lo que hace que
// una pieza parezca de su material y no un bloque de color. Cada una devuelve una THREE.CanvasTexture que se repite.
import * as THREE from 'three';
import { rng } from './anim.js';

const CACHE = new Map();
export function lienzo(w, h, dibuja, { repetir = [1, 1], color = true, clave = null } = {}) {
  if (clave && CACHE.has(clave)) return CACHE.get(clave);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dibuja(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repetir); t.anisotropy = 8;
  if (clave) CACHE.set(clave, t);
  return t;
}
const css = (c) => '#' + new THREE.Color(c).getHexString();
const sombreado = (c, k) => { const x = new THREE.Color(c); x.multiplyScalar(k); return '#' + x.getHexString(); };

// ruido suave (manchas): para el relieve de un plástico, el poro de la goma o la piel de una fruta
export function ruido({ semilla = 3, n = 900, tam = 512, min = 2, max = 9, alfa = 0.08 } = {}) {
  return lienzo(tam, tam, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    const a = rng(semilla);
    for (let i = 0; i < n; i++) {
      const x = a() * w, y = a() * h, r = min + a() * (max - min);
      g.fillStyle = a() < 0.5 ? `rgba(255,255,255,${alfa})` : `rgba(0,0,0,${alfa})`;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); }
    }
  }, { color: false, clave: `ruido${semilla}-${n}-${tam}` });
}

// fibra de carbono: el tejido en sarga (2x2), cada mecha con su brillo; se ve como carbono de verdad con un clearcoat
export function carbono({ celdas = 16, tam = 512 } = {}) {
  return lienzo(tam, tam, (g, w) => {
    const s = w / celdas;
    g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < celdas; i++) for (let j = 0; j < celdas; j++) {
      const hor = ((i + j) >> 1) % 2 === 0, x = i * s, y = j * s;
      const gr = hor ? g.createLinearGradient(x, y, x, y + s) : g.createLinearGradient(x, y, x + s, y);
      gr.addColorStop(0, '#15171a'); gr.addColorStop(0.5, hor ? '#3a3f47' : '#2a2e34'); gr.addColorStop(1, '#121417');
      g.fillStyle = gr; g.fillRect(x + 0.6, y + 0.6, s - 1.2, s - 1.2);
      g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 1;
      for (let k = 1; k < 5; k++) { g.beginPath(); if (hor) { g.moveTo(x, y + (k * s) / 5); g.lineTo(x + s, y + (k * s) / 5); } else { g.moveTo(x + (k * s) / 5, y); g.lineTo(x + (k * s) / 5, y + s); } g.stroke(); }
    }
  }, { clave: `carbono${celdas}` });
}

// espuma: celdas abiertas pequeñas, como el corte de una esponja o de una suela (color de la espuma)
export function espuma(color = 0xf2f0ea, { semilla = 5, tam = 512, n = 2600 } = {}) {
  return lienzo(tam, tam, (g, w, h) => {
    g.fillStyle = css(color); g.fillRect(0, 0, w, h);
    const a = rng(semilla);
    for (let i = 0; i < n; i++) {
      const x = a() * w, y = a() * h, r = 1.2 + a() * a() * 5;
      g.fillStyle = `rgba(0,0,0,${0.05 + a() * 0.1})`; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + a() * 0.5), a() * 3, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();
    }
  }, { clave: `espuma${css(color)}${semilla}` });
}

// tejido de punto (el de arriba de una zapatilla, una funda, un jersey): filas de puntos en V
export function punto(color = 0xff5a3c, { filas = 48, tam = 512, hilo = null } = {}) {
  return lienzo(tam, tam, (g, w) => {
    g.fillStyle = sombreado(color, 0.55); g.fillRect(0, 0, w, w);
    const s = w / filas;
    for (let j = 0; j < filas; j++) for (let i = 0; i < filas; i++) {
      const x = i * s, y = j * s;
      for (const lado of [-1, 1]) {
        const gr = g.createLinearGradient(x, y, x + s / 2, y + s);
        gr.addColorStop(0, sombreado(color, 1.12)); gr.addColorStop(1, sombreado(color, 0.75));
        g.fillStyle = gr; g.beginPath();
        g.ellipse(x + s / 2 + lado * s * 0.2, y + s / 2, s * 0.2, s * 0.46, -lado * 0.5, 0, 7); g.fill();
      }
    }
    if (hilo) { g.strokeStyle = css(hilo); g.globalAlpha = 0.35; g.lineWidth = 2; for (let j = 0; j < filas; j += 6) { g.beginPath(); g.moveTo(0, j * s); g.lineTo(w, j * s); g.stroke(); } }
  }, { clave: `punto${css(color)}${filas}${hilo}` });
}
// el relieve del tejido de punto (para bumpMap)
export const puntoRelieve = (filas = 48) => punto(0x808080, { filas });

// el dibujo de una suela de goma: tacos en espiga
export function dibujoSuela(color = 0x1d1f22, { tam = 512, n = 14 } = {}) {
  return lienzo(tam, tam, (g, w) => {
    g.fillStyle = sombreado(color, 0.6); g.fillRect(0, 0, w, w);
    const s = w / n;
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
      const x = i * s + (j % 2) * s / 2, y = j * s;
      g.save(); g.translate(x + s / 2, y + s / 2); g.rotate(j % 2 ? 0.5 : -0.5);
      g.fillStyle = css(color); g.fillRect(-s * 0.38, -s * 0.16, s * 0.76, s * 0.32);
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(-s * 0.38, -s * 0.16, s * 0.76, s * 0.06);
      g.restore();
    }
  }, { clave: `suela${css(color)}${n}` });
}

// una placa de circuito: pistas doradas, pads y chips (para un móvil, unos auriculares, un mando)
export function circuito({ semilla = 4, tam = 512, base = '#0f2a22' } = {}) {
  return lienzo(tam, tam, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const a = rng(semilla);
    g.strokeStyle = 'rgba(214,174,92,.55)'; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const y = a() * h, x0 = a() * w * 0.5; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 60 + a() * 150, y); g.lineTo(x0 + 80 + a() * 160, y + (a() - 0.5) * 60); g.lineTo(w * (0.6 + a() * 0.4), y + (a() - 0.5) * 60); g.stroke(); }
    g.fillStyle = 'rgba(214,174,92,.85)'; for (let i = 0; i < 70; i++) g.fillRect(a() * w, a() * h, 6, 6);
  }, { clave: `circuito${semilla}${base}` });
}

// metal cepillado: rayas finas en una dirección (para roughnessMap o map)
export function cepillado({ semilla = 7, tam = 512 } = {}) {
  return lienzo(tam, tam, (g, w, h) => {
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h);
    const a = rng(semilla);
    for (let i = 0; i < 1400; i++) { const y = a() * h; g.strokeStyle = `rgba(${a() < 0.5 ? 255 : 0},${a() < 0.5 ? 255 : 0},${a() < 0.5 ? 255 : 0},${0.04 + a() * 0.06})`; g.lineWidth = 0.5 + a(); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (a() - 0.5) * 3); g.stroke(); }
  }, { color: false, clave: `cepillado${semilla}` });
}

// un rótulo impreso en la pieza (un logo inventado, una marca de tamaño, «Li-ion»): texto sobre transparente
export function rotulo(lineas, { ancho = 512, alto = 256, color = '#e8e6e1', fuente = '600 64px Inter', fondo = null } = {}) {
  return lienzo(ancho, alto, (g, w, h) => {
    if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, w, h); }
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = [].concat(lineas);
    L.forEach((l, i) => { g.font = Array.isArray(l) ? l[1] : fuente; g.fillText(Array.isArray(l) ? l[0] : l, w / 2, h * (i + 1) / (L.length + 1)); });
  });
}

// madera: vetas largas y onduladas con nudos suaves (una mesa, una silla, una caja de madera). color: el tono medio
export function veta(color = 0xb07a4f, { semilla = 9, tam = 512 } = {}) {
  return lienzo(tam, tam, (g, w, h) => {
    g.fillStyle = css(color); g.fillRect(0, 0, w, h);
    const a = rng(semilla);
    for (let i = 0; i < 90; i++) {
      const y0 = a() * h, amp = 4 + a() * 14, fr = 0.004 + a() * 0.01, fase = a() * 6;
      g.strokeStyle = a() < 0.5 ? sombreado(color, 0.72 + a() * 0.12) : sombreado(color, 1.1 + a() * 0.1);
      g.globalAlpha = 0.25 + a() * 0.35; g.lineWidth = 0.8 + a() * 3;
      g.beginPath();
      for (let x = -10; x <= w + 10; x += 8) { const y = y0 + Math.sin(x * fr + fase) * amp; if (x === -10) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  }, { clave: `veta${css(color)}${semilla}` });
}

// cartón: fibras finas, motas y una onda suave del ondulado de dentro (cajas, envíos, embalaje)
export function carton(color = 0xc49a6c, { semilla = 13, tam = 512 } = {}) {
  return lienzo(tam, tam, (g, w, h) => {
    g.fillStyle = css(color); g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(0,0,0,0.035)'; g.fillRect(x, 0, 8, h); }
    const a = rng(semilla);
    for (let i = 0; i < 2200; i++) { g.fillStyle = a() < 0.5 ? 'rgba(60,35,10,0.10)' : 'rgba(255,240,215,0.10)'; g.fillRect(a() * w, a() * h, 1 + a() * 6, 1); }
  }, { clave: `carton${css(color)}${semilla}` });
}
