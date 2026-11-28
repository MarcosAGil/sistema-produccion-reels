// kit.js: todo el kit del look sombras en un solo sitio, para los planos: import * as K from './kit.js'.
// Cada archivo es un tipo de ingrediente (ninguno es de un tema):
//   base.js        LOOK (los números del look), color, azar con semilla, caminos base (P)
//   tiempo.js      curvas, temblor de la mano, péndulos, pegarse y despegarse de la tela
//   camara.js      la cámara, el zoom de golpe y el paralaje de las capas
//   luz.js         la pantalla iluminada, otra lámpara (foco), el acabado (tela, viñeta, halo, grano), el apagón
//   materiales.js  capas de profundidad, silueta, calados, tinte, remache, varilla, corte
//   figuras.js     la persona articulada y la mano grande
//   objetos.js     caja, recipiente, moneda, casa, árbol, engranaje, reloj, mesa, móvil, interfaz, llama, nube
//   decorado.js    suelo, horizonte, marco del teatro
//   texto.js       cartel, etiqueta, cifra, rótulo
//   senales.js     flecha, camino, barras
export * from './base.js';
export * from './tiempo.js';
export * from './camara.js';
export * from './luz.js';
export * from './materiales.js';
export * from './figuras.js';
export * from './objetos.js';
export * from './decorado.js';
export * from './texto.js';
export * from './senales.js';
