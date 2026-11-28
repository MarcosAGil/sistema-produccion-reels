// La tiza: los colores del look y el motor del trazo. Todo lo que se dibuja en la pizarra pasa por aquí.
//
//   linea(P, o)          escribe una polilínea en tiza, hasta o.p (0..1) de su largo, en el orden de sus puntos
//   escribe(lista, p)    escribe una lista de trazos uno detrás de otro (así se dibuja cualquier cosa: mira abajo)
//   rayado(poly, o)      los segmentos de un relleno rayado dentro de un contorno (para «relleno» en una lista)
//   punto(x, y, r, o)    un punto de tiza (ojos, puntos de la i, cuentas)
//   polvo(x, y, n, o)    unos granos sueltos (donde la tiza se levanta o golpea)
//   polvoAire(x0, y0, x1, y1, o)   el polvo de tiza que flota y cae despacio por una zona, siempre en marcha
//   erosiona(g, m)       el grano de la pizarra se come la tiza: lo llama main.js una vez por fotograma
//
// CÓMO ES UN TRAZO  Un trazo de tiza no es una línea de grosor fijo: entra apretado (un 12 % más ancho), se aligera
// por el medio, tiene huecos donde la tiza no agarra (el ruido de la línea) y suelta dos a cinco granos al
// levantarse. Mientras se escribe, la punta deja caer polvo. Después, el grano de la pizarra (erosiona) se come
// los poros: por eso el borde sale roto y el centro casi lleno. Nada brilla, nada tiene degradado.
//
// UNA LISTA DE TRAZOS  [{ P, col, w }, { relleno: contorno, col, modo: 'rayado' | 'cruzado' | 'canto' }, { puntos, col }]
// se escribe en su orden con escribe(lista, p): así una pieza nueva hereda el look sola.
import { S, RNG, hash, ruido1, clamp, lerp, dist, largo, remuestrea, caja2, lienzo } from "./base.js";

// ---------- las tizas ----------
export const TIZA = {
  blanca: "#f2efe4",   // TODO lo que es estructura: contornos, letra, flechas, ejes
  amarilla: "#f6d86b", // EL ACENTO: lo que la voz marca en este plano (una cosa)
  rosa: "#f2a1b4",     // lo que está mal, lo que se corrige, lo que quema o cuesta
  azul: "#8ccbee",     // lo frío, el agua, las pantallas, lo que es de otro (la segunda mano)
  naranja: "#f4a15c",  // lo cálido y lo que se sigue de un plano a otro (el componente que se rastrea)
};
export const PIZARRA = {
  verde: "#20392f",    // el fondo: verde pizarra hondo (con su moteado de ±4 %)
  oscuro: "#152820",   // las esquinas y la viñeta
  claro: "#2b4a3d",    // donde da la luz de la ventana
  madera: "#8a5a34", maderaOscura: "#5e3b21", maderaClara: "#b07a48",
  pared: "#dcd3bf", zocalo: "#5f7f6a",
  fieltro: "#6b6a66",
};
export const color = (c) => TIZA[c] || c || TIZA.blanca;
// el grosor de la tiza para un tamaño de letra o de objeto: nunca menos de 4 px (más fino, el grano lo borra)
export const grosor = (tam, k = 0.085) => Math.max(5, tam * k);

// ---------- el temblor de la mano (fijo: la tiza no se mueve una vez escrita) ----------
function tiembla(P, amp, key) {
  if (amp <= 0 || P.length < 3) return P;
  const out = [];
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    if (i) s += dist(P[i - 1], P[i]);
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const d = (ruido1(s / 60, key) - 0.5) * 2 * amp + (ruido1(s / 17, key + 7) - 0.5) * amp * 0.5;
    out.push([P[i][0] - (dy / L) * d, P[i][1] + (dx / L) * d]);
  }
  return out;
}
const keyDe = (P) => hash(Math.round(P[0][0]), Math.round(P[0][1]), Math.round(P[P.length - 1][0]), Math.round(P[P.length - 1][1]), P.length);

// ---------- un trazo ----------
// o: col, w (grosor en px, 10 por defecto), p (0..1, cuánto se ha escrito), key (semilla), alfa (0..1: 0,55 es tiza
//    «a medio apretar», para lo secundario), temblor (px), polvo (false: sin granos al levantar)
// Devuelve { punta: [x, y] | null, fin: [x, y], largo }
export function linea(P, o = {}) {
  const g = S.g;
  if (!g || !P || P.length < 2) return { punta: null, fin: P && P[0], largo: 0 };
  const p = clamp(o.p ?? 1), col = color(o.col), w = o.w ?? 10, key = o.key ?? keyDe(P), alfa = o.alfa ?? 1;
  let Q = remuestrea(P, Math.max(3, Math.min(6, w * 0.7)));
  Q = tiembla(Q, o.temblor ?? Math.min(2.4, 0.6 + w * 0.16), key);
  const Ls = [0];
  for (let i = 1; i < Q.length; i++) Ls.push(Ls[i - 1] + dist(Q[i - 1], Q[i]));
  const total = Ls[Ls.length - 1] || 1, corte = p * total;
  if (p <= 0) return { punta: null, fin: Q[Q.length - 1], largo: total };
  g.save();
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = col; g.fillStyle = col;
  // el perfil: entra apretado, se aligera por el medio, al final se levanta; y los huecos donde no agarra
  const perfil = (s) => {
    const u = s / total, ent = Math.max(0, 1 - s / Math.max(8, w * 2.2)), sal = Math.max(0, 1 - (total - s) / Math.max(6, w * 1.5));
    const presion = 0.9 + 0.12 * ent + 0.05 * Math.sin(u * Math.PI * 1.3 + (hash(key) % 7)) - 0.18 * sal;
    const n = ruido1(s / 34, key + 3), hueco = n < 0.2 ? 0.35 + n * 2.5 : 1;
    return { w: w * presion * (0.93 + 0.14 * ruido1(s / 9, key + 9)), a: alfa * hueco * (0.86 + 0.14 * ruido1(s / 13, key + 5)) };
  };
  // las normales, para las vetas: la punta de la tiza no deja una línea lisa sino tres o cuatro vetas paralelas
  // que agarran distinto (eso es lo que hace que se lea «tiza» y no «lápiz»)
  const N = Q.map((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; });
  const tramoA = (desp, ancho, alfaDe) => {
    let i = 0;
    while (i < Q.length - 1 && Ls[i] < corte) {
      const j = Math.min(Q.length - 1, i + 3), pr = perfil(Ls[i]), d = desp * pr.w / w;
      const pt = (k) => [Q[k][0] + N[k][0] * d, Q[k][1] + N[k][1] * d];
      g.globalAlpha = clamp(alfaDe(pr, Ls[i])); g.lineWidth = Math.max(1, ancho * pr.w / w);
      g.beginPath(); const a = pt(i); g.moveTo(a[0], a[1]);
      for (let k = i + 1; k <= j; k++) {
        const b = pt(k);
        if (Ls[k] > corte) { const c = pt(k - 1), q = (corte - Ls[k - 1]) / ((Ls[k] - Ls[k - 1]) || 1); g.lineTo(lerp(c[0], b[0], q), lerp(c[1], b[1], q)); break; }
        g.lineTo(b[0], b[1]);
      }
      g.stroke(); i = j;
    }
  };
  tramoA(0, w * 1.6, (pr) => pr.a * 0.1);                                      // el halo de polvo (el grano lo rompe)
  tramoA(0, w * 0.95, (pr) => pr.a * 0.55);                                    // el cuerpo
  const nv = w >= 6 ? 4 : 2;
  for (let k = 0; k < nv; k++) {                                               // las vetas
    const off = ((k + 0.5) / nv - 0.5) * w * 0.62;
    tramoA(off, w * 0.34, (pr, s) => pr.a * (0.35 + 0.65 * ruido1(s / (18 + k * 7), key + 31 * k)));
  }
  // la punta: dónde va la tiza ahora mismo
  let punta = null;
  if (p < 1) {
    let k = 1; while (k < Q.length - 1 && Ls[k] < corte) k++;
    const q = (corte - Ls[k - 1]) / ((Ls[k] - Ls[k - 1]) || 1);
    punta = [lerp(Q[k - 1][0], Q[k][0], q), lerp(Q[k - 1][1], Q[k][1], q)];
    // el polvo que cae de la punta mientras escribe (cambia 12 veces por segundo)
    g.globalAlpha = 0.75 * alfa;
    for (let n = 0; n < 5; n++) {
      const R = RNG("pv", key, S.B, n), cae = R.r(0, 1) ** 2 * 34;
      g.beginPath(); g.arc(punta[0] + R.n(w * 0.9), punta[1] + w * 0.3 + cae, R.r(0.7, 1.9), 0, Math.PI * 2); g.fill();
    }
  } else if (o.polvo !== false) {
    // al levantar la tiza: de uno a tres granos un poco por delante del final
    const a = Q[Math.max(0, Q.length - 3)], b = Q[Q.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, R = RNG("lev", key);
    const n = R.i(1, 3);
    g.globalAlpha = 0.6 * alfa;
    for (let i = 0; i < n; i++) {
      const ad = R.r(2, w * 1.6 + 4), la = R.n(w * 0.8);
      g.beginPath(); g.arc(b[0] + (dx / L) * ad - (dy / L) * la, b[1] + (dy / L) * ad + (dx / L) * la, R.r(0.7, Math.max(1.1, w * 0.16)), 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
  return { punta, fin: Q[Q.length - 1], largo: total };
}

// ---------- un punto ----------
export function punto(x, y, r = 6, o = {}) {
  const g = S.g, R = RNG("pt", o.key ?? hash(Math.round(x), Math.round(y)));
  if ((o.p ?? 1) <= 0) return;
  g.save(); g.fillStyle = color(o.col); g.globalAlpha = (o.alfa ?? 1) * 0.95;
  g.beginPath();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, rr = r * (0.82 + R.r(0, 0.3)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.restore();
}
export function polvo(x, y, n = 6, o = {}) {
  const g = S.g, R = RNG("polvo", o.key ?? hash(Math.round(x), Math.round(y)), o.mueve ? S.B : 0), rad = o.radio ?? 14;
  g.save(); g.fillStyle = color(o.col); g.globalAlpha = o.alfa ?? 0.7;
  for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + R.n(rad), y + R.n(rad * 0.6) + (o.cae ? R.r(0, o.cae) : 0), R.r(0.7, 2.2), 0, Math.PI * 2); g.fill(); }
  g.restore();
}

/** El polvo de tiza en el aire: n granos que caen despacio y en zigzag por la caja (x0, y0)-(x1, y1), cada uno con su
 *  ciclo (de 2 a 4 s), siempre en marcha. Sale después de escribir o borrar mucho y mantiene vivo un plano que ya está
 *  dibujado. Todo sale de t (S.t si no se da). o: { n (26), t, alfa (0,5), col, key } */
export function polvoAire(x0, y0, x1, y1, o = {}) {
  const g = S.g, n = o.n ?? 26, t = o.t ?? S.t ?? 0;
  g.save(); g.fillStyle = color(o.col);
  for (let i = 0; i < n; i++) {
    const R = RNG("aire", o.key ?? 1, i), ciclo = R.r(2, 4), k = ((t + R.r(0, ciclo)) / ciclo) % 1;
    const x = lerp(x0, x1, R.r(0, 1)) + Math.sin(k * 6.3 * R.r(0.8, 1.6) + i) * 18, y = lerp(y0, y1, (R.r(0, 0.6) + k * 0.5) % 1);
    g.globalAlpha = (o.alfa ?? 0.5) * Math.sin(Math.PI * k);
    g.beginPath(); g.arc(x, y, R.r(1, 2.8), 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// ---------- rellenos ----------
// los segmentos de un rayado dentro del contorno cerrado poly: líneas paralelas a ang (radianes; -0,9 = la diagonal
// de la mano derecha), separadas sep px, que no llegan del todo al borde (o se pasan un poco, a mano)
export function rayado(poly, o = {}) {
  const ang = o.ang ?? -0.9, sep = o.sep ?? 15, key = o.key ?? keyDe(poly), R = RNG("ray", key);
  const c = Math.cos(-ang), s = Math.sin(-ang), rot = poly.map(([x, y]) => [x * c - y * s, x * s + y * c]);
  const b = caja2(rot), segs = [];
  let fila = 0;
  for (let y = b.y0 + sep * 0.5; y < b.y1; y += sep, fila++) {
    const xs = [];
    for (let i = 0; i < rot.length; i++) {
      const A = rot[i], B = rot[(i + 1) % rot.length];
      if ((A[1] <= y && B[1] > y) || (B[1] <= y && A[1] > y)) xs.push(A[0] + (y - A[1]) / (B[1] - A[1]) * (B[0] - A[0]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      let x0 = xs[i] + R.r(-0.15, 0.35) * sep, x1 = xs[i + 1] - R.r(-0.15, 0.35) * sep;
      if (x1 - x0 < sep * 0.4) continue;
      if (fila % 2) [x0, x1] = [x1, x0];   // ida y vuelta, como la mano
      const yy = y + R.n(sep * 0.12), c2 = Math.cos(ang), s2 = Math.sin(ang);
      const un = (x, yv) => [x * c2 - yv * s2, x * s2 + yv * c2];
      segs.push([un(x0, yy), un((x0 + x1) / 2, yy + R.n(1.5)), un(x1, yy + R.n(sep * 0.12))]);
    }
  }
  return segs;
}
function trazosDeRelleno(it) {
  const modo = it.modo || "rayado", base = { col: it.col, alfa: it.alfa ?? (modo === "canto" ? 0.42 : 0.78) };
  if (modo === "canto") {   // la tiza tumbada: franjas anchas y flojas que el grano rompe
    const sep = it.sep ?? 26;
    return rayado(it.relleno, { ang: it.ang ?? -0.35, sep, key: it.key }).map((P, i) => ({ P, ...base, w: sep * 1.25, temblor: 2, polvo: false, key: (it.key ?? 0) + "c" + i }));
  }
  const w = it.w ?? 5, out = rayado(it.relleno, { ang: it.ang, sep: it.sep, key: it.key }).map((P, i) => ({ P, ...base, w, polvo: false, key: (it.key ?? 0) + "r" + i }));
  if (modo === "cruzado") out.push(...rayado(it.relleno, { ang: (it.ang ?? -0.9) + 1.5, sep: (it.sep ?? 15) * 1.2, key: (it.key ?? 0) + "x" }).map((P, i) => ({ P, ...base, w, polvo: false, key: (it.key ?? 0) + "x" + i })));
  return out;
}

// ---------- escribir una lista de trazos en orden ----------
// lista: [{ P, col, w, alfa, key }, { relleno, col, modo, sep, ang }, { puntos: [[x, y], ...], col, r }]
// p: 0..1 de toda la lista. El reparto es por largo de tinta (un relleno pesa la mitad: la mano va rápida).
// o.key: semilla común. Devuelve la punta (para poner encima el polvo o un rótulo que siga a la tiza).
export function escribe(lista, p = 1, o = {}) {
  const planos = [];
  lista.forEach((it, i) => {
    if (!it) return;
    const k = (o.key ?? "e") + ":" + (it.key ?? i);
    if (it.relleno) for (const tr of trazosDeRelleno({ ...it, key: k })) planos.push({ ...tr, peso: largo(tr.P) * 0.4 });
    else if (it.puntos) planos.push({ ...it, key: k, peso: 18 * it.puntos.length });
    else if (it.P && it.P.length > 1) planos.push({ ...it, key: k, peso: largo(it.P) });
  });
  const total = planos.reduce((s, x) => s + x.peso, 0) || 1;
  let hecho = 0, punta = null;
  const quiero = clamp(p) * total;
  for (const it of planos) {
    if (hecho >= quiero) break;
    const k = clamp((quiero - hecho) / (it.peso || 1));
    if (it.puntos) it.puntos.forEach((q, j) => { if (k * it.puntos.length > j) punto(q[0], q[1], it.r ?? 6, { col: it.col, alfa: it.alfa, key: it.key + j }); });
    else { const r = linea(it.P, { ...it, p: k }); if (r.punta) punta = r.punta; }
    hecho += it.peso;
  }
  return punta;
}

// ---------- el grano de la pizarra se come la tiza ----------
// Un azulejo de ruido fijo en el espacio de la pizarra (se mueve con la cámara): poros finos, motas medianas y
// alguna mancha donde la tiza no agarra. Se aplica con destination-out sobre la capa de tiza.
let AZ = null;
function azulejo() {
  if (AZ) return AZ;
  const N = 320, c = lienzo(N, N), g = c.getContext("2d"), im = g.createImageData(N, N), R = RNG("grano-tiza");
  const celda = (n, sem) => { const v = new Float32Array(n * n); const r = RNG(sem); for (let i = 0; i < v.length; i++) v[i] = r.f(); return v; };
  const m1 = celda(64, "m1"), m2 = celda(14, "m2");
  const muestra = (v, n, x, y) => { const fx = (x / N) * n, fy = (y / N) * n, i = Math.floor(fx), j = Math.floor(fy), kx = fx - i, ky = fy - j, a = v[(j % n) * n + (i % n)], b = v[(j % n) * n + ((i + 1) % n)], cc = v[((j + 1) % n) * n + (i % n)], d = v[((j + 1) % n) * n + ((i + 1) % n)]; const sx = kx * kx * (3 - 2 * kx), sy = ky * ky * (3 - 2 * ky); return lerp(lerp(a, b, sx), lerp(cc, d, sx), sy); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = R.f() * 0.38 + muestra(m1, 64, x, y) * 0.42 + muestra(m2, 14, x, y) * 0.2;
    const a = clamp((v - 0.5) * 3.4);
    const i = (y * N + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 0; im.data[i + 3] = Math.round(a * 255);
  }
  g.putImageData(im, 0, 0);
  return (AZ = c);
}
const PATRONES = new WeakMap();
// m: la transformación del mundo [a, b, c, d, e, f] (la de la cámara), para que el grano vaya pegado a la pizarra
export function erosiona(g, m = [1, 0, 0, 1, 0, 0], fuerza = 1) {
  let pat = PATRONES.get(g);
  if (!pat) { pat = g.createPattern(azulejo(), "repeat"); PATRONES.set(g, pat); }
  g.save(); g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
  g.globalCompositeOperation = "destination-out"; g.globalAlpha = fuerza; g.fillStyle = pat;
  g.fillRect(-4000, -4000, 9000, 10000);
  g.restore();
}
