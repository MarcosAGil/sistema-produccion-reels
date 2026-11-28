// kit.js: todo el kit del look goma en un solo sitio. Los planos hacen `import * as K from './kit.js'` y usan K.lo-que-sea.
// Cada archivo es un tipo de ingrediente (ninguno es de un tema):
//   base.js      LOOK (la rampa de grises y los números), tiempos, compás (respira, bote, anticipa, aplasta), azar,
//                cámara y color
//   tinta.js     el trazo: formas a puntos (F.*), tinta() con hervor, banda de sombra y contorno constante, raya(),
//                juntas() (varias formas con un solo borde) y manguera() (el tubo sin codo)
//   figuras.js   guante, zapato, ojo, boca, cara, brazo, pierna, pasos, persona y cobra (cualquier objeto con vida)
//   objetos.js   caja, cilindro, pantalla, moneda, relojEsfera, bombilla: volúmenes y objetos modelo
//   fondos.js    lavado, fondo, pared, suelo, sombraSuelo, exterior, telon, foco
//   rotulos.js   cartel, cifra, contador, etiqueta, flecha, bocadillo, barras y los signos: golpe, velocidad, humo,
//                notas, destello, sudor
//   pelicula.js  la copia de película (la pone main.js sola) y el iris
export * from './base.js';
export * from './tinta.js';
export * from './figuras.js';
export * from './objetos.js';
export * from './fondos.js';
export * from './rotulos.js';
export { iris } from './pelicula.js';
