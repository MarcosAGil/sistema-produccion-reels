// Plano de muestra: enseña cómo se usa el kit, no es de ningún tema. Cámbialo entero por los planos de tu vídeo.
// - Frase 1: en el sitio A se levanta del papel un recortable (aquí un bloque de color: pon la persona, el objeto o
//   la cifra de tu idea) y cae una etiqueta con la palabra clave de la frase.
// - Última frase: el hilo baja al sitio B, la cámara lo sigue y allí se levanta la segunda cosa (aquí una bola).
// Todo sale del segundo t: nada se guarda de un fotograma al siguiente.
import * as k from "#kit";
import * as gr from "#estilos/papel/kit/index.js";
import { v } from "#voz";
import { A, B, dibujaHoja, sitio } from "../mundo.js";

export const desde = 0; // el primer plano empieza en 0; los demás, en la palabra que trae lo nuevo

const f1 = v.frase(1), fu = v.frase(v.frases.length);
const T1 = f1.inicio + 0.15, T2 = fu.inicio + 0.5;

// Lo que hay en el sitio A en el segundo t (también cuando la cámara se va o vuelve).
function dibujaA(g, cam, t) {
  // dePie: un recortable de cartón de pie, con su sombra. sube (0 a 1) lo levanta del papel como un desplegable.
  gr.dePie(g, cam, 40, A.y + 140, (g) => gr.bloque(g, 300, 320, { color: "azul" }), { sombra: 380, sube: k.tramo(t, T1, T1 + 0.6), caja: [420, 440] });
  // una etiqueta de papel con la palabra clave, pegada a la hoja con su cinta
  gr.etiqueta(g, cam, 40, A.y + 330, f1.clave || f1.palabras[0].texto, { tam: 64, aparece: k.tramo(t, T1 + 0.35, T1 + 0.7) });
}
sitio({ nombre: "A", y0: A.y - 500, y1: A.y + 500, dibuja: dibujaA });

function dibujaB(g, cam, t) {
  gr.dePie(g, cam, 60, B.y + 120, (g) => gr.bola(g, 150, { color: "rojo" }), { sombra: 320, sube: k.tramo(t, T2, T2 + 0.6), caja: [340, 340] });
  gr.etiqueta(g, cam, 60, B.y + 290, fu.clave || fu.palabras[0].texto, { tam: 64, color: "rojo", aparece: k.tramo(t, T2 + 0.35, T2 + 0.7) });
}
if (v.frases.length > 1) sitio({ nombre: "B", y0: B.y - 500, y1: B.y + 500, dibuja: dibujaB });

export function dibuja(g, t) { dibujaHoja(g, t); }
