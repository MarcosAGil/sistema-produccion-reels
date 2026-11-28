// «Y no es mala suerte: es la media de 50 estudios.»
// Otro sitio de la hoja: un eje del 0 al 100 %.
// - Fotograma 0: el eje con sus marcas; un carrito rojo (el de cualquier tienda) cae y se planta en el 70 %.
// - «media»: llueven los estudios, uno tras otro, y se apilan encima; el número corre hasta 50.
// - «estudios»: el montón baja al eje y se funde en la banda gris del 55 al 84 % (de dónde a dónde van los 50), y sube
//   la raya roja de la media, 70,2 %, justo donde está el carrito.
// Después la cámara baja con el hilo (plano 03).
import * as k from "#kit";
import * as gr from "../piezas.js";
import { v } from "#voz";
import { B, dibujaHoja, sitio } from "../mundo.js";

export const desde = (v) => v.frase(2).inicio - 0.04;

const f2 = v.frase(2);
const T0 = desde(v), Tmedia = f2.t("media"), T50 = f2.t("50"), Test = f2.t("estudios");
const YE = B.y + 380, ex = gr.escalaX(-420, 420, 0, 100);       // el eje
const NUM = [0, B.y - 360];
// los 50 estudios: su sitio en el montón y cuándo cae cada uno (entre «media» y «50»)
const az = k.azar(7);
export const ESTUDIOS = gr.unidades(50, 10, 84, 0, B.y + 10, 96).map((p, i) => ({ p, t: Tmedia - 0.05 + (i / 49) * (T50 - Tmedia + 0.1) + (az() - 0.5) * 0.06, s: i + 1 }));
const BANDA = (55 + 84) / 2;

function dibujaEstudios(g, c, t) {
  // el eje del 0 al 100 % con sus marcas
  gr.trazo(g, c, gr.curva([[ex.xv(0), YE], [ex.xv(100), YE]], { n: 10 }), 1, { ancho: 4 });
  gr.marcasX(g, c, ex, YE, [0, 25, 50, 75, 100], 1);
  // la banda de los 50 (55 a 84 %) y la raya de la media
  const ub = k.tramo(t, Test + 0.15, Test + 0.6);
  gr.rango(g, c, ex, YE, 55, 84, ub, { media: 70.22, uMedia: k.tramo(t, Test + 0.35, Test + 0.7) });
  if (ub > 0) {
    gr.texto(g, c, ex.xv(55) - 30, YE - 60, "55 %", { tam: 34, peso: 700, color: "gris", alinea: "center", aparece: k.tramo(t, Test + 0.5, Test + 0.8) });
    gr.texto(g, c, ex.xv(84) + 30, YE - 60, "84 %", { tam: 34, peso: 700, color: "gris", alinea: "center", aparece: k.tramo(t, Test + 0.55, Test + 0.85) });
  }
  // el carrito que cae en el 70 % (y su 70 % encima)
  const cae = k.entra(k.tramo(t, T0 - 0.1, T0 + 0.32));
  gr.dePie(g, c, ex.xv(70.22), YE - 10 - (1 - cae) * 700, () => { g.translate(0, -66); gr.carrito(g, 150, { color: "rojo", lleno: 1, cajas: gr.mezcla("ambar", "rojo", 0.5) }); }, { sombra: 140 * cae });
  gr.texto(g, c, ex.xv(70.22), YE - 205, "70 %", { tam: 60, peso: 800, familia: "titulo", color: "rojo", alinea: "center", aparece: k.tramo(t, T0 + 0.25, T0 + 0.5) });
  // los estudios: caen al montón y, en «estudios», bajan a la banda y se funden en ella
  for (const e of ESTUDIOS) {
    if (t < e.t) continue;
    const llega = k.entra(k.tramo(t, e.t, e.t + 0.32)), baja = k.sale(k.tramo(t, Test - 0.05 + (e.s % 10) * 0.012, Test + 0.32 + (e.s % 10) * 0.012));
    if (baja >= 1) continue;
    const x = k.mez(e.p[0], ex.xv(BANDA), baja), y = k.mez(e.p[1] - (1 - llega) * 900, YE, baja), tam = 80 * (1 - 0.7 * baja);
    gr.dePie(g, c, x, y + 42, () => { g.translate(0, -42); g.rotate((1 - llega) * (e.s % 2 ? 0.4 : -0.4)); gr.estudio(g, tam, { semilla: e.s, al: 1 - baja * baja }); });
  }
  // cuántos: corre con los que han caído
  const n = ESTUDIOS.filter((e) => t >= e.t + 0.12).length;
  gr.cifra(g, c, NUM[0], NUM[1], n, { tam: 200, sube: k.entra(k.tramo(t, Tmedia - 0.1, Tmedia + 0.15)) });
  gr.texto(g, c, NUM[0], NUM[1] + 140, "estudios", { tam: 52, peso: 700, alinea: "center", color: "gris", aparece: k.tramo(t, Tmedia, Tmedia + 0.3) });
}
sitio({ nombre: "estudios", y0: B.y - 520, y1: B.y + 560, dibuja: dibujaEstudios });

export function dibuja(g, t) { dibujaHoja(g, t); }

export const momentos = { cae: T0 + 0.3, caen: ESTUDIOS.map((e) => e.t + 0.3), funde: Test, media: Test + 0.5 };
