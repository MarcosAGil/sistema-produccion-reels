// figuras.js: cómo se pinta una persona en acuarela. No es un personaje: es el modelo de CÓMO se pinta cualquier
// persona (de frente, de pie o andando, con su ropa, su piel y su pelo), con las mismas capas de siempre: el lápiz, las
// piernas y los brazos de un pincelazo, el cuerpo y la cabeza en aguada con su sombra, el pelo y la cara a pluma.
//   persona(g, x, y, alto, o)   (x, y): los pies; alto: de los pies a la coronilla. Devuelve sus puntos (cabeza,
//                               manos, hombros) para poner al lado una nota o en la mano un objeto.
//   cara(g, x, y, r, o)         la cara sola (ojos, boca y mejillas), para un primer plano
//   POSES                       quieto, saluda, señala, brazosArriba, piensa, anda(fase), lleva
import { LOOK, limita, TAU, mezcla, carga } from './base.js';
import { pinta, mancha, pluma, lapiz } from './pincel.js';
import { circulo, elipse, poligono, suaviza, deforma } from './formas.js';
import { sombra } from './papel.js';

/** brazos: [[hombro, codo] derecho, [hombro, codo] izquierdo] en radianes (0: colgando; positivo: hacia fuera y
 *  arriba); piernas: [derecha, izquierda] (positivo: adelante). */
export const POSES = {
  quieto: { brazos: [[0.12, 0.08], [0.12, 0.08]], piernas: [0, 0] },
  saluda: { brazos: [[2.5, 0.55], [0.12, 0.1]], piernas: [0, 0] },
  señala: { brazos: [[1.55, 0.05], [0.15, 0.1]], piernas: [0.05, -0.05] },
  brazosArriba: { brazos: [[2.75, 0.25], [2.75, 0.25]], piernas: [0.1, 0.1] },
  piensa: { brazos: [[0.55, 2.5], [0.2, 0.9]], piernas: [0, 0] },
  lleva: { brazos: [[0.6, 1.0], [0.6, 1.0]], piernas: [0, 0] },   // las dos manos delante, a la altura de la cintura
  anda: (f = 0) => ({ brazos: [[0.35 * Math.sin(f), 0.25], [-0.35 * Math.sin(f), 0.25]], piernas: [0.32 * Math.sin(f), -0.32 * Math.sin(f)] }),
};

/** La cara: ojos de pluma, boca según el ánimo y mejillas de aguada rosa. o: { animo ('normal', 'feliz', 'sorpresa',
 *  'duda', 'triste'), mira (-1 a 1: hacia dónde gira), u, semilla } */
export function cara(g, x, y, r, o = {}) {
  const u = o.u ?? 1; if (u <= 0) return;
  const m = (o.mira || 0) * r * 0.18, a = o.animo || 'normal', ex = r * 0.34, ey = y - r * 0.02;
  mancha(g, circulo(x - ex * 1.25 + m, y + r * 0.3, r * 0.17), { color: LOOK.pig.rosa, alfa: 0.4 * limita(u * 2), tiembla: 1.5, semilla: 61 });
  mancha(g, circulo(x + ex * 1.25 + m, y + r * 0.3, r * 0.17), { color: LOOK.pig.rosa, alfa: 0.4 * limita(u * 2), tiembla: 1.5, semilla: 62 });
  const ojo = a === 'sorpresa' ? r * 0.085 : r * 0.065;
  for (const s of [-1, 1]) {
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha *= 0.88 * limita(u * 3 - 0.5); g.fillStyle = LOOK.tinta;
    g.beginPath(); g.ellipse(x + s * ex + m, ey, ojo, ojo * 1.25, 0, 0, TAU); g.fill(); g.restore();
    if (a === 'duda' || a === 'triste') pluma(g, [[x + s * ex + m - r * 0.12, ey - r * 0.22 - (a === 'triste' ? -s * r * 0.04 : s * r * 0.05)], [x + s * ex + m + r * 0.12, ey - r * 0.22 + (a === 'triste' ? -s * r * 0.04 : s * r * 0.05)]], { u: limita(u * 2 - 1), grosor: 2.6, color: LOOK.tinta });
  }
  const by = y + r * 0.38, bw = r * 0.22;
  const boca = { normal: [[-bw, 0], [0, r * 0.06], [bw, 0]], feliz: [[-bw * 1.3, -r * 0.03], [0, r * 0.16], [bw * 1.3, -r * 0.03]], triste: [[-bw, r * 0.07], [0, -r * 0.04], [bw, r * 0.07]], duda: [[-bw, r * 0.03], [0, 0], [bw, -r * 0.05]] }[a];
  if (a === 'sorpresa') { mancha(g, elipse(x + m, by + r * 0.03, r * 0.09, r * 0.12), { color: LOOK.pig.piel3, alfa: 0.8 * limita(u * 2 - 1), tiembla: 1, semilla: 63 }); }
  else pluma(g, boca.map(([dx, dy]) => [x + m + dx, by + dy]), { u: limita(u * 2 - 1), grosor: 3, color: LOOK.tinta });
}

/** Una persona de pie, de frente. o: { pose (POSES.*: objeto o función), ropa (color de la camiseta), pantalon, piel
 *  (LOOK.pig.piel / piel2 / piel3), pelo (color), peinado ('corto', 'largo', 'moño', 'rizos', 'ninguno'), animo, mira,
 *  u (0 a 1: se pinta capa a capa), boceto (true: el lápiz de debajo), sombra (true), semilla }. */
export function persona(g, x, y, h, o = {}) {
  const u = o.u ?? 1, sem = o.semilla ?? 7;
  const pose = typeof o.pose === 'function' ? o.pose() : (o.pose || POSES.quieto);
  const piel = o.piel || LOOK.pig.piel, ropa = o.ropa || LOOK.pig.azul, pant = o.pantalon || LOOK.pig.anil, pelo = o.pelo || LOOK.pig.pelo, peinado = o.peinado || 'corto';
  const hr = h * 0.088, cx = x, cy = y - h + hr * 1.05, ys = y - h * 0.775, yh = y - h * 0.47, sw = h * 0.145, hw = h * 0.118;
  // el cuerpo: hombros redondeados, se estrecha a la cintura y se abre un poco en la cadera
  const torso = poligono([[x - sw * 0.6, ys - h * 0.012], [x + sw * 0.6, ys - h * 0.012], [x + sw, ys + h * 0.03], [x + sw * 0.95, ys + h * 0.12], [x + hw, yh], [x - hw, yh], [x - sw * 0.95, ys + h * 0.12], [x - sw, ys + h * 0.03]], 10);
  const sombraTorso = poligono([[x + sw * 0.25, ys + h * 0.02], [x + sw, ys + h * 0.03], [x + sw * 0.95, ys + h * 0.12], [x + hw, yh], [x + hw * 0.2, yh]], 10);
  // piernas: de la cadera a los pies, con la rodilla
  const pierna = (s, a) => { const x0 = x + s * hw * 0.48, L = h * 0.45; return [[x0, yh - h * 0.02], [x0 + Math.sin(a) * L * 0.5 + s * h * 0.004, yh + Math.cos(a) * L * 0.5], [x0 + Math.sin(a) * L * 0.92 + s * h * 0.01, y - h * 0.035]]; };
  const pD = pierna(1, pose.piernas[0]), pI = pierna(-1, pose.piernas[1]);
  // brazos: hombro, codo y mano
  const brazo = (s, [a, b]) => { const x0 = x + s * sw * 0.86, y0 = ys + h * 0.035, l1 = h * 0.17, l2 = h * 0.16, e = [x0 + s * Math.sin(a) * l1, y0 + Math.cos(a) * l1], m = [e[0] + s * Math.sin(a + b) * l2, e[1] + Math.cos(a + b) * l2]; return [[x0, y0], e, m]; };
  const bD = brazo(1, pose.brazos[0]), bI = brazo(-1, pose.brazos[1]);
  const cabeza = deforma(circulo(cx, cy, hr), hr * 0.03, sem);
  const capas = [];
  if (o.boceto !== false) capas.push(
    { tipo: 'lapiz', pts: circulo(cx, cy, hr * 1.02, 24), cerrado: true },
    { tipo: 'lapiz', pts: torso, cerrado: true },
    { tipo: 'lapiz', pts: [...pD.slice().reverse(), ...pI.slice(0)], pasa: 4 },
  );
  // el pelo largo cae por detrás: se pinta antes que la cabeza
  if (peinado === 'largo') capas.push({ tipo: 'mancha', pts: poligono([[cx - hr * 1.12, cy - hr * 0.2], [cx + hr * 1.12, cy - hr * 0.2], [cx + hr * 1.3, ys + h * 0.06], [cx - hr * 1.3, ys + h * 0.06]], 8), color: pelo, alfa: 0.7, tiembla: 3 });
  capas.push(
    { tipo: 'trazo', pts: pD, color: pant, ancho: h * 0.085, perfil: 'igual', alfa: 0.7, seco: 0.25 },
    { tipo: 'trazo', pts: pI, color: carga(pant, 0.1), ancho: h * 0.085, perfil: 'igual', alfa: 0.7, seco: 0.25 },
    { tipo: 'mancha', pts: torso, color: ropa, alfa: 0.62, tiembla: 3, luz: [x - sw * 0.5, ys + h * 0.06, h * 0.2] },
    { tipo: 'mancha', pts: sombraTorso, color: carga(ropa, 0.15), alfa: 0.38, tiembla: 3 },
    { tipo: 'trazo', pts: bD, color: carga(ropa, 0.05), ancho: h * 0.058, perfil: 'igual', alfa: 0.66, seco: 0.2 },
    { tipo: 'trazo', pts: bI, color: carga(ropa, 0.05), ancho: h * 0.058, perfil: 'igual', alfa: 0.66, seco: 0.2 },
    { tipo: 'mancha', pts: circulo(bD[2][0], bD[2][1], h * 0.033), color: piel, alfa: 0.75, tiembla: 1.5 },
    { tipo: 'mancha', pts: circulo(bI[2][0], bI[2][1], h * 0.033), color: piel, alfa: 0.75, tiembla: 1.5 },
    { tipo: 'mancha', pts: poligono([[cx - hr * 0.32, cy + hr * 0.7], [cx + hr * 0.32, cy + hr * 0.7], [cx + hr * 0.3, ys + h * 0.004], [cx - hr * 0.3, ys + h * 0.004]], 6), color: carga(piel, 0.2), alfa: 0.6, tiembla: 1.5 },
    { tipo: 'mancha', pts: cabeza, color: piel, alfa: 0.62, tiembla: 2, luz: [cx - hr * 0.35, cy - hr * 0.35, hr * 0.9] },
  );
  // el pelo de encima
  const casco = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + 0.15 - (i / 20) * (Math.PI + 0.3); casco.push([cx + Math.cos(a) * hr * 1.08, cy - Math.sin(a) * hr * 1.1 - hr * 0.08]); }
  const flequillo = [[cx + hr * 1.02, cy - hr * 0.05], [cx + hr * 0.3, cy - hr * 0.42], [cx - hr * 0.4, cy - hr * 0.3], [cx - hr * 1.02, cy + hr * 0.02]];
  if (peinado !== 'ninguno') capas.push({ tipo: 'mancha', pts: poligono([...casco.map(([a, b]) => [a, b]).reverse().reverse(), ...flequillo], 8), color: pelo, alfa: 0.74, tiembla: 2.5, luz: [cx - hr * 0.3, cy - hr * 0.8, hr * 0.5] });
  if (peinado === 'moño') capas.push({ tipo: 'mancha', pts: circulo(cx + hr * 0.1, cy - hr * 1.18, hr * 0.42), color: pelo, alfa: 0.74, tiembla: 2 });
  if (peinado === 'rizos') for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14); capas.push({ tipo: 'mancha', pts: circulo(cx + Math.cos(a) * hr * 1.0, cy + Math.sin(a) * hr * 1.0, hr * 0.33), color: pelo, alfa: 0.55, tiembla: 2 }); }
  capas.push(
    { tipo: 'mancha', pts: elipse(pD[2][0] + h * 0.016, pD[2][1] + h * 0.008, h * 0.042, h * 0.019), color: LOOK.tinta, alfa: 0.62, tiembla: 1.5 },
    { tipo: 'mancha', pts: elipse(pI[2][0] - h * 0.016, pI[2][1] + h * 0.008, h * 0.042, h * 0.019), color: LOOK.tinta, alfa: 0.62, tiembla: 1.5 },
  );
  if (o.sombra !== false) sombra(g, x, y + h * 0.005, h * 0.42, { u: limita(u * 3), semilla: sem + 2 });
  pinta(g, capas, limita(u * 1.12), { semilla: sem, solape: 0.72 });
  cara(g, cx, cy, hr, { animo: o.animo, mira: o.mira, u: limita((u - 0.82) / 0.18) });
  return { cabeza: [cx, cy], radio: hr, manoD: bD[2], manoI: bI[2], hombroD: bD[0], hombroI: bI[0], cintura: [x, yh], pies: [x, y] };
}
