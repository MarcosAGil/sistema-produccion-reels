// tinta.js: el pincel del look. Una línea de tinta de grosor variable que HIERVE, y el material cel: relleno plano
// descuadrado del contorno, sombra con hachuras y brillo blanco papel.
// Adaptado del motor de pincel de mg-styles-15 (demos/05-cel-boil/js/engine.js, licencia MIT, aviso en
// LICENCIA-mg-styles-15.txt): línea central + presión → polígono de contorno; hervor = el mismo campo de ruido con
// otra semilla en cada dibujo.
//
// Los caminos son listas de puntos [[x, y], ...] (los hace formas.js). Las funciones pintan en S.g.
//   trazo(pts, o)      una línea abierta de tinta (o: grosor, color, semilla, u, puntas, hervor)
//   contorno(pts, o)   la tinta de una forma cerrada (uno o dos trazos que se solapan, con las puntas afinadas)
//   pinta(pts, o)      la forma entera con el material cel (o: relleno, tinta, grosor, sombra, brillo, u, desfase)
//   hachura(pts, o)    rayas de tinta dentro de una forma (sombra a mano)
import { S, LOOK, PAL, hs, ruido, lerp, limita, suave, TAU } from './base.js';

// ---------------------------------------------------------------- geometría
function crp(p0, p1, p2, p3, t) {
  const d = (p, q) => Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1])) + 1e-4;
  const t0 = 0, t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), tt = t1 + (t2 - t1) * t;
  const L = (a, b, ta, tb) => { const w = (tt - ta) / (tb - ta); return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]; };
  const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
  return L(L(A1, A2, t0, t2), L(A2, A3, t1, t3), t1, t2);
}
/** Curva suave (Catmull-Rom centrípeta) por los puntos; un punto [x, y, 1] es una esquina viva. */
export function spline(P, cerrado = false, paso = 5) {
  const n = P.length, out = [];
  if (n < 2) return P.map((p) => [p[0], p[1]]);
  const segN = cerrado ? n : n - 1;
  for (let i = 0; i < segN; i++) {
    const p1 = P[i], p2 = P[(i + 1) % n];
    let p0 = cerrado ? P[(i - 1 + n) % n] : (i - 1 < 0 ? p1 : P[i - 1]);
    let p3 = cerrado ? P[(i + 2) % n] : (i + 2 >= n ? p2 : P[i + 2]);
    if (p1[2]) p0 = p1;
    if (p2[2]) p3 = p2;
    const m = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / paso));
    for (let k = 0; k < m; k++) out.push(crp(p0, p1, p2, p3, k / m));
  }
  if (!cerrado) out.push([P[n - 1][0], P[n - 1][1]]);
  return out;
}
export function largos(pts, cerrado = false) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  if (cerrado && pts.length > 1) L.push(L[L.length - 1] + Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]));
  return L;
}
export function remuestrea(pts, paso = 3.2, cerrado = false) {
  const src = cerrado ? [...pts, pts[0]] : pts, L = largos(src), tot = L[L.length - 1];
  if (tot < 1e-6) return [src[0].slice(0, 2)];
  const n = Math.max(2, Math.round(tot / paso)), out = [];
  let j = 1;
  for (let i = 0; i < (cerrado ? n : n + 1); i++) {
    const s = (tot * i) / n;
    while (j < L.length - 1 && L[j] < s) j++;
    const a = src[j - 1], b = src[j], u = (s - L[j - 1]) / Math.max(1e-9, L[j] - L[j - 1]);
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
  }
  return out;
}
/** El trozo del principio de una línea abierta (frac de 0 a 1 de su largo). */
export function prefijo(pts, frac) {
  if (frac >= 1) return pts;
  const L = largos(pts), s = L[L.length - 1] * Math.max(0, frac), out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (L[i] <= s) { out.push(pts[i]); continue; }
    const u = (s - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]);
    out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]);
    break;
  }
  return out;
}
export function limites(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1]; }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

// ---------------------------------------------------------------- hervor
/** El campo de ruido desplaza cada punto; cambia de semilla en cada dibujo (S.h). amp en px de pantalla. */
export function hierve(pts, semilla, amp = LOOK.hervor, escala = LOOK.escalaHervor) {
  amp = amp / S.z;
  if (!amp) return pts.map((p) => [p[0], p[1]]);
  const z = (semilla + S.h * 7.31) * 2.371 + 0.5, e = escala / S.z;
  return pts.map(([x, y]) => [x + amp * ruido(x / e, y / e, z), y + amp * ruido(x / e + 41.3, y / e - 17.9, z)]);
}
const semillaDe = (pts) => Math.floor(hs(pts[0][0] * 0.1, pts[0][1] * 0.1, pts.length) * 1000);

// ---------------------------------------------------------------- pincel
function contornoDe(pts, wfn, puntas = true) {
  const n = pts.length;
  if (n < 2) return [];
  const L = largos(pts), tot = L[n - 1] || 1, Lp = [], Rp = [];
  let w0 = 0, wN = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const w = Math.max(0, wfn(L[i] / tot, L[i], tx, ty)) / 2;
    if (i === 0) w0 = w; if (i === n - 1) wN = w;
    Lp.push([pts[i][0] - ty * w, pts[i][1] + tx * w]);
    Rp.push([pts[i][0] + ty * w, pts[i][1] - tx * w]);
  }
  const poly = [...Lp];
  const cap = (c, a0, w) => { if (w < 0.4 || !puntas) return; for (let k = 1; k < 8; k++) { const a = a0 - (Math.PI * k) / 8; poly.push([c[0] + Math.cos(a) * w, c[1] + Math.sin(a) * w]); } };
  { const a = pts[n - 2], b = pts[n - 1]; cap(b, Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, wN); }
  for (let i = n - 1; i >= 0; i--) poly.push(Rp[i]);
  { const a = pts[0], b = pts[1]; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 1; k < 8 && puntas && w0 >= 0.4; k++) { const an = ang - Math.PI / 2 - (Math.PI * k) / 8; poly.push([a[0] + Math.cos(an) * w0, a[1] + Math.sin(an) * w0]); } }
  return poly;
}
export function camino(g, poly, cerrar = true) {
  if (!poly.length) return;
  g.moveTo(poly[0][0], poly[0][1]);
  for (let i = 1; i < poly.length; i++) g.lineTo(poly[i][0], poly[i][1]);
  if (cerrar) g.closePath();
}
export function rellena(poly, color, regla = 'nonzero') {
  const g = S.g; g.beginPath(); camino(g, poly); g.fillStyle = color; g.fill(regla);
}
/** El perfil de una línea a mano: entra fina, engorda, sale fina; con presión que varía y más peso en el lado de
 *  la sombra (abajo a la derecha: la luz viene de arriba a la izquierda). */
function perfil(o) {
  const { grosor = LOOK.linea, semilla = 1, ent = 14, sal = 26, presion = 0.35, min = 0.25, peso = 0.35, tot = null, afina = true } = o;
  const w = grosor / S.z;
  return (u, s, tx, ty) => {
    let k = 1 + presion * ruido(s / 60, semilla * 1.37, 3.1 + S.h * 0.7);
    k *= 1 + peso * Math.max(0, ty * 0.55 + -tx * 0.83);
    if (afina && tot) k *= min + (1 - min) * Math.min(suave(s / ent), suave((tot - s) / sal));
    return w * k;
  };
}
/** Una línea abierta de tinta por los puntos de control P (se suaviza sola).
 *  o: grosor (px, LOOK.linea), color (PAL.tinta), semilla, u (0 a 1: cuánto se ha dibujado), puntas (redondas),
 *  hervor (px; 0 = quieta), denso (P ya es una línea densa: no se suaviza), presion, peso, ent/sal (px que afina). */
export function trazo(P, o = {}) {
  const { color = PAL.tinta, u = 1 } = o;
  if (u <= 0 || P.length < 2) return null;
  const semilla = o.semilla ?? semillaDe(P);
  let pts = o.denso ? P : spline(P, false, 5);
  pts = remuestrea(pts, 3.2);
  if (u < 1) pts = prefijo(pts, u);
  if (pts.length < 2) return null;
  pts = hierve(pts, semilla, o.hervor ?? LOOK.hervor);
  const tot = largos(pts).at(-1);
  rellena(contornoDe(pts, perfil({ ...o, semilla, tot }), o.puntas ?? true), color);
  return pts;
}
/** La tinta de una forma cerrada: uno o dos trazos de pluma que se solapan y se pasan un poco del cierre.
 *  o: grosor, color, semilla, cortes (1 o 2), u (0 a 1: el contorno se dibuja). */
export function contorno(dense, o = {}) {
  const { color = PAL.tinta, cortes = 2, solape = 0.05, pasa = 2.5, u = 1 } = o;
  if (u <= 0) return;
  const semilla = o.semilla ?? semillaDe(dense);
  let pts = hierve(remuestrea(dense, 3.2, true), semilla, o.hervor ?? LOOK.hervor);
  const n = pts.length;
  if (n < 6) return;
  let A = 0; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }
  const sg = A > 0 ? 1 : -1, s0 = Math.floor(hs(semilla, 7) * n), cuts = [];
  for (let k = 0; k < cortes; k++) cuts.push(Math.floor(s0 + (n * k) / cortes + (hs(semilla, 9, k) - 0.5) * n * 0.15));
  for (let k = 0; k < cortes; k++) {
    const a = cuts[k], b = k + 1 < cortes ? cuts[k + 1] : cuts[0] + n, ext = Math.max(2, Math.floor(n * solape));
    let seg = [];
    for (let j = a; j <= b + ext; j++) {
      const p = pts[((j % n) + n) % n];
      if (j > b) {
        const q = pts[(((j + 1) % n) + n) % n], r0 = pts[(((j - 1) % n) + n) % n];
        let tx = q[0] - r0[0], ty = q[1] - r0[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        const off = ((j - b) / ext) * pasa * sg;
        seg.push([p[0] - ty * off, p[1] + tx * off]);
      } else seg.push(p);
    }
    if (u < 1) seg = prefijo(seg, limita(u * cortes - k));
    if (seg.length < 2) continue;
    const tot = largos(seg).at(-1), wf = perfil({ ...o, semilla: semilla + k * 13, tot, ent: o.ent ?? 10, sal: o.sal ?? 22 });
    const wf2 = sg > 0 ? wf : (uu, s, tx, ty) => wf(uu, s, -tx, -ty);
    rellena(contornoDe(seg, wf2), color);
  }
}
/** Rayas de tinta dentro de una forma (sombra a mano). o: separa (px), ang (rad), grosor, color, semilla. */
export function hachura(clip, o = {}) {
  const g = S.g, { separa = 15, ang = -0.9, grosor = LOOK.fina * 0.6, color = PAL.tinta, semilla = 1 } = o;
  g.save(); g.beginPath(); camino(g, clip); g.clip();
  const c = Math.cos(ang), s = Math.sin(ang), b = limites(clip), R = Math.hypot(b.w, b.h) / 2 + 10;
  let k = 0;
  for (let d = -R; d <= R; d += separa / S.z, k++) {
    const off = d + (hs(semilla, k) - 0.5) * separa * 0.35, px = b.cx - s * off, py = b.cy + c * off;
    trazo([[px - c * R * 1.1, py - s * R * 1.1], [px + c * R * 1.1, py + s * R * 1.1]], { semilla: semilla * 31 + k, hervor: 1.6, grosor: grosor * (0.8 + 0.4 * hs(semilla, k, 2)), ent: 8, sal: 8, presion: 0.3, peso: 0, color });
  }
  g.restore();
}

// ---------------------------------------------------------------- el material cel
/** Pinta una forma cerrada con el material del look, en este orden:
 *  1. el relleno plano, hervido aparte y DESCUADRADO del contorno (LOOK.desfase), como coloreado a mano;
 *  2. la sombra: hachuras en la parte de abajo a la derecha (sombra: true o un número de 0 a 1 = cuánto entra);
 *  3. el brillo: una media luna blanco papel arriba a la izquierda (brillo: true);
 *  4. la tinta del contorno (tinta: null = sin contorno).
 *  o: relleno, tinta, grosor, semilla, sombra, brillo, desfase ([dx, dy] o 0), u (0 a 1: el contorno se dibuja y el
 *  color entra al final), alfa. Devuelve la forma hervida (para recortar dentro o poner encima). */
export function pinta(dense, o = {}) {
  const g = S.g, { relleno = null, tinta = PAL.tinta, u = 1, alfa = 1 } = o;
  if (!dense || dense.length < 3 || u <= 0) return null;
  const semilla = o.semilla ?? semillaDe(dense);
  const des = o.desfase === 0 ? [0, 0] : (o.desfase || LOOK.desfase);
  g.save(); g.globalAlpha *= alfa;
  let forma = hierve(dense, semilla + 0.5);
  const kColor = u < 1 ? suave((u - 0.55) / 0.45) : 1;
  if (relleno && kColor > 0) {
    const zz = 1 / S.z, sh = forma.map((p) => [p[0] + des[0] * zz, p[1] + des[1] * zz]);
    g.save(); g.globalAlpha *= kColor; rellena(sh, relleno);
    if (o.sombra) {
      const k = o.sombra === true ? 0.32 : o.sombra, b = limites(forma);
      const fuera = forma.map((p) => [p[0] - b.w * k * 0.55, p[1] - b.h * k]);
      g.save(); g.beginPath(); camino(g, sh); g.clip();
      g.beginPath(); camino(g, sh); camino(g, fuera); g.clip('evenodd');
      hachura(sh, { semilla: semilla + 3, separa: Math.max(10, Math.min(18, b.w / 14)) , color: rgbaTinta(0.85) });
      g.restore();
    }
    if (o.brillo) brillo(forma, semilla);
    g.restore();
  }
  if (tinta) contorno(dense, { ...o, color: tinta, semilla, u });
  g.restore();
  return forma;
}
const rgbaTinta = (a) => `rgba(28,22,19,${a})`;
/** Una media luna blanco papel arriba a la izquierda de una forma (el brillo de un cel). */
export function brillo(forma, semilla = 1, color = PAL.blanco) {
  const b = limites(forma), r = Math.min(b.w, b.h) * 0.36;
  if (r < 8) return;
  const cx = b.cx - b.w * 0.08, cy = b.cy - b.h * 0.06, P = [];
  for (let i = 0; i <= 10; i++) { const a = lerp(3.35, 4.25, i / 10); P.push([cx + Math.cos(a) * r * (b.w / Math.min(b.w, b.h)) * 0.95, cy + Math.sin(a) * r * (b.h / Math.min(b.w, b.h)) * 0.95]); }
  trazo(P, { color, grosor: Math.max(4, r * 0.16) * S.z, semilla: semilla + 5, ent: r * 0.4, sal: r * 0.4, min: 0.05, peso: 0 });
}
/** Hachuras de sombra en el suelo, debajo de algo (rayas cortas en diagonal). x, y: el centro; ancho. */
export function sombraSuelo(x, y, ancho, o = {}) {
  const n = Math.max(4, Math.round(ancho / 22)), semilla = o.semilla ?? 9;
  for (let i = 0; i < n; i++) {
    const xi = x - ancho / 2 + (i + 0.5) * (ancho / n), l = (o.largo ?? 26) * (0.75 + 0.5 * hs(semilla, i));
    trazo([[xi, y], [xi - l * 0.7, y + l * 0.7]], { grosor: o.grosor ?? 3.4, semilla: semilla * 7 + i, ent: 4, sal: 6, peso: 0, color: o.color || PAL.tinta });
  }
}
export { TAU };
