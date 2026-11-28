// Los planos del vídeo. ESTE ARCHIVO SE REESCRIBE ENTERO PARA CADA VÍDEO (mira estilos/cuaderno/GUIA.md).
// Este es el plano de partida: uno solo, neutro, para ver que la escena funciona y cómo se usa el kit.
//
// Cada plano: { nombre, start, end, tr, pagina, camara, dibujo(lt, t, u), encima(lt, t, u) }
//   start, end  en segundos del vídeo; con voz, de la voz: import { v } from "/escena/voz.js"; start: v.t("palabra")
//               (el corte llega 0,22 s antes que su palabra: v.corte("palabra")). Sin voz.js, la escena no abre:
//               en un proyecto la carpeta lo sirve siempre (con voz o con motor/sinvoz.mjs).
//   tr          cómo se sale de él: 'corte', 'sigue', 'pasa' (se pasa la página) o 'desliza' (a la página siguiente)
//   pagina      { rejilla: 'puntos' | 'rayas' | 'cuadros' | 'lisa', espiral: 'arriba' | 'izquierda' | false, tinte }
//   camara      de camara.js: quieta(), acerca(), paneo(), recorre(), empujon()
//   dibujo      dibuja en la página (coordenadas del mundo, 1080 × 1920 sin cámara). Todo sale de lt y t.
//   encima      (opcional) lo que va pegado a la pantalla y no se mueve con la cámara
// Las piezas: trazo.js (tinta, grafito, color, trama, flechas, pinta), texto.js (rótulos, título, cifra, etiqueta,
// bocadillo, nota), figuras.js (cara, persona, protagonista), objetos.js, datos.js, signos.js. Mira muestras.jpg.
import { dibuja } from "./base.js";
import { flecha, maraña } from "./trazo.js";
import { titulo, etiqueta } from "./texto.js";
import { protagonista } from "./figuras.js";
import { pregunta, exclama, margen } from "./signos.js";
import { acerca } from "./camara.js";

export const DURATION = 5;

export const SHOTS = [
  {
    nombre: "muestra", start: 0, end: DURATION + 1, tr: "corte",
    pagina: { rejilla: "puntos", espiral: "arriba" },
    camara: acerca([540, 900], 1.0, 1.08),
    dibujo(lt, t) {
      margen(t);                                                         // la vida del margen (grafito, pequeña)
      titulo("título del plano", 90, 330, 70, { p: dibuja(t, 0.1, 0.9) });  // cinta, rotulador y subrayado rojo
      maraña(250, 640, 220, 120, "lio", { part: dibuja(t, 0.3, 0.8) });  // lo que aún no está claro: grafito
      // lo protagonista del plano, dibujado en su orden (lápiz, tinta, color) y luego actuando
      const hop = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 3.2) / 0.3)));
      protagonista(640, 860 - 60 * hop, 130, { dib: dibuja(t, 1.0, 1.4), animo: t > 3.2 ? "sorpresa" : "duda", piernas: true, brazos: t > 3.2 ? [1.2, 1.3] : [-0.9, 0.9], mira: [-0.6, -0.4], key: "pro" });
      if (t > 2.4 && t < 3.2) pregunta(820, 690, 100);
      if (t >= 3.2) exclama(830, 690, 120, { p: (t - 3.2) / 0.15 });
      flecha([[380, 650], [440, 700], [480, 780]], { part: dibuja(t, 2.0, 0.5) });   // de lo que lía a lo que importa
      etiqueta("un rótulo con flecha", 120, 500, 58, [520, 760], { p: dibuja(t, 2.4, 1.0), resalta: "flecha" });
    },
  },
];
