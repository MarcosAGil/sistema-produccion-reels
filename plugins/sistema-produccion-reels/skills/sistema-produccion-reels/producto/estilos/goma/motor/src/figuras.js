// figuras.js: cómo se hace un personaje de goma. Brazos y piernas de manguera (tubos de ancho igual, sin codos ni
// rodillas, una sola curva), guantes blancos de tres dedos gordos y pulgar, zapatos enormes, ojos de tarta (pupila
// negra con una cuña cortada) y bocas de dibujo animado. Con estas piezas se hace una persona o se le da vida a
// CUALQUIER objeto (cobra): la cosa entera es el cuerpo y la cara va encima.
//
// Personajes propios y genéricos: nada de orejas redondas, ni gatos negros, ni cabezas de taza con pajita, ni nada
// que se parezca a un personaje conocido. Las personas llevan cara blanca ovalada, nariz de botón, pajarita y gorra,
// sombrero, moño o rizo.
import { LOOK, reloj, respira, conEscala, limita } from './base.js';
import { F, tinta, raya, juntas, manguera } from './tinta.js';

const rad = (gr) => (gr * Math.PI) / 180;

// ============ GUANTE ============
/** Un guante blanco en la muñeca (x, y), apuntando hacia ang (radianes; 0 = a la derecha). s: radio de la palma (de
 *  20 a 60 px). pose: 'abierta' (dedos abiertos), 'puño', 'señala' (el índice estirado), 'pulgar' (pulgar arriba),
 *  'sujeta' (dedos curvados, para que lleve algo). espejo: true para la mano izquierda (el pulgar al otro lado). */
export function guante(g, x, y, ang = 0, s = 34, pose = 'abierta', espejo = false) {
  g.save(); g.translate(x, y); g.rotate(ang); if (espejo) g.scale(1, -1);
  const L = (u, v) => [u * s, v * s];
  const partes = [];
  // el puño del guante: se abre hacia la mano
  partes.push(F.poligono([L(-0.15, -0.3), L(0.45, -0.62), L(0.45, 0.62), L(-0.15, 0.3)]));
  const palma = F.elipse(...L(0.95, 0), s * 0.62, s * 0.66);
  partes.push(palma);
  const dedo = (a, largo, ancho = 0.4, base = [0.95, 0]) => { const b = L(...base), e = [b[0] + Math.cos(a) * largo * s, b[1] + Math.sin(a) * largo * s]; return F.capsula(b[0], b[1], e[0], e[1], ancho * s); };
  if (pose === 'abierta') { [-0.55, 0, 0.55].forEach((a) => partes.push(dedo(a, 1.05))); partes.push(dedo(-1.55, 0.78, 0.38, [0.8, -0.1])); }
  else if (pose === 'señala') { partes.push(dedo(0, 1.35, 0.38)); partes.push(F.elipse(...L(1.25, 0.35), s * 0.42, s * 0.3)); partes.push(dedo(-1.3, 0.7, 0.36, [0.8, -0.1])); }
  else if (pose === 'pulgar') { partes.push(F.circulo(...L(1.1, 0.05), s * 0.78)); partes.push(dedo(-Math.PI / 2 - 0.25, 0.62, 0.5, [0.95, -0.45])); }
  else if (pose === 'sujeta') { [-0.35, 0.15, 0.6].forEach((a) => partes.push(dedo(a + 0.9, 0.7))); partes.push(dedo(-1.2, 0.75, 0.38, [0.8, -0.1])); }
  else { partes.push(F.circulo(...L(1.1, 0), s * 0.78)); partes.push(dedo(-1.25, 0.6, 0.38, [0.85, -0.2])); }
  juntas(g, partes, { banda: 0.12, semilla: Math.round(s) });
  // el pliegue del puño y las tres costuras del dorso
  raya(g, [L(0.32, -0.52), L(0.36, 0), L(0.32, 0.52)], { grosor: LOOK.linea * 0.55 });
  if (pose === 'abierta' || pose === 'puño' || pose === 'pulgar') [-0.2, 0, 0.2].forEach((v) => raya(g, [L(0.72, v * 1.1), L(1.05, v * 1.4)], { grosor: LOOK.linea * 0.45 }));
  if (pose === 'puño' || pose === 'pulgar') [-0.3, 0.05, 0.4].forEach((v) => raya(g, [L(1.55, v - 0.12), L(1.75, v), L(1.55, v + 0.12)], { grosor: LOOK.linea * 0.5 }));
  g.restore();
}

// ============ ZAPATO ============
/** Un zapato enorme: un óvalo negro con un brillo blanco en la puntera. (x, y): el tobillo; dir: 1 mira a la derecha,
 *  -1 a la izquierda. s: largo del zapato en px. */
export function zapato(g, x, y, dir = 1, s = 110, giro = 0) {
  g.save(); g.translate(x, y); g.rotate(giro); g.scale(dir, 1);
  tinta(g, F.elipse(s * 0.28, s * 0.2, s * 0.56, s * 0.26), { relleno: LOOK.tinta, banda: false });
  tinta(g, F.elipse(-s * 0.08, s * 0.1, s * 0.18, s * 0.16), { relleno: LOOK.tinta, banda: false });
  tinta(g, F.elipse(s * 0.56, s * 0.1, s * 0.12, s * 0.06, -0.4), { relleno: LOOK.blanco, trazo: null, banda: false });
  g.restore();
}

// ============ CARA ============
/** Un ojo de tarta en (x, y) de alto h: óvalo blanco, pupila negra grande (64 % × 74 %) con una cuña cortada hacia
 *  arriba a la derecha. mira: [mx, my] de -1 a 1. cierra: 0 abierto, 1 cerrado (párpado del color del cuerpo).
 *  forma: 'normal', 'feliz' (una u boca abajo, ojos que ríen), 'susto' (pupila pequeña). */
export function ojo(g, x, y, h = 60, o = {}) {
  const { mira = [0, 0], cierra = 0, piel = LOOK.blanco, forma = 'normal' } = o;
  const rx = h * 0.36, ry = h * 0.5;
  if (forma === 'feliz') { raya(g, [[x - rx, y + ry * 0.2], [x, y - ry * 0.45], [x + rx, y + ry * 0.2]], { grosor: LOOK.linea * 1.1 }); return; }
  tinta(g, F.elipse(x, y, rx, ry), { relleno: LOOK.blanco, banda: false, grosor: LOOK.linea * 0.9 });
  const k = forma === 'susto' ? 0.42 : 1, px = x + mira[0] * rx * 0.32, py = y + mira[1] * ry * 0.3 + ry * 0.08;
  const prx = rx * 0.64 * k, pry = ry * 0.74 * k;
  g.save(); g.fillStyle = LOOK.tinta; g.beginPath();
  if (forma === 'susto') g.ellipse(px, py, prx, pry, 0, 0, Math.PI * 2);
  else { const a0 = rad(-62), a1 = rad(-28); g.moveTo(px, py); g.ellipse(px, py, prx, pry, 0, a1, a0 + Math.PI * 2); g.closePath(); }
  g.fill(); g.restore();
  if (cierra > 0) {
    g.save(); g.beginPath(); g.ellipse(x, y, rx + 1, ry + 1, 0, 0, Math.PI * 2); g.clip();
    const yl = y - ry + 2 * ry * limita(cierra);
    g.fillStyle = piel; g.fillRect(x - rx - 4, y - ry - 4, rx * 2 + 8, yl - (y - ry) + 4); g.restore();
    raya(g, [[x - rx, yl], [x, yl + ry * 0.12], [x + rx, yl]], { grosor: LOOK.linea * 0.8 });
  }
}
/** Una boca en (x, y) de ancho w. tipo: 'sonrisa' (con los dos rabillos de la mejilla), 'risa' (abierta, con lengua),
 *  'o' (sorpresa), 'miedo' (ondulada), 'seria', 'triste', 'beso'. */
export function boca(g, x, y, w = 80, tipo = 'sonrisa') {
  const h = w * 0.5;
  if (tipo === 'sonrisa') {
    raya(g, [[x - w / 2, y - h * 0.2], [x, y + h * 0.45], [x + w / 2, y - h * 0.2]], { grosor: LOOK.linea * 1.1 });
    raya(g, [[x - w / 2 - 8, y - h * 0.4], [x - w / 2 + 4, y - h * 0.05]], { grosor: LOOK.linea * 0.7, suave: false });
    raya(g, [[x + w / 2 + 8, y - h * 0.4], [x + w / 2 - 4, y - h * 0.05]], { grosor: LOOK.linea * 0.7, suave: false });
  } else if (tipo === 'risa') {
    const f = F.curva([[x - w / 2, y - h * 0.25], [x, y - h * 0.1], [x + w / 2, y - h * 0.25], [x + w * 0.25, y + h * 0.7], [x - w * 0.25, y + h * 0.7]], true);
    tinta(g, f, { relleno: LOOK.tinta, banda: false });
    g.save(); g.clip(new Path2D(f.pts.reduce((s, [a, b], i) => s + (i ? 'L' : 'M') + a + ' ' + b, '') + 'Z'));
    tinta(g, F.elipse(x, y + h * 0.75, w * 0.26, h * 0.4), { relleno: LOOK.g3, trazo: null, banda: false }); g.restore();
  } else if (tipo === 'o') tinta(g, F.elipse(x, y + h * 0.1, w * 0.17, h * 0.34), { relleno: LOOK.tinta, banda: false });
  else if (tipo === 'miedo') raya(g, Array.from({ length: 7 }, (_, i) => [x - w / 2 + (i * w) / 6, y + (i % 2 ? -1 : 1) * h * 0.14]), { grosor: LOOK.linea * 0.9 });
  else if (tipo === 'triste') raya(g, [[x - w / 2, y + h * 0.3], [x, y - h * 0.15], [x + w / 2, y + h * 0.3]], { grosor: LOOK.linea * 1.1 });
  else if (tipo === 'beso') { tinta(g, F.elipse(x, y, w * 0.14, h * 0.2), { relleno: LOOK.tinta, banda: false }); }
  else raya(g, [[x - w * 0.35, y], [x + w * 0.35, y]], { grosor: LOOK.linea, suave: false });
}
/** Las cejas por su extremo de DENTRO (el de la nariz) y el de FUERA: 'arriba' (sorpresa), 'pena' (dentro arriba),
 *  'enfado' (dentro abajo), 'duda' (una arriba). */
function cejas(g, x, y, sep, w, tipo) {
  if (!tipo) return;
  const par = (lado, dentro, fuera) => raya(g, [[x + lado * sep * 0.35, y + dentro], [x + lado * (sep * 0.35 + w), y + fuera]], { grosor: LOOK.linea * 0.9, suave: false });
  const d = w * 0.35;
  if (tipo === 'arriba') { par(-1, -d, -d); par(1, -d, -d); }
  else if (tipo === 'pena') { par(-1, -d, d * 0.3); par(1, -d, d * 0.3); }
  else if (tipo === 'enfado') { par(-1, d * 0.4, -d * 0.6); par(1, d * 0.4, -d * 0.6); }
  else if (tipo === 'duda') { par(-1, 0, 0); par(1, -d, -d * 1.4); }
}
const ANIMOS = {
  contento: { boca: 'sonrisa' }, risa: { boca: 'risa', ojos: 'feliz' }, sorpresa: { boca: 'o', cejas: 'arriba' },
  miedo: { boca: 'miedo', cejas: 'pena', ojos: 'susto' }, enfado: { boca: 'seria', cejas: 'enfado' }, pena: { boca: 'triste', cejas: 'pena' },
  duda: { boca: 'seria', cejas: 'duda' }, serio: { boca: 'seria' }, beso: { boca: 'beso', ojos: 'feliz' },
};
export const animos = Object.keys(ANIMOS);
/** Una cara entera en (x, y) con el alto de ojo h: dos ojos de tarta, cejas, nariz de botón (o sin ella) y boca.
 *  o: { animo (contento, risa, sorpresa, miedo, enfado, pena, duda, serio, beso), mira [mx, my], parpadea (true:
 *  parpadea solo cada pocos segundos, con semilla), piel, nariz (true), semilla } */
export function cara(g, x, y, h = 60, o = {}) {
  const a = ANIMOS[o.animo || 'contento'] || ANIMOS.contento, sep = h * 0.82, t = reloj.t;
  let cierra = 0;
  if (o.parpadea !== false) { const s = o.semilla ?? 3, per = 2.6 + (s % 5) * 0.37, u = ((t + s * 0.71) % per); cierra = u < 0.16 ? Math.sin((u / 0.16) * Math.PI) : 0; }
  const fo = a.ojos || 'normal';
  [-1, 1].forEach((l) => ojo(g, x + l * sep / 2, y, h, { mira: o.mira, cierra, piel: o.piel, forma: fo }));
  cejas(g, x, y - h * 0.72, sep, h * 0.42, a.cejas);
  if (o.nariz !== false) tinta(g, F.elipse(x, y + h * 0.62, h * 0.2, h * 0.14), { relleno: LOOK.tinta, banda: false, grosor: LOOK.linea * 0.6 });
  boca(g, x, y + h * 1.05, h * 1.25, a.boca);
}

// ============ BRAZOS Y PIERNAS ============
/** Un brazo de manguera del hombro a la muñeca con su guante. curva: lo que se dobla (con signo); pose del guante.
 *  El guante sigue la dirección en la que llega el tubo. */
export function brazo(g, hombro, muneca, o = {}) {
  const ancho = o.ancho ?? 24, m = manguera(g, hombro, muneca, o.curva ?? 0.2, { ancho, semilla: o.semilla });
  const ang = Math.atan2(muneca[1] - m[1], muneca[0] - m[0]);
  guante(g, muneca[0], muneca[1], ang, o.mano ?? ancho * 1.45, o.pose || 'abierta', o.espejo ?? (muneca[0] < hombro[0]));
}
/** Una pierna de manguera de la cadera al tobillo, con su zapato mirando a dir. */
export function pierna(g, cadera, tobillo, dir = 1, o = {}) {
  manguera(g, cadera, tobillo, o.curva ?? 0.06 * dir, { ancho: o.ancho ?? 26, semilla: o.semilla });
  zapato(g, tobillo[0], tobillo[1], dir, o.zapato ?? (o.ancho ?? 26) * 4.4, o.giroZapato || 0);
}
/** Dónde van los pies al andar o correr (un paso por tiempo de música). modo: 'quieto', 'anda', 'corre' (molinillo),
 *  'salta' (juntos y arriba). Devuelve [[dxIzq, dyIzq], [dxDer, dyDer]] en px respecto a la cadera, con L el largo. */
export function pasos(t, modo = 'quieto', L = 200, sep = 60) {
  const c = t / LOOK.compas;
  if (modo === 'anda') { const a = Math.sin(Math.PI * c); return [[-sep / 2 + a * L * 0.35, L - Math.max(0, a) * L * 0.15], [sep / 2 - a * L * 0.35, L - Math.max(0, -a) * L * 0.15]]; }
  if (modo === 'corre') { const a = Math.PI * c; return [0, Math.PI].map((f) => [Math.cos(a + f) * L * 0.5, L * 0.78 + Math.sin(a + f) * L * 0.3]); }
  if (modo === 'salta') return [[-sep / 2, L * 0.75], [sep / 2, L * 0.75]];
  return [[-sep / 2 - 10, L], [sep / 2 + 10, L]];
}

// ============ PERSONA ============
// Brazos con nombre: dónde va cada muñeca respecto al hombro, en fracciones del alto (y hacia abajo).
const BRAZOS = {
  abajo: [0.07, 0.3], cadera: [0.2, 0.17], arriba: [0.14, -0.48], saluda: [0.2, -0.36], señala: [0.45, -0.06],
  ofrece: [0.34, 0.06], piensa: [-0.04, -0.12], abre: [0.3, -0.24],
};
const POSE_DE = { abajo: 'abierta', cadera: 'puño', arriba: 'abierta', saluda: 'abierta', señala: 'señala', ofrece: 'abierta', piensa: 'señala', abre: 'abierta' };
/** Una persona de goma de pie en (x, y) (y: el suelo, entre los pies). alto: px de los pies a la coronilla (de 500 a
 *  900 llena media pantalla). o: { cabeza ('gorra', 'sombrero', 'mono', 'rizo', 'calva'), ropa (un gris: la chaqueta),
 *  animo, mira, brazos: [izq, der] (un nombre de BRAZOS o [dx, dy] en fracciones del alto), manos: [pose, pose],
 *  piernas ('quieto', 'anda', 'corre', 'salta'), dir (1: mira a la derecha), respira (amplitud; 0 quieta), salto (px
 *  hacia arriba), inclina (radianes), lleva(g, x, y) (algo en la mano derecha), semilla } */
export function persona(g, x, y, alto = 700, o = {}) {
  const t = reloj.t, H = alto, dir = o.dir || 1;
  const [sx, sy] = o.respira === 0 ? [1, 1] : respira(t, o.respira ?? LOOK.respira, o.fase || 0);
  const salto = o.salto || 0;
  conEscala(g, x, y, sx, sy, (g) => {
    g.translate(0, -salto);
    if (o.inclina) { g.translate(x, y); g.rotate(o.inclina); g.translate(-x, -y); }
    const cadera = [x, y - H * 0.34], hombros = y - H * 0.6, cabY = y - H * 0.8, cabR = H * 0.2;
    // piernas
    const pies = pasos(t + (o.fase || 0) * LOOK.compas, o.piernas || 'quieto', H * 0.3, H * 0.12);
    pies.forEach(([dx, dy], i) => pierna(g, [cadera[0] + (i ? 1 : -1) * H * 0.06, cadera[1]], [cadera[0] + dx, cadera[1] + dy], dir, { ancho: H * 0.036, zapato: H * 0.17, semilla: 40 + i }));
    // brazos detrás del cuerpo no: van por delante, hacia fuera (si van detrás, la silueta los tapa)
    const br = o.brazos || ['abajo', 'abajo'], manos = o.manos || [];
    const cuerpo = () => {
      // el cuerpo: una alubia de chaqueta con el cuello blanco en pico y una pajarita
      const ropa = o.ropa || LOOK.g5;
      tinta(g, F.curva([[x - H * 0.13, hombros - H * 0.02], [x + H * 0.13, hombros - H * 0.02], [x + H * 0.17, y - H * 0.42], [x + H * 0.1, y - H * 0.3], [x - H * 0.1, y - H * 0.3], [x - H * 0.17, y - H * 0.42]], true), { relleno: ropa, banda: 0.16 });
      tinta(g, F.poligono([[x - H * 0.07, hombros - H * 0.015], [x + H * 0.07, hombros - H * 0.015], [x, hombros + H * 0.09]]), { relleno: LOOK.blanco, banda: false, grosor: LOOK.linea * 0.8 });
      tinta(g, F.poligono([[x - H * 0.05, hombros + H * 0.0], [x, hombros + H * 0.025], [x + H * 0.05, hombros], [x + H * 0.05, hombros + H * 0.05], [x, hombros + H * 0.03], [x - H * 0.05, hombros + H * 0.05]]), { relleno: LOOK.tinta, banda: false });
    };
    cuerpo();
    br.forEach((b, i) => {
      const lado = i ? 1 : -1, hombro = [x + lado * H * 0.14, hombros + H * 0.04];
      const d = Array.isArray(b) ? b : BRAZOS[b] || BRAZOS.abajo;
      const mun = [hombro[0] + lado * d[0] * H, hombro[1] + d[1] * H];
      brazo(g, hombro, mun, { ancho: H * 0.032, mano: H * 0.068, pose: manos[i] || POSE_DE[b] || 'abierta', curva: -lado * 0.22, semilla: 60 + i });
      if (i === 1 && o.lleva) o.lleva(g, mun[0], mun[1]);
    });
    // la cabeza: un óvalo blanco con la cara; el pelo o el sombrero encima
    const cx = x + dir * H * 0.01;
    tinta(g, F.elipse(cx, cabY, cabR * 0.9, cabR), { relleno: LOOK.blanco, banda: 0.1 });
    const cab = o.cabeza || 'gorra';
    if (cab === 'gorra') {
      tinta(g, F.curva([[cx - cabR * 0.95, cabY - cabR * 0.35], [cx - cabR * 0.6, cabY - cabR * 1.05], [cx + cabR * 0.5, cabY - cabR * 1.08], [cx + cabR * 0.95, cabY - cabR * 0.45], [cx, cabY - cabR * 0.5]], true), { relleno: LOOK.g6, banda: false });
      tinta(g, F.elipse(cx + dir * cabR * 0.75, cabY - cabR * 0.45, cabR * 0.55, cabR * 0.13, dir * 0.15), { relleno: LOOK.tinta, banda: false });
    } else if (cab === 'sombrero') {
      tinta(g, F.elipse(cx, cabY - cabR * 0.72, cabR * 1.15, cabR * 0.16), { relleno: LOOK.tinta, banda: false });
      tinta(g, F.curva([[cx - cabR * 0.62, cabY - cabR * 0.75], [cx - cabR * 0.6, cabY - cabR * 1.35], [cx, cabY - cabR * 1.55], [cx + cabR * 0.6, cabY - cabR * 1.35], [cx + cabR * 0.62, cabY - cabR * 0.75]], true), { relleno: LOOK.tinta, banda: false });
      raya(g, [[cx - cabR * 0.58, cabY - cabR * 0.95], [cx + cabR * 0.58, cabY - cabR * 0.95]], { color: LOOK.g4, grosor: LOOK.linea * 1.4, suave: false });
    } else if (cab === 'mono') {
      tinta(g, F.curva([[cx - cabR * 0.92, cabY - cabR * 0.1], [cx - cabR * 0.8, cabY - cabR * 0.85], [cx, cabY - cabR * 1.08], [cx + cabR * 0.8, cabY - cabR * 0.85], [cx + cabR * 0.92, cabY - cabR * 0.1], [cx + cabR * 0.3, cabY - cabR * 0.62], [cx - cabR * 0.3, cabY - cabR * 0.62]], true), { relleno: LOOK.tinta, banda: false });
      tinta(g, F.circulo(cx, cabY - cabR * 1.22, cabR * 0.34), { relleno: LOOK.tinta, banda: false });
      tinta(g, F.elipse(cx - cabR * 0.12, cabY - cabR * 1.3, cabR * 0.12, cabR * 0.05, -0.5), { relleno: LOOK.g4, trazo: null, banda: false });
    } else if (cab === 'rizo') {
      raya(g, [[cx - cabR * 0.1, cabY - cabR * 0.98], [cx + cabR * 0.15, cabY - cabR * 1.4], [cx + cabR * 0.42, cabY - cabR * 1.2], [cx + cabR * 0.2, cabY - cabR * 1.05], [cx + cabR * 0.3, cabY - cabR * 1.25]], { grosor: LOOK.linea * 1.2 });
    }
    cara(g, cx + dir * cabR * 0.06, cabY - cabR * 0.02, cabR * 0.62, { animo: o.animo, mira: o.mira || [dir * 0.4, 0], semilla: o.semilla ?? 5 });
  });
}

// ============ COBRAR VIDA: cualquier objeto como personaje ============
/** Le da vida a un objeto: respira con el compás desde su base, le salen piernas de manguera con zapatos por debajo y
 *  brazos con guantes por los lados, y lleva una cara encima. El objeto se dibuja en o.cuerpo(g) (con las piezas de
 *  objetos.js o con tinta y formas), con la base en (x, y) y un tamaño de ancho × alto.
 *  o: { cuerpo(g), ancho, alto, cara: { x, y, h } (dónde va la cara; por defecto en el centro de arriba), animo, mira,
 *       brazos: [izq, der] ([dx, dy] de la muñeca respecto al hombro, en px, o null sin brazo), manos: [pose, pose],
 *       piernas ('quieto', 'anda', 'corre', 'salta', false: sin piernas, apoyado), salto (px), respira, fase,
 *       inclina, delante(g) (lo que va encima de la cara: un sombrero, vapor), semilla } */
export function cobra(g, x, y, o = {}) {
  const t = reloj.t, w = o.ancho || 300, h = o.alto || 360;
  const [sx, sy] = o.respira === 0 ? [1, 1] : respira(t, o.respira ?? LOOK.respira, o.fase || 0);
  conEscala(g, x, y, sx, sy, (g) => {
    g.translate(0, -(o.salto || 0));
    if (o.inclina) { g.translate(x, y); g.rotate(o.inclina); g.translate(-x, -y); }
    const pat = o.piernas === false ? 0 : Math.max(70, h * 0.32), base = y - pat;
    if (pat) pasos(t + (o.fase || 0) * LOOK.compas, o.piernas || 'quieto', pat, w * 0.4).forEach(([dx, dy], i) =>
      pierna(g, [x + (i ? 1 : -1) * w * 0.18, base - 4], [x + dx, base + dy], i ? 1 : -1, { ancho: Math.max(16, w * 0.07), zapato: Math.max(80, w * 0.34), semilla: 80 + i }));
    const br = o.brazos || [[-w * 0.32, h * 0.18], [w * 0.32, h * 0.18]], manos = o.manos || [];
    const hombro = (i) => [x + (i ? 1 : -1) * w * 0.46, base - h * 0.55];
    o.cuerpo && o.cuerpo(g, x, base, w, h);
    br.forEach((d, i) => { if (!d) return; const a = hombro(i); brazo(g, a, [a[0] + d[0], a[1] + d[1]], { ancho: Math.max(14, w * 0.065), mano: Math.max(30, w * 0.13), pose: manos[i] || 'abierta', curva: (i ? -1 : 1) * 0.22, semilla: 90 + i }); });
    const c = o.cara || {};
    if (o.cara !== false) cara(g, c.x ?? x, c.y ?? base - h * 0.62, c.h ?? Math.min(w, h) * 0.2, { animo: o.animo, mira: o.mira, semilla: o.semilla ?? 9, nariz: c.nariz, piel: c.piel });
    o.delante && o.delante(g, x, base, w, h);
  });
}
