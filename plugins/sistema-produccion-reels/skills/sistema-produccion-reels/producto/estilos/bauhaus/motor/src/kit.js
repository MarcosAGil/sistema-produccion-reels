// kit.js: todo el kit del look bauhaus en un solo sitio. Los planos hacen `import * as K from './kit.js'` y usan
// K.forma, K.persona, K.cifra... Cada archivo es un tipo de ingrediente (ninguno es de un tema):
//   base.js     los números del look (LOOK), la rejilla en módulos (X, Y, M), tiempos y golpes, azar, color
//   prensa.js   el papel, el desregistro de las planchas y la pasada de prensa (la llama main.js)
//   formas.js   las formas base, cómo se imprimen (forma, trazo) y cómo aparecen (aparece)
//   rejilla.js  la rejilla, las marcas de imprenta, el bloque, la pieza de celda, el campo que se mueve a golpes
//   camara.js   la cámara: quieta, empuje, salto de módulo y choque
//   figuras.js  la persona, la cara y la mano
//   objetos.js  objetos comunes hechos con formas base (casa, caja, pantalla, moneda, reloj, engranaje, gota,
//               bombilla, vehículo, documento, mesa, silla): modelos de cómo se construye cualquier cosa
//   signos.js   letra, cifra, rótulo, etiqueta, flecha, proceso, barras, porción, comparar, unidades, tacha, vale, puntero
export * from './base.js';
export * from './prensa.js';
export * from './formas.js';
export * from './rejilla.js';
export * from './camara.js';
export * from './figuras.js';
export * from './objetos.js';
export * from './signos.js';
