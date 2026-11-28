// kit.js: todo el kit del look acuarela en un solo sitio. En shots.js: import * as K from './kit.js'.
//   base.js     LOOK (paleta, pigmentos, opacidad, letras), tiempos, azar y ruido con semilla, color
//   formas.js   las formas base como listas de puntos (circulo, elipse, rect, poligono, hoja, franja, arco, deforma...)
//   pincel.js   mancha, trazo, lapiz, pluma, salpica y pinta (cualquier cosa como capas en orden)
//   papel.js    papel, lavado, horizonte, sombra, niebla, florece, pigmentoEntra
//   texto.js    titulo, nota, medida, etiqueta, cifra, numero
//   figuras.js  persona, cara, POSES
//   objetos.js  caja, movil, ventana, documento, moneda, taza, bombilla, casa, arbol
//   datos.js    flecha, rodea, marca, sello, barras, tarta, pasos, escala, bandas
//   camara.js   cam, entre, deriva, vaiven, empuje, recorrido, conCamara, aPantalla
export * from './base.js';
export * as F from './formas.js';
export { mancha, trazo, lapiz, pluma, salpica, pinta, parcial } from './pincel.js';
export * from './papel.js';
export * from './texto.js';
export * from './figuras.js';
export * from './objetos.js';
export * from './datos.js';
export * from './camara.js';
