// «Detrás: que tarde en llegar, no fiarse de dar la tarjeta y tener que crearse una cuenta.»
// El sitio D: el ranking de por qué se van (compradores de EE. UU., sin los que solo miraban; Baymard).
// - Fotograma 0: la cámara baja del ticket; al llegar crece la barra roja del 40 % (el envío y los gastos).
// - «tarde»: el 20 %, con su reloj. «tarjeta»: el 19 %, con su tarjeta. «cuenta»: el 18 %, con su persona y su «+».
import * as k from "#kit";
import * as gr from "../piezas.js";
import { v } from "#voz";
import { D, dibujaHoja, sitio } from "../mundo.js";

export const desde = (v) => v.frase(4).inicio;
export const entrada = "sigue";

const f4 = v.frase(4);
export const FILAS = [
  { valor: 40, texto: "Envío y gastos extra", t: f4.inicio + 0.2, color: "rojo", icono: (g, s) => gr.camion(g, s * 1.3, { color: "rojo" }) },
  { valor: 20, texto: "Tarda en llegar", t: f4.t("tarde"), claro: 0.3, icono: (g, s) => gr.reloj(g, s, { aguja: 0.35 }) },
  { valor: 19, texto: "No se fían con la tarjeta", t: f4.t("tarjeta"), claro: 0.3, icono: (g, s) => gr.tarjetaCredito(g, s * 1.2) },
  { valor: 18, texto: "Les obligan a crear cuenta", t: f4.t("cuenta"), claro: 0.3, icono: (g, s) => gr.persona(g, s, { mas: true }) },
];
const X = -400, Y = D.y - 40;

function dibujaRanking(g, c, t) {
  gr.texto(g, c, X, Y - 150, "por qué se van", { tam: 44, peso: 700, color: "gris", aparece: k.tramo(t, f4.inicio - 0.3, f4.inicio + 0.1) });
  gr.ranking(g, c, t, X, Y, FILAS, { ancho: 500, grueso: 80, paso: 190, tam: 80, tamTexto: 42 });
}
sitio({ nombre: "ranking", y0: D.y - 300, y1: D.y + 760, dibuja: dibujaRanking });

export function dibuja(g, t) { dibujaHoja(g, t); }

export const momentos = { barras: FILAS.map((f) => f.t) };
