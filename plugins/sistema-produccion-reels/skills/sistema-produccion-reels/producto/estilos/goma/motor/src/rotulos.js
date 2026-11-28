// rotulos.js: el texto y los signos del look. Cartel de intertítulo (placa casi negra, doble filete blanco, adornos
// de punto y aro en las esquinas, letra con remate en mayúsculas), cifra gorda (cara blanca, contorno de tinta del
// 14 % de su alto, sombra de tinta abajo a la derecha, letras que botan en ola con el compás), etiqueta colgada, flecha
// de goma, bocadillo, barras que rebotan y los signos de dibujo animado: golpe, rayas de velocidad, humo, notas y
// destellos. Nada aparece fundiéndose: salta (con rebote) o se dibuja.
import { LOOK, reloj, azar, limita, lerp, mezcla, rgba, curva, compas } from './base.js';
import { F, tinta, raya, juntas, trozo } from './tinta.js';
import { cara } from './figuras.js';

const fuente = (peso, tam, gorda) => `${peso} ${tam}px "${gorda ? LOOK.letraGorda : LOOK.letra}", serif`;
const escala = (g, x, y, k, fn) => { g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); };

/** El cartel de intertítulo, centrado en (x, y). lineas: un texto o una lista (cada una con su tamaño:
 *  { texto, tam }). p: 0 a 1 lo que ha salido (salta, no se funde). o: { tam (56), ancho (mínimo), claro (true:
 *  placa blanca y letra de tinta, para lo que la voz marca) } */
export function cartel(g, lineas, x, y, p = 1, o = {}) {
  if (p <= 0) return;
  const ls = (Array.isArray(lineas) ? lineas : [lineas]).map((l) => (typeof l === 'string' ? { texto: l } : l));
  const tam0 = o.tam || 56, claro = !!o.claro;
  g.save();
  const medidas = ls.map((l) => { const tam = l.tam || tam0; g.font = fuente(700, tam); return { ...l, tam, w: g.measureText(l.texto.toUpperCase()).width }; });
  const alto = medidas.reduce((s, l) => s + l.tam * 1.15, 0), w = Math.max(o.ancho || 0, ...medidas.map((l) => l.w)) + 120, h = alto + 80;
  const k = curva.rebote(p, 2.4);
  escala(g, x, y, k, () => {
    const placa = claro ? LOOK.blanco : LOOK.tinta, letra = claro ? LOOK.tinta : LOOK.blanco;
    g.fillStyle = rgba(LOOK.tinta, 0.4); g.beginPath(); g.roundRect(x - w / 2 + 12, y - h / 2 + 14, w, h, 18); g.fill();
    tinta(g, F.rect(x - w / 2, y - h / 2, w, h, 18), { relleno: placa, banda: false, trazo: LOOK.tinta, grosor: LOOK.linea * 0.8 });
    tinta(g, F.rect(x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, 10), { relleno: null, trazo: letra, grosor: 4 });
    tinta(g, F.rect(x - w / 2 + 24, y - h / 2 + 24, w - 48, h - 48, 6), { relleno: null, trazo: letra, grosor: 2 });
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => {
      const cx = x + a * (w / 2 - 14), cy = y + b * (h / 2 - 14);
      g.fillStyle = placa; g.beginPath(); g.arc(cx, cy, 13, 0, Math.PI * 2); g.fill();
      g.strokeStyle = letra; g.lineWidth = 3; g.stroke(); g.fillStyle = letra; g.beginPath(); g.arc(cx, cy, 4.5, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = letra; g.textAlign = 'center'; g.textBaseline = 'middle';
    let yy = y - alto / 2;
    for (const l of medidas) { g.font = fuente(700, l.tam); yy += l.tam * 0.575; g.fillText(l.texto.toUpperCase(), x, yy + l.tam * 0.04); yy += l.tam * 0.575; }
  });
  g.restore();
  return { w, h };
}

/** La cifra o el título gordo: Nunito 900, cara blanca, contorno de tinta grueso y sombra de tinta abajo a la derecha.
 *  Las letras botan en ola con el compás (bota: 0 quietas). p: 0 a 1 lo que ha salido (cada letra salta en cadena).
 *  o: { tam (160), color (blanco), bota (0,6), alinea ('center') } */
export function cifra(g, str, x, y, p = 1, o = {}) {
  if (p <= 0 || !str) return 0;
  const tam = o.tam || 160, borde = Math.max(8, tam * 0.14), letras = [...String(str)], t = reloj.t, bota = o.bota ?? 0.6;
  g.save(); g.font = fuente(900, tam, true); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const anchos = letras.map((c) => g.measureText(c).width), total = anchos.reduce((a, b) => a + b, 0) - tam * 0.04 * (letras.length - 1);
  let x0 = o.alinea === 'left' ? x : o.alinea === 'right' ? x - total : x - total / 2;
  const pos = []; letras.forEach((c, i) => { pos.push(x0); x0 += anchos[i] - tam * 0.04; });
  const capa = (fn) => letras.forEach((c, i) => {
    const pi = limita(p * (1 + letras.length * 0.25) - i * 0.25), k = curva.rebote(pi, 2.4);
    if (pi <= 0) return;
    const ola = bota * tam * 0.06 * Math.max(0, Math.sin(2 * Math.PI * (compas(t) - i * 0.12)));
    g.save(); g.translate(pos[i] + anchos[i] / 2, y - ola); g.scale(k, k); fn(c, -anchos[i] / 2); g.restore();
  });
  capa((c, dx) => { g.fillStyle = LOOK.tinta; g.strokeStyle = LOOK.tinta; g.lineWidth = borde * 2; g.strokeText(c, dx + tam * 0.06, tam * 0.07); g.fillText(c, dx + tam * 0.06, tam * 0.07); });
  capa((c, dx) => { g.strokeStyle = LOOK.tinta; g.lineWidth = borde * 2; g.strokeText(c, dx, 0); g.fillStyle = o.color || LOOK.blanco; g.fillText(c, dx, 0); });
  // la banda de sombra de la letra, dentro de la cara: un toque gris abajo
  capa((c, dx) => { g.save(); g.globalAlpha = 0.5; g.fillStyle = LOOK.banda; g.beginPath(); g.rect(dx - 10, tam * 0.18, anchos[0] * 2, tam); g.clip(); g.fillText(c, dx, 0); g.restore(); });
  g.restore();
  return total;
}
/** Un número que cuenta de desde a hasta mientras p va de 0 a 1 (con separador de miles y sufijo). */
export function contador(g, desde, hasta, x, y, p, o = {}) {
  const v = lerp(desde, hasta, curva.sale(p)), n = Math.round(v * 10 ** (o.decimales || 0)) / 10 ** (o.decimales || 0);
  const s = n.toLocaleString('es-ES', { minimumFractionDigits: o.decimales || 0, maximumFractionDigits: o.decimales || 0 }) + (o.sufijo || '');
  return cifra(g, s, x, y, p > 0 ? 1 : 0, o);
}

/** Una etiqueta colgada: un letrero blanco con borde de tinta y un cordel con curva hasta el punto (ax, ay) que
 *  señala. Sale balanceándose. */
export function etiqueta(g, str, x, y, ax, ay, p = 1, o = {}) {
  if (p <= 0) return;
  const tam = o.tam || 46; g.save(); g.font = fuente(700, tam);
  const w = g.measureText(str.toUpperCase()).width + 56, h = tam + 34, giro = 0.08 * Math.sin(reloj.t * 5) * (1 - limita(p * 1.2 - 0.2)) + (o.giro || 0);
  raya(g, [[ax, ay], [(ax + x) / 2 + 20, (ay + y) / 2 - 30], [x, y]], { grosor: LOOK.linea * 0.6, u: limita(p * 2) });
  tinta(g, F.circulo(ax, ay, 9), { relleno: LOOK.tinta, banda: false });
  const k = curva.rebote(limita(p * 1.6 - 0.4), 2.4);
  if (k > 0) {
    g.translate(x, y); g.rotate(giro); g.scale(k, k);
    tinta(g, F.rect(-w / 2, -h / 2, w, h, 12), { relleno: o.oscura ? LOOK.tinta : LOOK.blanco, banda: o.oscura ? false : 0.14 });
    g.fillStyle = o.oscura ? LOOK.blanco : LOOK.tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str.toUpperCase(), 0, 3);
  }
  g.restore();
}

/** La flecha de goma: un tubo blanco con contorno de tinta y una punta gorda, por los puntos que digas, que se dibuja
 *  (u de 0 a 1) y luego se menea con el compás. o: { ancho (34) } */
export function flecha(g, pts, u = 1, o = {}) {
  if (u <= 0) return;
  const ancho = o.ancho || 34, t = reloj.t, men = 6 * Math.sin(2 * Math.PI * compas(t));
  const vs = pts.map(([x, y], i) => [x + (i ? men * (i / pts.length) : 0), y]);
  const f = trozo(F.curva(vs), u), n = f.pts.length, a = f.pts[n - 1], b = f.pts[Math.max(0, n - 4)];
  tinta(g, f, { trazo: LOOK.tinta, grosor: ancho + LOOK.linea * 2, semilla: 3 });
  tinta(g, f, { trazo: LOOK.blanco, grosor: ancho, semilla: 3 });
  const ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = ancho * 1.7;
  const punta = [[a[0] + Math.cos(ang) * L, a[1] + Math.sin(ang) * L], [a[0] + Math.cos(ang + 2.2) * L * 0.75, a[1] + Math.sin(ang + 2.2) * L * 0.75], [a[0] + Math.cos(ang - 2.2) * L * 0.75, a[1] + Math.sin(ang - 2.2) * L * 0.75]];
  tinta(g, F.poligono(punta), { relleno: LOOK.blanco, banda: 0.18 });
}

/** El bocadillo de lo que se dice (cola hacia (cx, cy)) o de lo que se piensa (piensa: true, tres burbujas que
 *  crecen, nunca en fila). dentro(g, x, y, w, h) dibuja lo de dentro; o un texto. */
export function bocadillo(g, x, y, w, h, cx, cy, p = 1, o = {}) {
  if (p <= 0) return;
  const k = curva.rebote(p, 2.4);
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y);
  if (o.piensa) {
    [[0.25, 16], [0.55, 24], [0.8, 34]].forEach(([u, r], i) => tinta(g, F.circulo(lerp(cx, x, u) + (i % 2 ? 18 : -12), lerp(cy, y + h / 2, u), r), { relleno: LOOK.blanco, banda: 0.15 }));
    const bs = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; bs.push(F.circulo(x + Math.cos(a) * w * 0.42, y + Math.sin(a) * h * 0.4, Math.min(w, h) * 0.24)); }
    bs.push(F.elipse(x, y, w * 0.45, h * 0.42)); juntas(g, bs, { relleno: LOOK.blanco, banda: 0.06, semilla: 33 });
  } else {
    const ang = Math.atan2(cy - y, cx - x), base = 0.22;
    const pts = [[cx, cy], [x + Math.cos(ang + base) * w * 0.3, y + Math.sin(ang + base) * h * 0.3], [x + Math.cos(ang - base) * w * 0.3, y + Math.sin(ang - base) * h * 0.3]];
    juntas(g, [F.elipse(x, y, w / 2, h / 2), F.poligono(pts)], { relleno: LOOK.blanco, banda: 0.06, semilla: 34 });
  }
  if (o.dentro) o.dentro(g, x, y, w, h);
  else if (o.texto) { g.font = fuente(700, o.tam || 50); g.fillStyle = LOOK.tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.texto.toUpperCase(), x, y + 3); }
  g.restore();
}

/** Barras que crecen con rebote y luego respiran con el compás (de una en una, a contratiempo). valores: números;
 *  (x, y): la esquina de abajo a la izquierda; w, h: el hueco. o: { etiquetas, marcada (índice que va en blanco;
 *  las otras en grises), cara (índice que lleva cara), p (0 a 1: lo que han crecido) } */
export function barras(g, valores, x, y, w, h, o = {}) {
  const n = valores.length, max = Math.max(...valores), paso = w / n, bw = paso * 0.62, t = reloj.t, p = o.p ?? 1;
  raya(g, [[x - 20, y], [x + w + 10, y]], { suave: false, grosor: LOOK.linea });
  valores.forEach((v, i) => {
    const pi = limita(p * (1 + n * 0.3) - i * 0.3), k = curva.rebote(pi, 2), bh = (v / max) * h * k * (1 + 0.03 * Math.cos(2 * Math.PI * (compas(t) + i * 0.5)));
    if (bh <= 2) return;
    const bx = x + i * paso + (paso - bw) / 2, col = o.marcada === i ? LOOK.blanco : [LOOK.g3, LOOK.g4, LOOK.g5][i % 3];
    tinta(g, F.rect(bx, y - bh, bw, bh, 10), { relleno: col, banda: 0.18, semilla: 50 + i });
    if (o.cara === i && bh > bw * 0.8) cara(g, bx + bw / 2, y - bh + bw * 0.45, bw * 0.22, { animo: o.animo || 'contento', semilla: i });
    if (o.etiquetas) { g.font = fuente(700, 38); g.fillStyle = LOOK.tinta; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(String(o.etiquetas[i]).toUpperCase(), bx + bw / 2, y + 16); }
  });
}

// ============ SIGNOS DE DIBUJO ANIMADO ============
/** El golpe: una estrella de puntas blanca con borde de tinta y rayas que salen, desde t0 (dura 0,35 s). */
export function golpe(g, x, y, r, t0) {
  const t = reloj.t, u = (t - t0) / 0.35; if (u < 0 || u > 1) return;
  const k = curva.sale(u * 1.6);
  tinta(g, F.estrella(x, y, r * k, 9, 0.55, u * 0.6), { relleno: LOOK.blanco, banda: false });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; raya(g, [[x + Math.cos(a) * r * (0.9 + u * 0.4), y + Math.sin(a) * r * (0.9 + u * 0.4)], [x + Math.cos(a) * r * (1.3 + u * 0.6), y + Math.sin(a) * r * (1.3 + u * 0.6)]], { suave: false, grosor: LOOK.linea }); }
}
/** Rayas de velocidad detrás de lo que corre: n rayas paralelas detrás de (x, y) en la dirección contraria a ang. */
export function velocidad(g, x, y, ang = 0, largo = 220, n = 4, sep = 34) {
  const d = dibujoN();
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * sep, px = x - Math.sin(ang) * o, py = y + Math.cos(ang) * o, l = largo * (0.6 + 0.4 * ((i * 7 + d) % 3) / 2);
    raya(g, [[px - Math.cos(ang) * 40, py - Math.sin(ang) * 40], [px - Math.cos(ang) * (40 + l), py - Math.sin(ang) * (40 + l)]], { suave: false, grosor: LOOK.linea * 0.8, semilla: i });
  }
}
const dibujoN = () => Math.floor(reloj.t * LOOK.dibujos) % 3;
/** Humo o polvo: bolitas blancas con borde que nacen en (x, y), crecen, suben y se dispersan (nunca en fila: se
 *  leerían como un pensamiento). Desde t0. */
export function humo(g, x, y, t0, o = {}) {
  const t = reloj.t, r = azar(o.semilla || 12), n = o.n || 7;
  for (let i = 0; i < n; i++) {
    const nace = t0 + r() * 0.5, u = (t - nace) / (o.dura || 1.2), dx = (r() - 0.5) * 260, dy = -(80 + r() * 220), s = 20 + r() * 40;
    if (u < 0 || u > 1) continue;
    const k = curva.sale(u), rr = s * (0.4 + k) * (1 - Math.max(0, u - 0.7) / 0.3);
    if (rr > 2) tinta(g, F.circulo(x + dx * k, y + dy * k, rr), { relleno: LOOK.blanco, banda: 0.2, semilla: i });
  }
}
/** Notas musicales que flotan desde (x, y) con el compás (lo que está contento canta). */
export function notas(g, x, y, o = {}) {
  const t = reloj.t, n = o.n || 3;
  for (let i = 0; i < n; i++) {
    const u = ((compas(t) * 0.5 + i / n) % 1), nx = x + 50 * Math.sin(u * 6 + i) + i * 30, ny = y - u * 260, a = 1 - u;
    g.save(); g.globalAlpha = a;
    tinta(g, F.elipse(nx, ny, 18, 13, -0.4), { relleno: LOOK.tinta, banda: false });
    raya(g, [[nx + 15, ny - 4], [nx + 15, ny - 64], [nx + 38, ny - 48]], { suave: false, grosor: LOOK.linea * 0.9 });
    g.restore();
  }
}
/** Un destello de cuatro puntas que late (lo que brilla, lo nuevo, lo limpio). */
export function destello(g, x, y, r = 40, fase = 0) {
  const k = 0.6 + 0.4 * Math.abs(Math.sin(Math.PI * (compas(reloj.t) + fase)));
  tinta(g, F.estrella(x, y, r * k, 4, 0.28), { relleno: LOOK.blanco, banda: false, grosor: LOOK.linea * 0.8 });
}
/** Gotas de sudor (prisa, apuro) junto a una cabeza en (x, y). */
export function sudor(g, x, y, s = 1) {
  const t = reloj.t;
  [0, 1].forEach((i) => { const u = ((t * 1.2 + i * 0.5) % 1), gx = x + i * 40 * s, gy = y + u * 60 * s; tinta(g, F.curva([[gx, gy - 26 * s], [gx + 13 * s, gy], [gx, gy + 12 * s], [gx - 13 * s, gy]], true), { relleno: LOOK.blanco, banda: 0.2 }); });
}
