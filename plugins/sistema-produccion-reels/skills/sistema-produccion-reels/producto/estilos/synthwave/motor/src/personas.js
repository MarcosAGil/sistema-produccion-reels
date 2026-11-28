// personas.js: cómo se dibuja una persona en synthwave. Es una figura de letrero de neón: el cuerpo, hecho con formas
// base (círculo, cápsulas y un torso), se une en UNA silueta de cristal oscuro con un solo contorno de neón (silueta()
// de neon.js). Sin cara: como mucho unas gafas de sol en neón cian, que es lo que la hace de los 80. Cualquier persona
// de cualquier tema sale de aquí cambiando la pose, el pelo, el color y lo que lleve en la mano.
import { LOOK, P, lerp } from './base.js';
import { silueta } from './neon.js';

const dir = (s, a) => [s * Math.sin(a), Math.cos(a)];   // a = 0: hacia abajo; positivo: hacia fuera del cuerpo

/** Las poses: ángulos de hombro y codo (brazo), de cadera y rodilla (pierna), para el lado derecho (d) e izquierdo (i)
 *  de la pantalla. Una pose nueva se escribe igual: { bd: [hombro, codo], bi: [...], pd: [cadera, rodilla], pi: [...] }. */
export const POSES = {
  de_pie: { bd: [0.16, 0.12], bi: [0.16, 0.12], pd: [0.06, 0], pi: [0.06, 0] },
  saluda: { bd: [2.25, 0.45], bi: [0.16, 0.12], pd: [0.06, 0], pi: [0.06, 0] },
  senala: { bd: [1.55, 0.05], bi: [0.16, 0.12], pd: [0.08, 0], pi: [0.06, 0] },
  celebra: { bd: [2.55, 0.3], bi: [2.55, 0.3], pd: [0.14, 0], pi: [0.14, 0] },
  piensa: { bd: [0.5, -2.3], bi: [0.25, -1.2], pd: [0.06, 0], pi: [0.06, 0] },
  sostiene: { bd: [0.35, -1.35], bi: [0.35, -1.35], pd: [0.06, 0], pi: [0.06, 0] },
  sentada: { bd: [0.25, -0.9], bi: [0.25, -0.9], pd: [0.25, 0], pi: [0.25, 0], sentada: true },
};

/** Una persona de pie (o sentada) con los pies en (x, y), de alto h px.
 *  o: { pose (nombre de POSES o un objeto), anda (t: balancea brazos y piernas al andar), pelo ('corto' | 'largo' |
 *       'cola' | 'nada'), gafas (true), color (el neón: magenta), material ('cristal' | 'cromo'), encendido, alfa,
 *       detalles ([Path2D] extra) }
 *  Devuelve dónde quedan sus puntos: { cabeza, manoD, manoI, pecho, pies } (para ponerle algo en la mano o un rótulo). */
export function persona(g, x, y, h, o = {}) {
  const pose = typeof o.pose === 'object' ? o.pose : POSES[o.pose || 'de_pie'];
  const an = o.anda != null ? Math.sin(o.anda * Math.PI * 2 * 1.6) : 0, bota = o.anda != null ? Math.abs(Math.cos(o.anda * Math.PI * 2 * 1.6)) * h * 0.012 : 0;
  const sent = !!pose.sentada, yb = y - bota;
  const cad = [x, yb - h * (sent ? 0.3 : 0.47)], hombros = yb - h * (sent ? 0.63 : 0.8), cuello = [x, hombros - h * 0.025];
  const cab = [x, hombros - h * 0.105], rc = h * 0.075;
  const hd = [x + h * 0.125, hombros + h * 0.02], hi = [x - h * 0.125, hombros + h * 0.02];
  const cd = [x + h * 0.075, cad[1]], ci = [x - h * 0.075, cad[1]];
  const brazo = (s, hom, [a1, a2], swing) => {
    const u = dir(s, a1 + swing), codo = [hom[0] + u[0] * h * 0.17, hom[1] + u[1] * h * 0.17];
    const w = dir(s, a1 + a2 + swing * 1.2), mano = [codo[0] + w[0] * h * 0.155, codo[1] + w[1] * h * 0.155];
    return { codo, mano };
  };
  const pierna = (s, cad0, [l1, l2], swing) => {
    if (sent) {   // sentada de frente: el muslo viene hacia la cámara (corto) y la espinilla baja
      const rod = [cad0[0] + s * h * 0.05, cad0[1] + h * 0.07], pie = [rod[0] + s * h * 0.02, y];
      return { rod, pie };
    }
    const u = dir(s, l1 + swing), rod = [cad0[0] + u[0] * h * 0.235, cad0[1] + u[1] * h * 0.235];
    const w = dir(s, l1 + l2 + swing * 0.4), pie = [rod[0] + w[0] * h * 0.225, rod[1] + w[1] * h * 0.225];
    return { rod, pie };
  };
  const BD = brazo(1, hd, pose.bd, o.anda != null ? an * 0.35 : 0), BI = brazo(-1, hi, pose.bi, o.anda != null ? -an * 0.35 : 0);
  const PD = pierna(1, cd, pose.pd, o.anda != null ? -an * 0.18 : 0), PI = pierna(-1, ci, pose.pi, o.anda != null ? an * 0.18 : 0);
  const partes = [];
  // las piernas y los pies
  for (const [c, L] of [[cd, PD], [ci, PI]]) {
    partes.push(P.capsula(c, L.rod, h * 0.052), P.capsula(L.rod, L.pie, h * 0.042));
    partes.push(P.capsula([L.pie[0] - h * 0.012, L.pie[1] - h * 0.012], [L.pie[0] + (L.pie[0] > x ? 1 : -1) * h * 0.04, L.pie[1] - h * 0.012], h * 0.022));
  }
  // el torso: de los hombros a la cadera, un poco más estrecho en la cintura
  partes.push(P.curva([[hi[0] - h * 0.02, hombros + h * 0.01], [x, hombros - h * 0.012], [hd[0] + h * 0.02, hombros + h * 0.01], [x + h * 0.1, lerp(hombros, cad[1], 0.55)], [x + h * 0.095, cad[1] + h * 0.03],
    [x, cad[1] + h * 0.05], [x - h * 0.095, cad[1] + h * 0.03], [x - h * 0.1, lerp(hombros, cad[1], 0.55)]], true));
  // los brazos y las manos
  for (const [hom, B] of [[hd, BD], [hi, BI]]) partes.push(P.capsula(hom, B.codo, h * 0.038), P.capsula(B.codo, B.mano, h * 0.032), P.circulo(B.mano[0], B.mano[1], h * 0.037));
  // el cuello y la cabeza (y el pelo, que es parte de la silueta)
  partes.push(P.capsula(cuello, [x, cab[1]], h * 0.03), P.circulo(cab[0], cab[1], rc));
  const pelo = o.pelo || 'corto';
  if (pelo === 'corto') partes.push(P.elipse(cab[0], cab[1] - rc * 0.22, rc * 1.08, rc * 0.92));
  if (pelo === 'largo') partes.push(P.rect(cab[0] - rc * 1.12, cab[1] - rc * 1.05, rc * 2.24, rc * 2.6, rc));
  if (pelo === 'cola') partes.push(P.elipse(cab[0], cab[1] - rc * 0.2, rc * 1.06, rc * 0.95), P.capsula([cab[0] + rc * 0.8, cab[1] - rc * 0.5], [cab[0] + rc * 1.5, cab[1] + rc * 0.6], rc * 0.32));
  const detalles = [...(o.detalles || [])];
  if (o.gafas !== false) detalles.push(P.poligono([[cab[0] - rc * 0.8, cab[1] + rc * 0.05], [cab[0] + rc * 0.8, cab[1] + rc * 0.05]], false));
  silueta(g, partes, { color: o.color || LOOK.magenta, material: o.material || 'cristal', y0: cab[1] - rc, y1: y, grosor: o.grosor ?? h * 0.009, encendido: o.encendido, alfa: o.alfa, colorDetalle: o.colorGafas || LOOK.cian, detalles });
  return { cabeza: cab, manoD: BD.mano, manoI: BI.mano, pecho: [x, lerp(hombros, cad[1], 0.35)], pies: [x, y], alto: h };
}
