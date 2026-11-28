// Las piezas que usa este ejemplo: todo el kit del look papel y, encima, los dibujos de su tema (el carrito, la tarjeta,
// el camión, el estudio, el ticket...), que viven aquí y no en el kit. Los dibujos de este vídeo se hicieron con el
// centro en (0, 0) (la versión antigua): por eso persona, reloj, check, cruz, casilla y boton salen de ./dibujos.js y
// no de las del kit, que tienen el pie en (0, 0).
export * from "#estilos/papel/kit/index.js";
export { carrito, ojo, tarjetaCredito, camion, reloj, persona, paquete, estudio, ticket, casilla, boton, check, cruz } from "./dibujos.js";
// Este vídeo se hizo antes del recorte de cartón: sus planos dibujan dentro de dePie con () => (sin el lienzo), así
// que aquí dePie va sin recorte (como entonces) y más rápido.
import { dePie as dePieKit } from "#estilos/papel/kit/index.js";
export const dePie = (g, cam, x, y, dibuja, o = {}) => dePieKit(g, cam, x, y, dibuja, { recorte: false, ...o });
