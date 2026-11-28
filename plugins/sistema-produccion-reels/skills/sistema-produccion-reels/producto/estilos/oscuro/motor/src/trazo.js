// trazo.js: el lápiz del look oscuro. La paleta, los filtros de tinta y las formas base con las que se dibuja todo lo
// demás (figuras, cosas, interfaz, rótulos, fondos). Cada forma es un relleno plano gris, una línea de tinta temblona y,
// encima, un trazo fino de construcción un poco desplazado, como un boceto a lápiz repasado.
//
// Lleva código adaptado con licencia MIT (estilos/oscuro/LICENCIA-dark-story-reels.txt).
//
// Unidades: cada dibujo mide 1024 × 1536 (2:3); la cámara saca de él el encuadre 9:16. y crece hacia abajo.
// Todo devuelve texto SVG: un dibujo es escena(parte, parte, ...), y las partes se suman como texto.

// la paleta: tinta, nueve grises y UN color, el rojo. El rojo marca lo importante de cada plano (y solo eso).
export const C = {
  tinta: "#151515", oscuro: "#2f2f2f", fondo: "#4d4d4d", medio: "#6f6f6f", tela: "#8a8a8a", sombra: "#9e9e9e",
  claro: "#a9a9a9", piel: "#c9c9c9", palido: "#dadada", blanco: "#efefef",
  acento: "#d01818", acentoClaro: "#ff8a7a", acentoPapel: "#f3d4d0",
};
// la letra de los rótulos y las cifras (Open Sans 800, la de los subtítulos; motor/fonts/)
export const LETRA = "Lapiz, 'Open Sans', sans-serif";

let uid = 0;
export const id = (p) => p + (++uid);
export const f = (n) => (Math.round(n * 10) / 10).toString();

// los filtros: rough tiembla poco (la tinta), rough2 más (el trazo de construcción), glow es el brillo del rojo,
// halo una luz difusa y vin el degradado de la viñeta (luz.js)
const DEFS = `<defs>
  <filter id="rough" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000">
    <feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="2" seed="4" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="rough2" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000">
    <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="11" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="G" yChannelSelector="R"/></filter>
  <filter id="roughT" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="glow" x="-200%" y="-200%" width="500%" height="500%">
    <feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="halo" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="22"/></filter>
  <radialGradient id="vin" cx="50%" cy="45%" r="70%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="1"/></radialGradient>
</defs>`;

/* ---------- las formas base ---------- */
// o: { relleno, grosor (4), color (tinta), opacidad, boceto (true: el trazo de construcción), sx, sy,
//      dibuja (0..1: la línea se va dibujando sola y el relleno aparece al final) }
export function trazo(d, o = {}) {
  const w = (o.grosor == null ? 4 : o.grosor) * 1.3, st = o.color || C.tinta;
  const dib = o.dibuja == null ? null : Math.max(0, Math.min(1, o.dibuja));
  const fill = o.relleno || "none", fop = dib == null ? 1 : Math.max(0, (dib - 0.7) / 0.3);
  const dash = dib == null ? "" : ` pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - dib).toFixed(4)}"`;
  let s = "";
  if (fill !== "none" && dib != null) s += `<path d="${d}" fill="${fill}" stroke="none" opacity="${fop.toFixed(3)}" filter="url(#rough)"/>`;
  s += `<path d="${d}" fill="${dib == null ? fill : "none"}" stroke="${w ? st : "none"}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash} filter="url(#rough)"${o.opacidad != null ? ` opacity="${o.opacidad}"` : ""}/>`;
  if (w && o.boceto !== false)
    s += `<path d="${d}" fill="none" stroke="${st}" stroke-width="${Math.max(1.4, w * 0.42)}" stroke-linecap="round" opacity="0.75"${dash} filter="url(#rough2)" transform="translate(${o.sx || 4},${o.sy || -3})"/>`;
  return s;
}
// una raya que se pasa un poco de los dos extremos, como una línea rápida a lápiz
export function linea(x1, y1, x2, y2, o = {}) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, e = o.pasa == null ? 6 : o.pasa;
  const ux = dx / L * e, uy = dy / L * e;
  return trazo(`M${f(x1 - ux)},${f(y1 - uy)} L${f(x2 + ux)},${f(y2 + uy)}`, Object.assign({ grosor: 3.5 }, o));
}
export const elipseD = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 1,0 ${f(cx + rx)},${f(cy)} A${f(rx)},${f(ry)} 0 1,0 ${f(cx - rx)},${f(cy)} Z`;
export const elipse = (cx, cy, rx, ry, o = {}) => trazo(elipseD(cx, cy, rx, ry), o);
export const rectD = (x, y, w, h) => `M${f(x)},${f(y)} L${f(x + w)},${f(y)} L${f(x + w)},${f(y + h)} L${f(x)},${f(y + h)} Z`;
export const rect = (x, y, w, h, o = {}) => trazo(rectD(x, y, w, h), o);
// un rectángulo con las esquinas redondeadas (r): pantallas, tarjetas, botones
export function redondoD(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return `M${f(x + r)},${f(y)} L${f(x + w - r)},${f(y)} Q${f(x + w)},${f(y)} ${f(x + w)},${f(y + r)} L${f(x + w)},${f(y + h - r)} Q${f(x + w)},${f(y + h)} ${f(x + w - r)},${f(y + h)} L${f(x + r)},${f(y + h)} Q${f(x)},${f(y + h)} ${f(x)},${f(y + h - r)} L${f(x)},${f(y + r)} Q${f(x)},${f(y)} ${f(x + r)},${f(y)} Z`;
}
export const redondo = (x, y, w, h, r, o = {}) => trazo(redondoD(x, y, w, h, r), o);
export const poligonoD = (pts, cerrado = true) => "M" + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" L") + (cerrado ? " Z" : "");
export const poligono = (pts, o = {}, cerrado = true) => trazo(poligonoD(pts, cerrado), o);
// una línea suave por unos puntos (Catmull-Rom pasado a Bézier); cerrado: la forma se cierra
export function curvaD(pts, cerrado = false) {
  const P = cerrado ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${f(P[1][0])},${f(P[1][1])}`;
  for (let i = 1; i < P.length - 2; i++) {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], [x2, y2] = P[i + 1], [x3, y3] = P[i + 2];
    d += ` C${f(x1 + (x2 - x0) / 6)},${f(y1 + (y2 - y0) / 6)} ${f(x2 - (x3 - x1) / 6)},${f(y2 - (y3 - y1) / 6)} ${f(x2)},${f(y2)}`;
  }
  return d + (cerrado ? " Z" : "");
}
export const curva = (pts, o = {}, cerrado = false) => trazo(curvaD(pts, cerrado), o);
// la sombra plana de dibujo animado: la parte de la forma que no tapa una copia movida (dx, dy). La luz viene siempre
// de arriba a la izquierda: dx, dy negativos (-40, -18) dejan la sombra abajo a la derecha.
export function sombreado(d, relleno, dx = -40, dy = -18, o = {}) {
  const m = id("m");
  return trazo(d, { relleno, grosor: 0 }) +
    `<mask id="${m}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${f(dx)},${f(dy)})"/></mask>` +
    `<path d="${d}" fill="${o.sombra || C.sombra}" mask="url(#${m})"${o.opacidadSombra != null ? ` opacity="${o.opacidadSombra}"` : ""}/>` +
    trazo(d, { grosor: o.grosor == null ? 4.4 : o.grosor, dibuja: o.dibuja });
}
export const grupo = (dentro, t = "") => `<g${t ? ` transform="${t}"` : ""}>${dentro}</g>`;
// colocar algo dibujado alrededor de (0, 0): en (x, y), girado rot grados, a escala s (espejo: da la vuelta)
export const poner = (dentro, o = {}) => grupo(dentro, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f((o.s || 1) * (o.espejo ? -1 : 1))},${f(o.s || 1)})`);
// recortar lo de dentro a una forma (d)
export function recorta(d, dentro) { const c = id("clip"); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${dentro}</g>`; }
// rayitas paralelas: sombra a mano, rubor, textura de una cara de un objeto
export function rayado(x, y, largo, n, hueco, ang = -60, o = {}) {
  const a = ang * Math.PI / 180;
  let s = "";
  for (let i = 0; i < n; i++) {
    const cx = x + i * hueco, cy = y;
    s += linea(cx - Math.cos(a) * largo / 2, cy - Math.sin(a) * largo / 2, cx + Math.cos(a) * largo / 2, cy + Math.sin(a) * largo / 2, Object.assign({ grosor: 2.6, pasa: 0, boceto: false }, o));
  }
  return s;
}
// una gota (sudor, lágrima, agua)
export function gota(x, y, s = 1, o = {}) {
  return trazo(`M${f(x)},${f(y - 22 * s)} C${f(x + 4 * s)},${f(y - 8 * s)} ${f(x + 12 * s)},${f(y)} ${f(x + 11 * s)},${f(y + 8 * s)} C${f(x + 10 * s)},${f(y + 16 * s)} ${f(x - 10 * s)},${f(y + 16 * s)} ${f(x - 11 * s)},${f(y + 8 * s)} C${f(x - 12 * s)},${f(y)} ${f(x - 4 * s)},${f(y - 8 * s)} ${f(x)},${f(y - 22 * s)} Z`,
    Object.assign({ relleno: C.blanco, grosor: 2.6 }, o));
}
// rayas de movimiento: n rayas de largo `largo` en el ángulo `ang` (grados), separadas `hueco`
export function rayas(x, y, largo, ang, n = 3, hueco = 30, color) {
  const a = ang * Math.PI / 180;
  let s = "";
  for (let i = 0; i < n; i++) {
    const ox = -Math.sin(a) * hueco * (i - (n - 1) / 2), oy = Math.cos(a) * hueco * (i - (n - 1) / 2);
    s += linea(x + ox, y + oy, x + ox + Math.cos(a) * largo, y + oy + Math.sin(a) * largo, { grosor: 4, pasa: 0, boceto: false, color: color || C.tinta });
  }
  return s;
}

// azar con semilla: azar("nombre") da una función que devuelve siempre la misma serie de números entre 0 y 1
export function azar(sem) {
  let h = 2166136261; for (const c of String(sem)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = (h >>> 0) || 1;
  return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 100000) / 100000; };
}

// un dibujo entero: junta las partes y pone los filtros. Siempre la llamada de fuera.
export function escena(...partes) { uid = 0; return DEFS + partes.join(""); }
