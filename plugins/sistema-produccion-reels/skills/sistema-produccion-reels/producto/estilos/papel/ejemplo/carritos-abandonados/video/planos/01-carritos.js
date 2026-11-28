// «¿Sabías que de cada diez carritos que se llenan en una tienda online, siete se quedan sin pagar?»
// Los diez carritos, de cartón, de pie sobre la hoja.
// - Fotograma 0: la cámara vuela rasante y deprisa entre los carritos, que se van llenando de cajas al pasar.
// - «carritos»: sube y se endereza; en «online» los ve desde arriba, los diez llenos, y se queda quieta.
// - «siete»: siete se ponen rojos uno tras otro, cada uno con su cruz, mientras el «70 %» cuenta encima.
// - «pagar»: los tres que quedan, un check verde; el 70 % se subraya y todo reposa hasta el corte.
import * as k from "#kit";
import * as gr from "../piezas.js";
import { v } from "#voz";
import { A, sitio } from "../mundo.js";

export const desde = 0;

const f1 = v.frase(1);
const Tcarr = f1.t("carritos"), Tonline = f1.t("online"), Tsiete = f1.t("siete"), Tpagar = f1.t("pagar");

// los diez, en tres filas (4, 3 y 3: el pie de cada uno); los rojos, salteados
export const PIES = [[-390, 40], [-130, 40], [130, 40], [390, 40], [-260, 265], [0, 265], [260, 265], [-260, 490], [0, 490], [260, 490]].map(([x, y]) => [x, A.y + y]);
const ROJOS = [0, 2, 3, 4, 6, 7, 8], PAGADOS = [1, 5, 9];
export const TAM = 236;
// cuándo se llena cada uno: los de delante primero, mientras la cámara pasa
const orden = PIES.map((p, i) => i).sort((a, b) => PIES[b][1] - PIES[a][1] || Math.abs(PIES[a][0]) - Math.abs(PIES[b][0]));
const llenaEn = []; orden.forEach((i, n) => (llenaEn[i] = 0.05 + n * 0.21));
export const rojoEn = (i) => Tsiete - 0.06 + ROJOS.indexOf(i) * 0.085;
export const pagaEn = (i) => Tpagar + 0.02 + PAGADOS.indexOf(i) * 0.08;
const NUM = [0, A.y - 400];

// la cámara del hook: rasante entre los carritos, sube, y se queda de frente
const cam = gr.recorrido([
  [0, { x: 150, y: A.y + 520, zoom: 3.4, inclina: 1.22, gira: 0.45, dy: 330 }],
  [Tcarr, { x: 40, y: A.y + 330, zoom: 1.5, inclina: 0.85, gira: 0.16, dy: 260 }],
  [Tonline, { x: 0, y: A.y - 40, zoom: 0.88, inclina: 0, gira: 0, dy: 0 }],
]);

// Los diez carritos y el 70 % en el segundo t (también para cuando la cámara vuelve aquí al final).
function dibujaCarritos(g, c, t) {
  // de lejos a cerca: los de la fila de atrás primero
  const cosas = PIES.map((p, i) => ({ i, p, z: gr.P(c, p[0], p[1])?.z ?? 0 })).sort((a, b) => b.z - a.z);
  for (const { i, p } of cosas) {
    const rojo = ROJOS.includes(i), u = rojo ? k.suave(k.tramo(t, rojoEn(i), rojoEn(i) + 0.16)) : 0;
    const marca = rojo ? (t >= rojoEn(i) ? "no" : null) : t >= pagaEn(i) ? "si" : null;
    const uMarca = rojo ? k.tramo(t, rojoEn(i), rojoEn(i) + 0.3) : k.tramo(t, pagaEn(i), pagaEn(i) + 0.3);
    gr.dePie(g, c, p[0], p[1], () => {
      // el carrito rojo se hunde un poco al quedarse (se ve que se ha parado)
      g.translate(0, -0.44 * TAM + 6 * u);
      gr.carrito(g, TAM, { color: u > 0 ? gr.mezcla("tinta", "rojo", u) : "tinta", lleno: k.tramo(t, llenaEn[i], llenaEn[i] + 0.55), cajas: rojo ? gr.mezcla("ambar", "rojo", 0.5 * u) : "ambar", marca, uMarca });
    }, { sombra: TAM * 0.95 });
  }
  // el 70 %: cuenta mientras se ponen rojos y se subraya en «pagar»
  const n = gr.cuenta(t, Tsiete, Tpagar - 0.05, 0, 70);
  gr.cifra(g, c, NUM[0], NUM[1], n, { tam: 320, sufijo: " %", color: "rojo", sube: k.entra(k.tramo(t, Tsiete - 0.1, Tsiete + 0.2)) });
  const sub = k.entra(k.tramo(t, Tpagar - 0.05, Tpagar + 0.3));
  if (sub > 0) gr.trazo(g, c, gr.curva([[NUM[0] - 240, NUM[1] + 175], [NUM[0] + 240, NUM[1] + 175]], { n: 4 }), sub, { ancho: 12, color: "rojo" });
}
sitio({ nombre: "carritos", y0: A.y - 520, y1: A.y + 560, dibuja: dibujaCarritos });

export function dibuja(g, t) {
  const c = cam(t);
  gr.hoja(g, c);
  dibujaCarritos(g, c, t);
  gr.vineta(g);
}

// Para el sonido (sonidos.js).
export const momentos = { llenaEn, rojos: ROJOS.map(rojoEn), pagados: PAGADOS.map(pagaEn), Tsiete, Tpagar };
