// tinta.js: el medio del look plumilla. La línea de tinta que tiembla, el relleno con su trama cruzada, el lápiz de
// color y el punteado, la luz que viene de arriba a la izquierda, el grano del papel y la paleta.
// Todo lo demás del kit (fondos, figuras, objetos, pantallas, señales, texto) se dibuja con estas funciones: si una
// pieza nueva se hace con ellas, sale con el look sin hacer nada más.
//
// Adaptado de kit/core.js de «animate» (cth9191, licencia MIT: estilos/plumilla/LICENCIA-animate.txt): wobble, ink,
// paint, hatch, pencil, stipple y grain, con nombres en castellano, el temblor sacado del segundo del vídeo y la luz
// como pieza propia.
//
// Estado del fotograma: main.js llama a empieza(g, t) antes de cada plano. S.g es el lienzo, S.t el segundo (ya
// redondeado a 24 dibujos por segundo) y S.B el «hervor»: cambia 12 veces por segundo y vuelve a hacer temblar cada
// línea, aunque nada se mueva. Todo sale de t: cualquier fotograma se puede dibujar solo.

export const W = 1080, H = 1920, TAU = Math.PI * 2, DEG = Math.PI / 180;
export const S = { g: null, t: 0, B: 0, encima: [] };
export function empieza(g, t) { S.g = g; S.t = t; S.B = Math.floor(t * 12 + 1e-6); S.encima = []; }
// lo que se dibuja después de la cámara, quieto en la pantalla (rótulos, etiquetas): K.encima(() => K.rotulo(...))
export const encima = (fn) => S.encima.push(fn);

// ---------------------------------------------------------------- la paleta (de día y de noche)
export const C = {
  tinta: "#3a2417", tintaS: "rgba(58,36,23,0.55)", papel: "#f4ecd9", crema: "#efe5cf", azulRegla: "rgba(90,130,190,0.30)",
  madera: "#d6a466", maderaO: "#a8773f", maderaC: "#e9c48f",
  amarillo: "#f0c55a", amarilloC: "#f7dd92", amarilloO: "#c9962a",
  verde: "#5f9c5c", verdeC: "#a3cf92", verdeO: "#3f7240",
  rojo: "#d4382c", rojoC: "#ea7a6c", lapizRojo: "rgba(212,56,44,0.92)",
  cielo: "#9cc4d6", cieloC: "#c9e1ea", cieloO: "#6f9fb8",
  rosa: "#d98b8b", rosaC: "#efb9b0", rosaO: "#b0616a",
  terracota: "#d97757", naranja: "#e58a4e", naranjaC: "#f4b27c", naranjaO: "#c3622e",
  turquesa: "#3d9f96", turquesaC: "#86c9be", malva: "#8c78a8", malvaC: "#b9a9cf",
  piel: "#ebb68f", pielC: "#f7d4b4", pielO: "#c7815d", pelo: "#6b4226", gris: "#bcb7ab", grisO: "#8a8590",
  // la noche, «dentro de la máquina»: marino con líneas pervinca y acentos que brillan
  marino: "#0c0d1c", marino2: "#15173a", pervinca: "#c8d0f0", pervincaO: "#7c86c4", cian: "#52d6c4", magenta: "#e0368f",
  brillo: "#5de37a", blanco: "#f4f6ff",
};

// ---------------------------------------------------------------- números
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const tramo = (t, a, b) => clamp((t - a) / (b - a || 1e-6));
export const EZ = {
  sale: (t) => 1 - (1 - clamp(t)) ** 3,
  entra: (t) => clamp(t) ** 3,
  va: (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; },
  rebote: (t) => { t = clamp(t) - 1; return 1 + 2.70158 * t * t * t + 1.70158 * t * t; },
  muelle: (t) => { t = clamp(t); return t === 0 || t === 1 ? t : 2 ** (-9 * t) * Math.sin((t * 9 - 0.75) * TAU / 3) + 1; },
};
// lo que lleva hecho algo que empieza en a y dura d (0..1, con salida suave)
export const va = (t, a, d = 0.4, f = EZ.sale) => f(tramo(t, a, a + d));
// el tamaño de algo que aparece de un salto en a (0 antes, rebota un poco y se queda en 1)
export const salta = (t, a, d = 0.32) => (t < a ? 0 : EZ.rebote(tramo(t, a, a + d)));

// azar con semilla: azar("nube", 3).r(10, 20) da siempre lo mismo
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash(xs) {
  let h = 2166136261 >>> 0;
  for (const x of xs) { const s = String(x); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= 124; h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function azar(...xs) {
  const f = mulberry32(hash(xs));
  return { f, r: (a, b) => a + (b - a) * f(), n: (amt) => (f() * 2 - 1) * amt, i: (a, b) => a + Math.floor(f() * (b - a + 1)), elige: (l) => l[Math.floor(f() * l.length)] };
}

// colores: mezcla("#d97757", C.tinta, 0.3) es el terracota un 30 % hacia la tinta
function rgb(c) {
  if (c.startsWith("#")) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1]; }
  const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] ?? 1];
}
export function mezcla(a, b, k) {
  const A = rgb(a), B = rgb(b), x = (i) => Math.round(lerp(A[i], B[i], k));
  return `rgba(${x(0)},${x(1)},${x(2)},${+lerp(A[3], B[3], k).toFixed(3)})`;
}
export const claro = (c, k = 0.45) => mezcla(c, "#fffaf0", k);
export const oscuro = (c, k = 0.35) => mezcla(c, C.tinta, k);
export const alfa = (c, a) => { const A = rgb(c); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; };

// ---------------------------------------------------------------- geometría (listas de puntos [[x, y], ...])
export function elipse(cx, cy, rx, ry = rx, rot = 0, n = 48, a0 = 0, a1 = TAU) {
  const P = [], c = Math.cos(rot), s = Math.sin(rot), entera = Math.abs(a1 - a0 - TAU) < 1e-6;
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / (entera ? n : n - 1), x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    P.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return P;
}
export function rrect(x, y, w, h, r, n = 6) {
  r = Math.min(r, w / 2, h / 2);
  const P = [], cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return P;
}
// un rectángulo con muchos puntos (para que el temblor no le redondee las esquinas)
export const caja = (x, y, w, h) => remuestrea([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, 30);
export function arco(cx, cy, r, a0, a1, n = 18, sy = 1) {
  const P = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy]); } return P;
}
export function mueve(P, tx, ty, rot = 0, sx = 1, sy = sx) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return P.map(([x, y]) => [tx + x * sx * c - y * sy * s, ty + x * sx * s + y * sy * c]);
}
export function bbox(P, pad = 0) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of P) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export function remuestrea(P, cerrado, paso) {
  const out = [], n = P.length, m = cerrado ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = P[i], b = P[(i + 1) % n], k = Math.max(1, Math.ceil(dist(a, b) / paso));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!cerrado) out.push(P[n - 1]);
  return out;
}
export function largo(P) { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1], P[i]); return L; }
// el trozo de una línea que ya está dibujado (frac de 0 a 1)
export function trozo(P, frac) {
  let quiere = largo(P) * clamp(frac);
  const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const d = dist(P[i - 1], P[i]);
    if (quiere >= d) { out.push(P[i]); quiere -= d; }
    else { const k = quiere / (d || 1); out.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; }
  }
  return out;
}
export const puntoEn = (P, frac) => { const Q = trozo(P, frac); return Q[Q.length - 1]; };
// una curva suave que pasa cerca de unos puntos de control (para flechas, caminos, cables)
export function curva(ctrl, n = 40) {
  if (ctrl.length < 3) return remuestrea(ctrl, false, 12);
  const P = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) * (ctrl.length - 1), k = Math.min(ctrl.length - 2, Math.floor(u)), f = u - k;
    const p0 = ctrl[Math.max(0, k - 1)], p1 = ctrl[k], p2 = ctrl[k + 1], p3 = ctrl[Math.min(ctrl.length - 1, k + 2)];
    const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
    P.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
  }
  return P;
}

// ---------------------------------------------------------------- la línea que tiembla
// el temblor de la mano: suave, a lo largo de la normal, y nuevo con cada hervor (S.B)
export function tiembla(P, cerrado, amt, key, paso = 7) {
  const Q = remuestrea(P, cerrado, paso), n = Q.length;
  const R = azar("wob", key, S.B);
  const f1 = R.r(0.012, 0.03), f2 = R.r(0.05, 0.1), p1 = R.r(0, TAU), p2 = R.r(0, TAU), sx = R.n(amt * 0.5), sy = R.n(amt * 0.5);
  const out = new Array(n); let s = 0;
  for (let i = 0; i < n; i++) {
    const a = Q[cerrado ? (i - 1 + n) % n : Math.max(0, i - 1)], b = Q[cerrado ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const nx = a[1] - b[1], ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1;
    if (i) s += dist(Q[i - 1], Q[i]);
    const o = amt * (0.75 * Math.sin(s * f1 + p1) + 0.35 * Math.sin(s * f2 + p2));
    out[i] = [Q[i][0] + nx / l * o + sx, Q[i][1] + ny / l * o + sy];
  }
  return out;
}
export function traza(P, cerrado) {
  const g = S.g; g.beginPath();
  const n = P.length; if (n < 2) return;
  if (cerrado) {
    g.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    g.closePath();
  } else {
    g.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < n - 1; i++) { const p = P[i], q = P[i + 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    g.lineTo(P[n - 1][0], P[n - 1][1]);
  }
}
// trazo de tinta. o: cerrado, color, w (grosor, 4), amt (temblor, 1.8), key, alfa, frac (se va dibujando), doble
export function trazo(P, o = {}) {
  const g = S.g, cerrado = !!o.cerrado, key = o.key ?? "t";
  let Q = o.crudo ? P : tiembla(P, cerrado, o.amt ?? 1.8, key);
  let cl = cerrado;
  if (o.frac != null && o.frac < 1) { if (o.frac <= 0) return Q; Q = trozo(cerrado ? [...Q, Q[0]] : Q, o.frac); cl = false; }
  g.strokeStyle = o.color || C.tinta; g.lineWidth = o.w ?? 4; g.lineCap = "round"; g.lineJoin = "round";
  g.globalAlpha = o.alfa ?? 1;
  traza(Q, cl); g.stroke();
  if (o.doble) {
    let Q2 = tiembla(P, cerrado, (o.amt ?? 1.8) * 1.6 + 0.8, key + "~");
    if (o.frac != null && o.frac < 1) Q2 = trozo(cerrado ? [...Q2, Q2[0]] : Q2, o.frac);
    g.lineWidth = (o.w ?? 4) * 0.4; g.globalAlpha = (o.alfa ?? 1) * 0.55; traza(Q2, cl && !(o.frac < 1)); g.stroke();
  }
  g.globalAlpha = 1;
  return Q;
}
// una forma rellena: color de fondo, texturas recortadas dentro y el contorno de tinta.
// o: relleno, tex [ {k: "trama"|"cruzada"|"lapiz"|"punteado", ...} ], linea (color o false), w, key, amt, alfaRelleno
export function forma(P, o = {}) {
  const g = S.g, key = o.key || "f";
  const Q = o.crudo ? P : tiembla(P, true, o.amt ?? 1.6, key);
  g.save();
  traza(Q, true);
  if (o.relleno) { g.globalAlpha = o.alfaRelleno ?? 1; g.fillStyle = o.relleno; g.fill(); g.globalAlpha = 1; }
  if (o.tex && o.tex.length) { g.clip(); const bb = bbox(Q, 6); o.tex.forEach((t, i) => textura(bb, { key: key + ":" + i, ...t })); }
  g.restore();
  if (o.linea !== false) {
    g.strokeStyle = o.linea || C.tinta; g.lineWidth = o.w ?? 4; g.lineJoin = "round"; g.lineCap = "round";
    g.globalAlpha = o.alfaLinea ?? 1; traza(Q, true); g.stroke(); g.globalAlpha = 1;
  }
  return Q;
}
export function textura(bb, t) {
  if (t.k === "trama") trama(bb, t);
  else if (t.k === "cruzada") { trama(bb, t); trama(bb, { ...t, a: (t.a ?? 0.7) + (t.a2 ?? 1.25), key: t.key + "x" }); }
  else if (t.k === "lapiz") lapiz(bb, t);
  else if (t.k === "punteado") punteado(bb, t);
  else if (t.k === "fn") t.fn(bb);
}
// rayado paralelo dentro del recorte. t: a (ángulo), gap, c, w, al, dash [min, max], dens(x, y) -> 0..1
export function trama(bb, t) {
  const g = S.g, a = t.a ?? 0.7, gap = t.gap ?? 7, Sd = azar("hs", t.key), R = azar("hj", t.key, S.B);
  const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, rad = Math.hypot(bb.x1 - bb.x0, bb.y1 - bb.y0) / 2 + 4;
  const ca = Math.cos(a), sa = Math.sin(a), dens = t.dens, jit = t.jit ?? 0.9, dash = t.dash;
  g.beginPath();
  for (let d = -rad; d <= rad; d += gap) {
    const dd = d + Sd.n(gap * 0.3);
    let u = -rad + (dash ? Sd.r(0, dash[1]) : 0);
    while (u < rad) {
      const len = dash ? Sd.r(dash[0], dash[1]) : rad * 2, u2 = Math.min(rad, u + len);
      const mu = (u + u2) / 2, mx = cx + ca * mu - sa * dd, my = cy + sa * mu + ca * dd, p = Sd.f();
      if (!dens || p < dens(mx, my)) {
        const e1 = R.n(jit), e2 = R.n(jit);
        g.moveTo(cx + ca * u - sa * (dd + e1), cy + sa * u + ca * (dd + e1));
        g.lineTo(cx + ca * u2 - sa * (dd + e2), cy + sa * u2 + ca * (dd + e2));
      }
      u = u2 + (dash ? Sd.r(t.skip?.[0] ?? 3, t.skip?.[1] ?? 12) : 0);
    }
  }
  g.strokeStyle = t.c || C.tinta; g.lineWidth = t.w ?? 1.3; g.globalAlpha = t.al ?? 0.5; g.lineCap = "round";
  g.stroke(); g.globalAlpha = 1;
}
// trazos cortos de lápiz de color, en diagonal
export function lapiz(bb, t) {
  const g = S.g, Sd = azar("ps", t.key), R = azar("pj", t.key, S.B);
  const area = (bb.x1 - bb.x0) * (bb.y1 - bb.y0);
  const n = Math.min(t.max ?? 7000, t.n ?? Math.floor(area / (t.per ?? 600)));
  const a = t.a ?? -0.95, L = t.len ?? 16, dens = t.dens;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const x = Sd.r(bb.x0, bb.x1), y = Sd.r(bb.y0, bb.y1), p = Sd.f(), aa = a + Sd.n(0.22), l = L * (0.5 + Sd.f() * 0.7);
    if (dens && p > dens(x, y)) continue;
    const jx = R.n(1.1), jy = R.n(1.1), dx = Math.cos(aa) * l / 2, dy = Math.sin(aa) * l / 2;
    g.moveTo(x - dx + jx, y - dy + jy); g.lineTo(x + dx + jx, y + dy + jy);
  }
  g.strokeStyle = t.c; g.lineWidth = t.w ?? 1.6; g.globalAlpha = t.al ?? 0.45; g.lineCap = "round";
  g.stroke(); g.globalAlpha = 1;
}
// punteado de puntos cuadrados (grava, piel de fruta, polvo, texturas porosas)
export function punteado(bb, t) {
  const g = S.g, Sd = azar("ss", t.key), R = azar("sj", t.key, S.B);
  const n = t.n ?? 400, sz = t.s ?? 2.4, dens = t.dens, jit = t.jit ?? 0.8;
  g.fillStyle = t.c || C.tinta; g.globalAlpha = t.al ?? 1; g.beginPath();
  for (let i = 0; i < n; i++) {
    const x = Sd.r(bb.x0, bb.x1), y = Sd.r(bb.y0, bb.y1), p = Sd.f(), s = sz * (0.6 + Sd.f() * 0.8);
    if (dens && p > dens(x, y)) continue;
    g.rect(x + R.n(jit), y + R.n(jit), s, s);
  }
  g.fill(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- la luz
// la luz viene SIEMPRE de arriba a la izquierda: sombra(bb) da una densidad de 0 (luz) a 1 (sombra) que crece hacia
// abajo a la derecha. desde/hasta: dónde empieza y dónde es total (en fracción de la diagonal). ang: otra dirección.
export function sombra(bb, o = {}) {
  const x0 = bb.x0, y0 = bb.y0, w = Math.max(1, bb.x1 - bb.x0), h = Math.max(1, bb.y1 - bb.y0);
  const ang = o.ang ?? Math.PI / 4, ca = Math.cos(ang), sa = Math.sin(ang), desde = o.desde ?? 0.42, hasta = o.hasta ?? 1.0;
  return (x, y) => clamp(((((x - x0) / w) * ca + ((y - y0) / h) * sa) / (ca + sa) - desde) / (hasta - desde));
}
// el material de un sólido: lápiz claro donde da la luz, lápiz oscuro y trama de tinta donde no, y cruzada en lo
// más hondo. Es lo que da volumen a cualquier cosa. o: desde, hasta, ang, gap, hondo (0..1, cuánta cruzada), liso,
// dens (una densidad de sombra propia, (x, y) -> 0..1: para esferas y cilindros)
export function material(P, color, o = {}) {
  const bb = bbox(P), d = o.dens || sombra(bb, o), hondo = o.hondo ?? 0.5, gap = o.gap ?? 7;
  const tex = [
    { k: "lapiz", c: claro(color, 0.5), al: 0.55, per: o.per ?? 420, dens: (x, y) => 1 - d(x, y) },
    { k: "lapiz", c: oscuro(color, 0.32), al: 0.4, per: o.per ?? 420, dens: (x, y) => d(x, y) },
  ];
  if (!o.liso) tex.push({ k: "trama", a: o.a ?? 0.75, gap, al: 0.5, w: 1.35, dash: [14, 60], dens: (x, y) => clamp(d(x, y) * 1.5 - 0.15) });
  if (!o.liso && hondo > 0) tex.push({ k: "cruzada", a: (o.a ?? 0.75) + 0.1, gap: gap + 1, al: 0.42 * hondo, w: 1.15, dash: [10, 40], dens: (x, y) => clamp((d(x, y) - 0.45) * 2.2) });
  return tex;
}
// un sólido: forma + material. Lo más usado del kit. o: lo de forma() y lo de material()
export function solido(P, color, o = {}) {
  const Q = o.crudo ? P : tiembla(P, true, o.amt ?? 1.6, o.key || "s");
  return forma(Q, { ...o, crudo: true, relleno: color, tex: [...material(Q, color, o), ...(o.tex || [])] });
}
// la sombra que algo deja en el suelo: una elipse rayada, sin contorno, abajo a la derecha de la cosa
export function sombraSuelo(cx, cy, rx, ry, key = "ss", o = {}) {
  forma(elipse(cx, cy, rx, ry, 0, 36), { relleno: o.relleno ?? "rgba(58,36,23,0.16)", linea: false, key, tex: [{ k: "trama", a: 0.8, gap: 5, al: o.al ?? 0.5, w: 1.2 }] });
}
// una mancha de luz (ventana, lámpara, pantalla): lápiz claro sin contorno
export function luzSuave(P, color = "#fff6dc", key = "luz", al = 0.5) {
  forma(P, { relleno: alfa(color, 0.07), linea: false, key, tex: [{ k: "lapiz", c: color, al, per: 140, a: -0.6 }] });
}

// ---------------------------------------------------------------- el papel
// el grano del papel por encima de todo, en la pantalla (lo pone main.js después de cada plano)
export function grano(o = {}) {
  const g = S.g;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const R = azar("grano", S.B), n = o.n ?? 2600;
  g.fillStyle = o.oscuro || "rgba(70,45,25,0.13)"; g.beginPath();
  for (let i = 0; i < n; i++) g.rect(R.r(0, W), R.r(0, H), 1.8, 1.8);
  g.fill();
  g.fillStyle = o.claro || "rgba(255,250,236,0.20)"; g.beginPath();
  for (let i = 0; i < n; i++) g.rect(R.r(0, W), R.r(0, H), 2, 2);
  g.fill();
  g.strokeStyle = "rgba(80,55,35,0.07)"; g.lineWidth = 1; g.beginPath();
  for (let i = 0; i < 90; i++) { const x = R.r(0, W), y = R.r(0, H), a = R.r(0, TAU), l = R.r(6, 22); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); }
  g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- fundir una cosa en otra
// A se convierte en B (una gota en un cubito, un boceto en el objeto, un icono en otro): cada una se dibuja entera en
// un lienzo aparte con la misma cámara y se ponen una sobre otra con su alfa. Así nada se ve a medias por dentro
// (dibujar algo con globalAlpha directamente enseña sus tramas y contornos a través). k: de 0 (solo A) a 1 (solo B).
const aparte = [];
let hondura = 0;
function lienzoAparte(i) {
  if (!aparte[i]) { const c = document.createElement("canvas"); c.width = W; c.height = H; aparte[i] = c; }
  return aparte[i];
}
export function funde(fnA, fnB, k) {
  k = clamp(k);
  if (k <= 0.001) return fnA && fnA();
  if (k >= 0.999) return fnB && fnB();
  const g = S.g, M = g.getTransform(), e = k * k * (3 - 2 * k);
  for (const [fn, al] of [[fnA, 1 - e], [fnB, e]]) {
    if (!fn) continue;
    const c = lienzoAparte(hondura), o = c.getContext("2d");
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.globalAlpha = 1; o.setTransform(M);
    hondura++; S.g = o; fn(); S.g = g; hondura--;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = al; g.drawImage(c, 0, 0); g.restore();
  }
}
