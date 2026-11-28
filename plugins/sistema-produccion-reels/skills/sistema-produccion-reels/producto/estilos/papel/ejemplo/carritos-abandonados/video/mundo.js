// Lo que comparten los planos: la hoja, dónde está cada dato en ella, el hilo que los une y la cámara que la recorre.
//
// Todo el vídeo es una hoja enorme. Cada plano dibuja su sitio (sus cosas, en su trozo de hoja) y lo apunta aquí con
// sitio({...}); a partir del plano 02 todos los planos dibujan lo mismo, la hoja entera con su cámara (dibujaHoja), y
// así, cuando la cámara viaja de un dato al siguiente, se ven los dos. Los planos están partidos solo por orden.
import * as k from "#kit";
import * as gr from "./piezas.js";
import { v } from "#voz";

gr.usar("papel");

// ---------------------------------------------------------------- dónde está cada sitio (y, en la hoja)
export const A = { y: 0 };        // los diez carritos y el 70 %
export const B = { y: 1700 };     // los 50 estudios y su rango
export const C = { y: 3200 };     // por qué se van: el ojo, los diez carritos, el camión y el ticket
export const D = { y: 4650 };     // el ranking
export const E = { y: 5900 };     // el formulario de pago (de arriba abajo, unos 2.000 de alto)
export const F_ = { y: 7650 };    // ventas y visitas (el pie de las barras)
export const G_ = { y: 8800 };    // los pasos de una compra

// Los sitios que dibujan los planos: { nombre, y0, y1, dibuja(g, cam, t) } (y0 e y1: de dónde a dónde ocupa en la hoja).
export const sitios = [];
export const sitio = (s) => { sitios.push(s); sitios.sort((a, b) => a.y0 - b.y0); };

// ---------------------------------------------------------------- el hilo
// Una línea de tinta que une los datos en el orden en que se cuentan; se dibuja por delante de la cámara cuando va de
// uno al siguiente. Sus puntos, en la hoja, y cuándo llega a cada uno.
const f = (n) => v.frase(n);
export const HILO = [
  { p: [170, B.y + 560], t: f(2).t("estudios") + 0.7 },   // del pie de la media
  { p: [170, B.y + 760], t: f(2).fin - 0.25 },
  { p: [-470, B.y + 900], t: f(3).inicio + 0.1 },          // se va a la izquierda por encima del ojo
  { p: [-470, C.y + 800], t: f(3).t("extra") - 0.1 },     // baja por la izquierda hasta el ranking
  { p: [-470, D.y + 860], t: f(4).t("cuenta") + 0.4 },
  { p: [-460, E.y - 120], t: f(5).inicio + 0.25 },
  { p: [-460, E.y + 1500], t: f(5).t("casillas") },
  { p: [-460, F_.y - 820], t: f(6).t("tienda") },
  { p: [-470, F_.y + 220], t: f(6).t("vender") },
  { p: [-470, G_.y - 300], t: f(7).inicio + 0.3 },
  { p: [-400, G_.y], t: f(7).inicio + 0.75 },
];
const hiloCurva = gr.curva(HILO.map((h) => h.p), { n: 14 });
// la fracción del largo a la que está cada punto (para saber cuánto hilo hay en t)
const hiloU = (() => {
  const us = HILO.map((h, i) => (i ? null : 0));
  let acc = 0;
  for (let i = 1; i < HILO.length; i++) { acc += Math.hypot(HILO[i].p[0] - HILO[i - 1].p[0], HILO[i].p[1] - HILO[i - 1].p[1]); us[i] = acc; }
  const ks = HILO.map((h, i) => [h.t, us[i] / acc]), c = k.curva(ks);
  return (t) => (t <= ks[0][0] ? 0 : t >= ks[ks.length - 1][0] ? 1 : c(t));
})();
export function dibujaHilo(g, cam, t) {
  const u = hiloU(t);
  if (u <= 0) return;
  gr.trazo(g, cam, hiloCurva, u, { ancho: 5, color: "tinta", al: 0.85 });
}

// ---------------------------------------------------------------- la cámara del plano 02 al final
// Frase a frase (lo mismo que plan.md). Cada clave, en una palabra.
const T = (n, p, i) => v.frase(n).t(p, i);
export const camara = gr.recorrido([
  // 2. los estudios: de frente; se aleja un poco mientras llueven
  [f(2).inicio - 0.05, { x: 168, y: B.y + 250, zoom: 1.9 }],
  [T(2, "mala") + 0.1, { x: 168, y: B.y + 250, zoom: 1.75 }],
  [T(2, "media") + 0.35, { x: 0, y: B.y - 20, zoom: 1.0 }],
  [T(2, "estudios") + 0.4, { x: 0, y: B.y + 20, zoom: 0.98 }],
  // 3. baja con el hilo hasta el ojo; luego los carritos, el camión y el ticket
  [f(2).fin - 0.25, { x: 0, y: B.y + 60, zoom: 0.98 }],
  [f(3).inicio + 0.25, { x: 0, y: C.y - 330, zoom: 1.3, inclina: 0.25 }],
  [T(3, "miraban") - 0.1, { x: 0, y: C.y - 300, zoom: 1.3, inclina: 0 }],
  [T(3, "cuatro") - 0.05, { x: 0, y: C.y + 110, zoom: 1.15 }],
  [T(3, "mismo") - 0.1, { x: 0, y: C.y + 150, zoom: 1.15 }],
  [T(3, "envío") - 0.1, { x: 0, y: C.y + 520, zoom: 1.1 }],
  [T(3, "gastos") + 0.3, { x: 0, y: C.y + 560, zoom: 1.1 }],
  // 4. el ranking, bajando con las barras
  [T(3, "extra") + 0.3, { x: 0, y: C.y + 570, zoom: 1.1 }],
  [f(4).inicio + 0.55, { x: -50, y: D.y + 170, zoom: 1.2 }],
  [T(4, "tarjeta"), { x: -50, y: D.y + 180, zoom: 1.2 }],
  [T(4, "cuenta") + 0.3, { x: -50, y: D.y + 190, zoom: 1.18 }],
  // 5. el formulario: tumbada, sigue a las casillas según salen (salen hacia la cámara); luego de frente, lejos
  [T(4, "cuenta") + 0.5, { x: -50, y: D.y + 200, zoom: 1.16 }],
  [T(5, "pago") + 0.1, { x: -70, y: E.y + 200, zoom: 1.0, inclina: 0.8 }],
  [T(5, "23"), { x: -70, y: E.y + 1250, zoom: 1.0, inclina: 0.8 }],
  [T(5, "cuando") + 0.45, { x: 10, y: E.y + 720, zoom: 0.62, inclina: 0 }],
  [T(5, "12") + 0.6, { x: 10, y: E.y + 450, zoom: 0.95 }],
  // 6. se acerca al botón, que se pone verde; baja a las barras de ventas y visitas
  [T(6, "pago"), { x: -150, y: E.y + 800, zoom: 1.3 }],
  [T(6, "tienda") + 0.1, { x: -150, y: E.y + 810, zoom: 1.3 }],
  [T(6, "vender") - 0.15, { x: 0, y: F_.y - 250, zoom: 1.15 }],
  [T(6, "visitas"), { x: 0, y: F_.y - 250, zoom: 1.12 }],
  // 7. los pasos; se acerca al último
  [f(7).inicio + 0.1, { x: 0, y: F_.y - 250, zoom: 1.12 }],
  [f(7).inicio + 0.85, { x: 0, y: G_.y + 90, zoom: 1.2 }],
  [T(7, "último") - 0.2, { x: 0, y: G_.y + 90, zoom: 1.2 }],
  [T(7, "paso") + 0.25, { x: 230, y: G_.y + 140, zoom: 1.45 }],
  // 8. se aleja hasta ver la hoja entera y vuelve a los diez carritos del principio
  [f(8).inicio + 0.05, { x: 230, y: G_.y + 140, zoom: 1.45 }],
  [T(8, "tienda") + 0.1, { x: 0, y: G_.y - 300, zoom: 0.32, inclina: 1.05 }],
  [T(8, "mira") - 0.05, { x: 0, y: C.y, zoom: 0.3, inclina: 1.05 }],
  [f(8).fin - 0.1, { x: 0, y: A.y - 40, zoom: 0.88, inclina: 0 }],
]);

// ---------------------------------------------------------------- un fotograma de la hoja entera
// La hoja, el hilo y cada sitio que se vea (de arriba abajo), con la cámara cam (la de arriba si no se dice otra).
export function dibujaHoja(g, t, cam = camara(t)) {
  // la rejilla se aclara cuando la cámara se aleja mucho (si no, de lejos es una trama oscura)
  gr.hoja(g, cam, { rejilla: k.mez(0.4, 1, k.tramo(cam.zoom, 0.2, 0.6)) });
  // lo que se ve de la hoja (con margen), para no dibujar los sitios que quedan fuera
  const arriba = gr.desproyecta(cam, 540, -400), abajo = gr.desproyecta(cam, 540, 2400);
  const y0 = arriba ? arriba[1] : -1e9, y1 = abajo ? abajo[1] : 1e9;
  dibujaHilo(g, cam, t);
  for (const s of sitios) if (s.y1 >= y0 - 300 && s.y0 <= y1 + 300) s.dibuja(g, cam, t);
  gr.vineta(g);
}
