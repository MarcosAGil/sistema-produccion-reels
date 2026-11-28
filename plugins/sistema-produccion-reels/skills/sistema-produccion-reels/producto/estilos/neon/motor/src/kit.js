// kit.js: el kit del look neón entero, en un solo import (import * as K from './kit.js'). Solo ingredientes:
//   base.js      LOOK y GAS (los números y los colores), tiempos, azar con semilla, color y cámara
//   trazos.js    T.*: la geometría de los tubos (líneas, arcos, círculos, rectángulos, ondas...) y cómo medirlos
//   tubo.js      tubo(): EL material (cristal, gas, núcleo, electrodos, apoyos, sombra y la luz que echa)
//   luz.js       cuándo luce un tubo (arranque, encendido, falla, muere, zumbido), focos sueltos y el posproceso
//   fondo.js     la pared, el tablero, la ventana, la bajante, el cable, el suelo mojado, la lluvia y calle()
//   glifos.js    las letras de tubo (mayúsculas, cifras y signos), sin dibujar
//   letras.js    rotulo(), cifra() y pintado()
//   figuras.js   contorno() y silueta() (algo nuevo con formas base), persona() y sus poses, y modelos de cosas
//   interfaz.js  pantalla, líneas, botón, cursor, barra, gráfica, flecha, nodo y marca
export * from './base.js';
export * from './trazos.js';
export * from './tubo.js';
export { arranque, apaga, zumbido, falla, encendido, muere, emite, foco, cuadro } from './luz.js';
export * from './fondo.js';
export { glifo, anchoLinea, tramosTexto } from './glifos.js';
export * from './letras.js';
export * from './figuras.js';
export * from './interfaz.js';
