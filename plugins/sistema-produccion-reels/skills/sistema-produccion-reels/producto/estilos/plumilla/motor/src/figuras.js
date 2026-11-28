// figuras.js: las personas del look plumilla. Una persona se construye con TUBOS (brazos, piernas, cuello), una forma
// de torso y una cabeza, todo con solido(): así hereda sola la línea, la trama y la luz del look.
//
//   persona({ x, y, s, vista, pose, gesto, ropa, piel, pelo, peinado, mira, habla, delante })
//     x, y       los pies (el suelo); s, la altura en px. De cuerpo entero con los pies en el suelo cabe hasta 880 px
//                sin meter la cabeza en el subtítulo; más grande, se corta por las rodillas o se ve de cintura arriba
//     vista      "frente" | "espalda" | "perfil" (perfil mira a la derecha; dir: -1, a la izquierda)
//     pose       POSES.quieto, POSES.saluda(t), POSES.senala, POSES.brazosArriba(t), POSES.jarras, POSES.sostiene,
//                POSES.sostieneUna, POSES.piensa, POSES.cruzados, POSES.pulgar, POSES.teclea(t), POSES.agacha,
//                POSES.rodilla (de perfil), POSES.anda(t) (de perfil), POSES.sentado... o una propia: { izq, der, pi, pd, baja }
//                cada brazo o pierna: [ángulo del hombro, doblez del codo] en grados (0 = colgando; 90 = en cruz hacia
//                fuera; negativo = hacia dentro), o { a: [x, y] }: la mano va a ese punto (en unidades de cuerpo:
//                la persona mide 100, x desde el centro, y desde los pies, hacia arriba negativo)
//     gesto      "normal" | "sonrie" | "sorpresa" | "duda" | "triste" | "serio" | "ojosCerrados"
//     ropa       { arriba, abajo, zapatos } colores; piel; pelo (color); peinado "corto" | "largo" | "mono" | "rizado" | "calvo"
//     delante    una función que se dibuja después del cuerpo y antes de los brazos (lo que lleva en las manos)
//     enMano     { izq, der }: (x, y, ang, u) => ... dibuja lo que coge esa mano (una herramienta, un móvil, una taza)
//                justo antes de la mano, así los dedos quedan por encima. x, y: la muñeca en px; ang: hacia dónde
//                apunta el antebrazo; u: px por unidad de cuerpo. Sirve para coger algo con UNA sola mano.
//     manos      { izq, der }: el gesto de cada mano: "relajada" | "puno" (coge algo) | "senala" | "abierta" | "pulgar"
//     manga      "larga" (lo normal) | "corta"; ladea: la cabeza inclinada (radianes, +: hacia la derecha)
//   Devuelve { manos: { izq: [x, y], der: [x, y] }, cabeza: [x, y, r] } en px: para poner algo en la mano o al lado.
//   cabeza(x, y, r, o)   una cabeza sola, para primeros planos (mismas opciones de cara y pelo)
//   mano(x, y, s, o)     una mano grande: gesto "senala" | "abierta" | "pulgar"; ang (hacia dónde)
import { C, S, TAU, DEG, clamp, lerp, azar, solido, forma, trazo, elipse, rrect, claro, oscuro, remuestrea } from "./tinta.js";

// un tubo alrededor de una línea (brazo, pierna, cuello, cable, manguera): polígono con los extremos redondos
export function tubo(P, r, r2 = r) {
  const n = P.length, L = [], R = [];
  const tg = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i < n; i++) { const [tx, ty] = tg(i), ri = lerp(r, r2, n > 1 ? i / (n - 1) : 0); L.push([P[i][0] - ty * ri, P[i][1] + tx * ri]); R.push([P[i][0] + ty * ri, P[i][1] - tx * ri]); }
  const [ex, ey] = tg(n - 1), ae = Math.atan2(ey, ex), [sx, sy] = tg(0), as = Math.atan2(sy, sx), out = [...L];
  for (let k = 1; k < 8; k++) { const a = ae + Math.PI / 2 - Math.PI * k / 8; out.push([P[n - 1][0] + Math.cos(a) * r2, P[n - 1][1] + Math.sin(a) * r2]); }
  out.push(...R.reverse());
  for (let k = 1; k < 8; k++) { const a = as - Math.PI / 2 - Math.PI * k / 8; out.push([P[0][0] + Math.cos(a) * r, P[0][1] + Math.sin(a) * r]); }
  return out;
}

// las poses: brazos (izq / der, de la pantalla) y piernas (pi / pd); baja: cuánto baja el cuerpo (unidades)
export const POSES = {
  quieto: { izq: [9, 8], der: [9, 8] },
  saluda: (t) => ({ izq: [9, 8], der: [150, 18 + 22 * Math.sin(t * 11)], manoDer: "abierta" }),
  senala: { izq: [9, 8], der: [92, -6], manoDer: "senala" },
  senalaIzq: { izq: [92, -6], der: [9, 8], manoIzq: "senala" },
  brazosArriba: (t) => ({ izq: [158 + 6 * Math.sin(t * 9), 8], der: [158 + 6 * Math.sin(t * 9 + 1), 8], baja: -1.5 * Math.abs(Math.sin(t * 9)), manoIzq: "abierta", manoDer: "abierta" }),
  // las manos en las caderas y los codos hacia fuera
  jarras: { izq: { a: [-12.5, -49] }, der: { a: [12.5, -49] }, manoIzq: "puno", manoDer: "puno" },
  // con las dos manos delante (una caja, una bandeja)
  sostiene: { izq: [12, -100], der: [12, -100], manoIzq: "puno", manoDer: "puno" },
  // con una sola mano: la derecha delante, la izquierda colgando (lo que coge va en enMano.der)
  sostieneUna: { izq: [7, 8], der: [40, -125], manoDer: "puno" },
  piensa: { izq: [12, -100], der: { a: [4, -80] }, gesto: "duda" },
  encoge: { izq: [35, -95], der: [35, -95], manoIzq: "abierta", manoDer: "abierta" },
  cruzados: { izq: { a: [7, -57] }, der: { a: [-7, -55] }, manoIzq: "puno", manoDer: "puno" },
  pulgar: { izq: [9, 8], der: [40, 140], manoDer: "pulgar", gesto: "sonrie" },
  sentado: { izq: [10, -60], der: [10, -60], sentado: true },
  // las dos manos sobre un teclado, a la altura de la cintura, cada una pulsando a su ritmo
  teclea: (t) => ({ izq: { a: [-7.5, -49 + 1.3 * Math.max(0, Math.sin(t * 15))] }, der: { a: [7.5, -49 + 1.3 * Math.max(0, Math.sin(t * 15 + 2))] } }),
  // en cuclillas (de frente o de perfil), con las manos hacia el suelo para trabajar
  agacha: { izq: { a: [-10, -16] }, der: { a: [10, -16] }, pi: [36, -72], pd: [36, -72], baja: 9.5, manoIzq: "puno", manoDer: "puno" },
  // con una rodilla en el suelo (de perfil, mirando a la derecha): montar algo, atarse un zapato
  rodilla: { izq: [55, -30], der: [70, -40], pi: [88, -88], pd: [-6, -84], baja: 23, manoIzq: "puno", manoDer: "puno" },
  anda: (t) => { const f = Math.sin(t * 7.5); return { izq: [-24 * f, 10 + 10 * Math.max(0, f)], der: [24 * f, 10 + 10 * Math.max(0, -f)], pi: [26 * f, -Math.max(0, -f) * 40 - 4], pd: [-26 * f, -Math.max(0, f) * 40 - 4], baja: -1.2 * Math.abs(Math.cos(t * 7.5)) }; },
};

// una mano pequeña de persona, en unidades de cuerpo: palma, pulgar y dedos según el gesto, hacia donde apunta el
// antebrazo (f) y con el pulgar hacia el lado lp (+1 o -1)
function manita(M, Wr, f, lp, gesto, piel, mat, key) {
  const n = [-f[1] * lp, f[0] * lp], at = (a, b) => [Wr[0] + f[0] * a + n[0] * b, Wr[1] + f[1] * a + n[1] * b];
  const pal = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r1 = gesto === "puno" ? 2.3 : 2.6, r2 = gesto === "puno" ? 2.1 : 1.85; pal.push(at(2.4 + Math.cos(a) * r1, Math.sin(a) * r2)); }
  const dedo = (P, r, k) => solido(tubo(M(P), r, r * 0.92), piel, { key: key + k, ...mat, hondo: 0.1 });
  const u = mat.u;
  // el pulgar, por detrás de la palma salvo en el puño
  if (gesto !== "puno" && gesto !== "pulgar") dedo([at(1.2, 1.4), at(3.4, 2.9)], 0.85 * u, "pu");
  if (gesto === "abierta") [[-1.4, -0.3], [-0.5, -0.1], [0.4, 0.1], [1.3, 0.3]].forEach(([b, d], i) => dedo([at(4, b), at(6.6, b * 1.5 + d)], 0.62 * u, "de" + i));
  solido(M(pal), piel, { key: key + "pa", ...mat, hondo: 0.15 });
  if (gesto === "senala") dedo([at(3.6, -0.6), at(8.6, -0.7)], 0.72 * u, "in");
  if (gesto === "pulgar") { const b = at(3.4, 1.9); dedo([b, [b[0] + 0.4, b[1] - 4.4]], 0.95 * u, "pg"); }
  if (gesto === "puno") { dedo([at(1.6, 1.7), at(3.6, 1.2)], 0.8 * u, "pu"); for (const b of [-0.9, 0.2]) trazo(M([at(3.6, b - 0.6), at(4.6, b), at(3.7, b + 0.6)]), { w: mat.w * 0.6, key: key + "nu" + b, amt: 0.3, alfa: 0.75 }); }
  else if (gesto === "relajada") for (const b of [-0.8, 0.2]) trazo(M([at(3.4, b), at(4.9, b * 1.2)]), { w: mat.w * 0.55, key: key + "dl" + b, amt: 0.3, alfa: 0.7 });
}
const ROPA = { arriba: C.turquesa, abajo: "#5b6b8c", zapatos: "#4a3426" };

// un brazo o una pierna: del punto O, con [ángulo, doblez] o { a: destino }. sx: +1 hacia la derecha de la pantalla
function miembro(O, spec, l1, l2, sx, codoFuera = 1) {
  if (spec && spec.a) {
    const T = spec.a, dx = T[0] - O[0], dy = T[1] - O[1], d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.1, l1 + l2 - 0.05);
    const base = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), a1 = base - k * sx * codoFuera;
    const E = [O[0] + Math.cos(a1) * l1, O[1] + Math.sin(a1) * l1], a2 = Math.atan2(T[1] - E[1], T[0] - E[0]);
    return [O, E, [E[0] + Math.cos(a2) * l2, E[1] + Math.sin(a2) * l2]];
  }
  const [th, ph] = spec, a = th * DEG, b = (th + ph) * DEG;
  const E = [O[0] + Math.sin(a) * sx * l1, O[1] + Math.cos(a) * l1];
  return [O, E, [E[0] + Math.sin(b) * sx * l2, E[1] + Math.cos(b) * l2]];
}

export function persona(o = {}) {
  const u = (o.s ?? 1000) / 100, vista = o.vista || "frente", dir = o.dir ?? 1, key = o.key || "p";
  const pose = (typeof o.pose === "function" ? o.pose(S.t) : o.pose) || POSES.quieto;
  const ropa = { ...ROPA, ...(o.ropa || {}) }, piel = o.piel || C.piel, pelo = o.pelo || C.pelo;
  const sentado = !!pose.sentado, fl = vista === "perfil" && dir < 0 ? -1 : 1;
  const ox = o.x ?? 540, oy = (o.y ?? 1700) + (pose.baja || 0) * u;
  // de unidades de cuerpo (la persona mide 100) a px del dibujo
  const M = (P) => P.map(([a, b]) => [ox + a * u * fl, oy + b * u]);
  const mat = { w: o.w ?? Math.max(3, Math.min(5.5, u * 0.5)) };
  const k = (n) => key + n;
  const hombroY = sentado ? -53 : -74, caderaY = sentado ? -24 : -45;
  const pierna = (lado, spec) => {
    const sx = lado, O = vista === "perfil" ? [0, caderaY] : [5.5 * sx, caderaY];
    let P;
    if (sentado) P = vista === "perfil" ? [O, [16, caderaY], [17, -2]] : [O, [7.5 * sx, caderaY + 6], [8 * sx, -2]];
    else P = miembro(O, spec || [3, -3], 21.5, 21.5, vista === "perfil" ? 1 : sx);
    solido(tubo(M(P), 5.3 * u, 4.3 * u), ropa.abajo, { key: k("pi" + lado), ...mat, hondo: 0.35 });
    const F = P[2], K = P[1], fx = vista === "perfil" ? 4 : 2.2 * sx;
    // la espinilla tumbada (rodilla en el suelo): el pie queda de puntillas, vertical, detrás
    if (Math.abs(F[0] - K[0]) > Math.abs(F[1] - K[1]) * 1.4) solido(M(elipse(F[0] + Math.sign(F[0] - K[0]) * 1.2, F[1] - 1.5, 2.6, 4.2, 0, 20)), ropa.zapatos, { key: k("za" + lado), ...mat, hondo: 0.2 });
    else solido(M(elipse(F[0] + fx, F[1] + 0.5, vista === "perfil" ? 6.8 : 5.4, 3, 0, 20)), ropa.zapatos, { key: k("za" + lado), ...mat, hondo: 0.2 });
  };
  if (vista === "perfil") { pierna(1, pose.pd); pierna(1, pose.pi); }
  else { pierna(-1, pose.pi); pierna(1, pose.pd); }
  const manos = {};
  const brazo = (lado, spec, manoG, nombre) => {
    const sx = lado, O = vista === "perfil" ? [0, hombroY + 3.8] : [10.7 * sx, hombroY + 4.6];
    // los destinos { a } de las poses están pensados de pie: sentado, el cuerpo es 21 unidades más bajo
    const sp = sentado && spec && spec.a ? { a: [spec.a[0], spec.a[1] + 21] } : spec;
    const P = miembro(O, sp || [9, 8], 14, 13, vista === "perfil" ? 1 : sx);
    const [A, E, Wr] = P, ang = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), f = [Math.cos(ang), Math.sin(ang)];
    const lerp2 = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    const mm = { ...mat, u };
    if (o.manga === "corta") {
      solido(tubo(M([A, E, Wr]), 2.6 * u, 2.1 * u), piel, { key: k("bp" + lado), ...mat, hondo: 0.3 });
      solido(tubo(M([A, lerp2(A, E, 0.6)]), 3.4 * u, 3.15 * u), ropa.arriba, { key: k("br" + lado), ...mat, hondo: 0.35 });
    } else {
      const Cf = lerp2(E, Wr, 0.8);
      solido(tubo(M([Cf, Wr]), 1.9 * u, 1.8 * u), piel, { key: k("mu" + lado), ...mat, hondo: 0.2 });
      solido(tubo(M([A, E, Cf]), 3.2 * u, 2.55 * u), ropa.arriba, { key: k("br" + lado), ...mat, hondo: 0.35 });
      // el puño de la manga y el pliegue del codo
      const n = [-f[1], f[0]];
      trazo(M([[Cf[0] + n[0] * 2.3 - f[0] * 0.5, Cf[1] + n[1] * 2.3 - f[1] * 0.5], [Cf[0] - n[0] * 2.3 - f[0] * 0.5, Cf[1] - n[1] * 2.3 - f[1] * 0.5]]), { w: mat.w * 0.6, key: k("pm" + lado), amt: 0.3, alfa: 0.8 });
    }
    const angulo = Math.atan2(E[1] - A[1], E[0] - A[0]) - ang;
    if (Math.abs(Math.sin(angulo)) > 0.35) { const s2 = Math.sign(Math.sin(angulo)), n = [-f[1] * s2, f[0] * s2]; trazo(M([[E[0] + n[0] * 1.2, E[1] + n[1] * 1.2], [E[0] + n[0] * 2.4 - f[0] * 1.4, E[1] + n[1] * 2.4 - f[1] * 1.4]]), { w: mat.w * 0.55, key: k("co" + lado), amt: 0.3, alfa: 0.7 }); }
    const [px, py] = M([Wr])[0], [ex, ey] = M([E])[0];
    manos[nombre] = [px, py];
    const fn = o.enMano && o.enMano[nombre];
    if (fn) { S.g.save(); fn(px, py, Math.atan2(py - ey, px - ex), u); S.g.restore(); }
    const gesto = manoG || (o.manos && o.manos[nombre]) || (fn ? "puno" : "relajada");
    manita(M, Wr, f, vista === "perfil" ? -1 : -sx, gesto, piel, mm, k("ma" + lado));
  };
  if (vista === "perfil") brazo(1, pose.izq, pose.manoIzq, "izq");
  const T = sentado
    ? [[-13, hombroY - 1], [13, hombroY - 1], [14.5, hombroY + 4], [11.5, caderaY + 2], [-11.5, caderaY + 2], [-14.5, hombroY + 4]]
    : [[-9, hombroY - 1.5], [9, hombroY - 1.5], [12.4, hombroY + 0.2], [14, hombroY + 4.2], [10.5, -52], [11.8, caderaY + 1], [-11.8, caderaY + 1], [-10.5, -52], [-14, hombroY + 4.2], [-12.4, hombroY + 0.2]];
  const Tp = vista === "perfil" ? T.map(([x, y]) => [x * 0.55 + (y > -60 ? 0.6 : 0), y]) : T;
  solido(tubo(M([[0, hombroY + 1], [0, hombroY - 6]]), 3.2 * u), piel, { key: k("cu"), ...mat, hondo: 0.5 });
  solido(M(remuestrea(Tp, true, 3)), ropa.arriba, { key: k("to"), ...mat });
  if (vista === "frente") trazo(M([[-4.5, hombroY - 0.5], [0, hombroY + 3.5], [4.5, hombroY - 0.5]]), { w: mat.w * 0.8, key: k("ce"), amt: 0.8 });
  if (typeof o.delante === "function") o.delante(u);
  if (vista === "perfil") brazo(1, pose.der, pose.manoDer, "der");
  else { brazo(-1, pose.izq, pose.manoIzq, "izq"); brazo(1, pose.der, pose.manoDer, "der"); }
  // la cabeza, inclinada sobre el cuello si se pide (ladea)
  const la = (o.ladea ?? pose.ladea ?? 0) * fl, cuX = 0, cuY = hombroY - 4, cl = Math.cos(la), sl = Math.sin(la);
  const Mc = la ? (P) => M(P.map(([a, b]) => [cuX + (a - cuX) * cl - (b - cuY) * sl, cuY + (a - cuX) * sl + (b - cuY) * cl])) : M;
  dibujaCabeza(Mc, u, 0, hombroY - 13.2, 9.4, { ...o, gesto: o.gesto || pose.gesto || "normal", vista, piel, pelo, mat, key, fl });
  const [hx, hy] = Mc([[0, hombroY - 13.2]])[0];
  return { manos, cabeza: [hx, hy, 9.4 * u] };
}

export function cabeza(x, y, r, o = {}) {
  const u = r / 8.6, M = (P) => P.map(([a, b]) => [x + a * u, y + b * u]), mat = { w: o.w ?? Math.max(3.5, Math.min(6, u * 0.45)) };
  if (o.hombros !== false) solido(M(remuestrea([[-12, 10], [12, 10], [26, 18], [30, 34], [-30, 34], [-26, 18]], true, 2)), (o.ropa && o.ropa.arriba) || ROPA.arriba, { key: (o.key || "c") + "ho", ...mat });
  if (o.hombros !== false) solido(tubo(M([[0, 12], [0, 5]]), 3.4 * u), o.piel || C.piel, { key: (o.key || "c") + "cu", ...mat, hondo: 0.5 });
  dibujaCabeza(M, u, 0, 0, 8.6, { ...o, piel: o.piel || C.piel, pelo: o.pelo || C.pelo, mat, fl: 1 });
}

function dibujaCabeza(M, u, x, y, r, o) {
  const g = S.g, vista = o.vista || "frente", key = o.key || "c", mat = o.mat, piel = o.piel, pelo = o.pelo, peinado = o.peinado || "corto", lw = mat.w;
  const k = (n) => key + "c" + n;
  const [mx, my] = o.mira || [0, 0];
  if (peinado === "largo") for (const sx of vista === "perfil" ? [-1] : [-1, 1]) {
    // dos cortinas de pelo a los lados que caen hasta los hombros (sin tapar el cuello: si no, parece barba)
    const P = [[x + sx * r * 0.2, y - r * 0.95], [x + sx * r * 1.12, y - r * 0.45], [x + sx * r * 1.2, y + r * 0.6], [x + sx * r * 1.3, y + r * 1.55], [x + sx * r * 0.62, y + r * 1.5], [x + sx * r * 0.72, y + r * 0.5], [x + sx * r * 0.5, y - r * 0.2]];
    solido(M(P), pelo, { key: k("pl" + sx), ...mat, hondo: 0.5, tex: [{ k: "trama", a: 1.4, gap: 6, al: 0.3, w: 1.2 }] });
  }
  if (peinado === "mono") solido(M(elipse(x + (vista === "perfil" ? -r * 0.7 : 0), y - r * 1.15, r * 0.5, r * 0.45, 0, 20)), pelo, { key: k("mo"), ...mat });
  if (vista === "perfil") {
    const P = [...elipse(x, y, r, r * 1.05, 0, 30, -Math.PI * 0.9, Math.PI * 0.25), [x + r * 1.08, y + r * 0.3], [x + r * 0.8, y + r * 0.55], [x + r * 0.55, y + r * 0.95], [x - r * 0.2, y + r * 1.0], [x - r * 0.7, y + r * 0.75]];
    solido(M(P), piel, { key: k("ca"), ...mat, hondo: 0.2 });
  } else solido(M(elipse(x, y, r, r * 1.06, 0, 32)), piel, { key: k("ca"), ...mat, hondo: 0.2 });
  const oreja = (sx) => solido(M(elipse(x + sx * r * 0.98, y + r * 0.1, r * 0.2, r * 0.3, 0, 14)), oscuro(piel, 0.05), { key: k("or" + sx), ...mat, hondo: 0 });
  if (vista === "frente" || vista === "espalda") { oreja(-1); oreja(1); } else oreja(-0.15);
  if (peinado !== "calvo") {
    let P;
    if (vista === "espalda") P = [...elipse(x, y - r * 0.05, r * 1.04, r * 1.02, 0, 30, Math.PI * 0.92, Math.PI * 2.08), [x + r * 0.9, y + r * 0.75], [x + r * 0.5, y + r * 1.02], [x - r * 0.5, y + r * 1.02], [x - r * 0.9, y + r * 0.75]];
    else if (vista === "perfil") P = [...elipse(x - r * 0.08, y - r * 0.12, r * 1.06, r * 1.0, 0, 30, Math.PI * 0.55, Math.PI * 1.95), [x + r * 0.25, y - r * 0.45], [x - r * 0.35, y - r * 0.2], [x - r * 0.55, y + r * 0.5]];
    else P = [...elipse(x, y - r * 0.1, r * 1.06, r * 1.0, 0, 30, Math.PI * 1.0, Math.PI * 2.0), [x + r * 1.0, y - r * 0.05], [x + r * 0.55, y - r * 0.5], [x - r * 0.2, y - r * 0.55], [x - r * 0.75, y - r * 0.35], [x - r * 1.0, y - r * 0.05]];
    if (peinado === "rizado") P = P.map(([px, py], i) => [px + Math.cos(i * 1.7) * r * 0.07, py + Math.sin(i * 2.3) * r * 0.07]);
    solido(M(P), pelo, { key: k("pe"), ...mat, hondo: 0.5, tex: [{ k: "trama", a: -0.4, gap: 6, al: 0.3, w: 1.2 }] });
  }
  if (vista === "espalda") return;
  const gesto = o.gesto || "normal", ey = y + r * 0.08, ex = vista === "perfil" ? [x + r * 0.55] : [x - r * 0.36, x + r * 0.36];
  const parpadea = (S.B + key.length * 5) % 37 < 1 || gesto === "ojosCerrados";
  const P1 = (a, b) => M([[a, b]])[0];
  for (const e of ex) {
    if (parpadea) trazo(M([[e - r * 0.12, ey], [e + r * 0.12, ey]]), { w: lw * 0.9, key: k("pa" + e), amt: 0.3 });
    else { const [px, py] = P1(e + mx * r * 0.06, ey + my * r * 0.06); g.fillStyle = C.tinta; g.beginPath(); g.ellipse(px, py, r * u * (gesto === "sorpresa" ? 0.11 : 0.09), r * u * (gesto === "sorpresa" ? 0.15 : 0.12), 0, 0, TAU); g.fill(); }
    const cej = gesto === "sorpresa" ? -r * 0.12 : gesto === "triste" ? r * 0.05 : 0, inc = gesto === "duda" && e > x ? -0.12 : gesto === "triste" ? (e > x ? -0.08 : 0.08) : gesto === "serio" ? (e > x ? 0.07 : -0.07) : 0;
    trazo(M([[e - r * 0.17, ey - r * 0.3 + cej - inc * r * 0.5], [e + r * 0.17, ey - r * 0.3 + cej + inc * r * 0.5]]), { w: lw * 0.85, key: k("ce" + e), amt: 0.3 });
  }
  if (vista === "frente") {
    trazo(M([[x + r * 0.02, y + r * 0.22], [x - r * 0.08, y + r * 0.42], [x + r * 0.06, y + r * 0.46]]), { w: lw * 0.7, key: k("na"), amt: 0.3, alfa: 0.8 });
    for (const sx of [-1, 1]) forma(M(elipse(x + sx * r * 0.58, y + r * 0.45, r * 0.2, r * 0.13, 0, 14)), { relleno: "rgba(217,139,139,0.35)", linea: false, key: k("mf" + sx), tex: [{ k: "lapiz", c: C.rosa, al: 0.6, per: 30 }] });
  }
  const bx = vista === "perfil" ? x + r * 0.52 : x, by = y + r * 0.66, habla = o.habla && Math.floor(S.t * 9) % 2 === 0;
  if (gesto === "sorpresa" || habla) forma(M(elipse(bx, by, r * (habla ? 0.16 : 0.12), r * (habla ? 0.11 : 0.16), 0, 16)), { relleno: "#7a3a2a", key: k("bo"), w: lw * 0.8 });
  else if (gesto === "sonrie") trazo(M(elipse(bx, by - r * 0.12, r * 0.26, r * 0.18, 0, 14, Math.PI * 0.15, Math.PI * 0.85)), { w: lw * 0.9, key: k("bo"), amt: 0.3 });
  else if (gesto === "triste") trazo(M(elipse(bx, by + r * 0.12, r * 0.2, r * 0.12, 0, 14, Math.PI * 1.15, Math.PI * 1.85)), { w: lw * 0.9, key: k("bo"), amt: 0.3 });
  else if (gesto === "duda") trazo(M([[bx - r * 0.18, by], [bx - r * 0.05, by - r * 0.04], [bx + r * 0.06, by + r * 0.03], [bx + r * 0.18, by - r * 0.03]]), { w: lw * 0.9, key: k("bo"), amt: 0.3 });
  else trazo(M([[bx - r * 0.15, by], [bx + r * 0.15, by + r * 0.01]]), { w: lw * 0.9, key: k("bo"), amt: 0.3 });
}

// una mano grande (primer plano): gesto "senala" | "abierta" | "pulgar"; ang: hacia dónde apunta (radianes, 0 = derecha)
export function mano(x, y, s = 200, o = {}) {
  const piel = o.piel || C.piel, gesto = o.gesto || "senala", u = s / 100, key = o.key || "mano", a = o.ang ?? 0, ca = Math.cos(a), sa = Math.sin(a);
  const M = (P) => P.map(([px, py]) => [x + (px * ca - py * sa) * u, y + (px * sa + py * ca) * u]);
  const mat = { w: o.w ?? 5 };
  solido(M(rrect(-95, -26, 50, 52, 8)), o.manga || ROPA.arriba, { key: key + "mg", ...mat });
  const dedo = (P, r, n) => solido(tubo(M(P), r * u, r * u * 0.9), piel, { key: key + "d" + n, ...mat, hondo: 0.15 });
  if (gesto === "abierta") { [[-18, -30], [-2, -36], [14, -34], [28, -26]].forEach(([dx, dy], i) => dedo([[dx * 0.6 - 6, -6], [dx, dy - 22]], 6.5, i)); dedo([[-30, 6], [-48, -18]], 7, "p"); }
  solido(M(rrect(-50, -26, 62, 56, 22)), piel, { key: key + "pal", ...mat, hondo: 0.25 });
  if (gesto === "senala") { dedo([[2, -16], [58, -18]], 7.5, "i"); for (let i = 0; i < 3; i++) dedo([[0, -2 + i * 11], [14, -2 + i * 12]], 6.5, "c" + i); dedo([[-30, -22], [-8, -30]], 7, "p"); }
  if (gesto === "pulgar") { for (let i = 0; i < 4; i++) dedo([[0, -14 + i * 12], [16, -14 + i * 12]], 6.3, "c" + i); dedo([[-22, -24], [-20, -66]], 8, "p"); }
}
