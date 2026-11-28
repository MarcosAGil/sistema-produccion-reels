// Lo que comparten los planos: la hoja, dónde va cada cosa en ella (los sitios), el hilo que las une y la cámara que la
// recorre. Las piezas del look (vista, hoja, dePie, persona, bloque, cifra, etiqueta...): estilos/papel/GUIA.md y
// estilos/papel/muestras.jpg.
//
// Todo el vídeo es una hoja enorme. Cada idea tiene su SITIO (un trozo de hoja, uno debajo de otro, con 600 o más de
// aire entre ellos). Cada plano dibuja lo suyo en su sitio y lo apunta con sitio({...}); dibujaHoja() pinta la hoja,
// el hilo y todos los sitios que se ven con la cámara del momento: así, cuando la cámara viaja, se ven los dos.
import * as k from "#kit";
import * as gr from "#estilos/papel/kit/index.js";
import { v } from "#voz";

gr.usar("papel"); // o "kraft" (estraza, cálido) o "noche" (negro)

// ---------------------------------------------------------------- dónde está cada sitio (y, en la hoja)
export const A = { y: 0 };      // la primera idea
export const B = { y: 2200 };   // la siguiente (añade C, D... más abajo): con la cámara tumbada se ve mucha hoja

export const sitios = [];
export const sitio = (s) => { sitios.push(s); sitios.sort((a, b) => a.y0 - b.y0); };

// ---------------------------------------------------------------- el hilo
// La línea de tinta que une las ideas en el orden en que se cuentan. Va por el borde izquierdo (x = -440) y llega a
// cada sitio un poco antes que la cámara.
const ultima = v.frase(v.frases.length);
export const HILO = gr.hilo([
  { p: [-440, A.y - 200], t: 0.3 },
  { p: [-440, A.y + 500], t: Math.max(0.9, ultima.inicio - 0.3) },
  { p: [-200, B.y - 380], t: ultima.inicio + 0.3 },
]);

// ---------------------------------------------------------------- la cámara
// Clave a clave, cada una en un segundo de la voz. De frente para leer, tumbada (inclina 0,7 a 1,1) para ver las
// cosas de pie con su sombra, lejos al final.
export const camara = gr.recorrido([
  [0, { x: 0, y: A.y + 120, zoom: 1.35, inclina: 0.95, gira: -0.2 }],
  [Math.max(0.8, ultima.inicio - 0.35), { x: 0, y: A.y + 60, zoom: 1.05, inclina: 0.75, gira: 0.05 }],
  [ultima.inicio + 0.45, { x: 0, y: B.y, zoom: 1.15, inclina: 0.8, gira: -0.08 }],
  [v.duracion, { x: 0, y: B.y + 40, zoom: 1.0, inclina: 0.7, gira: 0.04 }],
]);

// ---------------------------------------------------------------- un fotograma de la hoja entera
export function dibujaHoja(g, t, cam = camara(t)) {
  gr.hoja(g, cam, { rejilla: k.mez(0.4, 1, k.tramo(cam.zoom, 0.2, 0.6)) });
  const arriba = gr.desproyecta(cam, 540, -400), abajo = gr.desproyecta(cam, 540, 2400);
  const y0 = arriba ? arriba[1] : -1e9, y1 = abajo ? abajo[1] : 1e9;
  HILO.dibuja(g, cam, t);
  for (const s of sitios) if (s.y1 >= y0 - 300 && s.y0 <= y1 + 300) s.dibuja(g, cam, t);
  gr.veloArriba(g, 0.85); // un velo de papel bajo el subtítulo: lo que pasa por detrás no lo tapa
  gr.vineta(g);
}
