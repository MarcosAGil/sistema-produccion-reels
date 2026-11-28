// Lo que comparten los planos de este vídeo: el mismo objeto, el mismo sitio, la misma luz. Si algo sale en más de un
// plano, se hace aquí una vez, para que sea siempre la misma cosa, del mismo tamaño y con la misma luz.
// Las reglas del look y sus piezas: estilos/explicativo/GUIA.md y estilos/explicativo/muestras.jpg.
import * as k from "#kit";
import { v } from "#voz";

// El color de la luz principal de este vídeo ("r,g,b"): la usan el fondo y los brillos de todos los planos.
export const LUZ_VIDEO = "120,150,255";

// Un objeto propio se dibuja como función (forma, luz con k.pinta, textura, sombra con k.sombraSuelo):
// export function miObjeto(g, x, y, tam, t) { ... }
