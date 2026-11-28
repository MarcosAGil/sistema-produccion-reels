// luz.js: la luz del look oscuro. No hay degradados de color: la luz es gris claro difuminado (halo) sobre lo oscuro,
// y el único brillo de color es el del rojo. noche() oscurece lo que le pases; vineta() cierra los bordes.
import { C, f } from "./trazo.js";

// oscurece todo lo de dentro (de noche, o para que lo de delante destaque); k: cuánto (0,42)
export const noche = (dentro, k = 0.42) => dentro + `<rect x="-60" y="-60" width="1144" height="1656" fill="#000" opacity="${k}"/>`;
// el brillo rojo: un halo difuso de radio r en (x, y), detrás de lo importante
export const resplandor = (x, y, r, k = 0.6) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${C.acento}" opacity="${k}" filter="url(#halo)"/>`;
// la luz de una pantalla (o de una ventana) sobre una cara o una mesa, en lo oscuro: un óvalo gris claro difuso
export const luzPantalla = (x, y, w, h, k = 0.22) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(h)}" fill="${C.blanco}" opacity="${k}" filter="url(#halo)"/>`;
// un foco de arriba: un cono de luz desde (x, y0) que se abre hasta el suelo (y1) con ancho abajo; k: la fuerza
export function foco(x, y0, y1, ancho, k = 0.22) {
  return `<path d="M${f(x - 40)},${f(y0)} L${f(x + 40)},${f(y0)} L${f(x + ancho / 2)},${f(y1)} L${f(x - ancho / 2)},${f(y1)} Z" fill="${C.blanco}" opacity="${k}" filter="url(#halo)"/>` +
    `<ellipse cx="${f(x)}" cy="${f(y1)}" rx="${f(ancho * 0.55)}" ry="${f(ancho * 0.1)}" fill="${C.blanco}" opacity="${k * 1.2}" filter="url(#halo)"/>`;
}
// la sombra en el suelo de algo apoyado en (x, y), de ancho rx
export const sombra = (x, y, rx, k = 0.3) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.12)}" fill="#000" opacity="${k}"/>`;
// los bordes del dibujo oscurecidos (la mirada va al centro); k: cuánto (0,55)
export const vineta = (k = 0.55) => `<rect x="-60" y="-60" width="1144" height="1656" fill="url(#vin)" opacity="${k}"/>`;
