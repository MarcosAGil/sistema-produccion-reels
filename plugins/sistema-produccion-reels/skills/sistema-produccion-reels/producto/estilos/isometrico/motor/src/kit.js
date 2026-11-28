// kit.js: todas las piezas del look isométrico en un solo sitio. Un plano las usa así:
//   import * as K from './kit.js';
// Cada archivo es un tipo de ingrediente:
//   trazo.js       la paleta, el acento, la pluma (foco, tenue), las líneas y las utilidades
//   proyeccion.js  el isométrico 2:1: ponIso, iso, aPantalla, vectores
//   solidos.js     las formas base: extruir, losa, caja, panelY, panelX, cilindro, placas, peana, esfera, cono, capsula...
//   caras.js       lo que va sobre una cara: caraDe, carasCaja, caraRect, caraBoton, textoCara, punto, luz, repite
//   figuras.js     las personas
//   bases.js       sobre qué se apoya la escena: peana, habitación en L, mesa, suelo o solo la sombra de contacto
//   objetos.js     cosas muy comunes hechas con las formas base (el modelo de cómo se construye lo demás)
//   interfaz.js    pantallas y programas sobre una cara
//   signos.js      flechas, guías, el punto que viaja, cotas, letras de bulto, barras
//   texto.js       los textos de encima: marca, título, cifra, etiqueta, nota
//   movimiento.js  muelles, caídas, ondas, parpadeos
//   camara.js      el cuadro, la cámara y las transiciones
export * from './trazo.js';
export * from './proyeccion.js';
export * from './solidos.js';
export * from './caras.js';
export * from './figuras.js';
export * from './objetos.js';
export * from './bases.js';
export * from './interfaz.js';
export * from './signos.js';
export * from './texto.js';
export * from './movimiento.js';
export * from './camara.js';
