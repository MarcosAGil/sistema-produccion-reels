// Las figuras del cuaderno: la cara (que se pone a una persona o a cualquier cosa), la persona de garabato y el
// protagonista redondo (la bola terracota). Se dibujan como todo: lápiz, tinta y color (o.dib 0..1).
//
//   cara(x, y, r, o)                   ojos, cejas y boca en tinta. o: animo ('normal' | 'feliz' | 'sorpresa' |
//                                      'duda' | 'triste' | 'enfado'), mira [dx, dy] (-1..1), key, a
//   persona(x, y, alto, o)             (x, y): entre los pies. o: pose (POSES), animo, mira, pelo ('corto' | 'largo' |
//                                      'moño' | 'rizos' | 'calvo' | 'gorra'), ropa (un color de C), pantalon, gira (-1:
//                                      mira a la izquierda), sentado, dib, key, lapiz, protagonista (ropa terracota),
//                                      lleva(x, y, ang, mano): dibuja lo que lleva en la mano. Devuelve { cabeza, r,
//                                      mano, manos: [{ x, y, ang, lado }] } en el mundo
//   protagonista(x, y, r, o)           la bola terracota con su asterisco, brazos y piernas finas. o: animo, mira, sx,
//                                      sy (estirar y aplastar), rot, piernas, paso, brazos [izq, der] (ángulos), dib, key
//   POSES                              quieto, saluda(t), señala, arriba, piensa, anda(t), encoge, brazosJarra
// Los brazos de una pose: [ángulo, codo] por brazo; el ángulo se mide desde colgando (0) hacia fuera (π/2 en cruz,
// π arriba); el codo dobla el antebrazo. El paso (-1..1) abre las piernas.
// El protagonista adapta doodleHero del kit «sketchbook» de cth9191/animate (MIT, mira LICENCIA-animate.txt).
import { S, TAU, clamp, lerp, tramo, EZ, lazo, arco, elipse, caja, mueve, hash } from "./base.js";
import { C, tinta, grafito, colorea, garabato, tramaLuz, pinta, punta, lapiz } from "./trazo.js";

// ---------- la cara ----------
export function cara(x, y, r, o = {}) {
  const g = S.g, animo = o.animo ?? "normal", key = o.key ?? "cara", a = o.a ?? 1, lw = Math.max(2.5, r * 0.07);
  if (a <= 0) return;
  const [mx, my] = o.mira ?? [0, 0], parpadea = animo !== "sorpresa" && (S.B + (hash(key) % 37)) % 41 === 0;
  g.save(); g.globalAlpha *= a; g.translate(x, y);
  for (const s of [-1, 1]) {
    const ex = s * r * 0.36 + mx * r * 0.1, ey = -r * 0.05 + my * r * 0.08;
    if (parpadea) tinta([[ex - r * 0.1, ey], [ex + r * 0.1, ey]], { w: lw, key: key + "pp" + s, amp: 0.3, doble: false, paso: 6 });
    else if (animo === "feliz") tinta([[ex - r * 0.11, ey + r * 0.03], [ex, ey - r * 0.08], [ex + r * 0.11, ey + r * 0.03]], { w: lw, key: key + "of" + s, amp: 0.3, doble: false, paso: 6 });
    else {
      const rx = r * 0.085, ry = r * (animo === "sorpresa" ? 0.15 : 0.12);
      g.fillStyle = C.tinta; g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, TAU); g.fill();
      g.fillStyle = C.crema; g.beginPath(); g.arc(ex - r * 0.025, ey - r * 0.045, r * 0.03, 0, TAU); g.fill();
    }
    // cejas: dicen el ánimo
    const cy = ey - r * 0.24, inc = { duda: s > 0 ? -0.18 : 0.05, triste: s * 0.22, enfado: -s * 0.3, sorpresa: 0, normal: 0, feliz: 0 }[animo] ?? 0;
    if (animo !== "normal" && animo !== "feliz") tinta([[ex - r * 0.13, cy - inc * r * 0.3 * s], [ex + r * 0.13, cy + inc * r * 0.3 * s]].map(([px, py]) => [px, py - (animo === "sorpresa" ? r * 0.06 : 0)]), { w: lw * 0.85, key: key + "cj" + s, amp: 0.3, doble: false, paso: 6 });
  }
  const by = r * 0.38;
  if (animo === "sorpresa") { g.fillStyle = C.tinta; g.beginPath(); g.ellipse(0, by, r * 0.09, r * 0.12, 0, 0, TAU); g.fill(); }
  else if (animo === "feliz") { g.fillStyle = C.tinta; g.beginPath(); g.moveTo(-r * 0.22, by - r * 0.06); g.quadraticCurveTo(0, by + r * 0.32, r * 0.22, by - r * 0.06); g.closePath(); g.fill(); colorea([[-r * 0.1, by + r * 0.06], [r * 0.1, by + r * 0.06], [0, by + r * 0.14]], C.rosa, { off: [0, 0], key: key + "lg", amp: 0.3, a: 0.9 }); }
  else if (animo === "duda") tinta([[-r * 0.17, by], [-r * 0.05, by - r * 0.05], [r * 0.07, by + r * 0.03], [r * 0.18, by - r * 0.03]], { w: lw * 0.85, key: key + "bd", amp: 0.4, doble: false, paso: 5 });
  else if (animo === "triste") tinta(arco(0, by + r * 0.14, r * 0.17, Math.PI * 1.2, Math.PI * 1.8, 8), { w: lw * 0.85, key: key + "bt", amp: 0.4, doble: false, paso: 5 });
  else if (animo === "enfado") tinta([[-r * 0.16, by + r * 0.04], [r * 0.16, by]], { w: lw, key: key + "be", amp: 0.4, doble: false, paso: 5 });
  else tinta(arco(0, by - r * 0.12, r * 0.17, Math.PI * 0.2, Math.PI * 0.8, 8), { w: lw * 0.85, key: key + "bn", amp: 0.4, doble: false, paso: 5 });
  if (o.mofletes) for (const s of [-1, 1]) colorea(elipse(s * r * 0.55, r * 0.2, r * 0.12, r * 0.07, 0, 14), C.rosa, { off: [0, 0], key: key + "mf" + s, a: 0.55, amp: 0.4 });
  g.restore();
}

// ---------- las poses ----------
export const POSES = {
  quieto: { brazos: [[0.18, 0.15], [0.18, 0.15]], paso: 0 },
  saluda: (t) => ({ brazos: [[0.2, 0.1], [2.5 + 0.25 * Math.sin(t * 9), 0.9]], paso: 0 }),
  señala: { brazos: [[0.2, 0.1], [1.45, 0.05]], paso: 0.2 },
  arriba: { brazos: [[2.7, 0.15], [2.7, 0.15]], paso: 0.35 },
  piensa: { brazos: [[0.25, 0.1], [0.55, 2.4]], paso: 0 },
  encoge: { brazos: [[1.0, -1.6], [1.0, -1.6]], paso: 0 },
  jarras: { brazos: [[0.9, -2.0], [0.9, -2.0]], paso: 0.25 },
  anda: (t) => { const s = Math.sin(t * 7); return { brazos: [[0.25 + 0.35 * s, 0.3], [0.25 - 0.35 * s, 0.3]], paso: s }; },
};

// ---------- la persona ----------
// Proporciones de garabato: cabeza grande (r = 0,13 del alto), tronco con ropa de color, brazos y piernas de una línea.
export function persona(x, y, alto, o = {}) {
  const g = S.g, key = o.key ?? "per", h = alto, r = h * 0.13, dib = o.dib ?? 1, gira = o.gira ?? 1;
  const pose = typeof o.pose === "function" ? o.pose(S.t) : o.pose ?? POSES.quieto;
  const ropa = o.protagonista ? C.terracota : o.ropa ?? C.azul;
  const cab = [0, -h + r], hombro = -h + r * 2.25, cadera = -h * 0.43, tw = r * 1.7, bw = r * 1.45;
  const lw = Math.max(4, h * 0.011);
  const capas = [];
  // piernas (y el pantalón, si lo lleva): dos líneas; sentado, el muslo va hacia delante
  const paso = (pose.paso ?? 0) * (o.sentado ? 0 : 1);
  for (const s of [-1, 1]) {
    const hip = [s * bw * 0.28, cadera], k = s * paso * r * 0.55;
    const pie = o.sentado ? [s * bw * 0.2 + gira * r * 1.5, 0] : [s * bw * 0.34 + k, 0];
    const rod = o.sentado ? [s * bw * 0.2 + gira * r * 1.5, cadera] : [lerp(hip[0], pie[0], 0.5) + s * r * 0.05, lerp(hip[1], pie[1], 0.5)];
    capas.push({ P: [hip, rod, pie], w: lw * 1.15, sinLapiz: false, doble: false });
    capas.push({ P: [pie, [pie[0] + gira * r * 0.34, pie[1] + 2]], w: lw * 1.6, doble: false });
  }
  // el tronco: un trapecio redondeado con la ropa en garabato
  const tronco = [[-tw / 2, hombro], [tw / 2, hombro], [bw / 2 + r * 0.05, cadera], [-bw / 2 - r * 0.05, cadera]];
  const troncoR = suaviza(tronco, r * 0.25);
  capas.push({ P: troncoR, c: true, w: lw, color: ropa, relleno: "garabato", papel: true, trama: { gap: 9, a: 0.35 } });
  // brazos: hombro, codo, mano (un lazo pequeño). Se apuntan las manos (en el mundo) para darle algo que llevar
  const manos = [];
  pose.brazos.forEach(([an, codo], i) => {
    const s = i ? 1 : -1, sh = [s * tw * 0.46, hombro + r * 0.18], L1 = h * 0.15, L2 = h * 0.14;
    const a1 = Math.PI / 2 - s * an, el = [sh[0] + Math.cos(a1) * L1 * 1, sh[1] + Math.sin(a1) * L1];
    const a2 = a1 - s * codo, hd = [el[0] + Math.cos(a2) * L2, el[1] + Math.sin(a2) * L2];
    capas.push({ P: [sh, el, hd], w: lw, doble: false });
    { const ang = Math.atan2(Math.sin(a2), gira * Math.cos(a2)); manos.push({ x: x + gira * hd[0], y: y + hd[1], ang, lado: i ? "der" : "izq" }); }
    capas.push({ P: lazo(hd[0], hd[1], r * 0.13, r * 0.13, 0.1), w: lw * 0.8, papel: true, doble: false, sinLapiz: true });
  });
  // la cabeza: un círculo de papel (no lleva color de piel: así vale para cualquiera)
  capas.push({ P: lazo(cab[0], cab[1], r, r * 1.04, 0.08), w: lw * 1.05, papel: true });
  const pelo = o.pelo ?? "corto";
  if (pelo === "corto") capas.push({ P: [...arco(0, cab[1], r * 1.04, Math.PI * 1.08, Math.PI * 1.92, 14), [r * 0.55, cab[1] - r * 0.55], [0, cab[1] - r * 0.68], [-r * 0.6, cab[1] - r * 0.5]], c: true, w: lw * 0.8, color: o.colorPelo ?? C.mina, relleno: "los dos", gap: 7 });
  if (pelo === "largo") capas.push({ P: [...arco(0, cab[1], r * 1.08, Math.PI * 0.9, Math.PI * 2.1, 18), [r * 1.15, cab[1] + r * 1.25], [r * 0.7, cab[1] + r * 1.2], [r * 0.82, cab[1] - r * 0.1], [0, cab[1] - r * 0.6], [-r * 0.82, cab[1] - r * 0.1], [-r * 0.7, cab[1] + r * 1.2], [-r * 1.15, cab[1] + r * 1.25]], c: true, w: lw * 0.8, color: o.colorPelo ?? "#6b4a35", relleno: "los dos", gap: 8 });
  if (pelo === "moño") { capas.push({ P: [...arco(0, cab[1], r * 1.04, Math.PI * 1.05, Math.PI * 1.95, 14), [0, cab[1] - r * 0.6]], c: true, w: lw * 0.8, color: o.colorPelo ?? "#6b4a35", relleno: "los dos", gap: 7 }); capas.push({ P: lazo(0, cab[1] - r * 1.25, r * 0.38, r * 0.32, 0.1), w: lw * 0.8, color: o.colorPelo ?? "#6b4a35", relleno: "los dos", gap: 7, papel: true }); }
  if (pelo === "rizos") { const P = []; for (let i = 0; i <= 9; i++) { const a = Math.PI * (1.0 + i / 9); P.push(...arco(Math.cos(a) * r * 0.98, cab[1] + Math.sin(a) * r * 0.98, r * 0.26, a - 2, a + 2, 6)); } capas.push({ P, w: lw * 0.85, doble: false }); }
  if (pelo === "gorra") { capas.push({ P: [...arco(0, cab[1] - r * 0.05, r * 1.04, Math.PI, Math.PI * 2, 14)], c: true, w: lw * 0.9, color: o.colorGorra ?? C.salvia, relleno: "garabato" }); capas.push({ P: [[gira * r * 0.2, cab[1] - r * 0.08], [gira * r * 1.6, cab[1] - r * 0.02]], w: lw * 1.3, doble: false }); }
  g.save(); g.translate(x, y); g.scale(gira, 1);
  pinta(capas, { dib, key, lapiz: o.lapiz, x: 0, y: 0, s: 1 });
  g.restore();
  // la cara sale cuando la cabeza ya está entintada
  cara(x + gira * r * 0.08, y + cab[1] + r * 0.12, r * 0.9, { animo: o.animo, mira: [(o.mira ?? [gira * 0.3, 0])[0], (o.mira ?? [0, 0])[1]], key: key + "c", a: tramo(dib, 0.62, 0.75), mofletes: o.mofletes });
  // lo que lleva en la mano (un destornillador, una taza, un móvil): o.lleva(x, y, ang, mano) se llama con la mano derecha
  // (la de delante si gira); ang es hacia dónde apunta el antebrazo. Lo dibujas tú con tu dib, después de la persona.
  const mano = manos[1] ?? manos[0] ?? null;
  if (o.lleva && mano && dib >= 0.75) { g.save(); o.lleva(mano.x, mano.y, mano.ang, mano); g.restore(); }
  return { cabeza: [x, y + cab[1]], r, mano, manos };
}
// redondea las esquinas de un polígono (para troncos, sacos, bolsas)
export function suaviza(P, r) {
  const out = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n];
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), k1 = Math.min(r, ab / 2) / ab, k2 = Math.min(r, bc / 2) / bc;
    const p1 = [b[0] + (a[0] - b[0]) * k1, b[1] + (a[1] - b[1]) * k1], p2 = [b[0] + (c[0] - b[0]) * k2, b[1] + (c[1] - b[1]) * k2];
    for (let k = 0; k <= 4; k++) { const u = k / 4, q = [(1 - u) * (1 - u) * p1[0] + 2 * (1 - u) * u * b[0] + u * u * p2[0], (1 - u) * (1 - u) * p1[1] + 2 * (1 - u) * u * b[1] + u * u * p2[1]]; out.push(q); }
  }
  return out;
}

// ---------- el protagonista: la bola terracota ----------
export function protagonista(x, y, r, o = {}) {
  const g = S.g, key = o.key ?? "pro", animo = o.animo ?? "normal", lw = Math.max(3, r * 0.065), dib = o.dib ?? 1;
  const ft = tramo(dib, 0.25, 0.7), fc = tramo(dib, 0.6, 1);
  g.save(); g.translate(x, y); g.rotate(o.rot ?? 0);
  if (o.piernas) for (const s of [-1, 1]) {
    const st = o.paso ?? 0, cad = [s * r * 0.32, r * 0.85], pie = [s * r * 0.36 + s * st * r * 0.22, r * 1.42 - Math.max(0, s * st) * r * 0.1];
    tinta([cad, pie], { w: lw, key: key + "pi" + s, amp: 0.8, doble: false, paso: 8, part: ft });
    tinta([pie, [pie[0] + s * r * 0.22, pie[1] + 2]], { w: lw * 1.25, key: key + "pp" + s, amp: 0.5, doble: false, paso: 6, part: ft });
  }
  if (o.brazos) [-1, 1].forEach((s, i) => {
    const an = o.brazos[i]; if (an == null) return;
    const sh = [s * r * 0.9, r * 0.15], L = r * 0.85;
    const el = [sh[0] + s * L * 0.5 * Math.cos(an * 0.6), sh[1] - L * 0.5 * Math.sin(an * 0.6)], hd = [sh[0] + s * L * Math.cos(an), sh[1] - L * Math.sin(an)];
    tinta([sh, el, hd], { w: lw, key: key + "br" + s, amp: 0.8, doble: false, paso: 8, part: ft });
    if (ft >= 1) tinta(lazo(hd[0], hd[1], r * 0.09, r * 0.09, 0.1), { w: lw * 0.8, key: key + "mn" + s, amp: 0.4, doble: false, paso: 5 });
  });
  g.scale(o.sx ?? 1, o.sy ?? 1);
  const cuerpo = lazo(0, 0, r, r, 0, 0);
  if (fc > 0) { colorea(cuerpo, C.terracota, { off: [r * 0.06, r * 0.05], key: key + "f", a: clamp(fc * 2) }); tramaLuz(cuerpo, { ang: -0.85, gap: Math.max(5, r * 0.08), col: C.terracotaSombra, w: Math.max(1.6, r * 0.03), a: 0.85 * fc, key: key + "h" }); }
  if (dib < 1) grafito(cuerpo, { key: key + "l", w: 2.6, a: 0.7 * (1 - ft * 0.6), part: tramo(dib, 0, 0.35) });
  tinta(lazo(0, 0, r, r, 0.08), { w: lw, key: key + "o", part: ft });
  if (fc > 0.3) for (let i = 0; i < 8; i++) {   // el asterisco crema de la coronilla
    const an = i / 8 * TAU + 0.2, r0 = r * 0.04, r1 = r * 0.19, cy = -r * 0.5;
    tinta([[Math.cos(an) * r0, cy + Math.sin(an) * r0], [Math.cos(an) * r1, cy + Math.sin(an) * r1]], { w: r * 0.065, col: C.crema, key: key + "a" + i, amp: 0.4, doble: false, paso: 6, part: tramo(fc, 0.3 + i * 0.05, 0.5 + i * 0.05) });
  }
  g.restore();
  cara(x, y + r * 0.1, r * 0.95, { animo, mira: o.mira, key: key + "c", a: tramo(dib, 0.55, 0.7) });
  // el lápiz que lo dibuja: sigue el contorno (lápiz y tinta) y luego garabatea el color
  if (o.lapiz !== false && dib > 0 && dib < 1) {
    const fl = tramo(dib, 0, 0.35), c0 = lazo(x, y, r, r, 0.08), pt = fl < 1 ? punta(c0, fl) : ft < 1 ? punta(c0, ft) : [x + Math.sin(S.B * 2.1) * r * 0.6, y - r * 0.6 + r * 1.2 * fc];
    lapiz(pt[0], pt[1], -0.75 + 0.08 * Math.sin(S.B * 1.7));
  }
  return cuerpo;
}
void caja; void mueve; void EZ; void garabato;
