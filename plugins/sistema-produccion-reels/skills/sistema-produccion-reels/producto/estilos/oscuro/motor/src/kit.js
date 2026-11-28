// kit.js: todos los ingredientes del look oscuro en un solo sitio. En shots.js: import * as K from "./kit.js";
// y luego K.cabeza(...), K.caja(...), K.flecha(...). Cada archivo dice qué hay dentro:
//   trazo.js     la paleta C, las formas base (trazo, linea, elipse, rect, redondo, poligono, curva, sombreado, poner,
//                recorta, rayado, gota, rayas), azar con semilla y escena() (la llamada de fuera de cada dibujo)
//   figuras.js   cabeza y GESTOS, persona (busto), cuerpo entero y POSES, mano, nuca, miembro
//   cosas.js     mesa, taza, vaso, relojPared, ventana, puerta, bombilla, monitor, portatil, movil, caja, moneda,
//                monedas, billete, casa, arbol, engranaje
//   interfaz.js  ventanaApp, renglones, boton, progreso, cursor, aviso, lista, consola
//   rotulos.js   texto, cifra, rotulo, etiqueta, flecha, rodea, tacha, subraya, tick, cruz, barras, pasos, lupa
//   fondos.js    pared, suelo, rincon, exterior, papel
//   luz.js       noche, resplandor, luzPantalla, foco, sombra, vineta
//   tiempo.js    sat, avance, entra, sale, suave, salta, mezcla, cuenta, tiembla
//   camara.js    acerca, aleja, paneo, golpe, va (y el goteo, que pone main.js)
export * from "./trazo.js";
export * from "./figuras.js";
export * from "./cosas.js";
export * from "./interfaz.js";
export * from "./rotulos.js";
export * from "./fondos.js";
export * from "./luz.js";
export * from "./tiempo.js";
export { acerca, aleja, paneo, golpe, va } from "./camara.js";
