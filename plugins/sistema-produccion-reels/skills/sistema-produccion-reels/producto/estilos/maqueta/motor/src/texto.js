// La capa 2D, encima del 3D: el texto limpio que acompaña a la maqueta. Tarjetas blancas con su pico hacia la cosa,
// etiquetas con halo, la cifra grande en su pastilla, avisos con icono, números de paso, bocadillos y líneas guía. Se
// dibuja en cada fotograma, pegada a su sitio del mundo con P(x, y, z) -> { x, y, visible } (la cámara del plano).
// Letra: Inter (texto) e Inter Tight (cifras). Cada pieza recibe u de 0 a 1 para entrar (con un bote).
// Nada importante entre y 318 y 482 (el subtítulo), ni por encima de 270, ni por debajo de 1440, ni a la derecha de 950
// desde y 1050 (lo que tapa Instagram).
//
//   tarjeta(g, x, y, { titulo, linea, icono }, u)   la tarjeta con pico hacia (x, y): un nombre y un dato
//   etiqueta(g, x, y, texto, u)                     un nombre pequeño
//   cifra(g, x, y, { texto, sub }, u)               el número grande en su pastilla
//   aviso(g, x, y, { texto, icono, color, tachado }, u)   un cuadrado de color con icono y su texto (lo que hay que
//                                                   hacer, lo que pasa); tachado de 0 a 1 lo tacha en rojo
//   paso(g, x, y, n, u, { activo })                 el número de un paso en un círculo (1, 2, 3)
//   globo(g, x, y, texto, u, { lado })              el bocadillo de una figurita, con el pico hacia su cabeza
//   guia(g, desde, hasta, texto, u)                 una línea fina de un punto de la maqueta a su nombre
//   icReloj, icCaja, icCheck, icCruz, icPersona, icEuro, icRayo   iconos (flecha() para un giro)
//
// Que el texto no tape nada (y que nada tape el texto):
//   tarjeta, cifra y rotulo nunca suben de y 500 (debajo del subtítulo): si no caben encima de su punto, van debajo.
//   cajaDe(objeto, P)                               el rectángulo { x0, y0, x1, y1 } que ocupa un objeto en pantalla
//   solapa(a, b)                                    si dos rectángulos se pisan
//   rotulo(g, ancla, texto, u, { evita })           una guía con su nombre puesta SOLA donde no pisa nada: ni los
//                                                   rectángulos de evita (los platos, la otra etiqueta), ni el
//                                                   subtítulo, ni lo que tapa Instagram. Devuelve su rectángulo.
//   Las piezas de texto devuelven su rectángulo: pásalo en evita de la siguiente.
import * as THREE from 'three';
import { back, clamp, easeOut } from './anim.js';

export const ZONA = { x0: 70, x1: 1010, y0: 500, y1: 1420, ig: { x: 950, y: 1050 } };

export const TINTA = '#16181b', GRIS = '#6b6f75', ACENTO = '#2f7cf6', CONTRA = '#ef3b33';

function redondo(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function sombra(g, a = 1) { g.shadowColor = `rgba(20,30,50,${0.2 * a})`; g.shadowBlur = 34; g.shadowOffsetY = 12; }
const sinSombra = (g) => { g.shadowColor = 'rgba(0,0,0,0)'; g.shadowBlur = 0; g.shadowOffsetY = 0; };

// una tarjeta blanca con su pico hacia (x, y): titulo grande, linea pequeña con un punto del color. u: 0 → 1 al entrar
export function tarjeta(g, x, y, { titulo = '', linea = '', color = ACENTO, icono = null, pico = true } = {}, u = 1) {
  if (u <= 0) return;
  g.save();
  const e = back(u, 2.2), a = clamp(u * 2.5);
  g.font = '700 46px Inter'; const w1 = g.measureText(titulo).width;
  g.font = '500 34px Inter'; const w2 = linea ? g.measureText(linea).width + 30 : 0;
  const ic = icono ? 84 : 0, W = Math.max(w1, w2) + 64 + ic, H = linea ? 136 : 96;
  const cx = clamp(x, 70 + W / 2, 1010 - W / 2);
  // si encima de su punto se mete en el subtítulo, va debajo (con el pico hacia arriba)
  const abajo = y - H - (pico ? 26 : 0) < ZONA.y0;
  const top = abajo ? Math.max(ZONA.y0, y + (pico ? 26 : 0)) : y - H - (pico ? 26 : 0);
  g.translate(x, y); g.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e); g.translate(-x, -y + 18 * (1 - e));
  g.globalAlpha = a;
  sombra(g); g.fillStyle = '#ffffff';
  redondo(g, cx - W / 2, top, W, H, 30); g.fill();
  if (pico && !abajo) { g.beginPath(); g.moveTo(x - 20, top + H - 2); g.lineTo(x, y); g.lineTo(x + 20, top + H - 2); g.closePath(); g.fill(); }
  if (pico && abajo && top - y < 60) { g.beginPath(); g.moveTo(x - 20, top + 2); g.lineTo(x, y); g.lineTo(x + 20, top + 2); g.closePath(); g.fill(); }
  sinSombra(g);
  let tx = cx - W / 2 + 32;
  if (icono) { icono(g, tx + 32, top + H / 2, color); tx += ic; }
  g.textBaseline = 'alphabetic'; g.fillStyle = TINTA; g.font = '700 46px Inter';
  g.fillText(titulo, tx, top + (linea ? 62 : 64));
  if (linea) {
    g.fillStyle = color; g.beginPath(); g.arc(tx + 9, top + 100, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = GRIS; g.font = '500 34px Inter'; g.fillText(linea, tx + 30, top + 112);
  }
  g.restore();
  return { x0: cx - W / 2, y0: top, x1: cx + W / 2, y1: top + H };
}

// un nombre pequeño en gris con halo blanco: el nombre de una cosa, una parte, un sitio
export function etiqueta(g, x, y, texto, u = 1, { tam = 44, color = '#5f646b', peso = 600 } = {}) {
  if (u <= 0) return;
  g.save(); g.globalAlpha = clamp(u); g.font = `${peso} ${tam}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,0.92)'; g.strokeText(texto, x, y);
  g.fillStyle = color; g.fillText(texto, x, y); const w = g.measureText(texto).width; g.restore();
  return { x0: x - w / 2, y0: y - tam * 0.6, x1: x + w / 2, y1: y + tam * 0.6 };
}

// una cifra grande en su pastilla: { texto: '46 millones', sub: 'de kilómetros', color }
export function cifra(g, x, y, { texto, sub = '', color = TINTA, fondo = '#ffffff', tam = 92 } = {}, u = 1) {
  if (u <= 0) return;
  g.save();
  const e = back(u, 1.8), a = clamp(u * 2.5);
  g.font = `800 ${tam}px InterTight`; const w1 = g.measureText(texto).width;
  g.font = '600 36px Inter'; const w2 = sub ? g.measureText(sub).width : 0;
  const W = Math.max(w1, w2) + 80, H = tam * 1.05 + (sub ? 64 : 34);
  const cx = clamp(x, 70 + W / 2, 1010 - W / 2);
  y = clamp(y, ZONA.y0 + H / 2, ZONA.y1 - H / 2);   // nunca bajo el subtítulo ni en lo que tapa Instagram
  g.translate(cx, y); g.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); g.translate(-cx, -y);
  g.globalAlpha = a; sombra(g); g.fillStyle = fondo;
  redondo(g, cx - W / 2, y - H / 2, W, H, 36); g.fill(); sinSombra(g);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.font = `800 ${tam}px InterTight`;
  g.fillText(texto, cx, y - H / 2 + tam * 0.98 + 10);
  if (sub) { g.fillStyle = GRIS; g.font = '600 36px Inter'; g.fillText(sub, cx, y + H / 2 - 30); }
  g.restore();
  return { x0: cx - W / 2, y0: y - H / 2, x1: cx + W / 2, y1: y + H / 2 };
}

// una flecha de giro (lado: 'izquierda' | 'derecha'), centrada en (x, y): para un aviso o una instrucción
export function flecha(g, x, y, lado, color = '#ffffff', s = 1) {
  const d = lado === 'izquierda' ? -1 : 1;
  g.save(); g.translate(x, y); g.scale(s * d, s);
  g.strokeStyle = color; g.lineWidth = 15; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-14, 34); g.lineTo(-14, -2); g.quadraticCurveTo(-14, -18, 2, -18); g.lineTo(20, -18); g.stroke();
  g.fillStyle = color; g.beginPath(); g.moveTo(36, -18); g.lineTo(14, -38); g.lineTo(14, 2); g.closePath(); g.fill();
  g.restore();
}

// iconos para las tarjetas y los avisos: icono(g, x, y, color), centrados en (x, y), de unos 60 px
export const icReloj = (g, x, y, c) => {
  g.fillStyle = c; g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 16); g.lineTo(x, y); g.lineTo(x + 12, y + 8); g.stroke();
};
export const icCaja = (g, x, y, c) => {
  g.fillStyle = c; redondo(g, x - 30, y - 30, 60, 60, 14); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 16, y - 8); g.lineTo(x, y - 16); g.lineTo(x + 16, y - 8); g.lineTo(x + 16, y + 12); g.lineTo(x, y + 20); g.lineTo(x - 16, y + 12); g.closePath(); g.moveTo(x - 16, y - 8); g.lineTo(x, y); g.lineTo(x + 16, y - 8); g.moveTo(x, y); g.lineTo(x, y + 20); g.stroke();
};

export const icCheck = (g, x, y, c) => {
  g.fillStyle = c; g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 13, y + 1); g.lineTo(x - 3, y + 11); g.lineTo(x + 14, y - 10); g.stroke();
};
export const icCruz = (g, x, y, c) => {
  g.fillStyle = c; g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 11, y - 11); g.lineTo(x + 11, y + 11); g.moveTo(x + 11, y - 11); g.lineTo(x - 11, y + 11); g.stroke();
};
export const icPersona = (g, x, y, c) => {
  g.fillStyle = c; g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 8, 9, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(x - 16, y + 18); g.quadraticCurveTo(x - 15, y + 3, x, y + 3); g.quadraticCurveTo(x + 15, y + 3, x + 16, y + 18); g.closePath(); g.fill();
};
export const icEuro = (g, x, y, c) => {
  g.fillStyle = c; g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.font = '800 36px InterTight'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('€', x, y + 2); g.textAlign = 'left';
};
export const icRayo = (g, x, y, c) => {
  g.fillStyle = c; g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 4, y - 20); g.lineTo(x - 12, y + 4); g.lineTo(x - 1, y + 4); g.lineTo(x - 5, y + 20); g.lineTo(x + 12, y - 4); g.lineTo(x + 1, y - 4); g.closePath(); g.fill();
};

// un aviso: el cuadrado de color con su icono (o una flecha de giro: icono 'izquierda' | 'derecha') y el texto al lado
export function aviso(g, x, y, { texto = '', icono = null, color = ACENTO, tachado = 0 } = {}, u = 1) {
  if (u <= 0) return;
  g.save();
  const e = back(u, 2), a = clamp(u * 2.5);
  g.font = '700 44px Inter'; const wt = texto ? g.measureText(texto).width + 36 : 0;
  const W = 150 + wt, H = 150, x0 = clamp(x - W / 2, 70, 1010 - W);
  g.translate(x, y); g.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e); g.translate(-x, -y);
  g.globalAlpha = a; sombra(g); g.fillStyle = '#ffffff'; redondo(g, x0, y - H / 2, W, H, 34); g.fill(); sinSombra(g);
  g.fillStyle = color; redondo(g, x0 + 18, y - H / 2 + 18, 114, 114, 26); g.fill();
  if (icono === 'izquierda' || icono === 'derecha') flecha(g, x0 + 75, y + 6, icono, '#ffffff');
  else if (icono) { g.save(); g.translate(x0 + 75, y); g.scale(1.5, 1.5); icono(g, 0, 0, 'rgba(255,255,255,0)'); g.restore(); }
  if (texto) { g.fillStyle = TINTA; g.textBaseline = 'middle'; g.fillText(texto, x0 + 150, y + 2); }
  if (tachado > 0) {
    const k = easeOut(tachado);
    g.strokeStyle = CONTRA; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0 + 20, y + H / 2 - 20); g.lineTo(x0 + 20 + (W - 40) * k, y + H / 2 - 20 - (H - 40) * k); g.stroke();
  }
  g.restore();
}

// el número de un paso en un círculo: activo (el que se cuenta ahora) en acento, los demás blancos
export function paso(g, x, y, n, u = 1, { activo = true, tam = 84 } = {}) {
  if (u <= 0) return;
  g.save(); const e = back(u, 2.2);
  g.translate(x, y); g.scale(e, e); g.globalAlpha = clamp(u * 3);
  sombra(g, 0.8); g.fillStyle = activo ? ACENTO : '#ffffff'; g.beginPath(); g.arc(0, 0, tam / 2, 0, Math.PI * 2); g.fill(); sinSombra(g);
  if (!activo) { g.strokeStyle = '#dfe3e8'; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = activo ? '#ffffff' : TINTA; g.font = `800 ${Math.round(tam * 0.52)}px InterTight`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 0, 3);
  g.restore();
}

// el bocadillo de una figurita: (x, y) es la punta del pico (encima de su cabeza); lado: 'izquierda' | 'derecha'
export function globo(g, x, y, texto, u = 1, { lado = 'derecha', color = '#ffffff', tinta = TINTA, tam = 40 } = {}) {
  if (u <= 0) return;
  g.save(); const e = back(u, 2.2);
  g.font = `700 ${tam}px Inter`; const w = g.measureText(texto).width + 56, h = tam + 48;
  const bx = clamp(lado === 'derecha' ? x - 40 : x - w + 40, 70, 1010 - w), by = y - h - 30;
  g.translate(x, y); g.scale(e, e); g.translate(-x, -y); g.globalAlpha = clamp(u * 3);
  sombra(g); g.fillStyle = color; redondo(g, bx, by, w, h, h / 2); g.fill();
  g.beginPath(); g.moveTo(x - 16, by + h - 4); g.lineTo(x, y); g.lineTo(x + 16, by + h - 4); g.closePath(); g.fill(); sinSombra(g);
  g.fillStyle = tinta; g.textBaseline = 'middle'; g.fillText(texto, bx + 28, by + h / 2 + 2);
  g.restore();
}

// una línea guía: de un punto de la maqueta (desde, en pantalla) a su nombre (hasta), con un punto en la cosa
export function guia(g, desde, hasta, texto, u = 1, { color = ACENTO, tam = 38, lado = null } = {}) {
  if (u <= 0) return;
  g.save();
  const k = easeOut(clamp(u * 1.6)), kt = clamp(u * 2 - 0.8);
  const hx = desde.x + (hasta.x - desde.x) * k, hy = desde.y + (hasta.y - desde.y) * k;
  g.strokeStyle = color; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(desde.x, desde.y); g.lineTo(hx, hy); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(desde.x, desde.y, 12, 0, Math.PI * 2); g.fill();
  g.fillStyle = color; g.beginPath(); g.arc(desde.x, desde.y, 7, 0, Math.PI * 2); g.fill();
  if (kt > 0 && texto) {
    const izq = lado ? lado === 'izquierda' : hasta.x < desde.x;
    g.globalAlpha = kt; g.font = `700 ${tam}px Inter`; const w = g.measureText(texto).width + 40, h = tam + 30;
    const bx = clamp(izq ? hasta.x - w : hasta.x, 70, 1010 - w);
    sombra(g, 0.7); g.fillStyle = '#ffffff'; redondo(g, bx, hasta.y - h / 2, w, h, 18); g.fill(); sinSombra(g);
    g.fillStyle = TINTA; g.textBaseline = 'middle'; g.fillText(texto, bx + 20, hasta.y + 2);
  }
  g.restore();
}

// ---------------- que el texto no tape nada ----------------
const _b = new THREE.Box3();
export function cajaDe(obj, P, margen = 10) {
  obj.updateMatrixWorld(true); _b.setFromObject(obj);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < 8; i++) {
    const s = P(i & 1 ? _b.max.x : _b.min.x, i & 2 ? _b.max.y : _b.min.y, i & 4 ? _b.max.z : _b.min.z);
    x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y);
  }
  return { x0: x0 - margen, y0: y0 - margen, x1: x1 + margen, y1: y1 + margen };
}
export const solapa = (a, b) => a && b && a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const enZona = (c) => c.x0 >= ZONA.x0 && c.x1 <= ZONA.x1 && c.y0 >= ZONA.y0 && c.y1 <= ZONA.y1 && !(c.x1 > ZONA.ig.x && c.y1 > ZONA.ig.y);

// una guía de ancla (un punto en pantalla, de P) a su nombre, puesto donde no pisa nada. Prueba arriba a la derecha,
// arriba a la izquierda, a los lados y abajo, a 'dist' px; si no hay sitio libre, el que menos pisa. lado: forzar uno.
export function rotulo(g, ancla, texto, u = 1, { evita = [], dist = 150, tam = 42, color = ACENTO, lado = null } = {}) {
  g.save(); g.font = `700 ${tam}px Inter`; const w = g.measureText(texto).width + 40, h = tam + 30; g.restore();
  const cands = [[1, -1], [-1, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [0, -1.3], [0, 1.3]].filter(([sx]) => !lado || (lado === 'derecha' ? sx >= 0 : sx <= 0));
  let mejor = null;
  for (const [sx, sy] of cands) {
    const hx = ancla.x + sx * dist * 0.85, hy = ancla.y + sy * dist * 0.75;
    const bx = sx > 0 ? hx : sx < 0 ? hx - w : hx - w / 2;
    const c = { x0: bx, y0: hy - h / 2, x1: bx + w, y1: hy + h / 2 };
    const pisa = evita.filter((e) => solapa(c, e)).length + (enZona(c) ? 0 : 3);
    if (!mejor || pisa < mejor.pisa) mejor = { pisa, c, centrado: sx === 0, hasta: { x: sx > 0 ? bx : sx < 0 ? bx + w : hx, y: hy }, lado: sx < 0 ? 'izquierda' : 'derecha' };
    if (pisa === 0) break;
  }
  if (mejor.centrado) {   // centrado (arriba o abajo): la caja empieza en x0
    guia(g, ancla, { x: mejor.c.x0, y: mejor.hasta.y }, texto, u, { tam, color, lado: 'derecha' });
  } else guia(g, ancla, mejor.hasta, texto, u, { tam, color, lado: mejor.lado });
  return mejor.c;
}
