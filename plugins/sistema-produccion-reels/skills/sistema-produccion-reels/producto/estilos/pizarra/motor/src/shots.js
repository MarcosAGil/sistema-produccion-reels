// Los planos del vídeo. ESTE ARCHIVO SE REESCRIBE ENTERO PARA CADA VÍDEO (mira estilos/pizarra/GUIA.md).
// Este es el plano de partida: uno solo, neutro, para ver que la escena funciona y cómo se usa el kit.
//
// Cada plano: { nombre, start, end, tr, pizarra, camara, fondo(lt, t, u), dibujo(lt, t, u), encima(lt, t, u) }
//   start, end  en segundos del vídeo; con voz, de la voz: v.t("palabra"), v.frase(2).corte, v.corte("palabra")
//   tr          cómo se sale de él: 'corte', 'sigue', 'borra' (el borrador barre la pizarra) o 'panel' (la hoja se
//               desliza y deja ver la de detrás)
//   pizarra     { semilla, restos: 0..2, rejilla: false | 'cuadros' | 'renglones', marco: false | { x, y, w, h } }
//   camara      de camara.js: empuja() (la de siempre: no frena), viaja(), quieta(), acerca(), paneo(), recorre(), empujon()
//   dibujo      escribe con tiza (coordenadas del mundo, 1080 × 1920 sin cámara). Todo sale de lt y t.
//   fondo       (opcional) lo que se pinta EN la pizarra y no es tiza (un borrón): S.fondo
//   encima      (opcional) tiza pegada a la pantalla, que no se mueve con la cámara (casi nunca hace falta)
// Las piezas: tiza.js (linea, escribe, rellenos), texto.js, signos.js, figuras.js, objetos.js, pantallas.js, datos.js.
// Mira muestras.jpg para ver lo que dibuja cada una.
import { v } from "/escena/voz.js";
import { dibuja, escribe as ritmo } from "./base.js";
import { titulo, etiqueta } from "./texto.js";
import { flecha, halo } from "./signos.js";
import { persona } from "./figuras.js";
import { bombilla } from "./objetos.js";
import { empuja } from "./camara.js";

export const DURATION = v.duracion || 5;

export const SHOTS = [
  {
    nombre: "muestra", start: 0, end: DURATION + 1, tr: "corte",
    pizarra: { semilla: 1, restos: 1 },
    // la cámara empuja sin frenar con la base del dibujo (540, 1120) quieta en y 1175: nada baja a los subtítulos
    camara: empuja([540, 1120], [540, 1175], 0.88, 1.12, { desliza: 160 }),
    dibujo(lt, t) {
      // 1. el título, escrito a su ritmo (unas 0,055 s por letra) y subrayado al acabar
      titulo("UNA IDEA", 120, 380, 120, { p: ritmo(t, 0.1, "UNA IDEA") });
      // la luz de tiza tumbada detrás de lo principal, que se sombrea durante todo el plano (lo que sigue pasando)
      halo(520, 820, 420, 360, { p: dibuja(t, 0.4, DURATION - 0.4) });
      // 2. lo protagonista, dibujado en su orden: contorno blanco, luego el relleno de color (los pies, como mucho en y 1120:
      //    más abajo, con la cámara acercada, pisan los subtítulos)
      persona(360, 1120, 600, { p: dibuja(t, 0.7, 1.5), ropa: "azul", pelo: "corto", animo: t > 3 ? "feliz" : "normal", pose: t > 3 ? "saluda" : "quieto" });
      // 3. lo que la voz marca: contorno blanco y relleno en la tiza de acento (amarilla); una flecha y un rótulo
      bombilla(790, 720, 300, { p: dibuja(t, 2.1, 0.9), luz: t > 3 });
      flecha([[520, 790], [610, 730], [660, 750]], { p: dibuja(t, 2.9, 0.4) });
      etiqueta("UN RÓTULO", 600, 1080, 56, [780, 930], { p: dibuja(t, 3.3, 1.0) });
    },
  },
];
