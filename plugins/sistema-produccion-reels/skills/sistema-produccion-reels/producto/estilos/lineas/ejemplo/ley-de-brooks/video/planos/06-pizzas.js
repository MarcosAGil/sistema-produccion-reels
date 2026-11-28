// «Por eso en Amazon un equipo tiene que poder comer con dos pizzas.»
// Otro sitio: una mesa vista desde arriba. Se entra con un corte en «Por», con la mesa y las personas ya puestas.
// - «un equipo»: ocho personas alrededor de la mesa (desde arriba: una cabeza y sus hombros), y se dibujan sus líneas,
//   finas: pocas, se ven todas.
// - «comer con dos»: en la mesa se dibujan dos pizzas, ámbar, y se cortan en ocho.
// - «pizzas»: las porciones se separan, una hacia cada uno. La mesa gira despacio todo el plano.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { v } from "#voz";
import { ORO, T } from "../mundo.js";

export const desde = (v) => v.frase(8).inicio - 0.04; // «Por» (el primer «por» de la voz es el de «¿Por qué»)

const { suave: su, tramo: tr, entra } = k;
const f8 = v.frase(8), T0 = f8.inicio - 0.04, Tequipo = f8.t("equipo"), Tcomer = f8.t("comer"), Tdos = f8.t("dos"), Tpizzas = f8.t("pizzas");
const Tfin = v.frase(9).inicio - 0.04;
const CX = 540, CY = 1060, RM = 330, RP = 400;
const sitios = l.enCirculo(8, CX, CY, RP, RP, Math.PI / 8);
const pizza = (t) => entra(tr(t, Tcomer - 0.15, Tdos + 0.25));
const reparte = (t) => su(tr(t, Tpizzas - 0.05, Tpizzas + 0.4));
export const momentos = { Tequipo, Tcomer, Tdos, Tpizzas };

export function dibuja(g, t) {
  l.fondo(g, { luz: { y: CY, al: 0.08 } });
  const V = { x: CX, y: CY, zoom: k.mez(1.08, 1.16, su(tr(t, T0, Tfin))), giro: k.mez(-0.1, 0.12, su(tr(t, T0, Tfin))) };
  g.save();
  l.vista(g, V);
  // la mesa
  l.circulo(g, CX, CY, RM, 1, { ancho: 2, color: T.tenue, brillo: 0.4 });
  // las conversaciones del equipo: 28 líneas finas
  l.red(g, sitios, entra(tr(t, Tequipo - 0.15, Tequipo + 0.5)), { radio: 0, lineas: { ancho: 1.3, al: 0.55, brillo: 0.5 } });
  // las personas, desde arriba: la cabeza y el arco de los hombros, mirando a la mesa
  sitios.forEach(([x, y], i) => {
    const a = Math.atan2(y - CY, x - CX), ent = entra(tr(t, T0 - 0.3 + i * 0.03, T0 + 0.25 + i * 0.03)), d = 60 * (1 - ent);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    l.arco(g, px + Math.cos(a) * 14, py + Math.sin(a) * 14, 52, a - 1.25, a + 1.25, 1, { ancho: 2.4, al: ent });
    l.punto(g, px, py, 26, { al: ent });
  });
  // las dos pizzas: se dibujan, se cortan en ocho y se reparten
  const p = pizza(t), r = reparte(t);
  if (p > 0) for (const [dx] of [[-165], [165]]) {
    const fuera = {}; // cada porción, hacia fuera
    if (r > 0) for (let q = 0; q < 8; q++) fuera[q] = 34 * r;
    l.porciones(g, CX + dx, CY, 118, 8, p, { color: ORO, ancho: 2.4, brillo: 1.2, fuera });
  }
  g.restore();
}
