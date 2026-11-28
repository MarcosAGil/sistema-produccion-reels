// «Y el pago medio te pone delante 23 casillas, cuando puede bastar con 12.»
// El sitio E: la tarjeta de papel del pago, con su título, sus casillas y su botón «Pagar».
// - «pago»: la cámara se tumba sobre la tarjeta y las casillas salen una tras otra, hacia ella; a su lado, de pie, el
//   número corre con ellas hasta 23 (en «23»).
// - «cuando»: se pone de frente y se aleja hasta ver la tarjeta entera, larguísima.
// - «12»: once casillas se pliegan, la tarjeta se encoge, el botón sube y el número baja a 12, en verde.
// El botón se pone verde en la frase 6 (plano 06).
import * as k from "#kit";
import * as gr from "../piezas.js";
import { v } from "#voz";
import { E, dibujaHoja, sitio } from "../mundo.js";

export const desde = (v) => v.frase(5).inicio;
export const entrada = "sigue";

const f5 = v.frase(5), f6 = v.frase(6);
const Tpago = f5.t("pago"), T23 = f5.t("23"), Tcuando = f5.t("cuando"), T12 = f5.t("12"), Tarregla = f6.t("pago");
// la tarjeta: su esquina, su ancho; las casillas, una debajo de otra
export const FX = -400, FW = 460, Y0 = E.y + 120, PASO = 52, ALTO = 36;
// cuándo sale cada una de las 23 (la última en «23») y cuáles se pliegan en «12» (11, repartidas)
const salen = Array.from({ length: 23 }, (_, i) => Tpago + 0.02 + (i / 22) * (T23 - 0.06 - Tpago - 0.02));
const SOBRAN = [1, 3, 4, 6, 8, 10, 13, 15, 17, 19, 21];
const pliega = (i, t) => (SOBRAN.includes(i) ? k.suave(k.tramo(t, T12 - 0.15 + SOBRAN.indexOf(i) * 0.035, T12 + 0.2 + SOBRAN.indexOf(i) * 0.035)) : 0);
const sale = (i, t) => k.entra(k.tramo(t, salen[i], salen[i] + 0.18));
// lo que ocupa la columna de casillas hasta la i (sin contarla), en el segundo t
const hasta = (i, t) => { let s = 0; for (let j = 0; j < i; j++) s += sale(j, t) * (1 - pliega(j, t)); return s * PASO; };
// dónde está el botón (su centro) y la última casilla que ha salido
export const botonY = (t) => Y0 + hasta(23, t) + 70;
const ultima = (t) => { let n = 0; for (let i = 0; i < 23; i++) if (t >= salen[i]) n = i; return n; };
const BX = FX + FW / 2;

function dibujaFormulario(g, c, t) {
  const apa = k.entra(k.tramo(t, Tpago - 0.35, Tpago + 0.05));
  if (apa <= 0) return;
  const yb = botonY(t);
  gr.tarjeta(g, c, FX, E.y, FW, yb - E.y + 80, { al: apa, levanta: 12 });
  gr.texto(g, c, FX + 32, E.y + 62, "Pago", { tam: 50, peso: 800, familia: "titulo", al: apa });
  // las casillas (las que se pliegan se aplastan hacia arriba)
  for (let i = 0; i < 23; i++) {
    const a = sale(i, t), p = pliega(i, t);
    if (a <= 0 || p >= 1) continue;
    const y = Y0 + hasta(i, t);
    gr.enHoja(g, c, FX + 30 + (1 - a) * 60, y, () => {
      g.scale(1, 1 - p);
      gr.casilla(g, FW - 60, ALTO, { rotulo: false, escrito: 0.35, color: "suave", al: a * (1 - p), borde: SOBRAN.includes(i) && t > T12 - 0.3 ? gr.mezcla("suave", "rojo", k.tramo(t, T12 - 0.3, T12 - 0.15)) : "suave" });
    }, 12);
  }
  // el botón: entra con la tarjeta y se pone verde al arreglar el pago
  const verde = k.tramo(t, Tarregla - 0.2, Tarregla + 0.15);
  gr.enHoja(g, c, BX, yb, () => gr.boton(g, FW - 60, 92, "Pagar", { relleno: gr.mezcla("tinta", "verde", verde), al: apa, aprieta: k.pulso(t, Tarregla, 0.25) }), 14);
  if (verde > 0) gr.enHoja(g, c, BX + FW / 2 - 18, yb - 46, () => gr.check(g, 84, k.tramo(t, Tarregla, Tarregla + 0.4)), 20);
  // el número de casillas, de pie a la derecha: sigue a la última que sale; luego se queda a media tarjeta
  const n = t < T12 - 0.1 ? (t >= salen[0] ? ultima(t) + 1 : 0) : gr.cuenta(t, T12 - 0.1, T12 + 0.4, 23, 12);
  if (n > 0 && t < Tarregla - 0.5) {
    const yv = Y0 + hasta(ultima(t), t) + 120;
    const y = k.mez(k.mez(yv, E.y + 760, k.suave(k.tramo(t, Tcuando - 0.2, Tcuando + 0.4))), E.y + 480, k.suave(k.tramo(t, T12 - 0.1, T12 + 0.45)));
    const col = gr.mezcla("tinta", "verde", k.tramo(t, T12 + 0.25, T12 + 0.45));
    gr.dePie(g, c, k.mez(220, 290, k.tramo(t, Tcuando - 0.2, Tcuando + 0.4)), y, () => {
      gr.cifra(g, null, 0, -130, n, { tam: 230, color: col });
      gr.texto(g, null, 0, 10, "casillas", { tam: 52, peso: 700, alinea: "center", color: "gris" });
    }, { sombra: 220, al: 1 - k.tramo(t, Tarregla - 0.9, Tarregla - 0.5) });
  }
}
sitio({ nombre: "formulario", y0: E.y - 200, y1: E.y + 1700, dibuja: dibujaFormulario });

export function dibuja(g, t) { dibujaHoja(g, t); }

export const momentos = { salen, pliegan: SOBRAN.map((i, j) => T12 - 0.15 + j * 0.035), boton: Tarregla };
