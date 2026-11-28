// Los planos del vídeo: reescribe este archivo entero para cada vídeo (mira estilos/monigotes/GUIA.md).
// Cada plano: SHOTS.push({ nombre, start, end, tr, draw(ctx, lt, t) { ... } })
//   start, end  en segundos de la voz: palabra('caja') da cuándo se dice, frase(2).inicio cuándo empieza la frase 2
//   tr          cómo se sale de él: 'cut' (corte), 'whip' (barrido), 'zoom', 'iris' o 'sigue' (el mismo sitio)
//   draw        dibuja el fotograma: lt es el segundo dentro del plano, t el del vídeo. Todo sale de lt y t.
// Las piezas: sitios.js (sitios con luz), gente.js (persona, caras, poses), cosas.js (objetos comunes), formas.js
// (bloque, cilindro, bola, pinta: para hacer lo que no hay), interfaz.js (pantallas), esquemas.js (pasos, recorrido,
// tarta, lupa, pictograma), efectos.js (signos, cifras, rótulos, golpes) y camara.js (camara, golpes, palabra).

const SHOTS = [];
// cuánto dura la voz (el último plano llega hasta aquí)
const FIN_VOZ = (typeof WORDS !== 'undefined' && WORDS.length ? WORDS[WORDS.length - 1].e : 4) + .4;

// Un plano de muestra: cámbialo por los del vídeo. Enseña las cuatro capas de cualquier plano de este look:
// 1. la cámara en marcha, 2. un sitio con luz, 3. alguien que actúa y cambia de cara en una palabra, 4. una cosa hecha
// con las formas base y un efecto que subraya el momento.
SHOTS.push({ nombre: 'muestra', start: 0, end: FIN_VOZ, tr: 'cut', draw(ctx, lt, t) {
  const tA = Math.min(1.4, FIN_VOZ * .35);          // el momento del cambio (en un vídeo: palabra('la-palabra'))
  // 1. la cámara: se acerca despacio y da un empujón en el momento
  const cam = camara(lt, [[0, { x: 570, y: 1010, z: 1.15 }], [FIN_VOZ, { x: 545, y: 960, z: 1.02 }]]);
  cam.z += empujon(t, tA, .06);
  // 2. el sitio, un poco por detrás (paralaje): habitacion con ventana y su luz en el suelo
  applyCam(ctx, cam, .9);
  const { base } = habitacion(ctx, t, { pared: PARED.menta, suelo: 'madera', ventana: [470, 300, 380, 440] });
  drawPlanta(ctx, 980, base + 40, 1, t);
  // 3. la cosa: un bloque (podría ser una nevera, un servidor, un buzón) con lo de delante dibujado a mano
  applyCam(ctx, cam, 1);
  const bx = 740, by = base + 360;
  bloque(ctx, bx, by, 290, 470, { col: '#f08a3a', frente: (c, x0, top, w, h) => {
    rrect(c, x0 + w * .15, top + h * .12, w * .7, h * .3, 10); fillStroke(c, '#bfe6fa', 5);
    circle(c, x0 + w * .5, top + h * .65, w * .12); fillStroke(c, aparece(t, tA) > .5 ? '#5fd07a' : '#e6e0d6', 5);
  } });
  halo(ctx, bx, by - 470 * .35, 320, aparece(t, tA) * .8);
  // 4. la persona: la señala y cambia de cara en el momento; el signo sale de su cabeza
  const o = { x: 390, y: base + 470, s: 880 };
  persona(ctx, REPARTO.tu, Object.assign(o, { pose: mezclaPose(POSES.quieto, POSES.senala, tramo(t, tA - .3, tA)), cara: t < tA ? 'dudoso' : 'sorpresa' }));
  const [hx, hy] = cabeza(o);
  signo(ctx, hx + 40, hy - 260, t, tA, tA + 1.6, '!');
} });
