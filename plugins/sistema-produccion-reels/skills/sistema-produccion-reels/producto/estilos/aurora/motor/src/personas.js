// personas.js: la persona del look aurora. Una figura esquemática de cristal (cabeza, tronco, brazos y piernas como
// palos redondeados) unida en UNA silueta con un solo contorno de luz. Sin cara, sin dedos: se lee por la postura.
//   persona(g, x, yPies, alto, o)   o.pose: una de POSES; o.anda: el segundo (camina en el sitio); devuelve dónde caen
//                                   la cabeza, las manos y los pies, para colgarle cosas
import { LOOK, P, TAU } from './base.js';
import { silueta } from './cristal.js';

// [hombro, codo] de cada brazo y [cadera, rodilla] de cada pierna, en grados desde «hacia abajo»; positivo = hacia
// fuera del cuerpo (el brazo derecho de la pantalla, hacia la derecha). El codo es relativo al hombro.
export const POSES = {
  de_pie: { bi: [10, 4], bd: [10, 4], pi: [4, 0], pd: [4, 0] },
  saluda: { bi: [10, 4], bd: [150, 30], pi: [4, 0], pd: [4, 0] },
  senala: { bi: [10, 4], bd: [88, 4], pi: [4, 0], pd: [6, 0] },
  celebra: { bi: [148, 20], bd: [148, 20], pi: [9, 0], pd: [9, 0] },
  piensa: { bi: [12, 4], bd: [22, -150], pi: [4, 0], pd: [4, 0] },
  sostiene: { bi: [32, -108], bd: [32, -108], pi: [4, 0], pd: [4, 0] },      // las manos juntas delante, a media altura
  levanta: { bi: [150, 32], bd: [150, 32], pi: [6, 0], pd: [6, 0] },          // algo por encima de la cabeza
  apoya: { bi: [10, 4], bd: [72, -20], pi: [4, 0], pd: [7, 0] },             // la mano derecha apoyada a un lado
  brazos_abiertos: { bi: [70, 10], bd: [70, 10], pi: [8, 0], pd: [8, 0] },
  sentada: { bi: [14, -50], bd: [14, -50], pi: [70, -70], pd: [70, -70], sentada: true },
};

/** Mezcla dos poses (nombres de POSES u objetos { bi, bd, pi, pd }) con k de 0 a 1: para pasar de una a otra en seno.
 *  persona() la usa sola si le pasas pose: { de, a, k }. */
export function mezclaPose(a, b, k) {
  const A = typeof a === 'string' ? POSES[a] : a, B = typeof b === 'string' ? POSES[b] : b, m = {};
  for (const n of ['bi', 'bd', 'pi', 'pd']) m[n] = [A[n][0] + (B[n][0] - A[n][0]) * k, A[n][1] + (B[n][1] - A[n][1]) * k];
  m.sentada = k < 0.5 ? A.sentada : B.sentada;
  return m;
}
/** Una persona. (x, yPies): dónde pisa; alto: de los pies a la coronilla. o: { pose ('de_pie'; un nombre de POSES, un
 *  objeto de ángulos { bi, bd, pi, pd } o { de, a, k }: la mezcla de dos poses, k de 0 a 1), anda (el segundo:
 *  camina en el sitio), pelo ('corto', 'largo', 'cola', 'nada'), tinte (un color: así se distinguen varias), solido
 *  (0 a 1: se llena de luz; la protagonista), color (el del resplandor del contorno), mira (1 o -1: se voltea),
 *  p (alfa) } */
export function persona(g, x, yp, H, o = {}) {
  const po = o.pose || 'de_pie';
  const ps = { ...(typeof po === 'string' ? POSES[po] : po.de != null ? mezclaPose(po.de, po.a, Math.max(0, Math.min(1, po.k))) : po) };
  const s = o.mira === -1 ? -1 : 1;
  let bob = 0;
  if (o.anda != null) {
    const f = Math.sin(o.anda * TAU * 0.9);
    ps.pi = [f * 18, Math.max(0, -f) * 20]; ps.pd = [-f * 18, Math.max(0, f) * 20];
    ps.bi = [8 - f * 14, 8]; ps.bd = [8 + f * 14, 8]; bob = Math.abs(Math.cos(o.anda * TAU * 0.9)) * H * 0.012;
  }
  const gr = H * 0.082, rc = H * 0.1;
  const ys = (ps.sentada ? yp - H * 0.72 : yp - H * 0.79) - bob;     // hombros
  const yh = (ps.sentada ? yp - H * 0.38 : yp - H * 0.46) - bob;     // caderas
  const cab = [x, ys - rc * 1.25];
  const hom = H * 0.125, cad = H * 0.068, lb1 = H * 0.2, lb2 = H * 0.19, lp1 = ps.sentada ? H * 0.17 : H * 0.235, lp2 = H * 0.235;
  const rad = (d) => (d * Math.PI) / 180;
  // un miembro: del punto p0, dos tramos con ángulos (desde abajo) a0 y a0+a1; lado -1 (izquierda) o 1 (derecha)
  const miembro = (p0, [a0, a1], l1, l2, lado) => {
    const A = rad(a0) * lado * s, B = rad(a0 + a1) * lado * s;
    const p1 = [p0[0] + Math.sin(A) * l1, p0[1] + Math.cos(A) * l1];
    const p2 = [p1[0] + Math.sin(B) * l2, p1[1] + Math.cos(B) * l2];
    return [p1, p2];
  };
  const hI = [x - hom, ys + gr * 0.35], hD = [x + hom, ys + gr * 0.35], cI = [x - cad, yh], cD = [x + cad, yh];
  const [cdI, mI] = miembro(hI, ps.bi, lb1, lb2, -1), [cdD, mD] = miembro(hD, ps.bd, lb1, lb2, 1);
  const [rI, pieI] = ps.sentada ? [[cI[0] - H * 0.03, cI[1] + lp1], [cI[0] - H * 0.035, cI[1] + lp1 + lp2]] : miembro(cI, ps.pi, lp1, lp2, -1);
  const [rD, pieD] = ps.sentada ? [[cD[0] + H * 0.03, cD[1] + lp1], [cD[0] + H * 0.035, cD[1] + lp1 + lp2]] : miembro(cD, ps.pd, lp1, lp2, 1);
  const partes = [];
  // el pelo va detrás o encima de la cabeza (es parte de la silueta)
  const pelo = o.pelo || 'corto';
  if (pelo === 'largo') partes.push({ c: P.rect(cab[0] - rc * 1.1, cab[1] - rc * 0.4, rc * 2.2, rc * 2.3, rc), luz: -0.1 });
  if (pelo === 'cola') partes.push({ c: P.palo(cab[0] - s * rc * 0.85, cab[1] - rc * 0.35, cab[0] - s * rc * 1.3, cab[1] + rc * 0.75, rc * 0.62), luz: -0.1 });
  const palo = (a, b, k = 1) => P.palo(a[0], a[1], b[0], b[1], gr * k);
  partes.push(palo(cI, rI, 1.08), palo(rI, pieI, 1.0), palo(cD, rD, 1.08), palo(rD, pieD, 1.0));
  partes.push(P.capsula(pieI[0] - gr * (s > 0 ? 0.9 : 0.6), pieI[1] - gr * 0.42, gr * 1.5, gr * 0.75), P.capsula(pieD[0] - gr * (s > 0 ? 0.6 : 0.9), pieD[1] - gr * 0.42, gr * 1.5, gr * 0.75));
  // el tronco: de los hombros a la cadera, más ancho arriba
  partes.push({ c: P.curva([[x - hom - gr * 0.05, ys + gr * 0.25], [x, ys - gr * 0.3], [x + hom + gr * 0.05, ys + gr * 0.25], [x + cad + gr * 0.5, yh + gr * 0.15], [x, yh + gr * 0.5], [x - cad - gr * 0.5, yh + gr * 0.15]], true), luz: 0.05 });
  // los brazos, un poco más claros que el tronco: delante del cuerpo se siguen viendo (si no, se funden con él y la
  // figura parece no tener brazos)
  // (cada brazo en un solo camino: los dos palos giran igual, así que juntos no dejan agujero ni doble luz en el codo)
  partes.push({ c: P.junta(palo(hI, cdI, 0.95), palo(cdI, mI, 0.88)), luz: 0.13 }, { c: P.junta(palo(hD, cdD, 0.95), palo(cdD, mD, 0.88)), luz: 0.13 });
  // la cabeza: con pelo, el pelo es un volumen algo mayor que la cabeza (arriba y por los lados, hasta la oreja) y la
  // cara una elipse más clara encima; así se lee pelo que enmarca la cara, no una gorra con visera
  if (pelo === 'nada') partes.push({ c: P.circulo(cab[0], cab[1], rc), luz: 0.06 });
  else {
    partes.push({ c: P.elipse(cab[0], cab[1] - rc * 0.1, rc * 1.08, rc * 1.06), luz: -0.1 });
    partes.push({ c: P.elipse(cab[0] + s * rc * 0.05, cab[1] + rc * 0.16, rc * 0.84, rc * 0.86), luz: 0.12 });
  }
  silueta(g, partes, {
    caja: [x - H * 0.62, yp - H * 1.3, H * 1.24, H * 1.36], tinte: o.tinte, solido: o.solido, color: o.color || o.tinte || LOOK.acento, p: o.p,
    colores: o.colores, brillo: o.brillo,
  });
  return { cabeza: cab, manoI: mI, manoD: mD, pieI, pieD, hombros: ys, cadera: yh };
}
