// kit.js: todo el kit del look plumilla en un solo sitio. En shots.js: import * as K from "./kit.js";
// y luego K.solido(...), K.persona(...), K.flecha(...), K.C.terracota...
// Cada archivo es un tipo de ingrediente (mira estilos/plumilla/GUIA.md, «Las piezas»):
//   tinta.js     el medio: trazo, forma, solido, texturas, luz, paleta C, geometría, azar, tiempos, funde
//   camara.js    la cámara: acerca, aleja, paneo, respira, golpe, claves, temblor
//   fondos.js    papel, pared, suelo, habitacion, madera, exterior, nube, noche, estrella, panel
//   figuras.js   persona, cabeza, mano, tubo y las POSES
//   objetos.js   cubo, cilindro, esfera, losa y los modelos: carton, taza, planta, ventana, reloj, lampara,
//                bombilla, moneda (gira, tumbada), pilaMonedas, mesa, libro, puerta, casa, arbol, estanteria, silla,
//                herramienta (destornillador, martillo, llave, boligrafo, nivel), foto, calendario
//   liquidos.js  lo transparente y lo líquido: recipiente (vaso, tarro, botella, taza), agua, ola, gota, salpica, AGUA
//   pantallas.js monitor, portatil, movil, app, lineas, boton, terminal, orden, teclado, pastilla, cursor, aviso
//   senales.js   flecha, flechaRecta, flechaGorda, plan, rodea, tacha, marca, chispa, velocidad, pasos, barras, lupa, regla,
//                corazon, estrellaVal, valoracion, signo
//   texto.js     letras, rotulo, nota, mono, etiqueta, postit, bocadillo, cifra, cuenta, ancho
export * from "./tinta.js";
export * from "./camara.js";
export * from "./fondos.js";
export * from "./figuras.js";
export * from "./objetos.js";
export * from "./liquidos.js";
export * from "./pantallas.js";
export * from "./senales.js";
export * from "./texto.js";
