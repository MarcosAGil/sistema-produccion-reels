// kit.js: el kit del look synthwave, todo en un sitio. Un plano lo usa así: import * as K from './kit.js';
// Son ingredientes, no planos de un tema. Cada archivo se llama por lo que es:
//   base.js       LOOK (los números del look), tiempos, azar con semilla, color y caminos base (P.*)
//   camara.js     la cámara: cam, deriva, golpe, sacude, conCamara, aPantalla
//   neon.js       los materiales: neon (el tubo), silueta (varias formas, un solo contorno), cristal, cromo, luz,
//                 destello, reflejo
//   mundo.js      los fondos: horizonte (cielo + sol + montañas + rejilla), sala, tunel, noche, y sus piezas sueltas
//                 (cielo, sol, rejilla, montanas, palmera)
//   figuras.js    los sólidos de alambre: vista, poliedro, caja, cilindro, esfera, prisma; y dos objetos de modelo
//                 (moneda, casa)
//   personas.js   la persona de letrero de neón (persona, POSES)
//   pantallas.js  la interfaz: ventana, escribe, barra, boton
//   rotulos.js    titular cromado, cifra, cuenta, letrero de neón, etiqueta, flecha, nodo, barras 3D
//   cinta.js      el acabado de cinta VHS (lo pone main.js), el letrero de la cinta (osd) y la transición de cinta
export * from './base.js';
export * from './camara.js';
export * from './neon.js';
export * from './mundo.js';
export * from './figuras.js';
export * from './personas.js';
export * from './pantallas.js';
export * from './rotulos.js';
export * from './cinta.js';
