// interfaz.js: pantallas y aplicaciones dibujadas en el look (nunca una marca ni una app de verdad). Ventana con su barra
// (siempre clara), consola o terminal (oscura, con letra de máquina), botón que se pulsa, líneas de texto de relleno,
// cursor con su clic, barra de progreso, aviso que entra, interruptor, carpeta y foto en miniatura.
// Todo redondo, grueso y de colores vivos, como el resto del look; sirve dentro de movil() y portatil() o suelto, grande.
import { el, g, en, f2, uid, limita, lerp, P } from './formas.js';
import { PAL, tono } from './paleta.js';
import { mancha, caja } from './materiales.js';
import { suave } from './tiempo.js';
import { texto, mide, teclea } from './texto.js';
import { marca } from './senales.js';
import { cara } from './caras.js';

/** Una ventana: tarjeta blanca redondeada con su barra de color arriba (tres puntos y un título) y dentro(w, h) dibujado
    con (0, 0) debajo de la barra. (x, y) la esquina de arriba a la izquierda. o: { p, titulo, color (de la barra), fondo, tam } */
export function ventana(x, y, w, h, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const bar = o.barra || Math.max(54, h * 0.11), c = o.color || PAL.morado, id = uid('c'), r = Math.min(34, w * 0.06);
  let s = el('rect', { x: 10, y: 16, width: w, height: h, rx: r, fill: '#1b1340', opacity: 0.2 });
  s += el('clipPath', { id }, el('path', { d: P.rrect(0, 0, w, h, r) }));
  s += g([el('rect', { x: 0, y: 0, width: w, height: h, fill: o.fondo || '#ffffff' }), el('rect', { x: 0, y: 0, width: w, height: bar, fill: c }),
    el('rect', { x: 0, y: bar - 6, width: w, height: 6, fill: tono(c, -0.2) }),
    [0, 1, 2].map((i) => el('circle', { cx: bar * 0.5 + i * bar * 0.42, cy: bar / 2, r: bar * 0.13, fill: '#ffffff', opacity: 0.85 })),
    o.titulo ? texto(o.titulo, w / 2, bar / 2 + 2, { tam: o.tam || bar * 0.46, peso: 800 }) : '',
    g(typeof o.dentro === 'function' ? o.dentro(w, h - bar) : (o.dentro || ''), { transform: `translate(0 ${f2(bar)})` })], { 'clip-path': `url(#${id})` });
  const k = 0.85 + 0.15 * p;
  return g(s, { transform: `translate(${f2(x + w / 2)} ${f2(y + h / 2)}) scale(${f2(k)}) translate(${f2(-w / 2)} ${f2(-h / 2)})`, opacity: f2(limita(p * 2)) });
}
/** Un botón: pastilla de color con su canto más oscuro debajo; pulsa (0..1) lo hunde. (x, y) el centro. o: { p, tam, fondo, tinta, pulsa, ancho } */
export function boton(str, x, y, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const tam = o.tam || 48, w = o.ancho || mide(str, tam, 900) + tam * 1.6, h = tam * 1.9, c = o.fondo || PAL.verde, hunde = (o.pulsa || 0) * h * 0.1, canto = h * 0.12;
  let s = el('rect', { x: -w / 2 + 6, y: -h / 2 + canto + 10, width: w, height: h, rx: h / 2, fill: '#1b1340', opacity: 0.18 });
  s += el('rect', { x: -w / 2, y: -h / 2 + canto, width: w, height: h, rx: h / 2, fill: tono(c, -0.3) });
  s += mancha(P.rrect(-w / 2, -h / 2 + hunde, w, h, h / 2), c, { k: h * 0.1, h: h * 0.05 });
  s += texto(str, 0, hunde + 2, { tam, color: o.tinta || '#ffffff', peso: 900 });
  return en(x, y, Math.max(0, p), 0, s);
}
/** n líneas de texto de relleno (barras redondas grises), la primera más gruesa; se escriben con p de 0 a 1.
    (x, y) la esquina de arriba a la izquierda. o: { p, color, alto (28), paso (54), largos: [0..1, ...], primera (color) } */
export function lineas(x, y, w, n, o = {}) {
  const p = o.p !== undefined ? o.p : 1, alto = o.alto || 28, paso = o.paso || alto * 1.9, largos = o.largos || [0.62, 1, 0.92, 0.75, 0.96, 0.55];
  let s = '';
  for (let i = 0; i < n; i++) {
    const k = limita(p * n - i), l = w * largos[i % largos.length] * k;
    if (l <= 1) continue;
    s += el('rect', { x, y: y + i * paso, width: Math.max(alto, l), height: i === 0 ? alto * 1.25 : alto, rx: alto / 2, fill: i === 0 ? (o.primera || PAL.tinta) : (o.color || '#d9d4f0'), opacity: i === 0 ? 0.85 : 1 });
  }
  return s;
}
/** El cursor del ratón, con la punta en (x, y); clic (0..1, avance desde el clic) hace la onda. o: { tam, color, clic, mano: true (la mano que señala) } */
export function cursor(x, y, o = {}) {
  const s0 = (o.tam || 90) / 100, k = o.clic || 0;
  let s = '';
  if (k > 0 && k < 1) s += el('circle', { cx: x, cy: y, r: 20 + 90 * suave(k), fill: 'none', stroke: o.onda || PAL.amarillo, 'stroke-width': 14 * (1 - k), opacity: 1 - k });
  const hunde = k > 0 && k < 0.4 ? 0.88 : 1;
  const d = 'M0 0L0 74L18 58L32 92L48 85L34 52L58 52Z';
  return s + en(x, y, s0 * hunde, -8, el('path', { d, fill: '#1b1340', opacity: 0.2, transform: 'translate(5 8)' }) + el('path', { d, fill: o.color || '#ffffff', stroke: PAL.tinta, 'stroke-width': 7, 'stroke-linejoin': 'round' }));
}
/** Una barra de progreso redonda: (x, y) la esquina de arriba a la izquierda, ancho w, lleno k (0..1). o: { alto, color, fondo, etiqueta: true (el % al lado) } */
export function progreso(x, y, w, k, o = {}) {
  const h = o.alto || 46, c = o.color || PAL.verde, kk = limita(k);
  let s = el('rect', { x, y, width: w, height: h, rx: h / 2, fill: o.fondo || '#ffffff', opacity: o.fondo ? 1 : 0.35 });
  if (kk > 0) s += mancha(P.rrect(x, y, Math.max(h, w * kk), h, h / 2), c, { k: h * 0.2, h: h * 0.1 });
  if (o.etiqueta) s += texto(`${Math.round(kk * 100)} %`, x + w + 24, y + h / 2 + 2, { tam: h * 1.1, ancla: 'start', borde: PAL.marino });
  return s;
}
/** Un aviso que entra desde arriba: tarjeta blanca con una marca redonda a la izquierda y dos líneas de texto.
    (x, y) el centro. o: { p, ancho (760), icono (tipo de marca: si, alerta, euro...), sub, color } */
export function aviso(str, x, y, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const w = o.ancho || 760, h = o.sub ? 170 : 130, ty = -60 * (1 - limita(p));
  let s = el('rect', { x: -w / 2 + 8, y: -h / 2 + 12, width: w, height: h, rx: 40, fill: '#1b1340', opacity: 0.2 })
    + el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 40, fill: '#ffffff' });
  s += marca(o.icono || 'alerta', -w / 2 + h * 0.5, 0, h * 0.3, { color: o.color });
  s += texto(str, -w / 2 + h * 0.95, o.sub ? -h * 0.17 : 2, { tam: 46, ancla: 'start', color: PAL.tinta, peso: 900 });
  if (o.sub) s += texto(o.sub, -w / 2 + h * 0.95, h * 0.2, { tam: 36, ancla: 'start', color: PAL.grisOscuro, peso: 800 });
  return g(s, { transform: `translate(${f2(x)} ${f2(y + ty)})`, opacity: f2(limita(p * 1.5)) });
}
/** Un interruptor redondo: (x, y) el centro, ancho w; k (0..1) de apagado a encendido. o: { color } */
export function interruptor(x, y, w, k, o = {}) {
  const h = w * 0.55, kk = suave(limita(k)), c = o.color || PAL.verde;
  return el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, fill: '#cfc9e8' })
    + el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, fill: c, opacity: f2(kk) })
    + el('circle', { cx: x - w / 2 + h / 2 + (w - h) * kk + 3, cy: y + 5, r: h * 0.4, fill: '#1b1340', opacity: 0.2 })
    + el('circle', { cx: x - w / 2 + h / 2 + (w - h) * kk, cy: y, r: h * 0.4, fill: '#ffffff' });
}

/** Una consola (un terminal, una línea de órdenes): ventana oscura con su barra, letra de máquina, el indicador «>» de
    color y lo que se teclea. (x, y) la esquina de arriba a la izquierda. lineas: [{ texto, color, indicador (true: lleva
    «>»), t0 (si se teclea: desde ese segundo), cps (letras por segundo) }]. o: { p, t, tam (44), fondo (#15104a), barra
    (color), titulo, indicador ('>'), colorIndicador (PAL.lima), cursor (true: el cursor de bloque parpadea al final) }
    F.ventana es siempre clara: para un terminal, esta. */
export function consola(x, y, w, h, lineas, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const tam = o.tam || 44, t = o.t || 0, bar = Math.max(50, tam * 1.3), r = Math.min(30, w * 0.05), id = uid('c'), ind = o.indicador || '>';
  const anchoLetra = mide('M', tam, 500, true), paso = tam * 1.5;
  let s = el('rect', { x: 10, y: 16, width: w, height: h, rx: r, fill: '#1b1340', opacity: 0.25 });
  const dentro = [el('rect', { x: 0, y: 0, width: w, height: h, fill: o.fondo || '#15104a' }), el('rect', { x: 0, y: 0, width: w, height: bar, fill: o.barra || '#2a1f8f' }),
    [PAL.coral, PAL.ambar, PAL.verde].map((c, i) => el('circle', { cx: bar * 0.55 + i * bar * 0.5, cy: bar / 2, r: bar * 0.15, fill: c })),
    o.titulo ? texto(o.titulo, w / 2, bar / 2 + 2, { tam: bar * 0.42, mono: true, color: '#c4b5ff' }) : ''];
  let yy = bar + paso * 0.85, ultima = null;
  for (const ln of lineas) {
    if (ln.t0 !== undefined && t < ln.t0) break;
    const str = ln.t0 !== undefined ? teclea(ln.texto, t, ln.t0, ln.cps || 16).replace(/[| ]$/, '') : ln.texto;
    let xx = tam * 0.8;
    if (ln.indicador !== undefined ? ln.indicador : !ln.color) { dentro.push(texto(ind, xx, yy, { tam, mono: true, color: o.colorIndicador || PAL.lima, ancla: 'start' })); xx += anchoLetra * 1.6; }
    dentro.push(texto(str, xx, yy, { tam, mono: true, color: ln.color || '#ffffff', ancla: 'start' }));
    ultima = { x: xx + mide(str, tam, 500, true), y: yy };
    yy += paso;
  }
  if (o.cursor !== false && ultima && Math.floor(t * 2.5) % 2 === 0) dentro.push(el('rect', { x: ultima.x + 6, y: ultima.y - tam * 0.55, width: anchoLetra * 0.9, height: tam * 1.1, fill: o.colorIndicador || PAL.lima, opacity: 0.9 }));
  s += el('clipPath', { id }, el('path', { d: P.rrect(0, 0, w, h, r) })) + g(dentro, { 'clip-path': `url(#${id})` });
  const k = 0.85 + 0.15 * p;
  return g(s, { transform: `translate(${f2(x + w / 2)} ${f2(y + h / 2)}) scale(${f2(k)}) translate(${f2(-w / 2)} ${f2(-h / 2)})`, opacity: f2(limita(p * 2)) });
}

/** Una carpeta de archivos: centro (x, y), ancho w. o: { p, color (PAL.ambar), abre (0..1: la tapa de delante se baja
    para que entre algo), nombre (debajo, 44 o más), cara, animo, mira, parpadeo }. Lo que entra se dibuja ENTRE
    carpeta(..., { parte: 'atras' }) y carpeta(..., { parte: 'delante' }); sin parte, entera. */
export function carpeta(x, y, w, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const c = o.color || PAL.ambar, h = w * 0.74, ab = o.abre || 0, parte = o.parte;
  let s = '';
  if (parte !== 'delante') {
    s += el('rect', { x: -w / 2 + 8, y: -h / 2 + 14, width: w, height: h, rx: w * 0.08, fill: '#1b1340', opacity: 0.18 });
    s += mancha(P.rrect(-w / 2, -h / 2 - w * 0.08, w * 0.42, w * 0.2, w * 0.05), tono(c, -0.12), { k: 0, h: 4 });
    s += el('path', { d: P.rrect(-w / 2, -h / 2, w, h, w * 0.08), fill: tono(c, -0.2) });
    s += el('rect', { x: -w * 0.4, y: -h / 2 + w * 0.05, width: w * 0.8, height: h * 0.5, rx: 8, fill: '#ffffff', opacity: 0.9 });
  }
  if (parte !== 'atras') {
    const yt = -h / 2 + h * 0.22 + ab * h * 0.25;
    s += mancha(P.poli([[-w / 2, yt], [w / 2, yt], [w / 2 - w * 0.02, h / 2], [-w / 2 + w * 0.02, h / 2]]), c, { k: w * 0.08, h: w * 0.03 });
    if (o.cara) s += cara(0, (yt + h / 2) / 2 + 4, w / 300, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: c });
    if (o.nombre) s += texto(o.nombre, 0, h / 2 + Math.max(44, w * 0.16) * 0.85, { tam: Math.max(44, w * 0.16), borde: PAL.marino });
  }
  return en(x, y, Math.max(0, p), o.rot || 0, s);
}

/** Una foto en miniatura (la de una galería, la que se ordena): centro (x, y), w × h, con un paisaje sencillo dentro.
    o: { p, cielo, monte, sol (true), marco (blanco), rot, variante (0..3: cambia los colores) } */
export function foto(x, y, w, h, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const v = (o.variante || 0) % 4, cielos = ['#7fd0ff', '#ffb38a', '#c4b5ff', '#9ff0c2'], montes = [PAL.verde, PAL.coral, PAL.morado, PAL.turquesa];
  const b = Math.max(8, w * 0.07), iw = w - 2 * b, ih = h - 2 * b, id = uid('c');
  let s = el('rect', { x: -w / 2 + 6, y: -h / 2 + 10, width: w, height: h, rx: w * 0.06, fill: '#1b1340', opacity: 0.2 });
  s += el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: w * 0.06, fill: o.marco || '#ffffff' });
  s += el('clipPath', { id }, el('rect', { x: -iw / 2, y: -ih / 2, width: iw, height: ih, rx: w * 0.03 }));
  s += g([el('rect', { x: -iw / 2, y: -ih / 2, width: iw, height: ih, fill: o.cielo || cielos[v] }),
    o.sol !== false ? el('circle', { cx: iw * 0.22, cy: -ih * 0.2, r: iw * 0.12, fill: PAL.amarillo }) : '',
    el('path', { d: P.poli([[-iw / 2 - 4, ih / 2], [-iw * 0.15, -ih * 0.05], [iw * 0.12, ih * 0.22], [iw * 0.3, ih * 0.02], [iw / 2 + 4, ih / 2]]), fill: o.monte || montes[v] })], { 'clip-path': `url(#${id})` });
  return en(x, y, Math.max(0, p), o.rot || 0, s);
}
