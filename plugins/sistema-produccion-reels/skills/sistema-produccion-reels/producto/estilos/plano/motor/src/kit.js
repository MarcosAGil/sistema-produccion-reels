// kit.js: todo el kit del look «plano», en un solo import: import * as K from './kit.js'.
// Solo ingredientes (nada de ningún tema). Cada archivo dice arriba lo que tiene:
//   base.js         LOOK (paleta, pesos de pluma, grano), tiempos (tramo, de), azar con semilla, cámara, la HOJA y
//                   sus SITIOS (sitio), sobrePivote, color
//   papel.js        la hoja de cianotipo (fondo), el relleno de papel de los sólidos y el acabado (luz, viñeta, grano)
//   trazo.js        las formas como listas de puntos (P.*, mueve, estira, gira), la pluma (traza), los sólidos (forma),
//                   el rayado y los materiales (material), la posición alternativa (alternativa)
//   letra.js        la rotulación técnica de un solo trazo (rotulo, medida)
//   anotaciones.js  cotas (también de ángulo), globos, llamadas, ejes, corte, flechas de proceso y de montaje, nivel ▽
//   lamina.js       marco, número de figura, cajetín, notas, tabla, pie de lámina y el sello (el único color no azul)
//   proyeccion.js   isométrica (caja, cilindro, enCara, rotuloIso), extrusión oblicua y despiece (separa, llega)
//   figuras.js      los modelos de lo común: persona (maniquí), pantalla e interfaz, engranaje, muelle, moneda,
//                   balanza, estante, nivel, tecla, teclado y el líquido en sección
//   datos.js        contador, cifra acotada, barras rayadas, regla, bloque de proceso, indicador de aguja, rejilla
export * from './base.js';
export * from './papel.js';
export * from './trazo.js';
export * from './letra.js';
export * from './anotaciones.js';
export * from './lamina.js';
export * from './proyeccion.js';
export * from './figuras.js';
export * from './datos.js';
