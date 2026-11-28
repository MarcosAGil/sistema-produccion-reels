// texto.js: la letra del look (Nunito, gruesa, 800 y 900) y todo lo que lleva texto: el título grande que dice la frase
// 1, el rótulo al lado de la cosa con su línea, la pastilla, el cartel amarillo torcido, el bocadillo y el texto que se
// teclea. El texto grande lleva borde azul noche y una sombra corrida; nunca texto fino ni gris sobre un degradado.
import { W, el, en, f2, limita, lerp, P } from './formas.js';
import { PAL } from './paleta.js';
import { salta, suave } from './tiempo.js';

export const LETRA = "Nunito, 'Segoe UI', Arial, sans-serif";
/** La letra de máquina (terminales, código, lo que teclea un ordenador): JetBrains Mono 500. Solo para eso. */
export const LETRA_MONO = "'JetBrains Mono', 'Courier New', monospace";
/** Un número con sus puntos de miles, como se escribe en España: 1.000, 8.357.000. Con dec, decimales con coma. */
export const miles = (n, dec = 0) => {
  const [e, d] = Math.abs(n).toFixed(dec).split('.');
  return (n < 0 ? '-' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
};

const _cv = document.createElement('canvas').getContext('2d');
/** El ancho de un texto con la letra de verdad (para dejarle su hueco). */
export function mide(str, tam, peso = 900, mono = false) { _cv.font = mono ? `500 ${tam}px ${LETRA_MONO}` : `${peso} ${tam}px ${LETRA}`; return _cv.measureText(str).width; }

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Texto. o: { tam, peso, color, borde, bw (ancho del borde), ancla ('middle' | 'start' | 'end'), rot, mayus, opacidad, ls,
    mono: true (la letra de máquina, para terminales y código) } */
export function texto(str, x, y, o = {}) {
  const tam = o.tam || 60, s = o.mayus ? String(str).toUpperCase() : String(str);
  return el('text', { x, y, 'font-family': o.mono ? LETRA_MONO : LETRA, 'font-weight': o.mono ? 500 : (o.peso || 900), 'font-size': tam, fill: o.color || '#fff',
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
/** Una pastilla redondeada con letra blanca gruesa sobre un color fuerte. Con «\n», en dos líneas.
    o: { p, tam, fondo, tinta, sub (segunda línea, más grande), rot } */
export function pastilla(str, x, y, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const { inner } = medidasPastilla(str, o);
  return en(x, y, Math.max(0, p), o.rot || 0, inner);
}
/** El ancho y el alto de una pastilla (para colocarla sin pisar nada). */
export function medidasPastilla(str, o = {}) {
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
  const { w, h } = medidasPastilla(str, o);
  const dx = ax - x, dy = ay - y, sx = Math.abs(dx) > 1e-6 ? (w / 2) / Math.abs(dx) : Infinity, sy = Math.abs(dy) > 1e-6 ? (h / 2) / Math.abs(dy) : Infinity;
  const u = Math.min(1, Math.min(sx, sy)), bx = x + dx * u, by = y + dy * u;
  const ex = lerp(bx, ax, k), ey = lerp(by, ay, k);
  let s = el('path', { d: `M${f2(bx)} ${f2(by)}L${f2(ex)} ${f2(ey)}`, stroke: '#1b1340', 'stroke-width': 11, 'stroke-linecap': 'round', opacity: 0.18, transform: 'translate(3 5)' })
    + el('path', { d: `M${f2(bx)} ${f2(by)}L${f2(ex)} ${f2(ey)}`, stroke: linea, 'stroke-width': 7, 'stroke-linecap': 'round' });
  if (k >= 1) s += el('circle', { cx: ax, cy: ay, r: 13, fill: linea }) + el('circle', { cx: ax, cy: ay, r: 6, fill: o.fondo || PAL.morado });
  s += o.cartel ? cartel(str, x, y, Object.assign({}, o, { p })) : pastilla(str, x, y, Object.assign({}, o, { p }));
  return s;
}
/** El título del primer plano: líneas gruesas blancas con borde oscuro, que saltan una detrás de otra.
    lineas: [{ texto, tam, color, dice (el segundo de cada palabra: cada una da un saltito cuando se oye) }];
    o: { t0, escalon (s entre líneas), maxw, rot, borde } */
export function titulo(lineas, x, y, t, o = {}) {
  let yy = y, s = '';
  const maxw = o.maxw || W * 0.9;
  lineas.forEach((ln, i) => {
    let tam = ln.tam || 92;
    const w = mide(ln.texto, tam, 900) + tam * 0.45;
    if (w > maxw) tam *= maxw / w;
    const t0 = ln.t0 !== undefined ? ln.t0 : (o.t0 || 0) + i * (o.escalon || 0.12);
    const p = salta(t, t0, 0.45);
    if (p > 0) {
      const estilo = { tam, color: ln.color || '#fff', borde: ln.borde || o.borde || PAL.marino, bw: tam * 0.2, peso: 900 };
      const pinta = (str, px) => texto(str, px + 5, 8, Object.assign({}, estilo, { color: o.borde || PAL.marino, opacidad: 0.35 })) + texto(str, px, 0, estilo);
      if (!ln.dice) s += en(x, yy + tam * 0.5, p, o.rot || 0, pinta(ln.texto, 0));
      else {
        const pal = ln.texto.split(' '), an = pal.map((q) => mide(q, tam, 900)), hueco = mide(' ', tam, 900) * 1.1;
        let px = -(an.reduce((a, b) => a + b, 0) + hueco * (pal.length - 1)) / 2, dentro = '';
        pal.forEach((q, j) => {
          const u = limita((t - (ln.dice[j] !== undefined ? ln.dice[j] : 1e9)) / 0.32), b = Math.sin(Math.PI * u);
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
/** Las líneas del título a partir de las palabras de la frase 1 de la voz (v.frase(1).palabras): parte en líneas de
    como mucho `letras` letras y pone en grande y amarillo la palabra clave. o: { clave, letras, tam, tamClave } */
export function lineasDeFrase(palabras, o = {}) {
  const letras = o.letras || 16, clave = (o.clave || '').toLowerCase(), out = [];
  let cur = [];
  const cierra = () => { if (cur.length) out.push(cur); cur = []; };
  for (const w of palabras) {
    const esClave = clave && w.texto.toLowerCase().replace(/[.,;:!?¿¡]/g, '') === clave;
    if (esClave) { cierra(); out.push([w]); continue; }
    if (cur.length && [...cur, w].map((x) => x.texto).join(' ').length > letras) cierra();
    cur.push(w);
  }
  cierra();
  return out.map((ws) => {
    const grande = ws.length === 1 && clave && ws[0].texto.toLowerCase().replace(/[.,;:!?¿¡]/g, '') === clave;
    return { texto: grande ? ws[0].texto.toUpperCase().replace(/[.,;:]$/, '') : ws.map((x) => x.texto).join(' '), tam: grande ? (o.tamClave || 120) : (o.tam || 64), color: grande ? PAL.amarillo : undefined, dice: ws.map((x) => x.inicio) };
  });
}
/** Un bocadillo redondo con su cola hacia (tx, ty). o: { p, tam, fondo, tinta } */
export function bocadillo(str, x, y, tx, ty, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const tam = o.tam || 40, w = mide(str, tam, 800) + tam * 1.2, h = tam * 1.8;
  const a = Math.atan2(ty - y, tx - x), bx = Math.cos(a), by = Math.sin(a);
  const cola = P.poli([[bx * w * 0.2 - by * 16, by * h * 0.3 + bx * 16], [tx - x, ty - y], [bx * w * 0.2 + by * 16, by * h * 0.3 - bx * 16]]);
  return en(x, y, Math.max(0, p), o.rot || 0, el('path', { d: cola, fill: o.fondo || '#fff' }) + el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: o.fondo || '#fff' })
    + texto(str, 0, 2, { tam, color: o.tinta || PAL.anil, peso: 800 }));
}
/** Lo que se lleva tecleado de str en el segundo t, desde t0, a cps letras por segundo, con su cursor parpadeando. */
export function teclea(str, t, t0, cps = 18) {
  const n = Math.max(0, Math.min(str.length, Math.floor((t - t0) * cps)));
  const cursor = n < str.length || Math.floor(t * 2.5) % 2 === 0 ? '|' : ' ';
  return t < t0 ? '' : str.slice(0, n) + cursor;
}
