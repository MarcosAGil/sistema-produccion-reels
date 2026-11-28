// Lo que se escribe encima de la imagen, en el lienzo #over (1080 × 1920): etiquetas con su línea, cotas, cifras
// que corren, barras para comparar y sellos. Se dibuja desde el update de cada plano:
//   return { dibuja: (g, cam) => { etiqueta(g, cam, { ancla: z.punto('placa', [..]), x: 700, y: 820, n: '02', titulo: 'Placa', u }) } };
// Todo va pegado a su pieza (el ancla se proyecta cada fotograma) y aparece con u (de 0 a 1), sin saltos.
//
// La pantalla: Instagram tapa por encima de y 270, por debajo de y 1440 y la columna de botones (x > 950 desde y 1050).
// Los subtítulos del look van abajo (de y 1228 a 1408). Las etiquetas, entre y 300 y 1220, y de x 60 a 940.
import * as THREE from 'three';
import { backOut, clamp, easeOut, lerp, range, smooth } from './anim.js';

export const TINTA = '#f3f1ed', GRIS = '#9aa0a8', LINEA = 'rgba(214,218,224,0.9)';
export const FUENTES = { titulo: '700 46px InterTight', numero: '500 30px Mono', nota: '500 27px Mono', cifra: '800 150px InterTight', unidad: '500 40px Mono' };
let ACENTO = '#F08A5D';
export const acento = (c) => { if (c) ACENTO = c; return ACENTO; };

const _v = new THREE.Vector3();
// un punto del mundo en la pantalla: [x, y] en píxeles de 1080 × 1920, o null si queda detrás de la cámara
export function proyecta(cam, p) {
  _v.set(...(p.isVector3 ? p.toArray() : p)).project(cam);
  if (_v.z > 1) return null;
  return [(_v.x + 1) / 2 * 1080, (1 - _v.y) / 2 * 1920];
}

function sombraTexto(g, on = true) {
  g.shadowColor = on ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0)'; g.shadowBlur = on ? 14 : 0; g.shadowOffsetY = on ? 2 : 0;
}
function punto(g, x, y, u, color = ACENTO) {
  const s = backOut(range(u, 0, 0.12), 2);
  if (s <= 0) return;
  g.globalAlpha = clamp(u * 8);
  g.beginPath(); g.arc(x, y, 13 * s, 0, 7); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill();
  g.beginPath(); g.arc(x, y, 11 * s, 0, 7); g.lineWidth = 2.5; g.strokeStyle = color; g.stroke();
  g.beginPath(); g.arc(x, y, 5.5 * s, 0, 7); g.fillStyle = color; g.fill();
  g.globalAlpha = 1;
}
// una línea quebrada que se dibuja de su principio a su fin con u
function trazo(g, pts, u, { color = LINEA, ancho = 2.5 } = {}) {
  const segs = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  let rem = clamp(u) * L;
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && rem > 0; i++) {
    const d = segs[i - 1], k = Math.min(1, rem / d);
    g.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); rem -= d;
  }
  g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = 'round'; g.lineJoin = 'round';
  sombraTexto(g); g.stroke(); sombraTexto(g, false);
}

// La etiqueta: un punto en la pieza, una línea con un codo y el texto (número, nombre y una nota corta).
//   ancla   el punto de la pieza (un Vector3 del mundo, de z.punto())
//   x, y    dónde acaba la línea y empieza el texto (en píxeles)
//   lado    'der' (el texto a la derecha de x) o 'izq'
//   u       de 0 a 1: 0-0,45 se dibuja la línea, 0,35-1 entra el texto
//   fondo   una tarjeta oscura detrás del texto (por defecto): sin ella, el texto blanco no se lee sobre una pieza clara
export function etiqueta(g, cam, { ancla, x, y, lado = 'der', n = '', titulo = '', nota = '', u = 1, color = null, ancho = 330, fondo = true }) {
  if (u <= 0) return null;
  const a = proyecta(cam, ancla); if (!a) return null;
  const s = lado === 'der' ? 1 : -1;
  const codo = [x - s * 70, y];
  const pts = Math.abs(a[1] - y) < 4 ? [a, [x, y]] : [a, codo, [x, y]];
  trazo(g, pts, range(u, 0.04, 0.45));
  punto(g, a[0], a[1], u, color || ACENTO);
  const k = easeOut(range(u, 0.35, 0.85));
  if (k <= 0) return a;
  g.save();
  g.globalAlpha = k; g.textBaseline = 'alphabetic';
  const x0 = x + s * (18 + 22 * (1 - k));
  sombraTexto(g);
  // el número y el nombre en la misma línea, a la altura de la línea; la nota debajo
  g.font = FUENTES.numero; const wn = n ? g.measureText(n).width + 14 : 0;
  g.font = FUENTES.titulo; const lineas = envolver(g, titulo, 0, 0, ancho, 48);
  const wt = Math.max(...lineas.map((l) => g.measureText(l[0]).width), 0);
  // a la derecha: «01 Nombre»; a la izquierda: «Nombre 01», con el número junto a la línea
  const xt = s > 0 ? x0 + wn : x0 - wn - wt, xn = s > 0 ? x0 : x0 - (wn - 14);
  if (fondo) {
    g.font = FUENTES.nota; const ln = nota ? envolver(g, nota, 0, 0, ancho, 34) : [];
    const wnota = Math.max(0, ...ln.map((l) => g.measureText(l[0]).width));
    const w = wn + Math.max(wt, wnota) + 34, h = lineas.length * 48 + ln.length * 34 + 22;
    sombraTexto(g, false); g.fillStyle = 'rgba(9,11,15,0.6)';
    redondo(g, (s > 0 ? x0 : x0 - w + 34) - 17, y - 30, w, h, 12); g.fill(); sombraTexto(g);
  }
  if (n) { g.font = FUENTES.numero; g.fillStyle = color || ACENTO; g.textAlign = 'left'; g.fillText(n, xn, y + 11); }
  g.font = FUENTES.titulo; g.fillStyle = TINTA; g.textAlign = 'left';
  let yy = y + 16;
  lineas.forEach((l) => { g.fillText(l[0], xt, yy); yy += 48; });
  if (nota) { g.font = FUENTES.nota; g.fillStyle = GRIS; g.textAlign = s > 0 ? 'left' : 'right'; envolver(g, nota, 0, 0, ancho, 34).forEach((l, i) => g.fillText(l[0], s > 0 ? xt : x0 - wn, yy - 6 + i * 34)); }
  g.restore();
  return a;
}
function envolver(g, texto, x, y, ancho, alto) {
  const out = []; let linea = '';
  for (const w of String(texto).split(' ')) {
    const prueba = linea ? linea + ' ' + w : w;
    if (g.measureText(prueba).width > ancho && linea) { out.push(linea); linea = w; } else linea = prueba;
  }
  if (linea) out.push(linea);
  return out.map((l, i) => [l, x, y + i * alto]);
}

// Una columna de etiquetas ordenadas de arriba abajo por la altura de su pieza, sin que se pisen, con los números
// puestos solos (01, 02...) en el orden en que se leen. lista: [{ ancla, titulo, nota, u }].
export function columna(g, cam, lista, { x = 700, arriba = 330, abajo = 1200, hueco = 150, lado = 'der', numeros = true } = {}) {
  const ys = lista.map((e) => { const a = proyecta(cam, e.ancla); return a ? a[1] : 960; });
  const orden = ys.map((y, i) => [y, i]).sort((a, b) => a[0] - b[0]);
  const out = []; let prev = -1e9;
  orden.forEach(([y, i]) => { const yy = Math.max(y, prev + hueco, arriba); out[i] = yy; prev = yy; });
  const sobra = Math.max(0, prev - abajo);
  orden.forEach(([, i], k) => {
    const e = lista[i];
    etiqueta(g, cam, { ...e, x: e.x ?? x, y: out[i] - sobra, lado: e.lado || lado, n: numeros ? String(k + 1).padStart(2, '0') : e.n });
  });
}

// La cota: la medida entre dos puntos del mundo, con sus dos rayas y el número en medio. separa: cuánto se aparta
// de la pieza (en píxeles, hacia la izquierda de la línea a→b). u: crece desde el centro.
export function cota(g, cam, { a, b, texto, u = 1, separa = 60, color = null, lado = 1 }) {
  if (u <= 0) return;
  const A = proyecta(cam, a), B = proyecta(cam, b); if (!A || !B) return;
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * separa * lado, ny = (dx / L) * separa * lado;
  const A2 = [A[0] + nx, A[1] + ny], B2 = [B[0] + nx, B[1] + ny], M = [(A2[0] + B2[0]) / 2, (A2[1] + B2[1]) / 2];
  const k = smooth(range(u, 0, 0.6)), c = color || ACENTO;
  g.save(); g.globalAlpha = clamp(u * 4);
  // las rayas que salen de la pieza
  for (const [P, Q] of [[A, A2], [B, B2]]) trazo(g, [P, [lerp(P[0], Q[0], 1.15), lerp(P[1], Q[1], 1.15)]], range(u, 0, 0.3), { color: 'rgba(214,218,224,0.55)', ancho: 2 });
  // la línea de la medida, desde el centro, con sus topes
  const e1 = [lerp(M[0], A2[0], k), lerp(M[1], A2[1], k)], e2 = [lerp(M[0], B2[0], k), lerp(M[1], B2[1], k)];
  trazo(g, [e1, e2], 1, { color: c, ancho: 3.5 });
  const un = [-dy / L, dx / L];   // la perpendicular a la medida, para los topes
  if (k > 0.95) for (const E of [A2, B2]) { g.beginPath(); g.moveTo(E[0] - un[0] * 16, E[1] - un[1] * 16); g.lineTo(E[0] + un[0] * 16, E[1] + un[1] * 16); g.strokeStyle = c; g.lineWidth = 3.5; g.stroke(); }
  // el número
  const t = easeOut(range(u, 0.45, 1));
  if (t > 0) {
    g.globalAlpha = t; g.font = '800 64px InterTight'; g.fillStyle = TINTA; g.textBaseline = 'middle';
    const fuera = [M[0] + (nx / Math.abs(separa || 1)) * 30, M[1] + (ny / Math.abs(separa || 1)) * 30];
    g.textAlign = nx < -1 ? 'right' : nx > 1 ? 'left' : 'center';
    sombraTexto(g); g.fillText(texto, fuera[0], fuera[1]);
  }
  g.restore();
}

// Una cifra grande que corre hasta su valor (y se queda quieta al menos medio segundo). valor y desde son números;
// formato(v) la escribe (por defecto, con coma decimal y sin decimales).
export function cifra(g, { x = 540, y = 760, valor, desde = 0, u = 1, unidad = '', antes = '', tam = 150, alinear = 'center', formato = null, color = TINTA }) {
  if (u <= 0) return;
  const v = lerp(desde, valor, easeOut(range(u, 0.05, 0.75)));
  const txt = formato ? formato(v) : Math.round(v).toLocaleString('es-ES');
  const e = backOut(range(u, 0, 0.25), 1.6);
  g.save(); g.globalAlpha = clamp(u * 5); g.translate(x, y); g.scale(0.85 + 0.15 * e, 0.85 + 0.15 * e);
  g.textAlign = alinear; g.textBaseline = 'alphabetic'; sombraTexto(g);
  g.font = `800 ${tam}px InterTight`; g.fillStyle = color;
  const w = g.measureText(antes + txt).width;
  g.fillText(antes + txt, 0, 0);
  if (unidad) {
    g.font = `500 ${Math.round(tam * 0.3)}px Mono`; g.fillStyle = ACENTO; g.textAlign = 'left';
    const x0 = alinear === 'center' ? w / 2 + 12 : alinear === 'right' ? 12 : w + 12;
    g.fillText(unidad, x0, -tam * 0.06);
  }
  g.restore();
}

// Una barra para comparar (lo que gasta una y otra, lo que devuelve cada espuma). valor de 0 a 1 de su ancho.
export function barra(g, { x = 120, y = 1000, ancho = 700, alto = 26, valor = 1, u = 1, texto = '', nota = '', color = null }) {
  if (u <= 0) return;
  const k = easeOut(range(u, 0.1, 0.8));
  g.save(); g.globalAlpha = clamp(u * 4);
  g.fillStyle = 'rgba(255,255,255,0.10)'; redondo(g, x, y, ancho, alto, alto / 2); g.fill();
  g.fillStyle = color || ACENTO; redondo(g, x, y, Math.max(alto, ancho * valor * k), alto, alto / 2); g.fill();
  sombraTexto(g); g.textBaseline = 'alphabetic';
  if (texto) { g.font = '700 40px InterTight'; g.fillStyle = TINTA; g.textAlign = 'left'; g.fillText(texto, x, y - 18); }
  if (nota) { g.font = FUENTES.nota; g.fillStyle = GRIS; g.textAlign = 'right'; g.fillText(nota, x + ancho, y - 20); }
  g.restore();
}

// Un sello: una palabra en un recuadro que cae y se queda, un poco girado (PROHIBIDA, MÁX., NO, 2 × MÁS).
export function sello(g, { x = 540, y = 800, texto, u = 1, color = '#ff4d3d', giro = -0.12, tam = 92, alfa = 1 }) {
  if (u <= 0 || alfa <= 0) return;
  const e = range(u, 0, 0.22), s = lerp(1.8, 1, easeOut(e));
  g.save(); g.globalAlpha = clamp(e * 3) * clamp(alfa); g.translate(x, y); g.rotate(giro); g.scale(s, s);
  g.font = `800 ${tam}px InterTight`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(texto).width + tam * 0.6, h = tam * 1.3;
  g.fillStyle = 'rgba(10,10,12,0.35)'; redondo(g, -w / 2, -h / 2, w, h, 14); g.fill();
  g.lineWidth = 9; g.strokeStyle = color; redondo(g, -w / 2, -h / 2, w, h, 14); g.stroke();
  g.fillStyle = color; g.fillText(texto, 0, 4);
  g.restore();
}

// Un aro que marca un punto de una pieza (la que nombra la voz) y late una vez.
export function aro(g, cam, { ancla, u = 1, radio = 60, color = null }) {
  if (u <= 0) return;
  const a = proyecta(cam, ancla); if (!a) return;
  const k = easeOut(range(u, 0, 0.4));
  g.save(); g.globalAlpha = clamp(u * 4) * (1 - 0.6 * range(u, 0.7, 1));
  g.beginPath(); g.arc(a[0], a[1], radio * (0.6 + 0.4 * k), 0, 7 * k); g.lineWidth = 4; g.strokeStyle = color || ACENTO; sombraTexto(g); g.stroke();
  g.restore();
}

// Un rótulo suelto (un título de sección, una pregunta en pantalla, una fecha), en mayúsculas de máquina.
export function rotulo(g, { x = 80, y = 330, texto, sub = '', u = 1, alinear = 'left' }) {
  if (u <= 0) return;
  const k = easeOut(range(u, 0, 0.6));
  g.save(); g.globalAlpha = k; g.textAlign = alinear; sombraTexto(g);
  g.font = '500 30px Mono'; g.fillStyle = TINTA; g.fillText(String(texto).toUpperCase(), x + (1 - k) * 20, y);
  if (sub) { g.fillStyle = GRIS; g.fillText(String(sub).toUpperCase(), x + (1 - k) * 20, y + 42); }
  g.restore();
}

export function redondo(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// Un titular: una frase corta y grande arriba (de y 300 a 620), para el hook o para nombrar lo que se ve. clave: la
// palabra que va del color de acento. Se parte sola en líneas de ancho como mucho; entra palabra a palabra con u.
export function titular(g, { texto, clave = '', x = 540, y = 400, u = 1, tam = 96, ancho = 900, alinear = 'center' }) {
  if (u <= 0) return;
  g.save(); g.font = `800 ${tam}px InterTight`; g.textBaseline = 'alphabetic';
  const lineas = envolver(g, texto, 0, 0, ancho, tam * 1.05).map((l) => l[0]);
  const total = lineas.reduce((n, l) => n + l.split(' ').length, 0);
  let k = 0; sombraTexto(g);
  lineas.forEach((l, j) => {
    const ws = l.split(' '), wl = g.measureText(l).width, esp = g.measureText(' ').width;
    let xx = alinear === 'center' ? x - wl / 2 : alinear === 'right' ? x - wl : x;
    for (const w of ws) {
      const e = easeOut(range(u, (k / total) * 0.5, (k / total) * 0.5 + 0.35));
      g.globalAlpha = e; g.fillStyle = clave && w.toLowerCase().replace(/[^\p{L}\p{N}%]/gu, '') === clave.toLowerCase() ? ACENTO : TINTA;
      g.textAlign = 'left'; g.fillText(w, xx, y + j * tam * 1.05 + (1 - e) * 26);
      xx += g.measureText(w).width + esp; k++;
    }
  });
  g.restore();
}

// Una ficha: una tarjeta oscura con un título de máquina, una cifra o palabra grande y una nota (comparar dos cosas,
// el dato de una pieza, el antes y el después). Aparece con u; color: la raya del lado.
export function ficha(g, { x = 80, y = 1000, ancho = 420, titulo = '', valor = '', nota = '', u = 1, color = null }) {
  if (u <= 0) return;
  const k = easeOut(range(u, 0, 0.6)), h = 70 + (valor ? 96 : 0) + (nota ? 44 : 0);
  g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 30);
  g.fillStyle = 'rgba(9,11,15,0.66)'; redondo(g, x, y, ancho, h, 18); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = color || ACENTO; redondo(g, x, y, 8, h, 4); g.fill();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = FUENTES.numero; g.fillStyle = GRIS; g.fillText(String(titulo).toUpperCase(), x + 34, y + 50);
  if (valor) { g.font = '800 84px InterTight'; g.fillStyle = TINTA; g.fillText(valor, x + 30, y + 146); }
  if (nota) { g.font = FUENTES.nota; g.fillStyle = GRIS; g.fillText(nota, x + 34, y + h - 22); }
  g.restore();
}
