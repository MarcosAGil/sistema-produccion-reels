// «(la primera frase)»
// Lo que se ve, de la primera palabra a la última (lo mismo que dice plan.md).
// Este plano de muestra: la cámara va rasante, pegada a la punta de una línea que sube; se levanta y se pone de
// frente, la línea cae y el número cuenta encima. Cámbialo entero por el hook de tu vídeo.
import * as k from "#kit";
import * as gr from "#estilos/grafica/kit/index.js";
import { v } from "#voz";
import { A, sitio } from "../mundo.js";

export const desde = 0; // el primer plano empieza en 0; los demás, en la palabra que trae lo nuevo ("palabra" o "palabra#2")

const f1 = v.frase(1);
const T0 = f1.inicio, Tfin = f1.fin, Tmedio = k.mez(T0, Tfin, 0.55);
// la línea: sube a saltos y, en Tmedio, cae
const PUNTOS = [[-430, 400], [-300, 320], [-170, 350], [-40, 220], [90, 160], [220, 60], [350, 300]].map(([x, y]) => [x, A.y + y]);
const linea = gr.curva(PUNTOS, { recta: true, n: 6 });
const u = (t) => 0.1 + 0.9 * k.suave(k.tramo(t, 0, Tmedio + 0.4));
const NUM = [0, A.y - 380];

// la cámara del hook: pegada a la punta, tumbada; luego de frente para ver la gráfica entera
const FINAL = { x: 0, y: A.y - 20, zoom: 1, inclina: 0, gira: 0, dy: 0 }; // todo lo que cambia en sigue, dicho
const cam = (t) => {
  const p = gr.en(linea, u(Math.min(t, Tmedio - 0.3)));
  const sigue = { x: p[0] - 60, y: p[1] - 30, zoom: 2.2, inclina: 0.6, gira: 0.18, dy: 60 };
  return gr.vista(gr.mezclaVista(sigue, FINAL, k.suave(k.tramo(t, Tmedio - 0.5, Tmedio + 0.3))));
};

// Lo que hay en el sitio A en el segundo t (también para cuando la cámara vuelva aquí).
function dibujaHook(g, c, t) {
  gr.trazo(g, c, gr.curva([[-460, A.y + 460], [440, A.y + 460]], { n: 10 }), 1, { ancho: 4 });
  const cae = k.tramo(t, Tmedio, Tmedio + 0.4);
  const p = gr.trazo(g, c, linea, u(t), { ancho: 14, color: cae > 0 ? gr.mezcla("tinta", "rojo", cae) : "tinta" });
  gr.punta(g, c, p.x, p.y, { tam: 18, late: k.pulso(t, Tmedio + 0.3, 0.15) });
  gr.cifra(g, c, NUM[0], NUM[1], gr.cuenta(t, Tmedio, Tfin, 0, 70), { tam: 300, sufijo: " %", color: "rojo", sube: k.entra(k.tramo(t, Tmedio - 0.1, Tmedio + 0.2)) });
}
sitio({ nombre: "hook", y0: A.y - 520, y1: A.y + 560, dibuja: dibujaHook });

export function dibuja(g, t) {
  // t: el segundo del vídeo. Todo se calcula desde t (nada se guarda de un fotograma al siguiente).
  const c = cam(t);
  gr.hoja(g, c);
  dibujaHook(g, c, t);
  gr.vineta(g);
}
