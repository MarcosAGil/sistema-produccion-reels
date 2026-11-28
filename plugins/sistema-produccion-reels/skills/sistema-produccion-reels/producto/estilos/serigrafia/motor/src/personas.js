// personas.js: personas resueltas en siluetas y bandas, como en un cartel serigrafiado. Sin línea: cada parte es una
// tinta plana; el volumen es una media cara de sombra (un paso más oscura de la paleta). La piel, la ropa y el pelo
// salen de la paleta del plano (en una paleta fría la persona es una silueta azul: es del look, no un fallo).
//
//   persona(g, x, y, alto, o)   de cuerpo entero, de pie o andando; (x, y) entre los pies
//   busto(g, x, y, r, o)        primer plano de cabeza y hombros; (x, y) el centro de abajo de los hombros
//   mano(g, x, y, s, ang, o)    una mano que señala, pulsa o se abre; (x, y) la muñeca, ang la dirección (radianes)
import { TI, P, tinta, paso } from './imprenta.js';

const pelo = (g, cx, cy, r, estilo, color, mira = 1) => {
  if (estilo === 'calvo') return;
  const p = new Path2D();
  p.arc(cx, cy, r * 1.04, Math.PI * 1.02, Math.PI * 1.98); p.lineTo(cx + r * 1.04, cy - r * 0.05);
  p.quadraticCurveTo(cx + r * 0.2 * mira, cy - r * 0.55, cx - r * 1.04, cy - r * 0.05); p.closePath();
  if (estilo === 'largo') { p.moveTo(cx - r * 1.05, cy - r * 0.2); p.lineTo(cx - r * 1.15, cy + r * 1.5); p.lineTo(cx - r * 0.55, cy + r * 1.4); p.lineTo(cx - r * 0.7, cy); p.closePath(); p.moveTo(cx + r * 1.05, cy - r * 0.2); p.lineTo(cx + r * 1.15, cy + r * 1.5); p.lineTo(cx + r * 0.55, cy + r * 1.4); p.lineTo(cx + r * 0.7, cy); p.closePath(); }
  if (estilo === 'mono') { p.moveTo(cx + r * 0.5, cy - r * 1.2); p.arc(cx, cy - r * 1.2, r * 0.5, 0, Math.PI * 2); }
  tinta(g, p, color);
  if (estilo === 'gorra') tinta(g, P.rred(cx - r * 0.2 + (mira > 0 ? 0 : -r * 1.1), cy - r * 0.45, r * 1.5, r * 0.28, 6), TI.acento);
};

/** Una persona de cuerpo entero. o: { ropa, piel, pelo, pantalon, estilo ('corto' | 'largo' | 'mono' | 'gorra' |
 *  'calvo'), brazos: [atrás, delante] en radianes desde abajo (0 colgando, 1,6 en horizontal, 2,8 arriba), anda (la
 *  fase: lt * 9 para andar; null quieta), mira (1 a la derecha, -1 a la izquierda), coge(g, x, y) (lo que lleva en la
 *  mano de delante) } */
export function persona(g, x, y, alto, o = {}) {
  const ropa = o.ropa || TI.medio, piel = o.piel || TI.claro, pantalon = o.pantalon || TI.cerca, mira = o.mira ?? 1;
  const hr = alto * 0.085, cy = y - alto + hr, hombro = y - alto + 2.35 * hr, cadera = y - alto * 0.47, sw = alto * 0.25, hw = alto * 0.19;
  const fase = o.anda, ap = fase == null ? 0 : Math.sin(fase) * 0.38, salto = fase == null ? 0 : Math.abs(Math.cos(fase)) * alto * 0.012;
  const [b0, b1] = o.brazos || (fase == null ? [0.12, 0.12] : [0.15 + 0.6 * ap, 0.15 - 0.6 * ap]);
  const pierna = alto * 0.47, grosor = alto * 0.085;
  g.save(); g.translate(0, -salto);
  // un brazo: ang desde abajo, hacia su propio lado (lado -1 izquierda, 1 derecha); el codo se dobla un poco
  const brazo = (lado, ang, delante) => {
    const sx = x + lado * sw * 0.42, sy = hombro + hr * 0.25, l = alto * 0.36, a = ang + 0.12;
    const ex = sx + lado * Math.sin(a) * l * 0.5, ey = sy + Math.cos(a) * l * 0.5;
    const hx = ex + lado * Math.sin(ang - 0.1) * l * 0.5, hy = ey + Math.cos(ang - 0.1) * l * 0.5;
    tinta(g, P.cinta([[sx, sy], [ex, ey], [hx, hy]], alto * 0.075), delante ? ropa : paso(ropa, 1));
    tinta(g, P.circulo(hx, hy, alto * 0.042), piel);
    return [hx, hy];
  };
  brazo(-mira, b0, false);
  for (const s of [-1, 1]) {   // piernas: de la cadera al pie, con el paso
    const a = s * ap, hx = x + s * hw * 0.26, fx = hx + Math.sin(a) * pierna, fy = cadera + Math.cos(a) * pierna;
    tinta(g, P.cinta([[hx, cadera], [(hx + fx) / 2, (cadera + fy) / 2], [fx, fy - grosor * 0.3]], grosor), s === mira ? pantalon : paso(pantalon, 1));
    tinta(g, P.rred(fx - grosor * 0.55 + mira * grosor * 0.25, fy - grosor * 0.45, grosor * 1.25, grosor * 0.5, 6), TI.cerca);
  }
  const torso = P.poli([[x - sw / 2, hombro], [x + sw / 2, hombro], [x + hw / 2 + 4, cadera + hr * 0.3], [x - hw / 2 - 4, cadera + hr * 0.3]]);
  tinta(g, torso, ropa);
  g.save(); g.clip(torso); tinta(g, P.rect(x + sw * 0.18 * mira - (mira > 0 ? 0 : sw * 0.5), hombro, sw * 0.5, alto), paso(ropa, 1), { canto: false }); g.restore();
  tinta(g, P.rect(x - hr * 0.32, cy + hr * 0.7, hr * 0.64, hr * 0.8), paso(piel, 1), { canto: false });
  tinta(g, P.circulo(x, cy, hr), piel);
  g.save(); g.clip(P.circulo(x, cy, hr)); tinta(g, P.circulo(x - mira * hr * 0.45, cy - hr * 0.1, hr * 1.02), paso(piel, 1), { canto: false }); tinta(g, P.circulo(x + mira * hr * 0.2, cy - hr * 0.1, hr * 0.95), piel, { canto: false, hueco: false }); g.restore();
  pelo(g, x, cy, hr, o.estilo || 'corto', o.pelo || TI.cerca, mira);
  const mano = brazo(mira, b1, true);
  if (o.coge) o.coge(g, mano[0], mano[1]);
  g.restore();
}

/** Primer plano de cabeza y hombros. r: el radio de la cabeza (de 120 a 260). o: { ropa, piel, pelo, estilo, cara
 *  (true: ojos y boca en «cerca»; false: silueta pura), habla (t: la boca se abre y cierra), mira (-1 a 1: hacia
 *  dónde gira la cara), parpadeo (t) } */
export function busto(g, x, y, r, o = {}) {
  const ropa = o.ropa || TI.medio, piel = o.piel || TI.claro, mira = o.mira ?? 0.25, cy = y - r * 2.25;
  const hombros = new Path2D(); hombros.moveTo(x - r * 2.1, y + 40); hombros.lineTo(x - r * 1.9, y - r * 0.75); hombros.quadraticCurveTo(x - r * 1.6, y - r * 1.15, x - r * 0.9, y - r * 1.2); hombros.lineTo(x + r * 0.9, y - r * 1.2); hombros.quadraticCurveTo(x + r * 1.6, y - r * 1.15, x + r * 1.9, y - r * 0.75); hombros.lineTo(x + r * 2.1, y + 40); hombros.closePath();
  tinta(g, P.rect(x - r * 0.38, cy + r * 0.5, r * 0.76, r * 1.2), paso(piel, 1));
  tinta(g, hombros, ropa);
  g.save(); g.clip(hombros); tinta(g, P.rect(x + r * 0.5, y - r * 1.3, r * 2, r * 2), paso(ropa, 1), { canto: false }); tinta(g, P.poli([[x - r * 0.4, y - r * 1.25], [x + r * 0.4, y - r * 1.25], [x, y - r * 0.7]]), paso(piel, 1), { canto: false }); g.restore();
  const cabeza = P.elipse(x, cy, r * 0.86, r);
  tinta(g, P.junta(P.elipse(x - r * 0.84, cy + r * 0.1, r * 0.16, r * 0.22), P.elipse(x + r * 0.84, cy + r * 0.1, r * 0.16, r * 0.22)), paso(piel, 1));
  tinta(g, cabeza, piel);
  g.save(); g.clip(cabeza); tinta(g, P.elipse(x + mira * r * 0.9 + r * 0.95, cy, r * 0.7, r * 1.2), paso(piel, 1), { canto: false }); g.restore();
  pelo(g, x, cy - r * 0.08, r * 0.92, o.estilo || 'corto', o.pelo || TI.cerca, 1);
  if (o.cara !== false) {
    const ex = x + mira * r * 0.25, cierra = o.parpadeo != null && (o.parpadeo % 3.1) < 0.12;
    for (const s of [-1, 1]) tinta(g, P.elipse(ex + s * r * 0.3, cy + r * 0.05, r * 0.07, cierra ? r * 0.02 : r * 0.1), TI.cerca, { canto: false });
    const ab = o.habla != null ? 0.03 + 0.07 * Math.abs(Math.sin(o.habla * 11)) : 0.03;
    tinta(g, P.rred(ex - r * 0.17, cy + r * 0.45, r * 0.34, r * ab * 2, r * 0.05), TI.cerca, { canto: false });
    tinta(g, P.poli([[ex + r * 0.02, cy + r * 0.05], [ex + r * 0.12, cy + r * 0.3], [ex - r * 0.02, cy + r * 0.3]]), paso(piel, 1), { canto: false });
  }
}

/** Una mano. (x, y) la muñeca; ang la dirección de los dedos (0 a la derecha, -π/2 arriba). o: { piel, ropa (el
 *  puño de la manga), gesto: 'señala' | 'abierta' | 'pulsa' } */
export function mano(g, x, y, s, ang = -Math.PI / 2, o = {}) {
  const piel = o.piel || TI.claro, gesto = o.gesto || 'señala';
  g.save(); g.translate(x, y); g.rotate(ang + Math.PI / 2);
  tinta(g, P.rred(-s * 0.36, -s * 0.05, s * 0.72, s * 0.9, 10), o.ropa || TI.medio);
  tinta(g, P.rred(-s * 0.32, -s * 0.12, s * 0.64, s * 0.2, 6), paso(o.ropa || TI.medio, 1), { canto: false });
  const d = new Path2D();
  d.addPath(P.rred(-s * 0.3, -s * 0.62, s * 0.6, s * 0.56, s * 0.16));
  if (gesto === 'abierta') [-0.24, -0.08, 0.08, 0.24].forEach((dx, i) => d.addPath(P.rred(s * dx - s * 0.065, -s * (1.0 + (i === 1 || i === 2 ? 0.08 : 0)), s * 0.13, s * 0.5, s * 0.065)));
  else { d.addPath(P.rred(-s * 0.26, -s * 1.08, s * 0.14, s * 0.56, s * 0.07)); [-0.06, 0.08, 0.2].forEach((dx) => d.addPath(P.rred(s * dx - s * 0.06, -s * 0.72, s * 0.13, s * 0.22, s * 0.06))); }
  d.addPath(P.rred(s * 0.2, -s * 0.48, s * 0.3, s * 0.13, s * 0.065));
  tinta(g, d, piel);
  if (gesto === 'pulsa') tinta(g, P.anillo(-s * 0.19, -s * 1.12, s * 0.12, s * 0.17), TI.acento, { regla: 'evenodd', canto: false });
  g.restore();
}
