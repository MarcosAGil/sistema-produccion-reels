// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look cel: UN plano mínimo que enseña cómo se usa el
// kit (papel, mancha de acuarela, una forma con el material cel, cómo llega, un efecto, un rótulo, una etiqueta y la
// cámara). No es de ningún tema: en cada vídeo se borra y se escriben sus planos con los segundos de su voz (GUIA.md).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).clave, v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr } (mira main.js). t llega EN DOSES (12 dibujos por
// segundo): lo que se mueve va a saltitos, como un dibujo animado. Todo sale de t; nada se guarda entre fotogramas.
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const PAL = K.PAL;
export const DURATION = v.duracion;
// el segundo de la palabra clave de la primera frase (si no se encuentra tal cual, medio segundo después de empezar)
const f1 = v.frase(1);
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };
const T = { clave: enClave(f1) };

// ============ EL PLANO: una cosa grande que llega botando, se presenta y la voz la marca ============
function cosa(g, lt, T0, t) {
  // 1. la cámara: todo plano empuja un poco (aquí un 12 %) y da un golpe de zoom en la palabra clave
  const c = K.golpe(K.deriva(lt, T0, K.cam(540, 990, 1.0), K.cam(540, 960, 1.12)), t, T.clave, 0.06);
  K.conCamara(c, () => {
    // 2. el fondo: la mancha de acuarela redonda detrás de lo importante (no hierve: está pintada en el papel)
    K.mancha(540, 1000, 400, { semilla: 3 });
    // 3. el suelo: hachuras bajo la cosa (crecen cuando la cosa baja)
    const b = K.bote(t, 0.25, 0.55, 220);
    K.sombraSuelo(540, 1300, 300 * (1 - b.y / 400), { semilla: 5 });
    // 4. la cosa: una forma base (P.*) con el material cel (relleno descuadrado, sombra en hachuras, brillo, tinta).
    //    Estira y aplasta con bote(); en un objeto de verdad, aquí va su silueta (mira objetos.js como modelo).
    const forma = K.mueve(K.P.alubia(0, -190, 400, 380), { x: 540, y: 1290 - b.y, sx: b.sx, sy: b.sy });
    K.pinta(forma, { relleno: PAL.rojo, sombra: true, brillo: true, semilla: 9 });
    // 5. una cara le da vida (opcional: cualquier cosa puede tener cara en este look)
    K.cara(540, 1110 - b.y, 120, { animo: t > T.clave ? 'feliz' : 'normal', mira: [0.3, -0.2] });
    // 6. el efecto de la llegada: chispas al tocar el suelo y en la palabra clave
    K.chispas(540, 1100, 260, t, 0.8, { n: 5, semilla: 2 });
    K.chispas(540, 1080, 300, t, T.clave, { n: 7, semilla: 4 });
  });
  // 7. encima, en la pantalla (no se mueve con la cámara): el rótulo salta letra a letra en la palabra clave, fuera
  //    de la franja de los subtítulos (y 318 a 482) y dentro de la zona útil (y 510 a 1440, x 60 a 950)
  K.rotulo(f1.clave || 'la clave', 540, 620, { tam: 130, color: PAL.amarillo, max: 820, t, t0: T.clave - 0.1 });
  // 8. una etiqueta de papel a lápiz rojo, como la hoja de un animador (número de plano, nota, unidad)
  K.etiqueta('nº 1', 190, 1380, { tam: 44, giro: -0.06 });
}

export const SHOTS = [
  { nombre: 'cosa', start: 0, end: DURATION + 1, dibuja: cosa },
];
