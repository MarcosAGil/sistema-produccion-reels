// datos.js: cifras, gráficas sencillas, flechas y procesos con el material cel. Una cifra es la estrella del plano:
// gorda, amarilla o roja, con su sombra de tinta, y llega con un golpe (chispas y rayas alrededor, en efectos.js).
//
//   cuenta(t, t0, d, desde, hasta)   el número que va contando (entero), en doses
//   cifra(valor, x, y, o)            una cifra grande (o: tam 260, color, unidad '€' | '%' | ' kg'..., t0 (salta), giro)
//   barras(x, y, w, h, valores, o)   barras que crecen (o: colores, etiquetas, t, t0, max, cifras)
//   tarta(x, y, r, partes, o)        un queso (partes: [0.3, 0.7]; o: colores, u 0..1 lo que se ha llenado)
//   flecha(pts, o)                   una flecha de tinta gorda por los puntos (o: grosor 12, color, u 0..1, punta)
//   flechaGorda(x0, y0, x1, y1, o)   una flecha rellena de color, de dibujo animado (o: color, ancho, u)
//   pasos(xs, y, o)                  círculos numerados unidos por flechas (o: activo, t0, r, color)
//   bien(x, y, s, o) · mal(x, y, s, o)   la marca de sí (verde) y la de no (roja), que se dibujan (o.u)
import { S, PAL, TAU, limita, lerp, mezcla, salta, avance, suave, curva } from './base.js';
import { pinta, trazo, sombraSuelo, prefijo, spline, remuestrea } from './tinta.js';
import { P } from './formas.js';
import { rotulo } from './texto.js';

export const cuenta = (t, t0, d, desde, hasta) => Math.round(lerp(desde, hasta, curva.sale3((t - t0) / d)));

export function cifra(valor, x, y, o = {}) {
  const tam = o.tam ?? 260, p = o.t0 != null ? salta(o.t ?? S.tq, o.t0, 0.4) : 1;
  if (p <= 0) return null;
  const g = S.g;
  g.save(); g.translate(x, y); g.scale(p, p); g.rotate(o.giro ?? -0.04);
  const txt = String(valor) + (o.unidad ?? '');
  const r = rotulo(txt, 0, 0, { tam, color: o.color || PAL.amarillo, max: o.max ?? 900, semilla: o.semilla ?? 17 });
  g.restore();
  return r;
}

export function barras(x, y, w, h, valores, o = {}) {
  const n = valores.length, max = o.max ?? Math.max(...valores), sep = w / n, bw = sep * 0.62, t = o.t ?? S.tq, t0 = o.t0 ?? -10;
  const colores = o.colores || [PAL.amarillo, PAL.rojo];
  trazo([[x - 20, y], [x + w + 10, y]], { grosor: 7, semilla: 301 });
  valores.forEach((v, i) => {
    const k = curva.rebote(limita((t - t0 - i * 0.17) / 0.45), 1.6), bh = h * (v / max) * k;
    const bx = x + i * sep + (sep - bw) / 2;
    if (bh > 4) pinta(P.rect(bx, y - bh, bw, bh, 8), { relleno: colores[i % colores.length], semilla: 310 + i, sombra: 0.35, brillo: true });
    if (o.etiquetas) rotulo(o.etiquetas[i], bx + bw / 2, y + 52, { tam: 44, color: PAL.blanco, sombra: false, semilla: 320 + i });
    if (o.cifras !== false && k > 0.6) rotulo(String(o.textos ? o.textos[i] : v), bx + bw / 2, y - bh - 52, { tam: 60, color: PAL.blanco, semilla: 330 + i });
  });
}

export function tarta(x, y, r, partes, o = {}) {
  const colores = o.colores || [PAL.rojo, PAL.amarillo, PAL.azul, PAL.verde], u = o.u ?? 1;
  let a = -Math.PI / 2;
  sombraSuelo(x, y + r + 20, r * 1.6, { semilla: 340 });
  partes.forEach((pt, i) => {
    const da = pt * TAU * u, pts = [[x, y]];
    for (let k = 0; k <= 24; k++) { const b = a + (da * k) / 24; pts.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); }
    if (da > 0.02) pinta(P.poligono(pts), { relleno: colores[i % colores.length], semilla: 341 + i, brillo: i === 0 });
    a += da;
  });
}

/** Una flecha de tinta gorda que se dibuja (u) y acaba en una punta rellena. */
export function flecha(pts, o = {}) {
  const u = o.u ?? 1, gr = o.grosor ?? 12, color = o.color || PAL.tinta, sem = o.semilla ?? 351;
  if (u <= 0) return;
  let d = remuestrea(spline(pts, false, 5), 4);
  const corta = Math.max(2, Math.round(gr * 2.2 / 4));
  const cuerpo = prefijo(d.slice(0, Math.max(2, d.length - corta)), u);
  trazo(cuerpo, { grosor: gr, color, semilla: sem, denso: true, sal: 4 });
  if (u > 0.85 && o.punta !== false) {
    const a = d[d.length - 1], b = d[Math.max(0, d.length - 1 - corta * 2)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = gr * 3.4, k = salta(u, 0.85, 0.15);
    const tip = [[a[0], a[1], 1], [a[0] - Math.cos(ang - 0.48) * L * k, a[1] - Math.sin(ang - 0.48) * L * k, 1], [a[0] - Math.cos(ang) * L * 0.62 * k, a[1] - Math.sin(ang) * L * 0.62 * k, 1], [a[0] - Math.cos(ang + 0.48) * L * k, a[1] - Math.sin(ang + 0.48) * L * k, 1]];
    pinta(P.poligono(tip), { relleno: color, tinta: color, grosor: 5, desfase: 0, semilla: sem + 1 });
  }
}

/** Una flecha gorda rellena de color (la de los dibujos animados), de (x0, y0) a (x1, y1). */
export function flechaGorda(x0, y0, x1, y1, o = {}) {
  const u = o.u ?? 1, ancho = o.ancho ?? 70, ang = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0) * limita(u);
  if (l < 10) return;
  const c = Math.cos(ang), s = Math.sin(ang), q = (a, b) => [x0 + a * c - b * s, y0 + a * s + b * c];
  const cab = Math.min(l * 0.5, ancho * 1.3);
  pinta(P.poligono([q(0, -ancho / 2), q(l - cab, -ancho / 2), q(l - cab, -ancho), q(l, 0), q(l - cab, ancho), q(l - cab, ancho / 2), q(0, ancho / 2)]), { relleno: o.color || PAL.rojo, semilla: o.semilla ?? 361, brillo: false, sombra: 0.3 });
}

export function pasos(xs, y, o = {}) {
  const r = o.r ?? 70, t = o.t ?? S.tq, t0 = o.t0 ?? -10, activo = o.activo ?? -1;
  xs.forEach((x, i) => {
    const ti = t0 + i * 0.35, p = salta(t, ti, 0.35);
    if (i > 0) flecha([[xs[i - 1] + r * 1.15, y], [(xs[i - 1] + x) / 2, y - r * 0.35], [x - r * 1.2, y]], { grosor: 8, u: avance(t, ti - 0.25, 0.3), semilla: 370 + i });
    if (p <= 0) return;
    const g = S.g; g.save(); g.translate(x, y); g.scale(p, p); g.translate(-x, -y);
    pinta(P.circulo(x, y, r), { relleno: i === activo ? PAL.rojo : (o.color || PAL.amarillo), semilla: 380 + i, brillo: true, sombra: 0.25 });
    rotulo(String(i + 1), x, y + 4, { tam: r * 1.1, color: PAL.blanco, semilla: 390 + i, sombra: false });
    g.restore();
  });
}

// las marcas llevan tinta por fuera y el color dentro, descuadrado, como todo lo demás
function marca(pts, gr, c, u, sem) {
  trazo(pts, { grosor: gr + 9, color: PAL.tinta, u, semilla: sem, ent: 6, sal: 6, min: 0.6 });
  trazo(pts.map((q) => [q[0] - 4, q[1] + 3]), { grosor: gr, color: c, u: u * 0.97, semilla: sem + 1, ent: 6, sal: 6, min: 0.5 });
}
export function bien(x, y, s = 120, o = {}) {
  marca([[x - s * 0.5, y], [x - s * 0.12, y + s * 0.38], [x + s * 0.55, y - s * 0.45]], o.grosor ?? s * 0.16, o.color || PAL.verde, o.u ?? 1, 395);
}
export function mal(x, y, s = 120, o = {}) {
  const u = o.u ?? 1, gr = o.grosor ?? s * 0.16, c = o.color || PAL.rojo;
  if (u > 0) marca([[x - s * 0.45, y - s * 0.45], [x + s * 0.45, y + s * 0.45]], gr, c, limita(u * 2), 396);
  if (u > 0.5) marca([[x + s * 0.45, y - s * 0.45], [x - s * 0.45, y + s * 0.45]], gr, c, limita(u * 2 - 1), 398);
}
