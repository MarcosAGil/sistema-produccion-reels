// kit.js: todo el kit del look cel en un solo sitio. En shots.js: import * as K from './kit.js'; y K.persona(...),
// K.pinta(K.P.circulo(...), {...}), K.rotulo(...). Cada archivo explica sus piezas arriba del todo.
//   base.js      la paleta (PAL), los números (LOOK), el estado del fotograma (S), tiempos, curvas, azar y ruido
//   tinta.js     el pincel: trazo, contorno, pinta (el material cel), hachura, brillo, sombraSuelo
//   formas.js    las formas base (P.*), mueve, estira (smear), funde
//   papel.js     el papel, las manchas de acuarela, la línea de suelo y el diente del papel
//   camara.js    la cámara: cam, deriva, golpe, sacude, conCamara, aPantalla
//   texto.js     rotulo, etiqueta, bocadillo, medida
//   figuras.js   persona, cara, guante, POSES, CARAS
//   objetos.js   caja, movil, pantalla, taza, moneda, bombilla, casa, arbol, reloj, mesa (modelos de cómo se dibuja)
//   interfaz.js  ventana, renglones, boton, barra, cursor, burbuja, linea
//   datos.js     cuenta, cifra, barras, tarta, flecha, flechaGorda, pasos, bien, mal
//   efectos.js   chispa, chispas, estallido, humo, nube, velocidad, radiales, temblor, gotas
export * from './base.js';
export * from './tinta.js';
export * from './formas.js';
export * from './papel.js';
export * from './camara.js';
export * from './texto.js';
export * from './figuras.js';
export * from './objetos.js';
export * from './interfaz.js';
export * from './datos.js';
export * from './efectos.js';
