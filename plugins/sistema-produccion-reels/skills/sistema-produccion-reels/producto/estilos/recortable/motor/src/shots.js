// shots.js: LOS PLANOS DE ESTE VÍDEO. Es lo único que se reescribe en cada vídeo (mira estilos/recortable/GUIA.md).
// Este plano de partida es neutro: enseña cómo se monta un cuadro de recortable con el kit, sin ningún tema. Bórralo
// y escribe los tuyos.
//
// Cada plano es { nombre, start, end, dibuja(lt, T, t), tr, foco } (mira main.js):
//   - los planos van seguidos: el end de uno es el start del siguiente; el primero empieza en 0
//   - dibuja pinta con las piezas de K, de atrás adelante: pared, suelo, lo grande, lo que actúa, los textos, la vida
//   - todo sale de lt / t (y del paso K.E.TT): nada se guarda de un fotograma al siguiente
//   - tr: cómo se pasa al siguiente ('cut', 'sigue', 'rasgado', 'ventana', 'deslizar')
import * as K from './kit.js';

// La voz (en un proyecto la sirve la carpeta en /escena/voz.js): v.t('palabra'), v.frase(1).t('palabra'),
// v.frase(2).corte, v.duracion. Sin voz (abriendo la plantilla sola), los segundos son de mentira.
let v = null;
try { ({ v } = await import('/escena/voz.js')); if (!v.duracion) v = null; } catch (e) { v = null; }
export const DURATION = v ? v.duracion + 0.4 : 5;
const T = {
  llega: 0.3,                                              // en un vídeo: v.t('palabra') - 0.06
  rotulo: v ? Math.max(0.5, v.frase(1).inicio + 0.6) : 1.2,
  palabra: v ? (v.frase(1).clave || v.frase(1).palabras[0].texto) : 'idea',
};

// ============ PLANO 01: un sitio de papel con su protagonista, un rótulo y tres detalles de vida ============
function muestra(lt, Td, t) {
  // 1. la cámara: siempre en marcha, poco (empuja de z 1 a 1,06 en todo el plano)
  const c = K.deriva(lt, Td, [540, 980, 1.0], [548, 950, 1.06]);
  K.ponCamara(c, 0.5);                                     // el fondo se mueve la mitad (paralaje)
  // 2. la pared (un color por plano, con su estampado) y el suelo (una tira rasgada)
  K.pared(K.PAL.menta, [K.patron.rayas('rgba(255,255,255,0.22)', 26, 70), K.patron.lunares('rgba(63,159,154,0.18)', 5, 70)]);
  K.cable(-40, 430, 700, 470, 3);                          // vida 1: pájaros en un cable
  K.ponCamara(c, 1);
  K.suelo(1180, K.PAL.madera, K.patron.veta('rgba(120,60,20,0.18)'));
  // 3. lo grande y lo que actúa: el protagonista salta en T.llega y reacciona
  K.planta(860, 1060, 1.1, K.PAL.azul, 'planta');          // vida 2: una planta
  K.sombraSuelo(520, 1196, 230);
  K.chispa(520, 900, 230, { s: K.aparece(T.llega, 0.3), animo: lt < T.rotulo ? 'asombro' : 'feliz', rayos: 9 });
  // 4. el texto va en papel: una etiqueta con cinta que salta y se escribe
  K.etiqueta(T.palabra, 540, 470, 84, { s: K.aparece(T.rotulo), frac: K.avance(T.rotulo + 0.1, 0.5), rot: -0.04 });
  K.brillos(520, 900, 300, 5, 'muestra');                  // vida 3: destellos alrededor de lo que acaba de llegar
  K.sinCamara();                                           // lo fijo en la pantalla va después de quitar la cámara
}

export const SHOTS = [
  { nombre: 'muestra', start: 0, end: DURATION + 1, dibuja: muestra },
];
