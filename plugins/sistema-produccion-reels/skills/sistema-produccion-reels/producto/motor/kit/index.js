// El kit para dibujar los vídeos: importa lo que necesites con `import * as k from "#kit"` (o por nombre).
// Qué hay y cómo se usa, con imágenes: guia/dibujar.md y guia/muestras.jpg (node motor/muestras.mjs la rehace).
export * from "./base.js";
export * from "./camara.js";
export * from "./luz.js";
export * from "./texturas.js";
export * from "./cielo.js";
export * from "./cuerpos.js";
export * from "./fuego.js";
export * from "./materiales.js";
export * from "./texto.js";
// Para temas de todos los días (añadido con el look «explicativo»: estilos/explicativo/GUIA.md):
export * from "./volumen.js";     // formas base con luz: pinta, bloque, bola, cilindro, caja, sombraSuelo, tonos
export * from "./escenario.js";   // sitios: ambiente, habitacion, mesa, bokeh, motas, vineta, velo, cámara 2D, capa
export * from "./personas.js";    // persona, cabeza, poses
export * from "./objetos.js";     // modelos de objeto: taza, lampara, planta, cajaCarton
export * from "./pantallas.js";   // movil, portatil, panel, lineasTexto, boton, barraProgreso, puntero
export * from "./cifras.js";      // cifra, cuenta, columnas, anillo, moneda, fichaDato
export * from "./flechas.js";     // camino, flecha, puntoEn, nodo
