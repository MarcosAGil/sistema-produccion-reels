// kit.js: el kit del look cosmos, todo en un sitio. Un plano lo usa así: import * as K from './kit.js';
// Son ingredientes, no planos de un tema. Cada archivo se llama por lo que es:
//   base.js       LOOK (la paleta y los números del look), tiempos (salta, llega, latido...), azar con semilla, color
//                 (rgba, mezcla, tono) y caminos base (P.*)
//   camara.js     la cámara y sus capas: cam, deriva, sacude, conLatido, conCamara, capa, enCapa, aPantalla, y cómo
//                 llegan las cosas (entrando, creciendo)
//   luz.js        el material: cuerpo (relleno plano, lado de noche, canto, brillo, halo), dentro, halo, destello,
//                 sombraSuelo, trazoLuz, cono, plano
//   fondos.js     los sitios: noche, estrellas, nebulosas, espacio, horizonte (SUELOS), interior, fondoLuz, y el
//                 acabado (viñeta y grano) que pone main.js
//   figuras.js    los cuerpos base y objetos de modelo: esfera, caja, cilindro, moneda, casa, arbol, nube, ojos, criatura
//   personas.js   la persona (persona, POSES_PERSONA)
//   pantallas.js  la interfaz: movil, monitor, ventana, escribe, barra, boton, icono (ICONOS)
//   rotulos.js    texto, pildora, heroe, cifra, cuenta, numero, flecha, medida, corchete, nodo, barras, anillo,
//                 bocadillo, orbita
//   efectos.js    estallido, chispas, polvo, estela, pulsoLuz
export * from './base.js';
export * from './camara.js';
export * from './luz.js';
export * from './fondos.js';
export * from './figuras.js';
export * from './personas.js';
export * from './pantallas.js';
export * from './rotulos.js';
export * from './efectos.js';
