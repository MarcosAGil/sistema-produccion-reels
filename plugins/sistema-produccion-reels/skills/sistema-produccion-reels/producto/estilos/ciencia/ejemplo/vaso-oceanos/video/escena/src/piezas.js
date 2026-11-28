// piezas.js: el dibujo del estilo ciencia. Ilustración vectorial plana: cielos en degradado, formas planas con su lado
// de sombra y su borde de luz, brillos, objetos con cara, etiquetas que saltan en su palabra, lupas que amplían un
// detalle y movimiento suave en todo momento. Todo es SVG y se construye de cero en cada fotograma a partir del segundo
// que se pide: un fotograma nunca depende del anterior.
//
// Lleva código con licencia MIT (estilos/ciencia/LICENCIA-science-shorts-studio.txt). Piezas propias: rótulo con su
// línea, vaso, molécula de agua, mar.
//
// Un plano de shots.js lo usa así:
//   import * as F from './piezas.js';
//   dibuja(lt, T, t) {                                   // lt: segundo dentro del plano; T: lo que dura; t: el del vídeo
//     const c = F.deriva(lt, T, [540, 900, 1.0], [540, 860, 1.1]);       // la cámara: [x, y, zoom] de un extremo al otro
//     return F.cuadro(c, () => [F.colinas(1380), F.nube(540, 760, 1.4, { cara: true, t })],   // el mundo (con la cámara)
//                        () => [F.cartel('500 t', 540, 300, { p: F.salta(t, v.t('toneladas')) })], // encima (pantalla)
//                        F.FONDOS.cielo);                                                       // el fondo
//   }
// Las unidades del mundo son píxeles de 1080 × 1920 con zoom 1; la y crece hacia abajo.

export const W = 1080, H = 1920;
export const LETRA = "Nunito, 'Segoe UI', Arial, sans-serif";

// ------------------------------------------------------------------ la paleta: viva, saturada, nunca negro puro
export const PAL = {
  noche: '#0d0a33', marino: '#16115a', anil: '#2a1f8f', morado: '#6a2ed8', violeta: '#8f55ff', lila: '#c4b5ff',
  magenta: '#d92c8a', rosa: '#ff5fa8', coral: '#ff6b5b', naranja: '#ff8a1e', ambar: '#ffb51c', amarillo: '#ffe23a',
  lima: '#a6e85a', verde: '#2fbf6f', bosque: '#167a52', turquesa: '#11c2b8', cian: '#2fd8f2', cielo: '#39a8ff',
  azul: '#2c5cf2', blanco: '#ffffff', nube: '#f3f0ff', crema: '#fff3d9', tinta: '#1b1340', piel: '#f2b48c',
  piel2: '#c98358', piel3: '#8a5233', pelo: '#2a1d4a', agua: '#33c4ff', aguaHonda: '#1677e8', oxigeno: '#ff4d5e',
};
// Un fondo por cada clase de escena (de arriba abajo)
export const FONDOS = {
  cielo: ['#1683f5', '#45b8ff', '#a8ecff'],          // el mundo de verdad, al aire libre
  noche: ['#0d0a3a', '#1d1677', '#3a2bb0'],          // lo microscópico y los datos
  violeta: ['#2b1491', '#6a2ed8', '#b43fd6'],        // comparaciones
  magenta: ['#4a1aa8', '#9b2fc9', '#e0338f'],        // comparaciones fuertes
  calido: ['#ff7a1e', '#ffae2e', '#ffd94a'],         // bromas y remates
  turquesa: ['#0a3f8f', '#0f7fbf', '#16c2c8'],       // el agua por dentro
  lluvia: ['#3e4f9e', '#6f86c9', '#a9c3e8'],
  atardecer: ['#3a6cf0', '#ff9f5a', '#ffd36b'],
};

// ------------------------------------------------------------------ utilidades
let UID = 0;
export const reinicia = () => { UID = 0; };
export const uid = (p) => (p || 'i') + (UID++);
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const attrs = (a) => Object.entries(a).filter(([, v]) => v !== undefined && v !== null && v !== false)
  .map(([k, v]) => `${k}="${typeof v === 'number' ? f2(v) : v}"`).join(' ');
/** Un elemento SVG: el('circle', { cx, cy, r, fill }). */
export const el = (tag, a, inner) => inner === undefined ? `<${tag} ${attrs(a || {})}/>` : `<${tag} ${attrs(a || {})}>${inner}</${tag}>`;
const items = (x) => (typeof x === 'function' ? x() : x || []);
export const plano = (x) => [items(x)].flat(Infinity).filter((v) => v !== undefined && v !== null && v !== false && v !== '').join('');
/** Un grupo: g([...], { opacity: 0.5 }). */
export const g = (inner, a) => el('g', a || {}, plano(inner));
export const limita = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
const reboteSale = (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
/** Curvas de 0 a 1: entra (arranca despacio), sale (frena), suave, rebote (se pasa y vuelve), seno, expo. */
export const curva = {
  entra: (x) => limita(x) ** 2, sale: (x) => 1 - (1 - limita(x)) ** 2, suave, rebote: reboteSale,
  expo: (x) => (x = limita(x), x === 1 ? 1 : 1 - Math.pow(2, -10 * x)), seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
};
/** De 0 a 1, suave, desde t0 durante d segundos. t0 sin definir: ya está hecho. */
export const avance = (t, t0, d = 0.4) => t0 === undefined || t0 === null ? 1 : suave((t - t0) / d);
/** Lo que salta al aparecer: de 0 a 1 con un pequeño rebote, desde t0. Pásalo como p a las etiquetas. */
export const salta = (t, t0, d = 0.42) => t0 === undefined || t0 === null ? 1 : (t < t0 ? 0 : reboteSale((t - t0) / d, 2.2));
/** Un vaivén suave: amplitud a, f vueltas por segundo (respirar, flotar). */
export const flota = (t, a = 6, f = 0.6, ph = 0) => a * Math.sin(2 * Math.PI * f * t + ph);
/** Azar con semilla: const r = azar(7); r() da de 0 a 1, siempre igual. */
export function azar(semilla) {
  let s = (semilla * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const aHex = (r, gg, b) => '#' + ((1 << 24) + (Math.round(limita(r, 0, 255)) << 16) + (Math.round(limita(gg, 0, 255)) << 8) + Math.round(limita(b, 0, 255))).toString(16).slice(1);
/** k < 0 más oscuro (y un poco hacia el morado, como sombrea este estilo); k > 0 más claro. */
export const tono = (c, k) => {
  const [r, gg, b] = hex(c);
  if (k < 0) { const m = 1 + k; return aHex(r * m * 0.96, gg * m * 0.92, b * m + (1 - m) * 40); }
  return aHex(r + (255 - r) * k, gg + (255 - gg) * k, b + (255 - b) * k);
};
export const mezcla = (a, b, k) => { const p = hex(a), q = hex(b); return aHex(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)); };
const tf = (x, y, s = 1, r = 0) => `translate(${f2(x)} ${f2(y)})` + (r ? ` rotate(${f2(r)})` : '') + (s !== 1 ? ` scale(${f2(s)})` : '');
/** Dibuja inner en (x, y), a escala s y girado r grados. */
export const en = (x, y, s, r, inner) => g(inner, { transform: tf(x, y, s, r) });

/** Un número con sus puntos de miles, como se escribe en España: 1.000, 8.357.000. */
export const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ------------------------------------------------------------------ medir el texto (con la letra de verdad)
const _cv = document.createElement('canvas').getContext('2d');
export function mide(str, tam, peso = 900) { _cv.font = `${peso} ${tam}px ${LETRA}`; return _cv.measureText(str).width; }

// ------------------------------------------------------------------ formas como caminos (en el sentido de las agujas, para que se sumen)
export const P = {
  circulo: (cx, cy, r) => `M${f2(cx - r)} ${f2(cy)}a${f2(r)} ${f2(r)} 0 1 1 ${f2(2 * r)} 0a${f2(r)} ${f2(r)} 0 1 1 ${f2(-2 * r)} 0Z`,
  elipse: (cx, cy, rx, ry) => `M${f2(cx - rx)} ${f2(cy)}a${f2(rx)} ${f2(ry)} 0 1 1 ${f2(2 * rx)} 0a${f2(rx)} ${f2(ry)} 0 1 1 ${f2(-2 * rx)} 0Z`,
  rrect: (x, y, w, h, r = 0) => {
    r = Math.min(r, w / 2, h / 2);
    return `M${f2(x + r)} ${f2(y)}H${f2(x + w - r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + w)} ${f2(y + r)}V${f2(y + h - r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + w - r)} ${f2(y + h)}H${f2(x + r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x)} ${f2(y + h - r)}V${f2(y + r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + r)} ${f2(y)}Z`;
  },
  poli: (p) => 'M' + p.map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z',
  /** Una curva suave cerrada (o abierta) por esos puntos. */
  curva: (p, cerrada = true, k = 1) => {
    const n = p.length, get = (i) => cerrada ? p[(i + n) % n] : p[limita(i, 0, n - 1)];
    let d = `M${f2(p[0][0])} ${f2(p[0][1])}`;
    for (let i = 0; i < (cerrada ? n : n - 1); i++) {
      const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k], c2 = [p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k];
      d += `C${f2(c1[0])} ${f2(c1[1])} ${f2(c2[0])} ${f2(c2[1])} ${f2(p2[0])} ${f2(p2[1])}`;
    }
    return d + (cerrada ? 'Z' : '');
  },
  /** Una gota con la punta arriba; la parte redonda centrada en (cx, cy) con radio r. */
  gota: (cx, cy, r, punta = 1.75) => {
    const ty = cy - r * punta, a = Math.asin(1 / punta), sx = r * Math.cos(a), sy = cy - r * Math.sin(a);
    return `M${f2(cx)} ${f2(ty)}C${f2(cx + r * 0.25)} ${f2(ty + r * 0.45)} ${f2(cx + sx)} ${f2(sy - r * 0.15)} ${f2(cx + sx)} ${f2(sy)}`
      + `A${f2(r)} ${f2(r)} 0 1 1 ${f2(cx - sx)} ${f2(sy)}C${f2(cx - sx)} ${f2(sy - r * 0.15)} ${f2(cx - r * 0.25)} ${f2(ty + r * 0.45)} ${f2(cx)} ${f2(ty)}Z`;
  },
};

// ------------------------------------------------------------------ el relleno del estilo: color plano + lado de sombra + borde de luz
/** Una forma plana con una media luna más oscura en el lado contrario a la luz y un borde claro del lado de la luz.
    d: camino (varios cerrados se suman). o: { k: ancho de la sombra, h: ancho del borde de luz, luz: grados hacia la
    luz (-125, arriba a la izquierda), oscuro, claro: colores, sombra: 0..1 más oscuro, brillo: 0..1 más claro, opacidad } */
export function mancha(d, color, o = {}) {
  const k = o.k !== undefined ? o.k : 16, hk = o.h !== undefined ? o.h : 7;
  const a = (o.luz !== undefined ? o.luz : -125) * Math.PI / 180, lx = Math.cos(a), ly = Math.sin(a);
  let s = el('path', { d, fill: color });
  if (k > 0 && o.sombra !== 0) {
    const id = uid('m');
    s += el('mask', { id, maskUnits: 'userSpaceOnUse', x: -6000, y: -6000, width: 14000, height: 14000 },
      el('path', { d, fill: '#fff' }) + el('path', { d, fill: '#000', transform: `translate(${f2(lx * k)} ${f2(ly * k)})` }));
    s += el('path', { d, fill: o.oscuro || tono(color, -(o.sombra || 0.2)), mask: `url(#${id})` });
  }
  if (hk > 0 && o.brillo !== 0) {
    const id = uid('m');
    s += el('mask', { id, maskUnits: 'userSpaceOnUse', x: -6000, y: -6000, width: 14000, height: 14000 },
      el('path', { d, fill: '#fff' }) + el('path', { d, fill: '#000', transform: `translate(${f2(-lx * hk)} ${f2(-ly * hk)})` }));
    s += el('path', { d, fill: o.claro || tono(color, o.brillo || 0.32), mask: `url(#${id})`, opacity: 0.9 });
  }
  return o.opacidad !== undefined && o.opacidad < 1 ? g(s, { opacity: o.opacidad }) : s;
}
export const circulo = (cx, cy, r, color, o) => mancha(P.circulo(cx, cy, r), color, Object.assign({ k: r * 0.22, h: r * 0.08 }, o || {}));
export const caja = (x, y, w, h, r, color, o) => mancha(P.rrect(x, y, w, h, r), color, Object.assign({ k: Math.min(w, h) * 0.12, h: Math.min(w, h) * 0.05 }, o || {}));

// ------------------------------------------------------------------ la luz
/** Un brillo redondo y suave: a en el centro, nada en r. */
export function brillo(cx, cy, r, color, a = 0.6) {
  const id = uid('g');
  return el('radialGradient', { id }, el('stop', { offset: 0, 'stop-color': color, 'stop-opacity': a }) + el('stop', { offset: 0.45, 'stop-color': color, 'stop-opacity': a * 0.45 })
    + el('stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0 })) + el('circle', { cx, cy, r, fill: `url(#${id})` });
}
/** Rayos de luz desde (cx, cy): n cuñas suaves de r0 a r1, giradas rot grados. */
export function rayos(cx, cy, r0, r1, n, color, rot = 0, a = 0.35) {
  const id = uid('g'); let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI + rot * Math.PI / 180, w = Math.PI / n * 0.55;
    const p = [[cx + r0 * Math.cos(a0 - w * 0.3), cy + r0 * Math.sin(a0 - w * 0.3)], [cx + r1 * Math.cos(a0 - w), cy + r1 * Math.sin(a0 - w)],
      [cx + r1 * Math.cos(a0 + w), cy + r1 * Math.sin(a0 + w)], [cx + r0 * Math.cos(a0 + w * 0.3), cy + r0 * Math.sin(a0 + w * 0.3)]];
    s += el('path', { d: P.poli(p), fill: `url(#${id})` });
  }
  return el('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx, cy, r: r1 },
    el('stop', { offset: r0 / r1, 'stop-color': color, 'stop-opacity': a }) + el('stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0 })) + s;
}
/** Una sombra suave en el suelo, debajo de algo. */
export const sombra = (cx, cy, rx, a = 0.22, color = '#1b0f50') => el('ellipse', { cx, cy, rx, ry: rx * 0.16, fill: color, opacity: a });
/** Un disco grande y suave detrás de lo importante (el foco detrás de un personaje). */
export const foco = (cx, cy, r, color, a = 1) => el('circle', { cx, cy, r, fill: color, opacity: a });

// ------------------------------------------------------------------ partículas
/** n puntos que flotan dentro de [x, y, w, h], dando la vuelta; o: { r: [min, max], color, vy, vx, a, semilla, parpadeo } */
export function puntos(n, cajaP, t, o = {}) {
  const R = azar(o.semilla || 7), [x0, y0, w, h] = cajaP, r0 = (o.r || [3, 7])[0], r1 = (o.r || [3, 7])[1];
  let s = '';
  for (let i = 0; i < n; i++) {
    const bx = R() * w, by = R() * h, r = lerp(r0, r1, R()), sp = 0.6 + 0.8 * R(), ph = R() * 6.28;
    const x = x0 + ((bx + (o.vx || 0) * sp * t + 14 * Math.sin(t * 0.7 + ph)) % w + w) % w;
    const y = y0 + ((by + (o.vy || 0) * sp * t + 10 * Math.cos(t * 0.9 + ph)) % h + h) % h;
    const a = (o.a !== undefined ? o.a : 0.8) * (o.parpadeo ? 0.55 + 0.45 * Math.sin(t * 3 + ph * 3) : 1);
    s += el('circle', { cx: x, cy: y, r, fill: Array.isArray(o.color) ? o.color[i % o.color.length] : (o.color || '#fff'), opacity: a });
  }
  return s;
}
export const estrellas = (n, cajaP, t, semilla = 3) => puntos(n, cajaP, t, { semilla, r: [1.5, 4.5], color: '#fff', parpadeo: true, a: 0.85 });
/** Círculos grandes, suaves y desenfocados que flotan despacio detrás de todo: profundidad para un fondo liso. */
export function desenfoque(n, cajaP, t, semilla = 5, color = '#ffffff', a = 0.07) {
  const R = azar(semilla), [x0, y0, w, h] = cajaP; let s = '';
  for (let i = 0; i < n; i++) {
    const r = 60 + 160 * R(), ph = R() * 6.28;
    s += el('circle', { cx: x0 + R() * w + 30 * Math.sin(t * 0.25 + ph), cy: y0 + R() * h + 24 * Math.cos(t * 0.2 + ph), r, fill: color, opacity: a * (0.5 + R()) });
  }
  return s;
}

// ------------------------------------------------------------------ texto y etiquetas
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Texto. o: { tam, peso, color, borde, bw (ancho del borde), ancla ('middle'), rot, mayus, opacidad } */
export function texto(str, x, y, o = {}) {
  const tam = o.tam || 60, s = o.mayus ? String(str).toUpperCase() : String(str);
  return el('text', { x, y, 'font-family': LETRA, 'font-weight': o.peso || 900, 'font-size': tam, fill: o.color || '#fff',
    stroke: o.borde, 'stroke-width': o.borde ? (o.bw || tam * 0.14) : undefined, 'stroke-linejoin': 'round', 'paint-order': o.borde ? 'stroke' : undefined,
    'text-anchor': o.ancla || 'middle', 'dominant-baseline': o.base || 'central', 'letter-spacing': o.ls, opacity: o.opacidad,
    transform: o.rot ? `rotate(${f2(o.rot)} ${f2(x)} ${f2(y)})` : undefined }, esc(s));
}
/** El cartel pegado: un bloque amarillo un poco torcido con mayúsculas gruesas oscuras (nombres y cifras grandes).
    p: lo que lleva salido (salta(t, t0)); o: { tam, fondo, tinta, rot, sub (una línea pequeña debajo), tal (respeta mayúsculas: «1 m³») } */
export function cartel(str, x, y, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const tam = o.tam || 62, s = o.tal ? String(str) : String(str).toUpperCase(), tw = mide(s, tam, 900);
  const sw = o.sub ? mide(o.sub, tam * 0.5, 800) : 0;
  const padx = tam * 0.38, pady = tam * 0.2, w = Math.max(tw, sw) + 2 * padx, h = tam * 1.02 + 2 * pady + (o.sub ? tam * 0.62 : 0);
  const rot = (o.rot !== undefined ? o.rot : -4) + (1 - Math.min(1, p)) * 10;
  const ty = o.sub ? -h / 2 + pady + tam * 0.53 : 2;
  let inner = el('rect', { x: -w / 2 + 6, y: -h / 2 + 8, width: w, height: h, fill: '#000', opacity: 0.18 })
    + el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: o.fondo || PAL.amarillo }) + texto(s, 0, ty, { tam, color: o.tinta || PAL.tinta, peso: 900 });
  if (o.sub) inner += texto(o.sub, 0, h / 2 - pady - tam * 0.3, { tam: tam * 0.5, color: o.tinta || PAL.tinta, peso: 800 });
  return en(x, y, Math.max(0, p), rot, inner);
}
/** Una pastilla redondeada con letra blanca gruesa sobre un color fuerte (datos, sitios). Con «\n», en dos líneas.
    o: { tam, fondo, tinta, sub (segunda línea, más grande) } */
export function pastilla(str, x, y, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const { w, h, inner } = pastillaDentro(str, o);
  return en(x, y, Math.max(0, p), o.rot || 0, inner);
}
function pastillaDentro(str, o) {
  const tam = o.tam || 38, lin = String(str).split('\n'), tw = Math.max(...lin.map((q) => mide(q, tam, 800))), sub = o.sub, ss = tam * 1.25, sw2 = sub ? mide(sub, ss, 900) : 0;
  const w = Math.max(tw, sw2) + tam * 1.4, h = sub ? tam * 1.15 + ss * 1.15 + tam * 0.5 : tam * (0.55 + 1.2 * lin.length);
  let inner = el('rect', { x: -w / 2 + 5, y: -h / 2 + 7, width: w, height: h, rx: Math.min(h / 2, tam * 0.9), fill: '#000', opacity: 0.16 })
    + el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: Math.min(h / 2, tam * 0.9), fill: o.fondo || PAL.morado });
  if (sub) inner += texto(str, 0, -h / 2 + tam * 0.85, { tam, color: o.tinta || '#fff', peso: 800 }) + texto(sub, 0, h / 2 - ss * 0.78, { tam: ss, color: o.tinta || '#fff', peso: 900 });
  else lin.forEach((q, i) => { inner += texto(q, 0, 2 + (i - (lin.length - 1) / 2) * tam * 1.2, { tam, color: o.tinta || '#fff', peso: 800 }); });
  return { w, h, inner };
}
/** El rótulo: una pastilla AL LADO de lo que nombra, con su línea hasta ello y un punto en la punta. Nunca encima del
    dibujo: (x, y) es dónde va la pastilla, en un hueco libre; (ax, ay) es el punto de la cosa al que señala.
    o: { p, tam, fondo, tinta, sub, color (de la línea), cartel: true (el bloque amarillo en vez de la pastilla) } */
export function rotulo(str, x, y, ax, ay, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const linea = o.color || '#ffffff', k = suave(limita(p * 1.6));
  // la línea sale del borde de la pastilla más cercano a la cosa
  const { w, h } = pastillaDentro(str, o);
  const dx = ax - x, dy = ay - y, sx = Math.abs(dx) > 1e-6 ? (w / 2) / Math.abs(dx) : Infinity, sy = Math.abs(dy) > 1e-6 ? (h / 2) / Math.abs(dy) : Infinity;
  const u = Math.min(1, Math.min(sx, sy)), bx = x + dx * u, by = y + dy * u;
  const ex = lerp(bx, ax, k), ey = lerp(by, ay, k);
  let s = el('path', { d: `M${f2(bx)} ${f2(by)}L${f2(ex)} ${f2(ey)}`, stroke: '#1b1340', 'stroke-width': 11, 'stroke-linecap': 'round', opacity: 0.18, transform: 'translate(3 5)' })
    + el('path', { d: `M${f2(bx)} ${f2(by)}L${f2(ex)} ${f2(ey)}`, stroke: linea, 'stroke-width': 7, 'stroke-linecap': 'round' });
  if (k >= 1) s += el('circle', { cx: ax, cy: ay, r: 13, fill: linea }) + el('circle', { cx: ax, cy: ay, r: 6, fill: o.fondo || PAL.morado });
  s += o.cartel ? cartel(str, x, y, Object.assign({}, o, { p })) : pastilla(str, x, y, Object.assign({}, o, { p }));
  return s;
}
/** Un número en su caja blanca con borde de color; o: { tam, unidad, borde, minw, p }. Para que corra:
    contador(1000 * curva.sale(avance(t, t0, 1)), ...). */
export function contador(valor, x, y, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const tam = o.tam || 64, str = typeof valor === 'number' ? (o.antes || '') + miles(valor) : valor;
  const uw = o.unidad ? mide(o.unidad, tam * 0.5, 900) + tam * 0.2 : 0;
  const w = Math.max(mide(str.replace(/[0-9]/g, '0'), tam, 900) + uw + tam * 0.9, o.minw || 0), h = tam * 1.55;
  return en(x, y, Math.max(0, p), o.rot || 0, el('rect', { x: -w / 2 - 8, y: -h / 2 - 8, width: w + 16, height: h + 16, rx: 22, fill: o.borde || PAL.morado })
    + el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 16, fill: '#fff' })
    + texto(str, -uw / 2, 3, { tam, color: o.tinta || PAL.marino })
    + (o.unidad ? texto(o.unidad, w / 2 - tam * 0.45, tam * 0.12, { tam: tam * 0.5, color: o.tinta || PAL.marino, ancla: 'end' }) : ''));
}
/** El título del primer plano: líneas gruesas blancas con borde oscuro, que saltan una detrás de otra.
    lineas: [{ texto, tam, color }]; o: { t0, escalon (s entre líneas), maxw, rot } */
export function titulo(lineas, x, y, t, o = {}) {
  let yy = y, s = '';
  const maxw = o.maxw || W * 0.9;
  lineas.forEach((ln, i) => {
    let tam = ln.tam || 92;
    const w = mide(ln.texto, tam, 900) + tam * 0.45;
    if (w > maxw) tam *= maxw / w;                       // una línea larga se encoge para caber
    const t0 = ln.t0 !== undefined ? ln.t0 : (o.t0 || 0) + i * (o.escalon || 0.12);
    const p = salta(t, t0, 0.45);
    if (p > 0) {
      const estilo = { tam, color: ln.color || '#fff', borde: ln.borde || o.borde || PAL.marino, bw: tam * 0.2, peso: 900 };
      const pinta = (str, px) => texto(str, px + 5, 8, Object.assign({}, estilo, { color: o.borde || PAL.marino, opacidad: 0.35 })) + texto(str, px, 0, estilo);
      if (!ln.dice) s += en(x, yy + tam * 0.5, p, o.rot || 0, pinta(ln.texto, 0));
      else {
        // la línea palabra a palabra: cada una da un saltito cuando la voz la dice (dice: el segundo de cada palabra)
        const pal = ln.texto.split(' '), an = pal.map((q) => mide(q, tam, 900)), hueco = mide(' ', tam, 900) * 1.1;
        let px = -(an.reduce((a, b) => a + b, 0) + hueco * (pal.length - 1)) / 2, dentro = '';
        pal.forEach((q, j) => {
          const u = limita((t - ln.dice[j]) / 0.32), b = Math.sin(Math.PI * u);
          dentro += en(px + an[j] / 2, -tam * 0.08 * b, 1 + 0.04 * b, 0, pinta(q, 0));
          px += an[j] + hueco;
        });
        s += en(x, yy + tam * 0.5, p, o.rot || 0, dentro);
      }
    }
    yy += tam * (ln.lh || 1.05);
  });
  return s;
}
/** El alto que ocupa un título (para dejarle su hueco). */
export function altoTitulo(lineas, o = {}) {
  const maxw = o.maxw || W * 0.9;
  return lineas.reduce((a, ln) => { let tam = ln.tam || 92; const w = mide(ln.texto, tam, 900) + tam * 0.45; if (w > maxw) tam *= maxw / w; return a + tam * (ln.lh || 1.05); }, 0);
}
/** Un bocadillo con su cola hacia (tx, ty). */
export function bocadillo(str, x, y, tx, ty, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const tam = o.tam || 40, w = mide(str, tam, 800) + tam * 1.2, h = tam * 1.8;
  const a = Math.atan2(ty - y, tx - x), bx = Math.cos(a), by = Math.sin(a);
  const cola = P.poli([[bx * w * 0.2 - by * 16, by * h * 0.3 + bx * 16], [tx - x, ty - y], [bx * w * 0.2 + by * 16, by * h * 0.3 - bx * 16]]);
  return en(x, y, Math.max(0, p), o.rot || 0, el('path', { d: cola, fill: o.fondo || '#fff' }) + el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: o.fondo || '#fff' })
    + texto(str, 0, 2, { tam, color: o.tinta || PAL.anil, peso: 800 }));
}

// ------------------------------------------------------------------ flechas y cotas
/** Una flecha gruesa por esos puntos (2: recta; 3 o más: curva), que se dibuja con p de 0 a 1. o: { w, color, punta } */
export function flecha(pts, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const w = o.w || 26, color = o.color || PAL.amarillo;
  const d = pts.length === 2 ? `M${f2(pts[0][0])} ${f2(pts[0][1])}L${f2(pts[1][0])} ${f2(pts[1][1])}` : P.curva(pts, false);
  const n = pts.length, e = pts[n - 1], q = pts[n - 2], ang = Math.atan2(e[1] - q[1], e[0] - q[0]) * 180 / Math.PI;
  const hs = o.punta || w * 2.1;
  let s = el('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1',
    'stroke-dashoffset': f2(1 - limita(p / 0.85)), opacity: o.opacidad });
  if (p > 0.8) s += en(e[0], e[1], suave((p - 0.8) / 0.2), ang, el('path', { d: P.poli([[hs * 0.55, 0], [-hs * 0.5, -hs * 0.62], [-hs * 0.5, hs * 0.62]]), fill: color, 'stroke-linejoin': 'round', stroke: color, 'stroke-width': w * 0.3 }));
  return s;
}
/** Una cota entre dos puntos, con sus topes y una pastilla en medio (lx, ly la apartan del dibujo). */
export function cota(x1, y1, x2, y2, etiqueta, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const c = o.color || '#fff', mx = lerp(x1, x2, 0.5), my = lerp(y1, y2, 0.5), k = limita(p / 0.7);
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * 22, ny = Math.cos(a) * 22;
  const ax = lerp(mx, x1, k), ay = lerp(my, y1, k), bx = lerp(mx, x2, k), by = lerp(my, y2, k);
  let s = el('path', { d: `M${f2(ax)} ${f2(ay)}L${f2(bx)} ${f2(by)}M${f2(ax - nx)} ${f2(ay - ny)}L${f2(ax + nx)} ${f2(ay + ny)}M${f2(bx - nx)} ${f2(by - ny)}L${f2(bx + nx)} ${f2(by + ny)}`,
    stroke: c, 'stroke-width': o.w || 8, 'stroke-linecap': 'round', fill: 'none' });
  if (etiqueta) s += pastilla(etiqueta, mx + (o.lx || 0), my + (o.ly || 0), { p: salta(p, 0.55, 0.45), fondo: o.fondo || PAL.morado, tam: o.tam || 40 });
  return s;
}

// ------------------------------------------------------------------ la lupa
/** Una ventana redonda a un mundo ampliado: un aro, un palo que apunta a `desde` y dentro() dibujado con (0, 0) en el
    centro. o: { p, aro (color), fondo, desde: [x, y], w (ancho del aro) } */
export function lupa(cx, cy, r, dentro, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const id = uid('c'), aro = o.aro || PAL.amarillo, rw = o.w || 14;
  let s = '';
  if (o.desde) {
    const [fx, fy] = o.desde, a = Math.atan2(fy - cy, fx - cx), ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r;
    const k = suave(limita(p));
    s += el('path', { d: `M${f2(ex)} ${f2(ey)}L${f2(lerp(ex, fx, k))} ${f2(lerp(ey, fy, k))}`, stroke: aro, 'stroke-width': rw * 0.6, 'stroke-linecap': 'round' })
      + el('circle', { cx: fx, cy: fy, r: rw * 0.9 * k, fill: aro });
  }
  const sc = Math.max(0, p);
  s += g(el('clipPath', { id }, el('circle', { cx: 0, cy: 0, r })) + el('circle', { cx: 0, cy: 0, r: r + rw * 0.5 + 10, fill: '#000', opacity: 0.18, transform: 'translate(8 12)' })
    + g([el('circle', { cx: 0, cy: 0, r, fill: o.fondo || PAL.marino }), items(dentro)], { 'clip-path': `url(#${id})` })
    + el('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: aro, 'stroke-width': rw })
    + el('path', { d: `M${f2(-r * 0.62)} ${f2(-r * 0.3)}A${f2(r * 0.7)} ${f2(r * 0.7)} 0 0 1 ${f2(-r * 0.25)} ${f2(-r * 0.66)}`, stroke: '#fff', 'stroke-width': rw * 0.55, 'stroke-linecap': 'round', fill: 'none', opacity: 0.45 }),
  { transform: tf(cx, cy, sc) });
  return s;
}

// ------------------------------------------------------------------ las caras (en cualquier cosa)
/** Ojos y boca centrados en (x, y); s = escala (1 mide unos 100 de ancho). o: { animo: contenta | sonrie | o | seria |
    preocupada | chula | susto | dormida | aprieta, mira: [dx, dy] (-1..1), parpadeo: 0..1, mofletes: true, color, base } */
export function cara(x, y, s = 1, o = {}) {
  const tinta = o.color || PAL.tinta, animo = o.animo || 'contenta', lk = o.mira || [0, 0], bl = limita(o.parpadeo || 0);
  const ex = 30, ey = 0, er = animo === 'susto' ? 15 : 12, eh = (animo === 'susto' ? 21 : 17) * (1 - 0.9 * bl);
  let s2 = '';
  for (const sx of [-1, 1]) {
    const cx = sx * ex + lk[0] * 5, cy = ey + lk[1] * 4;
    s2 += el('ellipse', { cx, cy, rx: er, ry: Math.max(1.5, eh), fill: tinta });
    if (eh > 6) s2 += el('circle', { cx: cx + 4 + lk[0] * 2, cy: cy - eh * 0.45, r: er * 0.38, fill: '#fff' });
    if (animo === 'chula' || animo === 'dormida') s2 += el('rect', { x: cx - er - 3, y: cy - eh - 4, width: 2 * er + 6, height: eh + (animo === 'dormida' ? 6 : 2), fill: o.base || '#fff' })
      + el('path', { d: `M${f2(cx - er - 2)} ${f2(cy + (animo === 'dormida' ? 2 : -2))}H${f2(cx + er + 2)}`, stroke: tinta, 'stroke-width': 5, 'stroke-linecap': 'round' });
    if (animo === 'preocupada') s2 += el('path', { d: `M${f2(cx - 13 * sx)} ${f2(cy - 30)}L${f2(cx + 11 * sx)} ${f2(cy - 22)}`, stroke: tinta, 'stroke-width': 6, 'stroke-linecap': 'round' });
    if (animo === 'aprieta') s2 += el('path', { d: `M${f2(cx - 14 * sx)} ${f2(cy - 30)}L${f2(cx + 12 * sx)} ${f2(cy - 20)}`, stroke: tinta, 'stroke-width': 6, 'stroke-linecap': 'round' });
    if (animo === 'susto') s2 += el('path', { d: `M${f2(cx - 12 * sx)} ${f2(cy - 34)}Q${f2(cx)} ${f2(cy - 44)} ${f2(cx + 12 * sx)} ${f2(cy - 36)}`, stroke: tinta, 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' });
  }
  if (o.mofletes !== false) s2 += el('ellipse', { cx: -46, cy: 22, rx: 13, ry: 8, fill: '#ff6fa0', opacity: 0.45 }) + el('ellipse', { cx: 46, cy: 22, rx: 13, ry: 8, fill: '#ff6fa0', opacity: 0.45 });
  const my = 30 + lk[1] * 3, mx = lk[0] * 4;
  const bocas = {
    contenta: `M${mx - 14} ${my - 4}Q${mx} ${my + 14} ${mx + 14} ${my - 4}`,
    sonrie: `M${mx - 10} ${my - 2}Q${mx} ${my + 7} ${mx + 10} ${my - 2}`,
    seria: `M${mx - 9} ${my}H${mx + 9}`,
    preocupada: `M${mx - 12} ${my + 4}Q${mx - 6} ${my - 3} ${mx} ${my + 2}Q${mx + 6} ${my + 7} ${mx + 12} ${my}`,
    chula: `M${mx - 12} ${my}Q${mx + 2} ${my + 8} ${mx + 14} ${my - 6}`,
    dormida: `M${mx - 6} ${my}Q${mx} ${my + 4} ${mx + 6} ${my}`,
    aprieta: `M${mx - 13} ${my + 2}H${mx + 13}`,
  };
  if (animo === 'o' || animo === 'susto') s2 += el('ellipse', { cx: mx, cy: my + 4, rx: animo === 'susto' ? 11 : 8, ry: animo === 'susto' ? 14 : 10, fill: tinta });
  else s2 += el('path', { d: bocas[animo] || bocas.contenta, stroke: tinta, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' });
  return en(x, y, s, o.rot || 0, s2);
}

// ------------------------------------------------------------------ la naturaleza
/** Una nube esponjosa centrada en (x, y); s = escala (1 mide unos 420 de ancho). o: { color, cara, animo, mira, t, semilla, oscuro, brillo } */
export function nube(x, y, s = 1, o = {}) {
  const t = o.t || 0, R = azar(o.semilla || 11), base = o.color || PAL.nube;
  const bolas = o.bolas || [[-140, 30, 82], [-70, -30, 108], [35, -62, 122], [140, -5, 96], [195, 45, 64], [-205, 52, 56], [10, 40, 110]];
  let d = '';
  for (const [px, py, pr] of bolas) {
    const ph = R() * 6.28;
    d += P.circulo(px + 3 * Math.sin(t * 0.8 + ph), py + 3 * Math.cos(t * 0.6 + ph), pr * (1 + 0.025 * Math.sin(t * 1.1 + ph)));
  }
  d += P.rrect(-235, 20, 470, 92, 46);
  const cuerpo = mancha(d, base, { k: 34, h: 12, luz: -110, oscuro: o.oscuro || mezcla(base, PAL.violeta, 0.42), claro: '#ffffff' });
  let s2 = (o.brillo !== false ? brillo(0, 10, 330, '#ffffff', 0.18) : '') + cuerpo;
  if (o.cara) s2 += cara(10, 10, 1.15, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base });
  return en(x, y, s, o.rot || 0, s2);
}
/** Una gota de agua (punta arriba), la parte redonda en (x, y) con radio r. o: { color, cara, animo, mira } */
export function gota(x, y, r, o = {}) {
  const c = o.color || PAL.agua;
  let s = mancha(P.gota(x, y, r), c, { k: r * 0.28, h: r * 0.1, oscuro: tono(c, -0.25), claro: '#bff1ff' });
  s += el('ellipse', { cx: x - r * 0.42, cy: y - r * 0.38, rx: r * 0.14, ry: r * 0.24, fill: '#fff', opacity: 0.75, transform: `rotate(25 ${f2(x - r * 0.42)} ${f2(y - r * 0.38)})` });
  if (o.cara) s += cara(x, y + r * 0.05, r / 75, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: c });
  return s;
}
/** El sol con sus rayos y su brillo. o: { cara, animo, t, rayos (true) } */
export function sol(x, y, r, o = {}) {
  const t = o.t || 0;
  let s = brillo(x, y, r * 3.2, '#fff4a8', 0.55);
  if (o.rayos !== false) for (let i = 0; i < 12; i++) {
    const a = i * 30 + t * 8, ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180), l = r * (i % 2 ? 0.32 : 0.45);
    s += el('path', { d: `M${f2(x + ca * r * 1.3)} ${f2(y + sa * r * 1.3)}L${f2(x + ca * (r * 1.3 + l))} ${f2(y + sa * (r * 1.3 + l))}`, stroke: PAL.amarillo, 'stroke-width': r * 0.13, 'stroke-linecap': 'round' });
  }
  s += circulo(x, y, r, PAL.amarillo, { oscuro: PAL.ambar, claro: '#fff6b8' });
  if (o.cara) s += cara(x, y + r * 0.08, r / 95, { animo: o.animo || 'contenta', mira: o.mira, base: PAL.amarillo });
  return s;
}
/** Colinas de lejos a cerca desde la altura y, de lado a lado. o: { colores, semilla, arboles, paso } */
export function colinas(y, o = {}) {
  const cols = o.colores || ['#7fd6a0', '#3dbb78', '#1f9a62'], R = azar(o.semilla || 5);
  let s = '';
  cols.forEach((c, li) => {
    const yy = y + li * (o.paso || 70), pts = [];
    for (let x = -1100; x <= 2200; x += 220) pts.push([x, yy - 40 * R() - (li === 0 ? 30 : 0) + 25 * Math.sin(x * 0.004 + li)]);
    const d = P.curva(pts, false) + `L2200 ${yy + 3000}L-1100 ${yy + 3000}Z`;
    s += mancha(d, c, { k: 0, h: 10, luz: -95, claro: tono(c, 0.35) });
    if (o.arboles !== false && li < cols.length - 1) for (let k = 0; k < 9; k++) {
      const tx = -900 + R() * 2900, ty = yy + 30 + R() * 30, ts = 0.6 + R() * 0.6;
      s += arbol(tx, ty, ts, tono(c, -0.35));
    }
  });
  return s;
}
/** Un árbol de piruleta de pie en (x, y). */
export const arbol = (x, y, s = 1, c = '#167a52') => en(x, y, s, 0, el('rect', { x: -5, y: -40, width: 10, height: 42, rx: 5, fill: tono(c, -0.3) }) + mancha(P.elipse(0, -70, 30, 42), c, { k: 10, h: 4 }));
/** El mar desde el horizonte (y) hasta abajo: franjas de olas que se mueven y brillos. o: { t, colores, olas (n), espuma } */
export function mar(y, o = {}) {
  const t = o.t || 0, cols = o.colores || ['#7fd8ff', '#3db4f2', '#1e8fe0', '#1670cf', '#1257b5'], n = cols.length;
  let s = el('rect', { x: -1100, y, width: 3300, height: 4000, fill: cols[0] });
  for (let i = 0; i < n; i++) {
    const yy = y + 18 + i * i * 34 + i * 30, amp = 6 + i * 5, lw = 150 + i * 90, ph = t * (0.8 + i * 0.35) + i * 1.7;
    let d = `M-1100 ${f2(yy)}`;
    for (let x = -1100; x <= 2200; x += 30) d += `L${x} ${f2(yy + amp * Math.sin((x / lw) * 2 * Math.PI + ph))}`;
    d += `L2200 ${yy + 4000}L-1100 ${yy + 4000}Z`;
    s += el('path', { d, fill: cols[i] });
    if (o.espuma !== false && i > 0) {
      let e = `M-1100 ${f2(yy)}`;
      for (let x = -1100; x <= 2200; x += 30) e += `L${x} ${f2(yy + amp * Math.sin((x / lw) * 2 * Math.PI + ph))}`;
      s += el('path', { d: e, stroke: '#e8fbff', 'stroke-width': 3 + i * 1.6, fill: 'none', opacity: 0.55, 'stroke-dasharray': `${40 + i * 30} ${60 + i * 40}`, 'stroke-dashoffset': f2(-t * 40 * (1 + i)) });
    }
  }
  const R = azar(o.semilla || 13);
  for (let i = 0; i < 26; i++) {
    const x = -300 + R() * 1700, yy = y + 20 + R() * 500, ph = R() * 6.28, a = 0.5 + 0.5 * Math.sin(t * 3 + ph);
    s += el('path', { d: `M${f2(x - 14)} ${f2(yy)}H${f2(x + 14)}`, stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: f2(0.6 * a) });
  }
  return s;
}

// ------------------------------------------------------------------ objetos de casa
/** Un vaso de vidrio de los de toda la vida, de pie con la base en (x, y) y alto h: paredes que se abren un poco hacia
    arriba, culo grueso de vidrio, borde redondo y reflejos. o: { nivel (0..1, el agua), agua (color), t, cara, animo,
    mira, ondas (0..1: el agua se mueve), burbujas, opacidad } */
export function vaso(x, y, h, o = {}) {
  const t = o.t || 0, w0 = h * 0.54, w1 = h * 0.68, base = h * 0.1, nivel = limita(o.nivel !== undefined ? o.nivel : 0.8);
  const A = (k) => lerp(w0, w1, k) / 2;                 // el medio ancho a la altura k (0 abajo, 1 arriba)
  const yk = (k) => y - h * k;
  const ag = o.agua || '#5cc8ff', id = uid('v'), idc = uid('c');
  const cuerpo = P.poli([[x - w1 / 2, y - h], [x + w1 / 2, y - h], [x + w0 / 2, y - 10], [x + w0 / 2 - 10, y], [x - w0 / 2 + 10, y], [x - w0 / 2, y - 10]]);
  let s = sombra(x, y + 6, w0 * 0.8, 0.25);
  // el vidrio, apenas teñido
  s += el('path', { d: cuerpo, fill: '#ffffff', opacity: 0.16 });
  // el agua: desde el culo de vidrio hasta su nivel, con la superficie que se mueve
  if (nivel > 0) {
    const kb = base / h, kn = kb + (1 - kb - 0.04) * nivel, ond = (o.ondas || 0) * 10;
    const yn = yk(kn), an = A(kn) - 7;
    let sup = '';
    for (let i = 0; i <= 16; i++) { const u = i / 16, xx = x - an + 2 * an * u; sup += `${i ? 'L' : 'M'}${f2(xx)} ${f2(yn + ond * Math.sin(u * 9 + t * 7) * Math.sin(u * Math.PI))}`; }
    const agua = sup + `L${f2(x + A(kb) - 7)} ${f2(yk(kb))}L${f2(x - A(kb) + 7)} ${f2(yk(kb))}Z`;
    s += el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, el('stop', { offset: 0, 'stop-color': tono(ag, 0.25) }) + el('stop', { offset: 1, 'stop-color': tono(ag, -0.22) }));
    s += el('path', { d: agua, fill: `url(#${id})`, opacity: 0.92 });
    // la superficie, vista un poco desde arriba
    s += el('ellipse', { cx: x, cy: yn, rx: an, ry: an * 0.16, fill: tono(ag, 0.45), opacity: 0.95 });
    s += el('ellipse', { cx: x - an * 0.2, cy: yn - an * 0.02, rx: an * 0.55, ry: an * 0.06, fill: '#ffffff', opacity: 0.5 });
    // burbujas pequeñas que suben
    if (o.burbujas !== false) {
      const R = azar(o.semilla || 21);
      s += el('clipPath', { id: idc }, el('path', { d: agua }));
      let b = '';
      for (let i = 0; i < 9; i++) {
        const bx = x - an * 0.8 + R() * an * 1.6, sp = 60 + 80 * R(), alto = yk(kb) - yn, by = yk(kb) - ((R() * alto + sp * t) % alto);
        b += el('circle', { cx: bx + 4 * Math.sin(t * 3 + i), cy: by, r: 3 + 5 * R(), fill: 'none', stroke: '#ffffff', 'stroke-width': 3, opacity: 0.55 });
      }
      s += g(b, { 'clip-path': `url(#${idc})` });
    }
  }
  // el culo grueso de vidrio
  s += el('path', { d: P.poli([[x - A(0) + 3, y - 12], [x + A(0) - 3, y - 12], [x + A(base / h) - 4, y - base], [x - A(base / h) + 4, y - base]]), fill: '#e9fbff', opacity: 0.55 });
  s += el('ellipse', { cx: x, cy: y - base, rx: A(base / h) - 4, ry: (A(base / h) - 4) * 0.14, fill: '#ffffff', opacity: 0.5 });
  // las paredes y el borde
  s += el('path', { d: cuerpo, fill: 'none', stroke: '#ffffff', 'stroke-width': 10, 'stroke-linejoin': 'round', opacity: 0.9 });
  s += el('path', { d: `M${f2(x - A(0.9) + 26)} ${f2(yk(0.9))}L${f2(x - A(0.18) + 22)} ${f2(yk(0.18))}`, stroke: '#ffffff', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: 0.55 });
  s += el('path', { d: `M${f2(x + A(0.85) - 24)} ${f2(yk(0.85))}L${f2(x + A(0.6) - 22)} ${f2(yk(0.6))}`, stroke: '#ffffff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.4 });
  s += el('ellipse', { cx: x, cy: y - h, rx: w1 / 2, ry: w1 * 0.075, fill: 'none', stroke: '#ffffff', 'stroke-width': 9, opacity: 0.95 });
  if (o.cara) s += cara(x, yk(Math.min(0.45, 0.2 + nivel * 0.35)), h / 520, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: ag });
  return o.opacidad !== undefined && o.opacidad < 1 ? g(s, { opacity: o.opacidad }) : s;
}
/** Una molécula de agua: el oxígeno rojo y sus dos hidrógenos blancos a 104,5°. (x, y) el oxígeno; s escala (1: el
    oxígeno de 22 de radio); ang en radianes; o: { cara, animo, oxigeno, hidrogeno } */
export function molecula(x, y, s = 1, ang = 0, o = {}) {
  const ro = 22 * s, rh = 14 * s, d = 25 * s, med = 52.25 * Math.PI / 180;
  const co = o.oxigeno || PAL.oxigeno, ch = o.hidrogeno || '#f4f7ff';
  let out = '';
  for (const sg of [-1, 1]) {
    const a = ang + Math.PI / 2 + sg * med, hx = x + Math.cos(a) * d, hy = y + Math.sin(a) * d;
    out += el('circle', { cx: hx, cy: hy, r: rh, fill: tono(ch, -0.12) }) + el('circle', { cx: hx - rh * 0.12, cy: hy - rh * 0.14, r: rh * 0.82, fill: ch })
      + el('circle', { cx: hx - rh * 0.35, cy: hy - rh * 0.38, r: rh * 0.25, fill: '#fff', opacity: 0.9 });
  }
  out += el('circle', { cx: x, cy: y, r: ro, fill: tono(co, -0.2) }) + el('circle', { cx: x - ro * 0.1, cy: y - ro * 0.12, r: ro * 0.84, fill: co })
    + el('circle', { cx: x - ro * 0.38, cy: y - ro * 0.4, r: ro * 0.24, fill: '#fff', opacity: 0.7 });
  if (o.cara) out += cara(x, y - ro * 0.05, ro / 60, { animo: o.animo || 'contenta', mira: o.mira, base: co, mofletes: false });
  return out;
}
/** Muchas moléculas de agua moviéndose dentro de [x, y, w, h] (baratas: cientos por fotograma). */
export function moleculas(n, cajaP, t, o = {}) {
  const R = azar(o.semilla || 17), [x0, y0, w, h] = cajaP; let out = '';
  for (let i = 0; i < n; i++) {
    const bx = R() * w, by = R() * h, ph = R() * 6.28, sp = 14 + 26 * R(), s = (o.s || 1) * (0.8 + 0.4 * R());
    const x = x0 + ((bx + sp * Math.sin(t * 1.7 + ph) * 1.2) % w + w) % w, y = y0 + ((by + sp * Math.cos(t * 1.3 + ph)) % h + h) % h;
    out += molecula(x, y, s, t * (1 + R()) + ph);
  }
  return o.opacidad !== undefined ? g(out, { opacity: o.opacidad }) : out;
}

/** Una columna llena de moléculas de agua (un dibujo que se repite: barato a cualquier alto) que sube despacio: lo
    que no cabe en la pantalla. Base en (x, base), ancho y alto; arriba, redonda. */
export function columna(x, base, ancho, alto, t) {
  const id = uid('p'), idc = uid('c'), tile = 150;
  let m = '';
  [[38, 40, 0.3], [112, 70, 2.1], [70, 118, 4.0], [20, 128, 1.2], [128, 140, 5.2]].forEach(([mx, my, a]) => { m += molecula(mx, my, 0.95, a); });
  const top = base - alto;
  return el('pattern', { id, width: tile, height: tile, patternUnits: 'userSpaceOnUse', patternTransform: `translate(${f2(x - ancho / 2)} ${f2((-t * 60) % tile)})` }, m)
    + el('clipPath', { id: idc }, el('path', { d: P.rrect(x - ancho / 2, top, ancho, alto + 40, ancho / 2) }))
    + el('rect', { x: x - ancho / 2, y: top, width: ancho, height: alto + 40, fill: '#1d4fb0', opacity: 0.55, 'clip-path': `url(#${idc})` })
    + el('rect', { x: x - ancho / 2, y: top, width: ancho, height: alto + 40, fill: `url(#${id})`, 'clip-path': `url(#${idc})` });
}

/** Una jarra de agua de vidrio, de las de mesa: cuerpo recto un poco más ancho abajo, pico a la izquierda y asa gruesa a
    la derecha. (x, y) el centro de la base; h el alto; o: { inclina (grados; negativo, vuelca hacia el pico), nivel
    (0..1, el agua dentro, que se queda horizontal aunque se incline), agua, t } */
export function jarra(x, y, h, o = {}) {
  const w = h * 0.62, inc = o.inclina || 0, ag = o.agua || '#5cc8ff', id = uid('c');
  const cuerpo = `M${f2(-w / 2 + 14)} 0Q${f2(-w / 2)} 0 ${f2(-w / 2)} -14L${f2(-w / 2 + w * 0.05)} ${f2(-h * 0.84)}Q${f2(-w / 2 + w * 0.02)} ${f2(-h * 0.93)} ${f2(-w / 2 - w * 0.14)} ${f2(-h * 1.0)}`
    + `L${f2(w / 2 - w * 0.02)} ${f2(-h * 0.99)}L${f2(w / 2)} -14Q${f2(w / 2)} 0 ${f2(w / 2 - 14)} 0Z`;
  let s = '';
  // el agua: una superficie horizontal en el mundo (girada al revés que la jarra), recortada por el cuerpo
  if ((o.nivel || 0) > 0) {
    const yl = -h * 0.06 - h * 0.86 * limita(o.nivel);
    s += el('clipPath', { id }, el('path', { d: cuerpo }));
    s += g(g(el('rect', { x: -h * 3, y: 0, width: h * 6, height: h * 4, fill: ag, opacity: 0.85 }) + el('rect', { x: -h * 3, y: 0, width: h * 6, height: 10, fill: tono(ag, 0.5) }),
      { transform: `translate(${f2(-w * 0.2)} ${f2(yl)}) rotate(${f2(-inc)})` }), { 'clip-path': `url(#${id})` });
  }
  s += el('path', { d: cuerpo, fill: '#ffffff', opacity: 0.14 });
  s += el('path', { d: `M${f2(w / 2 - 6)} ${f2(-h * 0.8)}C${f2(w / 2 + w * 0.42)} ${f2(-h * 0.84)} ${f2(w / 2 + w * 0.4)} ${f2(-h * 0.26)} ${f2(w / 2 - 6)} ${f2(-h * 0.24)}`,
    stroke: '#ffffff', 'stroke-width': w * 0.11, fill: 'none', 'stroke-linecap': 'round', opacity: 0.85 });
  s += el('path', { d: cuerpo, fill: 'none', stroke: '#ffffff', 'stroke-width': 10, 'stroke-linejoin': 'round', opacity: 0.95 });
  s += el('path', { d: `M${f2(-w / 2 + 26)} ${f2(-h * 0.78)}L${f2(-w / 2 + 22)} ${f2(-h * 0.14)}`, stroke: '#ffffff', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0.5 });
  s += el('ellipse', { cx: 0, cy: -12, rx: w / 2 - 12, ry: 10, fill: '#ffffff', opacity: 0.35 });
  return en(x, y, 1, inc, s);
}
/** Dónde está el pico de la jarra(x, y, h, { inclina }) en el mundo: de ahí sale el chorro. */
export function picoJarra(x, y, h, inclina = 0) {
  const w = h * 0.62, px = -w / 2 - w * 0.14, py = -h, a = inclina * Math.PI / 180;
  return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
}
/** Un chorro de agua de (x0, y0) a (x1, y1), cayendo en curva; ancho w; t mueve sus brillos. */
export function chorro(x0, y0, x1, y1, w = 30, t = 0, o = {}) {
  const ag = o.agua || '#5cc8ff', mx = lerp(x0, x1, 0.25), my = Math.min(y0, y1) - 30;
  const d = `M${f2(x0)} ${f2(y0)}Q${f2(mx)} ${f2(my)} ${f2(x1)} ${f2(y1)}`;
  return el('path', { d, stroke: tono(ag, -0.15), 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round' })
    + el('path', { d, stroke: ag, 'stroke-width': w * 0.7, fill: 'none', 'stroke-linecap': 'round' })
    + el('path', { d, stroke: '#e8fbff', 'stroke-width': w * 0.22, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': '50 40', 'stroke-dashoffset': f2(-t * 900), opacity: 0.85 });
}

// ------------------------------------------------------------------ personas (genéricas, nunca alguien de verdad)
/** Una persona de pie con los pies en (x, y); s = escala (1 mide unos 430).
    o: { piel, pelo, peinado (corto | melena | moño | rizos | nada), camiseta, pantalon, zapatos, animo, mira, parpadeo,
         brazos: [[hombro, codo], [hombro, codo]] en grados (0 colgando, 90 en cruz, 180 arriba), inclina, lleva: fn(hx, hy), espejo } */
export function persona(x, y, s = 1, o = {}) {
  const piel = o.piel || PAL.piel, camiseta = o.camiseta || PAL.cielo, pantalon = o.pantalon || PAL.anil, zapatos = o.zapatos || PAL.tinta, pelo = o.pelo || PAL.pelo;
  const brazos = o.brazos || [[12, 6], [12, 6]];
  let s2 = sombra(0, 0, 95, 0.2);
  for (const sx of [-1, 1]) {
    s2 += mancha(P.rrect(sx * 30 - 21, -170, 42, 168, 21), pantalon, { k: 10, h: 4 });
    s2 += mancha(P.elipse(sx * 34 + sx * 6, -6, 34, 16), zapatos, { k: 6, h: 3, claro: tono(zapatos, 0.25) });
  }
  s2 += mancha(P.curva([[-62, -330], [0, -342], [62, -330], [70, -250], [62, -160], [0, -150], [-62, -160], [-70, -250]], true, 0.9), camiseta, { k: 18, h: 7 });
  const brazo = (sx, a) => {
    const hom = [sx * 56, -318], [a1, a2] = a, r1 = (a1 * sx) * Math.PI / 180, r2 = ((a1 + a2) * sx) * Math.PI / 180;
    const co = [hom[0] + Math.sin(r1) * 82, hom[1] + Math.cos(r1) * 82], ma = [co[0] + Math.sin(r2) * 78, co[1] + Math.cos(r2) * 78];
    return { d: `M${f2(hom[0])} ${f2(hom[1])}L${f2(co[0])} ${f2(co[1])}L${f2(ma[0])} ${f2(ma[1])}`, mano: ma };
  };
  const A = [brazo(-1, brazos[0]), brazo(1, brazos[1])];
  for (const a of A) {
    s2 += el('path', { d: a.d, stroke: tono(camiseta, -0.12), 'stroke-width': 40, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
    s2 += circulo(a.mano[0], a.mano[1], 19, piel, { k: 5, h: 2 });
  }
  s2 += mancha(P.rrect(-17, -372, 34, 40, 10), tono(piel, -0.12), { k: 0, h: 0 });
  const hy = -432;
  s2 += circulo(0, hy, 66, piel, { k: 14, h: 5 });
  const pe = o.peinado || 'corto';
  if (pe === 'corto') s2 += mancha(P.curva([[-68, hy + 4], [-62, hy - 48], [-20, hy - 74], [34, hy - 72], [68, hy - 34], [70, hy - 2], [52, hy - 30], [10, hy - 40], [-34, hy - 30], [-52, hy - 8]]), pelo, { k: 10, h: 5 });
  if (pe === 'melena') s2 += mancha(P.curva([[-76, hy + 46], [-74, hy - 40], [-30, hy - 76], [30, hy - 76], [74, hy - 40], [76, hy + 46], [56, hy + 40], [52, hy - 26], [-52, hy - 26], [-56, hy + 40]]), pelo, { k: 10, h: 5 });
  if (pe === 'moño') s2 += circulo(0, hy - 82, 32, pelo, { k: 8, h: 3 }) + mancha(P.curva([[-68, hy + 2], [-60, hy - 50], [0, hy - 72], [60, hy - 50], [68, hy + 2], [46, hy - 30], [-46, hy - 30]]), pelo, { k: 10, h: 5 });
  if (pe === 'rizos') { let d = ''; for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; d += P.circulo(Math.cos(a) * 60, hy + Math.sin(a) * 56 - 6, 24); } s2 += mancha(d, pelo, { k: 8, h: 4 }); }
  s2 += cara(0, hy + 8, 0.82, { animo: o.animo || 'sonrie', mira: o.mira, parpadeo: o.parpadeo, base: piel });
  if (o.lleva) s2 += o.lleva(A[1].mano[0], A[1].mano[1], A[0].mano[0], A[0].mano[1]);
  return en(x, y, s, o.inclina || 0, o.espejo ? g(s2, { transform: 'scale(-1 1)' }) : s2);
}

// ------------------------------------------------------------------ aparatos para comparar y medir
/** Una balanza: el pie en (x, y), el brazo inclinado tilt grados (+: baja la derecha). izq(px, py) y der(px, py)
    dibujan lo que va en cada plato (py, el suelo del plato). o: { s, color, brazo } */
export function balanza(x, y, tilt, izq, der, o = {}) {
  const s = o.s || 1, span = o.brazo || 330, c = o.color || '#ffcf4a', poste = 560;
  const a = tilt * Math.PI / 180, top = [0, -poste];
  const fin = (sx) => [top[0] + sx * span * Math.cos(a), top[1] + sx * span * Math.sin(a)];
  const L = fin(-1), R2 = fin(1), cae = 190;
  let b = sombra(0, 8, 200, 0.22);
  b += mancha(P.rrect(-150, -40, 300, 48, 24), tono(c, -0.15), { k: 10, h: 4 });
  b += mancha(P.rrect(-22, -poste, 44, poste - 20, 18), c, { k: 10, h: 4 });
  for (const e of [L, R2]) b += el('path', { d: `M${f2(e[0])} ${f2(e[1])}L${f2(e[0] - 120)} ${f2(e[1] + cae)}M${f2(e[0])} ${f2(e[1])}L${f2(e[0] + 120)} ${f2(e[1] + cae)}`, stroke: tono(c, -0.35), 'stroke-width': 6 });
  b += el('path', { d: `M${f2(L[0])} ${f2(L[1])}L${f2(R2[0])} ${f2(R2[1])}`, stroke: c, 'stroke-width': 30, 'stroke-linecap': 'round' });
  b += circulo(0, -poste, 30, tono(c, -0.08), { k: 8, h: 3 });
  for (const [e, fn] of [[L, izq], [R2, der]]) {
    const px = e[0], py = e[1] + cae;
    b += fn ? fn(px, py - 4) : '';
    b += mancha(`M${f2(px - 150)} ${f2(py - 6)}Q${f2(px)} ${f2(py + 80)} ${f2(px + 150)} ${f2(py - 6)}Z`, c, { k: 14, h: 4 });
  }
  return en(x, y, s, 0, b);
}
/** Un cubo isométrico transparente; (x, y) la esquina de abajo y delante; a el lado. o: { color, rejilla, rp (0..1), alfa, borde, p } */
export function cubo(x, y, a, o = {}) {
  const c = o.color || '#ffffff', p = o.p !== undefined ? o.p : 1, al = o.alfa !== undefined ? o.alfa : 0.16;
  if (p <= 0) return '';
  const cx = a * 0.866, cy = a * 0.5, pt = (i, j, k) => [x + (i - j) * cx, y - (i + j) * cy - k * a];
  const cara4 = (q, fill, op) => el('path', { d: P.poli(q), fill, opacity: op * p });
  let s = cara4([pt(0, 0, 0), pt(1, 0, 0), pt(1, 0, 1), pt(0, 0, 1)], c, al * 0.9) + cara4([pt(0, 0, 0), pt(0, 1, 0), pt(0, 1, 1), pt(0, 0, 1)], c, al * 0.6)
    + cara4([pt(0, 0, 1), pt(1, 0, 1), pt(1, 1, 1), pt(0, 1, 1)], c, al * 1.3);
  const ar = (u, v) => `M${f2(u[0])} ${f2(u[1])}L${f2(v[0])} ${f2(v[1])}`;
  if (o.rejilla && (o.rp || 0) > 0) {
    const n = o.rejilla, rp = limita(o.rp); let d = '';
    for (let k = 1; k < n; k++) {
      const f = k / n;
      if (rp * n >= k - 1) d += ar(pt(f, 0, 0), pt(f, 0, 1)) + ar(pt(0, 0, f), pt(1, 0, f)) + ar(pt(0, f, 0), pt(0, f, 1)) + ar(pt(0, 0, f), pt(0, 1, f)) + ar(pt(f, 0, 1), pt(f, 1, 1)) + ar(pt(0, f, 1), pt(1, f, 1));
    }
    s += el('path', { d, stroke: c, 'stroke-width': 2, opacity: 0.55 * p, fill: 'none' });
  }
  const E = [[pt(0, 0, 0), pt(1, 0, 0)], [pt(0, 0, 0), pt(0, 1, 0)], [pt(0, 0, 0), pt(0, 0, 1)], [pt(1, 0, 0), pt(1, 0, 1)], [pt(0, 1, 0), pt(0, 1, 1)],
    [pt(0, 0, 1), pt(1, 0, 1)], [pt(0, 0, 1), pt(0, 1, 1)], [pt(1, 0, 1), pt(1, 1, 1)], [pt(0, 1, 1), pt(1, 1, 1)]];
  s += el('path', { d: E.map(([u, v]) => ar(u, v)).join(''), stroke: c, 'stroke-width': o.borde || 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': f2(1 - p) });
  return s;
}
/** Una regla horizontal, el extremo izquierdo en (x, y), largo l con n marcas. */
export function regla(x, y, l, n = 10, o = {}) {
  const c = o.color || PAL.ambar;
  let s = mancha(P.rrect(x, y - 40, l, 80, 10), c, { k: 10, h: 4 }), d = '';
  for (let i = 0; i <= n * 2; i++) { const xx = x + 20 + (l - 40) * i / (n * 2); d += `M${f2(xx)} ${f2(y - 40)}v${i % 2 ? 22 : 40}`; }
  return s + el('path', { d, stroke: tono(c, -0.45), 'stroke-width': 5 });
}
/** Un cronómetro en (x, y), radio r, con la aguja en `seg`. */
export function cronometro(x, y, r, seg, o = {}) {
  const a = seg * 6 * Math.PI / 180;
  return caja(x - r * 0.18, y - r * 1.32, r * 0.36, r * 0.3, 6, PAL.coral) + circulo(x, y, r, o.color || PAL.coral)
    + el('circle', { cx: x, cy: y, r: r * 0.8, fill: '#fff' })
    + el('path', { d: Array.from({ length: 12 }, (_, i) => { const b = i * Math.PI / 6; return `M${f2(x + Math.sin(b) * r * 0.68)} ${f2(y - Math.cos(b) * r * 0.68)}L${f2(x + Math.sin(b) * r * 0.76)} ${f2(y - Math.cos(b) * r * 0.76)}`; }).join(''), stroke: PAL.tinta, 'stroke-width': 5 })
    + el('path', { d: `M${f2(x)} ${f2(y)}L${f2(x + Math.sin(a) * r * 0.62)} ${f2(y - Math.cos(a) * r * 0.62)}`, stroke: PAL.coral, 'stroke-width': 8, 'stroke-linecap': 'round' })
    + el('circle', { cx: x, cy: y, r: 9, fill: PAL.tinta });
}

// ------------------------------------------------------------------ la cámara y el cuadro
export const cam = (x, y, z = 1, r = 0) => ({ x, y, z, r });
/** Una cámara que va de a = [x, y, zoom(, giro)] a b durante el plano (lt de 0 a T), suave. Todo plano empuja o deriva. */
export function deriva(lt, T, a, b, e = curva.seno) {
  const k = e(T > 0 ? lt / T : 1);
  return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: a[2] * Math.pow(b[2] / a[2], k), r: lerp(a[3] || 0, b[3] || 0, k) };
}
/** De una cámara a otra con k de 0 a 1 (el zoom, en escala de multiplicar). */
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** Una sacudida que empieza en t0 (algo pesado que cae). */
export const sacude = (c, t, t0, amt = 14) => t < t0 ? c : Object.assign({}, c, { x: c.x + amt * Math.sin((t - t0) * 71) * Math.exp(-(t - t0) * 7), y: c.y + amt * Math.cos((t - t0) * 53) * Math.exp(-(t - t0) * 7) });
const camTf = (c) => `translate(${f2(W / 2)} ${f2(H / 2)}) rotate(${f2(c.r || 0)}) scale(${f2(c.z)}) translate(${f2(-c.x)} ${f2(-c.y)})`;
/** Dónde cae en la pantalla un punto del mundo con la cámara c (para poner al lado algo que sigue a una cosa). */
export const aPantalla = (c, x, y) => { const a = -(c.r || 0) * Math.PI / 180, dx = (x - c.x) * c.z, dy = (y - c.y) * c.z; return [W / 2 + dx * Math.cos(a) + dy * Math.sin(a), H / 2 - dx * Math.sin(a) + dy * Math.cos(a)]; };
export function fondo(f) {
  if (!f) f = FONDOS.cielo;
  if (typeof f === 'string') return el('rect', { x: 0, y: 0, width: W, height: H, fill: f });
  const id = uid('bg');
  return el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, f.map((c, i) => el('stop', { offset: f2(i / (f.length - 1)), 'stop-color': c })).join(''))
    + el('rect', { x: 0, y: 0, width: W, height: H, fill: `url(#${id})` });
}
/** El fotograma entero: el fondo, el mundo visto con la cámara c y lo de encima (en la pantalla, sin cámara). */
export function cuadro(c, mundo, encima, fondoF) {
  return fondo(fondoF) + g(mundo, { transform: camTf(c) }) + g(encima, {});
}

// ------------------------------------------------------------------ las transiciones entre planos (las usa main.js)
// tr del plano de ANTES: sin tr o 'cut', corte; 'sigue', sin cambio; las demás las dibuja la escena (un «barrido").
export const TRANSICIONES = { zoom: 0.4, deslizar: 0.42, lateral: 0.4, iris: 0.45, latigo: 0.3, salto: 0.3 };
export function transicion(tipo, antes, despues, k, focoP) {
  const e = curva.suave(k), fc = focoP || [W / 2, H / 2];
  switch (tipo) {
    case 'deslizar': return g(antes, { transform: `translate(0 ${f2(-H * e)})` }) + g(despues, { transform: `translate(0 ${f2(H * (1 - e))})` });
    case 'lateral': return g(antes, { transform: `translate(${f2(-W * e)} 0)` }) + g(despues, { transform: `translate(${f2(W * (1 - e))} 0)` });
    case 'latigo': {
      const id = uid('b'), b = 60 * Math.sin(Math.PI * k);
      return el('filter', { id, x: -0.2, y: -0.2, width: 1.4, height: 1.4 }, el('feGaussianBlur', { stdDeviation: `${f2(b)} 0` }))
        + g([g(antes, { transform: `translate(${f2(-W * e)} 0)` }), g(despues, { transform: `translate(${f2(W * (1 - e))} 0)` })], { filter: `url(#${id})` });
    }
    case 'zoom': {   // hacia el foco: lo de antes pasa de largo y se ha ido al 60 %; lo nuevo llega un poco grande y se asienta
      const s1 = 1 + 3.5 * curva.entra(k), s2 = 1.3 - 0.3 * curva.sale(k);
      const z = (s, inner, op) => g(inner, { transform: `translate(${f2(fc[0])} ${f2(fc[1])}) scale(${f2(s)}) translate(${f2(-fc[0])} ${f2(-fc[1])})`, opacity: f2(op) });
      return z(s2, despues, 1) + (k < 0.6 ? z(s1, antes, 1 - suave(k / 0.6)) : '');
    }
    case 'iris': { const id = uid('c'), r = Math.hypot(W, H) * curva.entra(k); return antes + el('clipPath', { id }, el('circle', { cx: fc[0], cy: fc[1], r })) + g(despues, { 'clip-path': `url(#${id})` }); }
    case 'salto': { const s = 0.6 + 0.4 * reboteSale(k, 1.6); return antes + g(despues, { transform: `translate(${f2(W / 2)} ${f2(H / 2)}) scale(${f2(s)}) translate(${f2(-W / 2)} ${f2(-H / 2)})`, opacity: f2(limita(k * 2.5)) }); }
    default: return despues;
  }
}
/** Un grano de película muy suave, quieto en la pantalla: evita las bandas en los degradados. */
export function grano() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), im = x.createImageData(256, 256), R = azar(99);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (R() - 0.5) * 90; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0);
  return c.toDataURL('image/png');
}
