// figuras.js: personas y caras de dibujo animado (manguera de goma: brazos y piernas de tinta, guantes blanco papel,
// ojos grandes con su brillo). Una persona es una cabeza, un cuerpo en alubia y cuatro trazos: con eso se hace
// cualquiera; lo que cambia es el pelo, los colores, la cara y la pose.
//
//   persona(x, y, s, o)    x, y: los pies (en el suelo); s: el alto en px (400 a 900).
//      o: piel (0-3 o color), pelo ('corto' | 'largo' | 'coleta' | 'rizos' | 'calvo' | 'gorra'), colorPelo,
//         camiseta, pantalon, animo (mira CARAS), mira ([-1..1, -1..1]), pose (POSES.x o POSES.x(t)), sx, sy (estirar y
//         aplastar), giro (inclinarse), espejo (-1: mira a la izquierda), enMano(x, y) (dibuja algo en la mano derecha,
//         antes del guante), anda (t: las piernas andan con cualquier pose), corre (t), semilla, t (para parpadear)
//      Devuelve dónde quedan la cabeza y las manos: { cabeza: [x, y, r], manoI: [x, y], manoD: [x, y] }.
//   cara(x, y, r, o)       una cara sobre cualquier cosa (una moneda, una caja, una nube): o: animo, mira, t, color
//   guante(x, y, r, giro)  la mano blanco papel
//   POSES                  quieto, saluda(t), senala, senalaArriba, celebra, piensa, encoge, jarras, carga, ofrece,
//                          presenta, anda(t), corre(t), salta
//   CARAS                  normal, feliz, risa, sorpresa, triste, enfado, duda, guino, dormido
import { S, PAL, TAU, hs, lerp, limita } from './base.js';
import { pinta, trazo, brillo } from './tinta.js';
import { P, mueve } from './formas.js';

export const CARAS = ['normal', 'feliz', 'risa', 'sorpresa', 'triste', 'enfado', 'duda', 'guino', 'dormido'];

/** Unos ojos con su brillo, cejas y boca, centrados en (x, y) para una cabeza de radio r. */
export function cara(x, y, r, o = {}) {
  const g = S.g, animo = o.animo || 'normal', [mx, my] = o.mira || [0, 0], sem = o.semilla ?? 21;
  const tinta = o.color || PAL.tinta, ex = r * 0.36, ey = -r * 0.05, rx = r * 0.13, ry = r * 0.2;
  const t = o.t ?? S.tq, parpadea = (t % 3.1) > 2.95 || animo === 'dormido';
  const ojo = (lado) => {
    const cx = x + lado * ex + mx * r * 0.08, cy = y + ey + my * r * 0.06;
    if (parpadea || (animo === 'guino' && lado > 0) || animo === 'risa') {
      const arriba = animo === 'risa' ? -1 : 1;
      trazo([[cx - rx * 1.2, cy], [cx, cy + arriba * ry * 0.45], [cx + rx * 1.2, cy]], { grosor: r * 0.07, semilla: sem + lado, color: tinta });
      return;
    }
    const k = animo === 'sorpresa' ? 1.2 : 1;
    pinta(P.elipse(cx, cy, rx * k, ry * k), { relleno: tinta, tinta: null, desfase: 0, semilla: sem + lado * 3 });
    g.save(); g.fillStyle = PAL.blanco; g.beginPath(); g.arc(cx - rx * 0.3 + mx * rx * 0.2, cy - ry * 0.38, rx * 0.36, 0, TAU); g.fill(); g.restore();
  };
  ojo(-1); ojo(1);
  // cejas
  const ceja = (lado, alto, giro) => {
    const cx = x + lado * ex, cy = y + ey - ry * 1.75 - alto * r * 0.1;
    trazo([[cx - lado * rx * 1.3, cy + lado * giro * r * 0.08], [cx + lado * rx * 1.3, cy - lado * giro * r * 0.08]], { grosor: r * 0.065, semilla: sem + 10 + lado, color: tinta });
  };
  const cj = { enfado: [-0.4, -1.2], triste: [0.3, 1.1], sorpresa: [1, 0], duda: [0, 0], feliz: [0.3, 0], risa: [0.4, 0] }[animo] || [0, 0];
  if (animo === 'duda') { ceja(-1, 0, 0); ceja(1, 1.2, -0.4); } else { ceja(-1, cj[0], cj[1]); ceja(1, cj[0], cj[1]); }
  // mofletes
  if (['feliz', 'risa', 'guino'].includes(animo)) { g.save(); g.globalAlpha = 0.45; g.fillStyle = PAL.rosa; for (const l of [-1, 1]) { g.beginPath(); g.ellipse(x + l * r * 0.55, y + r * 0.22, r * 0.13, r * 0.07, 0, 0, TAU); g.fill(); } g.restore(); }
  // boca
  const by = y + r * 0.38, bw = r * 0.26;
  if (animo === 'feliz' || animo === 'risa') {
    const boca = P.curva([[x - bw * 1.3, by - r * 0.05, 1], [x + bw * 1.3, by - r * 0.05, 1], [x + bw * 0.8, by + r * 0.2], [x, by + r * 0.28], [x - bw * 0.8, by + r * 0.2]]);
    pinta(boca, { relleno: PAL.rojo, grosor: Math.max(3, Math.min(6, r * 0.06)), semilla: sem + 30, desfase: 0 });
  } else if (animo === 'sorpresa') {
    pinta(P.elipse(x, by + r * 0.06, r * 0.1, r * 0.14), { relleno: PAL.tinta, tinta: null, desfase: 0 });
  } else if (animo === 'triste' || animo === 'enfado') {
    trazo([[x - bw, by + r * 0.1], [x, by - r * 0.02], [x + bw, by + r * 0.1]], { grosor: r * 0.065, semilla: sem + 31, color: tinta });
  } else if (animo === 'duda') {
    trazo([[x - bw, by + r * 0.05], [x - bw * 0.3, by - r * 0.03], [x + bw * 0.3, by + r * 0.06], [x + bw, by]], { grosor: r * 0.06, semilla: sem + 32, color: tinta });
  } else if (animo === 'dormido') {
    pinta(P.elipse(x, by + r * 0.04, r * 0.06, r * 0.05), { relleno: PAL.tinta, tinta: null, desfase: 0 });
  } else {
    trazo([[x - bw, by - r * 0.02], [x, by + r * 0.1], [x + bw, by - r * 0.02]], { grosor: r * 0.065, semilla: sem + 33, color: tinta });
  }
}

/** La mano: un guante blanco papel con su contorno y dos rayitas de dedos. */
export function guante(x, y, r, giro = 0, sem = 1) {
  pinta(P.circulo(x, y, r), { relleno: PAL.blanco, grosor: Math.max(3.5, Math.min(6, r * 0.14)), semilla: sem, desfase: [-2, 2], cortes: 1 });
  const c = Math.cos(giro), s = Math.sin(giro);
  for (const k of [-0.35, 0.2]) trazo([[x + (k * c - 0.15 * s) * r, y + (k * s + 0.15 * c) * r], [x + (k * c - 0.62 * s) * r, y + (k * s + 0.62 * c) * r]], { grosor: Math.max(2.4, r * 0.14), semilla: sem + k * 10, ent: 3, sal: 3 });
}

// ---------------------------------------------------------------- poses: dónde van las manos (respecto al hombro, en
// unidades del alto s) y cómo van las piernas
export const POSES = {
  quieto: { I: [-0.07, 0.27], D: [0.07, 0.27] },
  saluda: (t) => ({ I: [-0.07, 0.27], D: [0.2 + 0.05 * Math.sin(t * 14), -0.2] }),
  senala: { I: [-0.07, 0.27], D: [0.31, -0.02] },
  senalaArriba: { I: [-0.07, 0.27], D: [0.17, -0.27] },
  celebra: { I: [-0.17, -0.25], D: [0.17, -0.25] },
  piensa: { I: [0.05, 0.16], D: [-0.03, -0.07] },
  encoge: { I: [-0.2, -0.02], D: [0.2, -0.02] },
  jarras: { I: [0.0, 0.2, 1], D: [0.0, 0.2, 1] },
  carga: { I: [0.1, 0.07], D: [-0.02, 0.07] },
  ofrece: { I: [-0.07, 0.27], D: [0.26, 0.1] },
  presenta: { I: [-0.07, 0.27], D: [0.3, 0.06] },
  salta: { I: [-0.2, -0.18], D: [0.2, -0.18], piernas: 'salto' },
  anda: (t) => ({ I: [-0.07 + 0.07 * Math.sin(t * 8), 0.26], D: [0.07 - 0.07 * Math.sin(t * 8), 0.26], piernas: 'anda', fase: t * 8 }),
  corre: (t) => ({ I: [-0.03 + 0.14 * Math.sin(t * 13), 0.15], D: [0.03 - 0.14 * Math.sin(t * 13), 0.15], piernas: 'corre', fase: t * 13 }),
};

export function persona(x, y, s, o = {}) {
  const g = S.g, sem = o.semilla ?? 61, t = o.t ?? S.tq;
  let pose = typeof o.pose === 'function' ? o.pose(t) : (o.pose || POSES.quieto);
  // las piernas pueden ir por su cuenta: { pose: POSES.carga, anda: t } lleva algo y anda a la vez
  if (o.anda != null) pose = { ...pose, piernas: 'anda', fase: o.anda * 8 };
  if (o.corre != null) pose = { ...pose, piernas: 'corre', fase: o.corre * 13 };
  const piel = typeof o.piel === 'string' ? o.piel : PAL.piel[o.piel ?? 0];
  const camiseta = o.camiseta || PAL.rojo, pantalon = o.pantalon || PAL.azul, colorPelo = o.colorPelo || '#3a2a20';
  const L = s * 0.032;   // el grosor de brazos y piernas
  g.save();
  g.translate(x, y); g.rotate(o.giro || 0); g.scale((o.espejo || 1) * (o.sx || 1), o.sy || 1);
  const salir = (px, py) => { const m = g.getTransform(); return [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]; };
  // piernas
  const cad = -0.3 * s, f = pose.fase || 0;
  const pie = (lado) => {
    let fx = lado * 0.075 * s, fy = 0, kx = lado * 0.065 * s, ky = -0.15 * s;
    if (pose.piernas === 'anda') { const a = Math.sin(f + (lado > 0 ? 0 : Math.PI)); fx = lado * 0.04 * s + a * 0.09 * s; fy = -Math.max(0, Math.cos(f + (lado > 0 ? 0 : Math.PI))) * 0.035 * s; kx = fx * 0.6; }
    if (pose.piernas === 'corre') { const a = Math.sin(f + (lado > 0 ? 0 : Math.PI)); fx = a * 0.15 * s; fy = -Math.max(0, Math.cos(f + (lado > 0 ? 0 : Math.PI))) * 0.09 * s; kx = fx * 0.3 + 0.06 * s; ky = -0.17 * s; }
    if (pose.piernas === 'salto') { fx = lado * 0.11 * s; fy = -0.05 * s; kx = lado * 0.13 * s; ky = -0.16 * s; }
    trazo([[lado * 0.06 * s, cad], [kx, ky], [fx, fy - 0.02 * s]], { grosor: L * 1.15 / 1, semilla: sem + lado * 5, ent: 4, sal: 4, min: 0.8 });
    pinta(P.elipse(fx + lado * 0.03 * s, fy - 0.018 * s, 0.055 * s, 0.026 * s), { relleno: PAL.tinta, grosor: 4, desfase: 0, semilla: sem + lado * 7 });
    g.save(); g.fillStyle = PAL.blanco; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(fx + lado * 0.012 * s, fy - 0.03 * s, 0.014 * s, 0.006 * s, 0, 0, TAU); g.fill(); g.restore();
  };
  pie(-1); pie(1);
  // cuerpo: una alubia, la parte de arriba la camiseta y la de abajo el pantalón
  const cuerpo = P.curva([[0, -0.61 * s], [0.13 * s, -0.58 * s], [0.155 * s, -0.42 * s], [0.13 * s, -0.27 * s], [0, -0.25 * s], [-0.13 * s, -0.27 * s], [-0.155 * s, -0.42 * s], [-0.13 * s, -0.58 * s]]);
  const forma = pinta(cuerpo, { relleno: camiseta, tinta: null, semilla: sem + 20, sombra: 0.28 });
  if (forma) {
    g.save(); g.beginPath(); g.rect(-0.3 * s + LOOKD[0], -0.36 * s + LOOKD[1], 0.6 * s, 0.2 * s); g.clip();
    pinta(cuerpo, { relleno: pantalon, tinta: null, semilla: sem + 20 });
    g.restore();
    trazo([[-0.15 * s, -0.355 * s], [0, -0.345 * s], [0.15 * s, -0.355 * s]], { grosor: 4, semilla: sem + 22 });
  }
  pinta(cuerpo, { relleno: null, semilla: sem + 20 });
  // cabeza
  const hr = 0.165 * s, hy = -0.79 * s;
  const pelo = o.pelo || 'corto';
  if (pelo === 'largo') pinta(P.curva([[-hr * 1.1, hy - hr * 0.2], [0, hy - hr * 1.15], [hr * 1.1, hy - hr * 0.2], [hr * 1.15, hy + hr * 1.1], [-hr * 1.15, hy + hr * 1.1]]), { relleno: colorPelo, semilla: sem + 40 });
  if (pelo === 'coleta') pinta(P.circulo(hr * 1.05, hy - hr * 0.5, hr * 0.45), { relleno: colorPelo, semilla: sem + 41 });
  for (const l of [-1, 1]) pinta(P.circulo(l * hr * 0.98, hy + hr * 0.08, hr * 0.2), { relleno: piel, grosor: 4, semilla: sem + 43 + l, desfase: [-3, 2] });
  pinta(P.circulo(0, hy, hr), { relleno: piel, semilla: sem + 44, brillo: false });
  if (pelo === 'corto' || pelo === 'largo' || pelo === 'coleta') pinta(P.curva([[-hr * 1.03, hy + hr * 0.05], [-hr * 0.85, hy - hr * 0.75], [0, hy - hr * 1.08], [hr * 0.85, hy - hr * 0.75], [hr * 1.03, hy + hr * 0.05], [hr * 0.55, hy - hr * 0.45], [-hr * 0.1, hy - hr * 0.35], [-hr * 0.6, hy - hr * 0.48]]), { relleno: colorPelo, semilla: sem + 45, brillo: true });
  if (pelo === 'rizos') { for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; pinta(P.circulo(Math.cos(a) * hr * 0.88, hy + Math.sin(a) * hr * 0.82, hr * 0.34), { relleno: colorPelo, semilla: sem + 46 + i, grosor: 5 }); } }
  if (pelo === 'gorra') {
    pinta(P.curva([[-hr * 1.02, hy - hr * 0.15, 1], [-hr * 0.8, hy - hr * 0.85], [0, hy - hr * 1.08], [hr * 0.8, hy - hr * 0.85], [hr * 1.02, hy - hr * 0.15, 1]]), { relleno: o.colorGorra || PAL.amarillo, semilla: sem + 47, brillo: true });
    pinta(P.curva([[hr * 0.3, hy - hr * 0.2, 1], [hr * 1.55, hy - hr * 0.12], [hr * 1.5, hy + hr * 0.02], [hr * 0.3, hy - hr * 0.02, 1]]), { relleno: o.colorGorra || PAL.amarillo, semilla: sem + 48 });
  }
  cara(0, hy + hr * 0.12, hr * 0.82, { animo: o.animo, mira: o.mira, t, semilla: sem + 50 });
  // brazos (mangueras de tinta) y guantes
  const manos = {};
  for (const [lado, k] of [[-1, 'I'], [1, 'D']]) {
    const hx0 = lado * 0.12 * s, hy0 = -0.56 * s, m = pose[k];
    let mx = hx0 + m[0] * s, my = hy0 + m[1] * s;
    if (m[2]) { mx = lado * 0.16 * s; my = -0.36 * s; }   // en jarras: la mano en la cadera
    const dx = mx - hx0, dy = my - hy0, l = Math.hypot(dx, dy) || 1, curva = lado * 0.06 * s;
    const codo = [hx0 + dx / 2 + (dy / l) * curva * (m[2] ? 3 : 1), hy0 + dy / 2 - (dx / l) * curva * (m[2] ? 3 : 1) * -lado * lado];
    trazo([[hx0, hy0], codo, [mx, my]], { grosor: L, semilla: sem + 60 + lado, ent: 4, sal: 4, min: 0.75 });
    if (k === 'D' && o.enMano) { g.save(); o.enMano(mx, my); g.restore(); }
    guante(mx, my, 0.042 * s, Math.atan2(dy, dx) - Math.PI / 2, sem + 70 + lado);
    manos[k] = salir(mx, my);
  }
  const cab = salir(0, hy);
  g.restore();
  return { cabeza: [cab[0], cab[1], hr], manoI: manos.I, manoD: manos.D };
}
const LOOKD = [-6, 5];
