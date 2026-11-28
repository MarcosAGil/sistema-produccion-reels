// piezas.js: el kit del look ciencia entero, en un solo import. Ilustración vectorial plana: fondos de degradado,
// formas planas con su lado de sombra y su borde de luz, brillos, cosas con cara, rótulos que saltan en su palabra,
// lupas que amplían, cifras que corren y movimiento suave en todo momento. Todo es SVG y se construye de cero en cada
// fotograma a partir del segundo que se pide: un fotograma nunca depende del anterior.
//
// Lleva código con licencia MIT (estilos/ciencia/LICENCIA-science-shorts-studio.txt).
//
// Un plano de shots.js lo usa así:
//   import * as F from './piezas.js';
//   dibuja(lt, T, t) {                                   // lt: segundo dentro del plano; T: lo que dura; t: el del vídeo
//     const c = F.deriva(lt, T, [540, 900, 1.0], [540, 860, 1.1]);       // la cámara: [x, y, zoom] de un extremo al otro
//     return F.cuadro(c, () => [F.colinas(1380), F.nube(540, 760, 1.4, { cara: true, t })],   // el mundo (con la cámara)
//                        () => [F.cartel('500 t', 540, 300, { p: F.salta(t, v.t('toneladas')) })], // encima (pantalla)
//                        F.FONDOS.cielo);                                                       // el fondo
//   }
//
// Los archivos, por ingrediente (mira GUIA.md, «Las piezas»):
export * from './formas.js';      // elementos SVG, grupos, colocar, caminos de las formas base (P)
export * from './tiempo.js';      // curvas, avance, salta, flota, pulso, azar con semilla
export * from './paleta.js';      // PAL, FONDOS, tono, mezcla, degradado, fondo
export * from './materiales.js';  // mancha (el relleno del look), circulo, caja, vidrio, volumen, transforma
export * from './luz.js';         // brillo, rayos, sombra, foco, puntos, estrellas, desenfoque, suelo (con textura), grano
export * from './decorado.js';    // pared, ventanal, cuadroPared, liquido
export * from './texto.js';       // titulo, rotulo, pastilla, cartel, bocadillo, texto (mono), teclea, miles, altoTitulo
export * from './senales.js';     // flecha, cota, lupa, marca, chispas, fantasma
export * from './caras.js';       // cara (con disco), conCara
export * from './personas.js';    // persona (con apunta), busto, mano, enPersona
export * from './paisaje.js';     // nube, sol, gota, colinas, arbol, casa
export * from './objetos.js';     // mesa, moneda (tumbada), monedas, bombilla, planta, tabla, mueble, silla
export * from './aparatos.js';    // movil, portatil, tecla, teclado, teclasDe
export * from './interfaz.js';    // ventana, consola, boton, lineas, cursor, progreso, aviso, interruptor, carpeta, foto
export * from './cifras.js';      // contador, barras, anillo, iconos
export * from './procesos.js';    // camino, puntoEn, paso, enlace, engranaje, vuela
export * from './medir.js';       // balanza, cubo, regla, cronometro
export * from './camara.js';      // cam, deriva, entre, sacude, aPantalla, cuadro, transiciones
