// kit.js: todo el kit del look tipografia en un solo sitio. Los planos hacen `import * as K from './kit.js'` y usan
// K.palabra, K.cifra, K.dintel, K.persona... Cada archivo es un tipo de ingrediente (ninguno es de un tema):
//   base.js        los números del look (LOOK, SENALES, ponSenal), la rejilla (col, cols, UTIL), los tiempos (exacta,
//                  golpe, avance, recto, escalones), el azar con semilla y el color
//   camara.js      la cámara 2D: a golpes (saltos) o con una deriva lineal lenta
//   papel.js       el papel liso, la rejilla a la vista, las marcas técnicas y la hoja blanca
//   letra.js       la letra que es la imagen: palabra, ajusta, pila, titular, cifra, partida, llenado, dentroDeLetra,
//                  nota, marca
//   formas.js      bloque, marco, filete, barra, círculo, triángulo, flecha rígida, cuchilla (borrar) y tacha
//   estructura.js  la letra como arquitectura: suelo, dintel (también torcido y montado letra a letra), columna,
//                  cuelga, muro y calada
//   materia.js     de qué está hecho algo y hasta dónde llega: rayado de corte, fluido con su nivel y la palabra
//                  sumergida
//   datos.js       barras con masa, porción, unidades, comparar, proceso, regla, lista, vale y cruz
//   pictos.js      pictogramas mínimos: persona (con paso entre poses), pantalla, puntero, caja, casa, documento,
//                  moneda, reloj, vehículo, bombilla, mesa y silla (modelos de cómo se dibuja cualquier cosa nueva)
//   interfaz.js    el software en letra grande: consola, campo, tecla, progreso y renglones
export * from './base.js';
export * from './camara.js';
export * from './papel.js';
export * from './letra.js';
export * from './formas.js';
export * from './estructura.js';
export * from './datos.js';
export * from './pictos.js';
export * from './materia.js';
export * from './interfaz.js';
