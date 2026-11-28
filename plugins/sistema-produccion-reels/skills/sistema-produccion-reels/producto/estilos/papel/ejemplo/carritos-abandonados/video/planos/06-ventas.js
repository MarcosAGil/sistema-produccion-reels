// «Arreglando solo el pago, una tienda grande puede vender un 35% más con las mismas visitas.»
// En «pago» el botón del formulario se pone verde con su check (lo dibuja el plano 05). Luego la cámara baja al
// sitio F: dos pares de barras, ventas y visitas, antes y después de arreglar el pago.
// - «vender»: crecen las dos de antes. «35%»: la de ventas de después crece igual y sigue en verde, un 35 % más
//   alta, y sale «+35 %» encima. «mismas»: la de visitas de después crece igual que la de antes, con su «=».
import * as k from "#kit";
import * as gr from "../piezas.js";
import { v } from "#voz";
import { F_, dibujaHoja, sitio } from "../mundo.js";

export const desde = (v) => v.frase(6).inicio;
export const entrada = "sigue";

const f6 = v.frase(6);
const Tvender = f6.t("vender"), T35 = f6.t("35%"), Tmismas = f6.t("mismas"), Tvisitas = f6.t("visitas");
const Y = F_.y, W = 130, VENTAS = 360, VISITAS = 300;
const X = { va: -310, vd: -150, ia: 150, id: 310 };

function dibujaVentas(g, c, t) {
  const crece = (t0) => k.entra(k.tramo(t, t0, t0 + 0.45));
  // el suelo y los rótulos
  const suelo = k.suave(k.tramo(t, Tvender - 0.6, Tvender - 0.1));
  if (suelo > 0) gr.trazo(g, c, gr.curva([[-420, Y], [420, Y]], { n: 8 }), suelo, { ancho: 4 });
  for (const [x, s] of [[X.va, "antes"], [X.vd, "después"], [X.ia, "antes"], [X.id, "después"]]) gr.texto(g, c, x, Y + 40, s, { tam: 32, peso: 600, color: "gris", alinea: "center", aparece: k.tramo(t, Tvender - 0.3, Tvender) });
  gr.texto(g, c, (X.va + X.vd) / 2, Y + 108, "ventas", { tam: 56, peso: 800, familia: "titulo", alinea: "center", aparece: k.tramo(t, Tvender - 0.2, Tvender + 0.1) });
  gr.texto(g, c, (X.ia + X.id) / 2, Y + 108, "visitas", { tam: 56, peso: 800, familia: "titulo", alinea: "center", color: "azul", aparece: k.tramo(t, Tvender - 0.1, Tvender + 0.2) });
  // ventas: antes, y después (igual y, encima, el 35 % más en verde)
  gr.barra(g, c, X.va, Y, W, VENTAS, crece(Tvender), { claro: 0.45 });
  gr.barra(g, c, X.vd, Y, W, VENTAS, crece(T35 - 0.25), {});
  const extra = k.entra(k.tramo(t, T35 + 0.15, T35 + 0.6));
  gr.barra(g, c, X.vd, Y - VENTAS, W, VENTAS * 0.35, extra, { color: "verde" });
  if (extra > 0) gr.discontinua(g, c, [X.va - W / 2, Y - VENTAS], [X.vd + W / 2, Y - VENTAS], k.tramo(t, T35 + 0.1, T35 + 0.4), { color: "gris" });
  gr.cifra(g, c, X.vd, Y - VENTAS * 1.35 - 90, 35, { tam: 100, prefijo: "+", sufijo: " %", color: "verde", sube: k.entra(k.tramo(t, T35 + 0.35, T35 + 0.65)) });
  // visitas: las dos iguales
  gr.barra(g, c, X.ia, Y, W, VISITAS, crece(Tvender + 0.15), { color: "azul", claro: 0.55 });
  gr.barra(g, c, X.id, Y, W, VISITAS, crece(Tmismas - 0.1), { color: "azul", claro: 0.55 });
  gr.texto(g, c, (X.ia + X.id) / 2, Y - VISITAS - 70, "=", { tam: 110, peso: 800, familia: "titulo", alinea: "center", color: "azul", aparece: k.tramo(t, Tmismas + 0.25, Tmismas + 0.5) });
}
sitio({ nombre: "ventas", y0: Y - 700, y1: Y + 200, dibuja: dibujaVentas });

export function dibuja(g, t) { dibujaHoja(g, t); }

export const momentos = { antes: Tvender, despues: T35, extra: T35 + 0.15, mismas: Tmismas, visitas: Tvisitas };
