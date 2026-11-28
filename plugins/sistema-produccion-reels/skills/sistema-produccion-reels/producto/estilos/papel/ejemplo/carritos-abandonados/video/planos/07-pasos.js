// «Así que el problema no son las visitas: es el último paso.»
// El sitio G: los cuatro pasos de una compra en fila (ver, carrito, datos, pago), cada uno en su tarjeta, ensartados
// en el hilo que viene de arriba.
// - Fotograma 0: la cámara baja de las barras; las tarjetas salen una tras otra y el hilo las atraviesa.
// - «visitas»: el ojo, un check verde (las visitas están bien).
// - «último»: un anillo rojo rodea el pago, el hilo se rompe justo antes y cae el «70 %». La cámara se acerca.
import * as k from "#kit";
import * as gr from "../piezas.js";
import { v } from "#voz";
import { G_, dibujaHoja, sitio } from "../mundo.js";

export const desde = (v) => v.frase(7).inicio;
export const entrada = "sigue";

const f7 = v.frase(7);
const T0 = f7.inicio, Tvisitas = f7.t("visitas"), Tultimo = f7.t("último"), Tpaso = f7.t("paso");
const LADO = 180;
export const PASOS = [
  { x: -315, texto: "ver", dibujo: (g) => gr.ojo(g, 120) },
  { x: -105, texto: "carrito", dibujo: (g) => { g.translate(0, 6); gr.carrito(g, 130, { lleno: 1 }); } },
  { x: 105, texto: "datos", dibujo: (g) => gr.persona(g, 110) },
  { x: 315, texto: "pago", dibujo: (g) => gr.tarjetaCredito(g, 120) },
];
const saleEn = (i) => T0 + 0.45 + i * 0.12;
const Y = G_.y;

function dibujaPasos(g, c, t) {
  // el hilo que los ensarta: de la izquierda al pago; en «último» se rompe entre datos y pago y los cabos caen
  const u = k.tramo(t, T0 + 0.6, T0 + 1.2), rompe = k.tramo(t, Tultimo, Tultimo + 0.5);
  if (u > 0) {
    if (rompe <= 0) gr.trazo(g, c, gr.curva([[-400, Y], [315, Y]], { n: 12 }), u, { ancho: 8 });
    else {
      const cae = 70 * k.entra(rompe);
      gr.trazo(g, c, gr.curva([[-400, Y], [105, Y], [190, Y + cae]], { n: 12 }), 1, { ancho: 8 });
      gr.trazo(g, c, gr.curva([[245, Y + cae * 0.8], [315, Y]], { n: 6 }), 1, { ancho: 8 });
    }
  }
  PASOS.forEach((p, i) => {
    const a = k.entra(k.tramo(t, saleEn(i), saleEn(i) + 0.3));
    if (a <= 0) return;
    const roja = i === 3 ? k.tramo(t, Tultimo, Tultimo + 0.2) : 0;
    gr.tarjeta(g, c, p.x - LADO / 2, Y - LADO / 2 + (1 - a) * 40, LADO, LADO, { al: a, levanta: 12, radio: 30 });
    gr.enHoja(g, c, p.x, Y + (1 - a) * 40, () => { g.globalAlpha *= a; p.dibujo(g); }, 12);
    gr.texto(g, c, p.x, Y + 162, p.texto, { tam: 46, peso: 700, alinea: "center", color: roja > 0 ? gr.mezcla("tinta", "rojo", roja) : "tinta", aparece: a });
  });
  // el ojo, bien: un check verde
  if (t > Tvisitas - 0.05) gr.enHoja(g, c, PASOS[0].x + 70, Y - 70, () => gr.check(g, 72, k.tramo(t, Tvisitas - 0.05, Tvisitas + 0.35)), 20);
  // el pago, mal: su anillo rojo y el 70 % que cae debajo
  gr.arco(g, c, PASOS[3].x, Y, 122, k.sale(k.tramo(t, Tultimo - 0.05, Tultimo + 0.4)), { ancho: 10 });
  gr.cifra(g, c, PASOS[3].x - 20, Y + 320, 70, { tam: 150, sufijo: " %", color: "rojo", sube: k.entra(k.tramo(t, Tultimo + 0.25, Tultimo + 0.6)) });
}
sitio({ nombre: "pasos", y0: Y - 300, y1: Y + 420, dibuja: dibujaPasos });

export function dibuja(g, t) { dibujaHoja(g, t); }

export const momentos = { salen: PASOS.map((p, i) => saleEn(i)), visitas: Tvisitas, ultimo: Tultimo, paso: Tpaso };
