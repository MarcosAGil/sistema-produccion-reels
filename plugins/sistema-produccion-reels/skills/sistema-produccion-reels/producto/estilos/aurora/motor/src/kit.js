// kit.js: el kit del look aurora, todo en un sitio. Un plano lo usa así: import * as K from './kit.js';
// Son ingredientes, no planos de un tema. Cada archivo se llama por lo que es:
//   base.js       LOOK (los números del look), tiempos (aparece: opacidad y subida; llegaDesde: entrada que se ve), azar
//                 con semilla, ruido, color, caminos base (P.*: también gota, engranaje, vaso, une) y lienzos de trabajo
//   camara.js     la cámara lenta con parallax: cam, deriva, llega, conCamara (con profundidad), aPantalla; ladea y ladeado
//   luz.js        el fondo: aurora (manchas de luz que derivan; paletas aurora, fria, calida, noche), halo, motas, velo (charco oscuro), suelo;
//                 y el acabado (grano y viñeta), que pone main.js
//   cristal.js    los materiales: cristal, panel, silueta, linea, orbe, lente, sombra, esmerilado, barrido, bucleBrillo
//   figuras.js    los iconos de línea de luz (icono, ICONOS) y cuatro objetos de modelo: moneda, casa, movil, caja
//   personas.js   la persona esquemática de cristal (persona, POSES, mezclaPose)
//   interfaz.js   la micro-interfaz: cabecera, burbuja, ondas, interruptor, deslizador, barra, boton, escribe, cursor
//   rotulos.js    texto, titulo, cifra, cuenta, etiqueta, flecha, nodo, anillo, barras, grafica
export * from './base.js';
export * from './camara.js';
export * from './luz.js';
export * from './cristal.js';
export * from './figuras.js';
export * from './personas.js';
export * from './interfaz.js';
export * from './rotulos.js';
