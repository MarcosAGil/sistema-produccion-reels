// figuras.js: las personas del look. Muy sencillas y en el mismo trazo que los objetos: un torso que es una losa
// redondeada, la cabeza una esfera, brazos y piernas cápsulas. Sin cara (el pelo dice hacia dónde mira). A tamaño
// real al lado de las cosas: con alto 170, una mesa mide 75 y una puerta 210.
//
//   persona(x, y, z, { alto, rumbo, pose, t, fase, mira, asiento, foco })
//     rumbo: hacia dónde mira, en grados sobre el suelo (0: abajo a la derecha, +x; 90: abajo a la izquierda, +y;
//            180 y 270: de espaldas). De frente del todo (45) es lo que peor se lee: mejor 70 o 20.
//     pose:  'quieta', 'anda', 'corre', 'señala', 'saluda', 'sentada', 'lleva', 'teclea', 'movil', 'brazos'
//     fase:  dónde va el paso al andar (por defecto, sale de t)
//     mira:  [x, y, z] el punto al que señala (pose 'señala')
//   Devuelve { manos: [izquierda, derecha], cabeza, pecho } en el mundo: para poner algo en la mano después.
//
// Propia del look (no viene de la fuente).
import { X, PAL, hair, polyPath, pluma, foco as conFoco, TAU } from './trazo.js';
import { isoP, isoActual, ESFERA, fondo, vadd, vsub, vsc, vdot, vnorm, VISTA } from './proyeccion.js';
import { losa, capsula, esfera } from './solidos.js';

const rad = (g) => (g * Math.PI) / 180;

function postura(pose, t, fase, o) {
  // ángulos en grados: muslo y brazo hacia delante desde la vertical; rodilla y codo, cuánto se doblan
  const P = { cadera: 0.5, inclina: 0, muslo: [0, 0], rodilla: [0, 0], brazo: [6, 6], abre: [8, 8], codo: [10, 10], cabeza: 0, bota: 0 };
  const s = Math.sin(fase * TAU), c2 = Math.abs(Math.cos(fase * TAU));
  if (pose === 'anda' || pose === 'lleva' || pose === 'corre') {
    const a = pose === 'corre' ? 38 : 24;
    P.muslo = [a * s, -a * s];
    P.rodilla = [Math.max(0, -s) * a * 0.9 + 5, Math.max(0, s) * a * 0.9 + 5];
    P.brazo = [-a * 0.9 * s, a * 0.9 * s]; P.codo = [pose === 'corre' ? 80 : 18, pose === 'corre' ? 80 : 18];
    P.bota = (pose === 'corre' ? 0.025 : 0.012) * c2; P.inclina = pose === 'corre' ? 10 : 2;
  }
  if (pose === 'lleva') { P.brazo = [55, 55]; P.codo = [35, 35]; P.abre = [4, 4]; }
  if (pose === 'teclea') { P.brazo = [40, 40]; P.codo = [45 + 6 * Math.sin(t * 18), 45 + 6 * Math.sin(t * 18 + 1.7)]; P.abre = [10, 10]; P.cabeza = 12; }
  if (pose === 'movil') { P.brazo = [10, 30]; P.codo = [10, 95]; P.abre = [8, 2]; P.cabeza = 22; }
  if (pose === 'señala') { P.brazo = [8, 80]; P.codo = [10, 4]; P.abre = [8, 10]; }
  if (pose === 'saluda') { P.brazo = [6, 20]; P.abre = [8, 60]; P.codo = [10, 70 + 25 * Math.sin(t * 9)]; }
  if (pose === 'brazos') { P.brazo = [12, 12]; P.abre = [70 + 6 * Math.sin(t * 2), 70 + 6 * Math.sin(t * 2 + 1)]; P.codo = [10, 10]; }
  if (pose === 'sentada') { P.cadera = o.asiento ?? 0.27; P.muslo = [88, 88]; P.rodilla = [88, 88]; P.brazo = [30, 30]; P.codo = [40, 40]; }
  if (pose === 'quieta') { P.brazo = [4 + 1.5 * Math.sin(t * 1.3), 4 + 1.5 * Math.sin(t * 1.3 + 2)]; P.inclina = 0.6 * Math.sin(t * 1.1); }
  return P;
}

export function persona(x, y, z, o = {}) {
  if (o.foco) { const k = o.foco === true ? 1 : o.foco; return conFoco(() => persona(x, y, z, { ...o, foco: 0 }), k); }
  const A = o.alto ?? 170, t = o.t ?? 0, pose = o.pose ?? 'quieta', fase = o.fase ?? t * 1.1;
  const r = rad(o.rumbo ?? 70), f = [Math.cos(r), Math.sin(r), 0], s = [-Math.sin(r), Math.cos(r), 0], up = [0, 0, 1];
  const P = postura(pose, t, fase, o);
  const base = [x, y, z + A * P.bota];
  const en = (df, ds, dz) => vadd(base, vadd(vsc(f, df), vadd(vsc(s, ds), vsc(up, dz))));
  const partes = [];
  // piernas
  const zc = A * P.cadera, Lm = 0.245 * A, Lp = 0.245 * A;
  const piernas = [-1, 1].map((lado, k) => {
    const ca = en(0, lado * 0.055 * A, zc), am = rad(P.muslo[k]), ap = rad(P.muslo[k] - P.rodilla[k]);
    const ro = vadd(ca, vadd(vsc(f, Math.sin(am) * Lm), vsc(up, -Math.cos(am) * Lm)));
    const pie = vadd(ro, vadd(vsc(f, Math.sin(ap) * Lp), vsc(up, -Math.cos(ap) * Lp)));
    return { ca, ro, pie, punta: vadd(pie, vsc(f, 0.055 * A)) };
  });
  // el torso: una losa redondeada que sube desde la cadera, algo inclinada hacia delante
  const inc = rad(P.inclina), arriba = vnorm(vadd(vsc(up, Math.cos(inc)), vsc(f, Math.sin(inc))));
  const tw = 0.25 * A, td = 0.13 * A, th = 0.31 * A;
  const tor0 = vadd(en(0, 0, zc - 0.02 * A), vadd(vsc(s, -tw / 2), vsc(f, -td / 2)));
  const hombro = (lado) => vadd(vadd(en(0, 0, zc - 0.02 * A), vsc(arriba, th - 0.035 * A)), vsc(s, lado * (tw / 2 + 0.01 * A)));
  const Lb = 0.17 * A, La = 0.165 * A;
  const brazos = [-1, 1].map((lado, k) => {
    const ho = hombro(lado), ab = rad(P.brazo[k]), sa = rad(P.abre[k]);
    let dir = vnorm(vadd(vadd(vsc(f, Math.sin(ab)), vsc(up, -Math.cos(ab) * Math.cos(sa))), vsc(s, lado * Math.sin(sa) * 0.9)));
    if (pose === 'señala' && k === 1 && o.mira) dir = vnorm(vsub(o.mira, ho));
    const co = vadd(ho, vsc(dir, Lb));
    const ac = rad(P.brazo[k] + P.codo[k]);
    let dir2 = vnorm(vadd(vadd(vsc(f, Math.sin(ac)), vsc(up, -Math.cos(ac))), vsc(s, lado * Math.sin(sa) * 0.5)));
    if (pose === 'señala' && k === 1 && o.mira) dir2 = dir;
    if (pose === 'saluda' && k === 1) dir2 = vnorm(vadd(vsc(up, 1), vsc(s, Math.sin(rad(P.codo[k] - 70)) * 0.6)));
    const mano = vadd(co, vsc(dir2, La));
    return { ho, co, mano };
  });
  const cuello = vadd(en(0, 0, zc - 0.02 * A), vsc(arriba, th));
  const cab = vadd(vadd(cuello, vsc(arriba, 0.085 * A)), vsc(f, Math.sin(rad(P.cabeza)) * 0.03 * A));
  const rL = 0.044 * A, rB = 0.034 * A, rC = 0.072 * A;
  // el orden: lo del lado lejano, las piernas, el torso, la cabeza y lo del lado cercano. Se ordena por lo horizontal
  // (lo alto no está «más cerca»): la pierna y el brazo del lado que mira a cámara van después.
  const hz = (p) => p[0] * VISTA[0] + p[1] * VISTA[1];
  const cerca = vdot(s, VISTA) >= 0 ? 1 : 0;   // índice (0 izquierda, 1 derecha) del lado que mira a cámara
  const pierna = (p) => { capsula(p.ca, p.ro, rL); capsula(p.ro, p.pie, rL * 0.92); capsula(p.pie, p.punta, rL * 0.8); };
  const brazo = (b) => { capsula(b.ho, b.co, rB); capsula(b.co, b.mano, rB * 0.9); };
  const centroTorso = vadd(tor0, vadd(vsc(s, tw / 2), vadd(vsc(f, td / 2), vsc(arriba, th / 2))));
  const torso = () => { losa(tor0, s, f, arriba, tw, td, th, { r: 0.065 * A, seg: 4 }); capsula(cuello, vadd(cuello, vsc(arriba, 0.03 * A)), 0.025 * A); };
  const cabeza = () => { esfera(cab, rC, { ecuador: false }); pelo(cab, rC, f, arriba); };
  // un brazo que va por detrás del cuerpo (la mano más lejos que el pecho) se pinta antes del torso
  const detras = (b) => hz(b.mano) < hz(centroTorso) - 0.06 * A;
  brazo(brazos[1 - cerca]);
  if (detras(brazos[cerca])) brazo(brazos[cerca]);
  // piernas: la de detrás (por lo horizontal) primero
  [...piernas].sort((a, b) => hz(a.pie) + hz(a.ro) - hz(b.pie) - hz(b.ro)).forEach(pierna);
  capsula(piernas[0].ca, piernas[1].ca, rL * 1.05);   // la cadera: une las piernas bajo el torso
  torso();
  if (vdot(f, VISTA) < 0) { cabeza(); if (!detras(brazos[cerca])) brazo(brazos[cerca]); }
  else { if (!detras(brazos[cerca])) brazo(brazos[cerca]); cabeza(); }
  return { manos: [brazos[0].mano, brazos[1].mano], cabeza: cab, pecho: vadd(cuello, vsc(arriba, -0.08 * A)), pies: piernas.map((p) => p.pie) };
}

// el nacimiento del pelo: un aro inclinado alrededor de la cabeza, solo la parte que se ve; dice hacia dónde mira
function pelo(c, r, f, arriba) {
  const ctx = X(), n = vnorm(vadd(vsc(f, 0.75), vsc(arriba, 0.66))), centro = vadd(c, vsc(n, r * 0.28));
  const e1 = vnorm([-n[1], n[0], 0]), e2 = vnorm([n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]]);
  const rr = r * Math.sqrt(1 - 0.28 * 0.28);
  let tramo = [];
  const fin = () => { if (tramo.length > 1) { polyPath(tramo, false); hair(pluma().borde); ctx.stroke(); } tramo = []; };
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * TAU, p = vadd(centro, vadd(vsc(e1, Math.cos(a) * rr), vsc(e2, Math.sin(a) * rr)));
    if (vdot(vsub(p, c), VISTA) > 0) tramo.push(isoP(p)); else fin();
  }
  fin();
}
