// Lo que comparten los planos de este vídeo. Si algo sale en más de un plano (la misma persona, el mismo objeto, la
// misma cámara 3D), se hace aquí una vez, para que sea siempre la misma cosa, del mismo tamaño y en el mismo sitio.
// Ejemplo de lo que suele ir aquí:
//   export function miObjeto(g, x, y, escala, u) { l.forma(g, [...], u, { redondeo: 12, velo: 0.05 }); ... }
//   export const ALTA = k.mira([0, 30, 40], [0, 0, 0]);   // una cámara 3D con nombre
// Las piezas del look (trazo, punto, forma, caja, movil, cuerpo, pasos...): estilos/lineas/GUIA.md y muestras.jpg.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";

// El color de acento de este vídeo (uno, como mucho dos): lo que la voz marca. Coral si no hay motivo para otro.
export const ACENTO = l.TINTA.acento;
