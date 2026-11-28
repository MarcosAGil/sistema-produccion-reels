// «Es la ley de Brooks: la escribió en 1975 un jefe de proyecto de IBM.»
// Otro sitio: el libro. Se entra con un corte en «Es», con el libro ya dibujándose.
// - «ley de Brooks»: el libro se abre del todo y empiezan a pasar hojas; encima, su título.
// - «1975»: el año, grande, encima del libro.
// - «un jefe de proyecto de IBM»: del libro sube una persona, y detrás de ella se enreda su proyecto: un ovillo coral
//   que crece hasta llenar el fondo. La cámara se acerca despacio todo el plano.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { v } from "#voz";
import { CORAL, T } from "../mundo.js";

export const desde = "es";

const { suave: su, tramo: tr, entra } = k;
const f7 = v.frase(7), T0 = f7.inicio - 0.04, Tley = f7.t("ley"), Tbrooks = f7.t("brooks"), Tesc = f7.t("escribio"), T1975 = f7.t("1975");
const Tun = f7.t("un"), Tjefe = f7.t("jefe"), Tproy = f7.t("proyecto"), Tibm = f7.t("ibm"), Tfin = v.frase(8).inicio - 0.04;
const X = 540, Y = 1330, W = 800;
// las hojas pasan de «ley» a «1975» y frenan
const hojas = k.claves([[Tley, 0], [T1975 + 0.2, 3]]);
const sube = (t) => entra(tr(t, Tun - 0.1, Tjefe + 0.35));
const lio = (t) => su(tr(t, Tjefe, Tibm + 0.3));
export const momentos = { Tley, T1975, Tjefe, Tibm };

export function dibuja(g, t) {
  l.fondo(g, { luz: { y: 1100, al: 0.08 }, acento: 0.25 * lio(t) });
  const V = { x: 540, y: k.mez(1080, 1000, su(tr(t, T0, Tfin))), zoom: k.mez(1, 1.12, su(tr(t, T0, Tfin))) };
  g.save();
  l.vista(g, V);
  // detrás, el proyecto del jefe: un ovillo coral que crece
  const L = lio(t);
  if (L > 0) l.nudo(g, X, 800, 120 + 210 * L, 0.35 + 0.65 * L, 0.6 * l.frena(t, Tibm - 0.1, Tfin - 0.3), su(tr(t, Tjefe - 0.05, Tibm)), { color: CORAL, ancho: 1.8, al: 0.85, vueltas: 9 });
  // el libro: se dibuja desde el primer fotograma y pasa hojas
  l.libro(g, X, Y, W, hojas(t), Math.max(0.4, entra(tr(t, T0 - 0.3, Tley + 0.1))), { ancho: 2.6 });
  // el jefe sube del libro
  const s = sube(t);
  if (s > 0) l.persona(g, X, Y - 200 - 180 * s, 300, s, { al: s });
  g.restore();
  // el título y el año, quietos en pantalla
  l.rotulo(g, "the mythical man-month", 540, 1370, { tam: 44, color: T.tenue, al: su(tr(t, Tbrooks - 0.1, Tbrooks + 0.3)) });
  const a = su(tr(t, T1975 - 0.08, T1975 + 0.25)) * (1 - su(tr(t, Tjefe - 0.1, Tjefe + 0.3)));
  if (a > 0) l.cifra(g, "1975", 540, 640, { tam: 190, al: a });
}
