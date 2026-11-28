// La plantilla del look profesor: UN plano mínimo que enseña cómo se usa el kit. No es de ningún tema: bórralo y
// escribe los planos de tu vídeo (estilos/profesor/GUIA.md: «Las composiciones» y «Cómo se dibuja algo nuevo»).
//
// Cada plano es una función build({ capa }) que monta sus piezas una vez y devuelve { update(lt, t) }. update recibe
// el segundo dentro del plano (lt) y el del vídeo (t), llama a P.en(t) y devuelve:
//   { etiqueta, dato, mueve, profesor, gestos }
//   etiqueta  el apartado en mono, arriba a la izquierda ("// 01 · la idea")
//   dato      a la derecha: { rotulo, valor, a, despues } (la cifra corre desde a) o { rotulo, texto }
//   mueve     la cámara: camara.lenta(lt), camara.hacia(...), camara.golpe(...) (anim.js)
//   profesor  dónde está: "abajo-der" | "abajo-izq" | "grande" | "esquina" | "esquina-izq" | "fuera",
//             o { pos, desde, a, dura } para que cambie de sitio dentro del plano
// Además se exportan DURATION, CORTINAS (cuándo empieza cada cortina de puntos) y GESTOS (lo que hace el profesor).
// Todo sale de t: nada se guarda de un fotograma al siguiente, nada de Math.random ni transiciones CSS.
import { v } from "/escena/voz.js";            // los segundos de la voz: v.t("palabra"), v.frase(n).t("palabra")
import { piezas } from "./piezas.js";
import { bombilla } from "./objetos.js";
import { camara } from "./anim.js";

export const DURATION = v.duracion;
const f1 = v.frase(1);
const T = { a: f1.inicio, medio: (f1.inicio + f1.fin) / 2, fin: f1.fin };

export const CORTINAS = [];                     // con dos apartados: [CORTE - 0.3] y tr: "puntos" en el primer plano
export const GESTOS = {
  saluda: [-0.7],                               // con -0,7 ya está saludando en el fotograma 0
  senala: [T.medio],                            // levanta la mano cuando llega lo nuevo
  asiente: [T.medio + 0.3],
  cejas: [T.a + 0.2],
  mira: [[T.medio, -10, -6, 1.2]],              // dx negativo: hacia el centro de la página (también en espejo)
};

// ---------- un plano: el título ya está (portada), un dibujo grande que entra y se enciende, una nota y una flecha
function plano({ capa }) {
  const P = piezas(capa);
  P.titulo("UNA *IDEA*", { y: 330, entra: 0 });
  // un dibujo del kit, grande (media pantalla), que cambia con t: la bombilla se enciende al medio de la frase
  const luz = P.dibujo((t) => bombilla(520, { encendida: Math.min(1, Math.max(0, (t - T.medio) / 0.3)) }), { x: 700, y: 990, entra: T.a, desde: "abajo" });
  // una nota de los apuntes y una flecha a mano que la une al dibujo
  P.nota("Aquí va *lo que importa*", { x: 70, y: 640, ancho: 380, giro: -4, a: T.medio + 0.2 });
  P.flecha({ de: [300, 900], a: P.punto(luz, 0.15, 0.45), curva: 0.3, entra: T.medio + 0.45 });
  return {
    update(lt, t) {
      P.en(t);
      return { etiqueta: "// 01 · la idea", mueve: camara.lenta(lt), profesor: "abajo-izq" };
    },
  };
}

export const SHOTS = [
  { start: 0, end: DURATION + 1, nombre: "01-idea", build: plano },
];
