// Lo que comparten los planos: la hoja, dónde está cada dato en ella, el hilo que los une y la cámara que la recorre.
// Las piezas del estilo (vista, hoja, trazo, cifra, barra, ranking, carrito...): estilos/grafica/GUIA.md y
// estilos/grafica/muestras.jpg.
//
// Todo el vídeo es una hoja enorme. Cada plano dibuja su sitio (sus cosas, en su trozo de hoja) y lo apunta aquí con
// sitio({...}); a partir del plano 02 todos los planos dibujan lo mismo, la hoja entera con su cámara (dibujaHoja), y
// así, cuando la cámara viaja de un dato al siguiente, se ven los dos. Los planos están partidos solo por orden.
import * as k from "#kit";
import * as gr from "#estilos/grafica/kit/index.js";
import { v } from "#voz";

gr.usar("papel"); // o "noche"

// ---------------------------------------------------------------- dónde está cada sitio (y, en la hoja)
// Uno debajo de otro, como las páginas de un informe. Entre sitio y sitio, aire: lo que mide la pantalla a ese zoom
// (con zoom 1, unos 1.000 de hoja de alto se ven enteros), para que el sitio de abajo no asome dentro del de arriba.
export const A = { y: 0 };        // el hook
// export const B = { y: 1700 };  // el segundo dato...

// Los sitios que dibujan los planos: { nombre, y0, y1, dibuja(g, cam, t) } (y0 e y1: de dónde a dónde ocupa en la hoja).
export const sitios = [];
export const sitio = (s) => { sitios.push(s); sitios.sort((a, b) => a.y0 - b.y0); };

// ---------------------------------------------------------------- el hilo
// Una línea de tinta que une los datos en el orden en que se cuentan; va por delante de la cámara cuando viaja de uno
// al siguiente. Sus puntos en la hoja y cuándo llega a cada uno (por el borde izquierdo, x = -470, para no cruzar los
// datos; sale de la pantalla cuando la cámara se acerca).
const f = (n) => v.frase(n);
export const HILO = [
  // { p: [170, A.y + 560], t: f(1).fin },
  // { p: [-470, A.y + 900], t: f(2).inicio + 0.2 },
];
let hiloU = () => 0, hiloCurva = null;
if (HILO.length > 1) {
  hiloCurva = gr.curva(HILO.map((h) => h.p), { n: 14 });
  const us = [0];
  for (let i = 1; i < HILO.length; i++) us.push(us[i - 1] + Math.hypot(HILO[i].p[0] - HILO[i - 1].p[0], HILO[i].p[1] - HILO[i - 1].p[1]));
  const ks = HILO.map((h, i) => [h.t, us[i] / us[us.length - 1]]), c = k.curva(ks);
  hiloU = (t) => (t <= ks[0][0] ? 0 : t >= ks[ks.length - 1][0] ? 1 : c(t));
}
export function dibujaHilo(g, cam, t) {
  const u = hiloU(t);
  if (u > 0) gr.trazo(g, cam, hiloCurva, u, { ancho: 5, al: 0.85 });
}

// ---------------------------------------------------------------- la cámara del plano 02 al final
// Frase a frase (lo mismo que plan.md); cada clave, en una palabra. De frente para leer un dato, tumbada (inclina) para
// volar sobre algo largo, muy lejos al final para ver el informe entero.
const T = (n, p, i) => v.frase(n).t(p, i);
export const camara = gr.recorrido([
  [0, { x: 0, y: A.y, zoom: 1 }],
  // [f(2).inicio + 0.3, { x: 0, y: B.y, zoom: 1.1 }],
  // [T(2, "palabra"), { x: 0, y: B.y + 200, zoom: 1.2, inclina: 0.6 }],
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
