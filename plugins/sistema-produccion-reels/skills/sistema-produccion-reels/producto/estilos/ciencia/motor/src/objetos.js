// objetos.js: cosas de casa muy comunes, hechas con las formas base. No son de ningún tema: son el modelo de cómo se
// dibuja un objeto en este look (forma reconocible, relleno con su lado oscuro, borde de luz, sombra en el suelo, y cara
// si hace falta). Mesa, moneda, pila de monedas, bombilla, planta, tabla de madera, mueble con baldas y silla.
import { el, g, en, f2, P } from './formas.js';
import { PAL, tono } from './paleta.js';
import { mancha, circulo, caja, vidrio, volumen } from './materiales.js';
import { brillo, sombra, rayos } from './luz.js';
import { texto } from './texto.js';
import { cara } from './caras.js';

/** Una mesa vista de frente y un poco desde arriba: el tablero arriba en y (la superficie), de x - w/2 a x + w/2; patas
    hasta y + alto. o: { color, alto (300), fondo (la profundidad del tablero: 90) } */
export function mesa(x, y, w, o = {}) {
  const c = o.color || PAL.madera, alto = o.alto || 300, prof = o.fondo || 90, x0 = x - w / 2;
  let s = sombra(x, y + alto + 4, w * 0.55, 0.22);
  for (const px of [x0 + 34, x0 + w - 70]) s += mancha(P.rrect(px, y + 20, 36, alto - 20, 10), tono(c, -0.2), { k: 8, h: 3 });
  s += el('path', { d: P.poli([[x0 - 10, y], [x0 + prof * 0.5, y - prof * 0.55], [x0 + w + prof * 0.5 - 20, y - prof * 0.55], [x0 + w + 10, y]]), fill: tono(c, 0.28) });
  s += mancha(P.rrect(x0 - 14, y - 4, w + 28, 38, 12), c, { k: 10, h: 4 });
  return s;
}
/** Una moneda de frente en (x, y), radio r: dorada, con su canto, su aro y un símbolo. o: { simbolo ('€'), color, cara,
    animo, mira, gira (0..1: de frente a de canto; entre 0,3 y 0,7 casi no se ve: para una que cae, mejor tumbada),
    tumbada (0..1: la moneda se echa hacia atrás y se ve desde arriba, con su canto grueso abajo: la que cae en
    perspectiva o la que está en la mesa) } */
export function moneda(x, y, r, o = {}) {
  const c = o.color || PAL.oro;
  if (o.tumbada) {
    const k = Math.max(0, Math.min(1, o.tumbada)), ry = r * (1 - 0.68 * k), canto = r * (0.08 + 0.16 * k);
    let s = el('ellipse', { cx: x + 5, cy: y + ry * 0.3 + canto + 8, rx: r, ry, fill: '#1b1340', opacity: 0.16 });
    s += el('path', { d: `M${f2(x - r)} ${f2(y)}V${f2(y + canto)}A${f2(r)} ${f2(ry)} 0 0 0 ${f2(x + r)} ${f2(y + canto)}V${f2(y)}Z`, fill: tono(c, -0.3) });
    for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; s += el('path', { d: `M${f2(x - r * Math.cos(a))} ${f2(y + ry * Math.sin(a))}v${f2(canto)}`, stroke: tono(c, -0.42), 'stroke-width': Math.max(3, r * 0.025), opacity: 0.6 }); }
    s += mancha(P.elipse(x, y, r, ry), c, { k: ry * 0.16, h: ry * 0.08, claro: '#fff4b0' });
    s += el('ellipse', { cx: x, cy: y, rx: r * 0.76, ry: ry * 0.76, fill: 'none', stroke: tono(c, -0.18), 'stroke-width': r * 0.06 });
    s += g(texto(o.simbolo || '€', 0, r * 0.04, { tam: r * 0.95, color: tono(c, -0.28) }), { transform: `translate(${f2(x)} ${f2(y)}) scale(1 ${f2(ry / r)})` });
    return s;
  }
  const gira = Math.abs(Math.cos((o.gira || 0) * Math.PI)), rx = Math.max(r * 0.12, r * gira);
  let s = el('ellipse', { cx: x + 5, cy: y + r * 0.16 + 6, rx, ry: r, fill: '#1b1340', opacity: 0.18 });
  s += el('ellipse', { cx: x + r * 0.1 * (1 - gira) + 3, cy: y + r * 0.1, rx, ry: r, fill: tono(c, -0.3) });
  s += mancha(P.elipse(x, y, rx, r), c, { k: r * 0.16, h: r * 0.07, claro: '#fff4b0' });
  if (gira > 0.35) {
    s += el('ellipse', { cx: x, cy: y, rx: rx * 0.76, ry: r * 0.76, fill: 'none', stroke: tono(c, -0.18), 'stroke-width': r * 0.06 });
    if (o.cara) s += cara(x, y - r * 0.05, (r / 85) * gira, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: c, mofletes: true });
    else s += g(texto(o.simbolo || '€', 0, r * 0.04, { tam: r * 0.95, color: tono(c, -0.28) }), { transform: `translate(${f2(x)} ${f2(y)}) scale(${f2(gira)} 1)` });
  }
  return s;
}
/** Una pila de n monedas vistas de lado, la de abajo apoyada en (x, y); r el radio. o: { color, desorden (0..1), p (0..1: cuántas han caído) } */
export function monedas(x, y, r, n, o = {}) {
  const c = o.color || PAL.oro, alto = r * 0.22, m = Math.round(n * (o.p !== undefined ? o.p : 1));
  let s = sombra(x, y + 4, r * 1.2, 0.22);
  for (let i = 0; i < m; i++) {
    const dx = (o.desorden || 0.15) * r * Math.sin(i * 2.4), yy = y - i * alto;
    s += el('path', { d: `M${f2(x + dx - r)} ${f2(yy - alto)}V${f2(yy)}A${f2(r)} ${f2(r * 0.32)} 0 0 0 ${f2(x + dx + r)} ${f2(yy)}V${f2(yy - alto)}Z`, fill: tono(c, -0.22) });
    s += el('path', { d: `M${f2(x + dx - r)} ${f2(yy - alto * 0.45)}A${f2(r)} ${f2(r * 0.32)} 0 0 0 ${f2(x + dx + r)} ${f2(yy - alto * 0.45)}`, stroke: tono(c, -0.36), 'stroke-width': 3, fill: 'none' });
    s += el('ellipse', { cx: x + dx, cy: yy - alto, rx: r, ry: r * 0.32, fill: c }) + el('ellipse', { cx: x + dx, cy: yy - alto, rx: r * 0.72, ry: r * 0.22, fill: 'none', stroke: tono(c, -0.15), 'stroke-width': 4 });
  }
  return s;
}
/** Una bombilla con el casquillo abajo en (x, y); h el alto. o: { luz (0..1: encendida), t, cara, animo } */
export function bombilla(x, y, h, o = {}) {
  const r = h * 0.36, cy = y - h + r, luz = o.luz || 0, t = o.t || 0;
  let s = '';
  if (luz > 0) s += rayos(x, cy, r * 1.2, r * 3.4, 12, PAL.amarillo, t * 12, 0.4 * luz) + brillo(x, cy, r * 3, '#fff6a0', 0.7 * luz);
  const d = `M${f2(x - r * 0.42)} ${f2(y - h * 0.24)}C${f2(x - r * 0.5)} ${f2(cy + r * 0.6)} ${f2(x - r)} ${f2(cy + r * 0.4)} ${f2(x - r)} ${f2(cy)}A${f2(r)} ${f2(r)} 0 1 1 ${f2(x + r)} ${f2(cy)}C${f2(x + r)} ${f2(cy + r * 0.4)} ${f2(x + r * 0.5)} ${f2(cy + r * 0.6)} ${f2(x + r * 0.42)} ${f2(y - h * 0.24)}Z`;
  if (luz > 0) s += el('path', { d, fill: PAL.amarillo, opacity: 0.85 * luz });
  s += vidrio(d, { reflejo: [[x - r * 0.62, cy - r * 0.1], [x - r * 0.35, cy - r * 0.6]] });
  s += el('path', { d: `M${f2(x - r * 0.2)} ${f2(y - h * 0.25)}V${f2(cy + r * 0.2)}L${f2(x)} ${f2(cy - r * 0.05)}L${f2(x + r * 0.2)} ${f2(cy + r * 0.2)}V${f2(y - h * 0.25)}`, stroke: luz > 0.5 ? '#ffffff' : PAL.grisOscuro, 'stroke-width': 5, fill: 'none', 'stroke-linejoin': 'round' });
  for (let i = 0; i < 3; i++) s += caja(x - r * 0.46, y - h * 0.25 + i * h * 0.075, r * 0.92, h * 0.07, h * 0.03, PAL.metal, { k: 4, h: 2 });
  s += caja(x - r * 0.26, y - h * 0.03, r * 0.52, h * 0.05, h * 0.025, PAL.grisOscuro, { k: 3, h: 1 });
  if (o.cara) s += cara(x, cy + r * 0.1, r / 95, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: luz > 0.5 ? PAL.amarillo : '#d9ecff' });
  return s;
}
/** Una planta en su maceta, la maceta apoyada en (x, y); h el alto total. o: { maceta (color), hojas (color), t (se mece), cara, animo } */
export function planta(x, y, h, o = {}) {
  const t = o.t || 0, mc = o.maceta || PAL.coral, hc = o.hojas || PAL.verde, mh = h * 0.34, mw = h * 0.36;
  let s = sombra(x, y + 4, mw * 0.7, 0.22);
  const hoja = (a, l, w) => {
    const r = (a + 4 * Math.sin(t * 1.3 + a)) * Math.PI / 180, bx = x, by = y - mh, ex = bx + Math.sin(r) * l, ey = by - Math.cos(r) * l;
    const nx = Math.cos(r) * w, ny = Math.sin(r) * w;
    return mancha(`M${f2(bx)} ${f2(by)}Q${f2((bx + ex) / 2 + nx)} ${f2((by + ey) / 2 + ny)} ${f2(ex)} ${f2(ey)}Q${f2((bx + ex) / 2 - nx)} ${f2((by + ey) / 2 - ny)} ${f2(bx)} ${f2(by)}Z`, hc, { k: w * 0.3, h: w * 0.1 });
  };
  for (const [a, l, w] of [[-52, h * 0.5, h * 0.12], [48, h * 0.52, h * 0.12], [-22, h * 0.66, h * 0.14], [20, h * 0.64, h * 0.14], [0, h * 0.7, h * 0.13]]) s += hoja(a, l, w);
  s += mancha(P.trapecio(x, y - mh, y, mw, mw * 0.74), mc, { k: mw * 0.12, h: mw * 0.04 });
  s += caja(x - mw * 0.56, y - mh - h * 0.02, mw * 1.12, h * 0.08, h * 0.03, tono(mc, -0.1), { k: 5, h: 2 });
  if (o.cara) s += cara(x, y - mh * 0.45, mw / 230, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: mc });
  return s;
}

/** Una tabla (un tablón, un listón, una balda suelta) de madera con su veta: centro (x, y), largo l, grueso e, girada
    rot grados (0: tumbada). o: { color (PAL.madera), cantos (true: los dos extremos más claros) } */
export function tabla(x, y, l, e, rot = 0, o = {}) {
  const c = o.color || PAL.madera;
  let s = el('rect', { x: -l / 2 + 6, y: -e / 2 + 8, width: l, height: e, rx: e * 0.25, fill: '#1b1340', opacity: 0.16 });
  s += mancha(P.rrect(-l / 2, -e / 2, l, e, e * 0.25), c, { k: e * 0.28, h: e * 0.1 });
  const w = Math.max(4, e * 0.1);
  s += el('path', { d: `M${f2(-l * 0.4)} ${f2(-e * 0.08)}C${f2(-l * 0.2)} ${f2(-e * 0.2)} ${f2(-l * 0.05)} ${f2(e * 0.06)} ${f2(l * 0.12)} ${f2(-e * 0.06)}M${f2(l * 0.02)} ${f2(e * 0.18)}H${f2(l * 0.36)}`, stroke: tono(c, -0.2), 'stroke-width': w, 'stroke-linecap': 'round', fill: 'none', opacity: 0.6 });
  if (o.cantos !== false && l > e * 3) for (const sx of [-1, 1]) s += el('rect', { x: sx > 0 ? l / 2 - e * 0.22 : -l / 2 + e * 0.06, y: -e * 0.32, width: e * 0.16, height: e * 0.64, rx: e * 0.08, fill: tono(c, 0.3), opacity: 0.7 });
  return en(x, y, 1, rot, s);
}

/** Un mueble de casa con baldas (estantería, librería, armario, aparador), visto de frente con un poco de volumen: la
    base apoyada en (x, y) (centro de abajo), ancho w, alto h. Sirve de modelo de volumen con huecos.
    o: { color (PAL.madera), baldas (3), puertas (0, 1 o 2: el hueco de abajo con puertas), cajones (0..3), libros (true:
    unos libros en las baldas), patas (true), prof (40: el fondo que se ve), p (0..1: lo montado, de abajo arriba),
    tuerce (grados: se ladea desde la esquina de abajo a la izquierda), cara, animo, mira, parpadeo } */
export function mueble(x, y, w, h, o = {}) {
  const c = o.color || PAL.madera, e = Math.max(26, w * 0.07), n = o.baldas !== undefined ? o.baldas : 3, prof = o.prof !== undefined ? o.prof : 40;
  const pat = o.patas !== false ? h * 0.06 : 0, hc = h - pat, x0 = -w / 2, top = -h, p = o.p !== undefined ? o.p : 1;
  const hueco = (hc - e) / (n + 1), dentro = tono(c, -0.34);
  let s = el('ellipse', { cx: 0, cy: 4, rx: w * 0.58, ry: w * 0.07, fill: '#1b0f50', opacity: 0.22 });
  const vis = (yy) => p >= 1 || -yy <= h * p + 1;                       // lo montado va de abajo arriba
  // el fondo hacia atrás (tapa y lado), solo si está montado entero
  if (p >= 1) {
    s += el('path', { d: P.poli([[x0 + w, top], [x0 + w + prof * 0.55, top - prof * 0.6], [x0 + w + prof * 0.55, -pat - prof * 0.6], [x0 + w, -pat]]), fill: tono(c, -0.28) });
    s += el('path', { d: P.poli([[x0, top], [x0 + prof * 0.55, top - prof * 0.6], [x0 + w + prof * 0.55, top - prof * 0.6], [x0 + w, top]]), fill: tono(c, 0.28) });
  }
  if (pat) for (const px of [x0 + e * 0.4, x0 + w - e * 1.2]) s += mancha(P.rrect(px, -pat - 4, e * 0.8, pat + 4, 6), tono(c, -0.2), { k: 5, h: 2 });
  // el hueco de dentro, oscuro
  const hDentro = hc * Math.min(1, p);
  s += el('rect', { x: x0 + e, y: -pat - hDentro + e * 0.5, width: w - 2 * e, height: Math.max(0, hDentro - e), fill: dentro });
  // baldas, con libros
  const libros = o.libros !== false, colores = [PAL.coral, PAL.cielo, PAL.ambar, PAL.verde, PAL.violeta, PAL.rosa], R = (i) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  for (let i = 0; i <= n + 1; i++) {
    const yy = -pat - e - i * hueco;
    if (!vis(yy)) continue;
    if (libros && i > 0 && i <= n && !(o.puertas && i === 1) && !(o.cajones && i === 1)) {
      let bx = x0 + e + 16;
      for (let j = 0; bx < x0 + w - e - 70; j++) {
        const bw = 34 + 22 * Math.abs(R(i * 7 + j)), bh = hueco * (0.55 + 0.3 * Math.abs(R(i * 3 + j))), cj = colores[(i * 2 + j) % colores.length];
        if (Math.abs(R(i + j * 5)) < 0.18 && j > 0) { bx += bw * 0.8; continue; }
        s += mancha(P.rrect(bx, yy - bh, bw, bh, bw * 0.18), cj, { k: bw * 0.2, h: bw * 0.07 }) + el('rect', { x: bx + bw * 0.2, y: yy - bh * 0.8, width: bw * 0.6, height: 8, rx: 4, fill: '#ffffff', opacity: 0.5 });
        bx += bw + 4;
      }
    }
    s += mancha(P.rrect(x0 + e * 0.5, yy - e * 0.2, w - e, e * 0.75, 8), tono(c, 0.05), { k: e * 0.22, h: e * 0.08 });
  }
  // puertas o cajones abajo
  const yAbajo = -pat - e, hAbajo = hueco - e * 0.4;
  if (o.puertas) for (let i = 0; i < o.puertas; i++) {
    const pw = (w - 2 * e) / o.puertas, px = x0 + e + i * pw;
    s += mancha(P.rrect(px + 4, yAbajo - hAbajo, pw - 8, hAbajo, 10), tono(c, 0.08), { k: 10, h: 4 }) + el('circle', { cx: px + (i ? 22 : pw - 22), cy: yAbajo - hAbajo / 2, r: 9, fill: tono(c, -0.4) });
  } else if (o.cajones) for (let i = 0; i < o.cajones; i++) {
    const ch = hAbajo / o.cajones, cy = yAbajo - hAbajo + i * ch;
    s += mancha(P.rrect(x0 + e + 4, cy + 3, w - 2 * e - 8, ch - 6, 10), tono(c, 0.08), { k: 8, h: 3 }) + el('rect', { x: -w * 0.08, y: cy + ch / 2 - 6, width: w * 0.16, height: 12, rx: 6, fill: tono(c, -0.4) });
  }
  // los laterales y el techo
  const hl = hc * Math.min(1, p);
  for (const lx of [x0, x0 + w - e]) s += mancha(P.rrect(lx, -pat - hl, e, hl, 10), c, { k: e * 0.3, h: e * 0.1 });
  if (p >= 1) s += mancha(P.rrect(x0 - e * 0.3, top - e * 0.3, w + e * 0.6, e * 1.1, 10), tono(c, 0.06), { k: e * 0.3, h: e * 0.1 });
  if (o.cara) s += cara(0, -pat - e - hueco * 0.5, Math.min(w, hueco) / 170, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: dentro, disco: tono(c, 0.2) });
  return o.tuerce ? g(en(x - w / 2, y, 1, o.tuerce, en(w / 2, 0, 1, 0, s))) : en(x, y, 1, 0, s);
}

/** Una silla de lado, mirando a la derecha: las patas en el suelo en (x, y); s = escala (1: unos 260 de ancho y 470 de
    alto). o: { color (PAL.madera), cojin (color o false) } */
export function silla(x, y, s = 1, o = {}) {
  const c = o.color || PAL.madera;
  let k = el('ellipse', { cx: 10, cy: 4, rx: 150, ry: 20, fill: '#1b0f50', opacity: 0.2 });
  for (const px of [-110, 90]) k += mancha(P.rrect(px, -230, 24, 232, 10), tono(c, -0.12), { k: 6, h: 2 });
  k += mancha(P.rrect(-120, -470, 28, 260, 12), tono(c, -0.05), { k: 8, h: 3 });
  for (const yy of [-440, -380, -320]) k += el('rect', { x: -118, y: yy, width: 26, height: 22, rx: 8, fill: tono(c, 0.2) });
  k += mancha(P.rrect(-130, -250, 250, 34, 12), c, { k: 10, h: 4 });
  if (o.cojin !== false) k += mancha(P.curva([[-118, -252], [100, -252], [112, -270], [-20, -284], [-110, -272]]), o.cojin || PAL.coral, { k: 8, h: 3 });
  return en(x, y, s, 0, k);
}
