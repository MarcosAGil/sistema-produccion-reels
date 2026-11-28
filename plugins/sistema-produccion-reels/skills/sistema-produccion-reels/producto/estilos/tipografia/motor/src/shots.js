// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look tipografia: dos planos mínimos y comentados
// que enseñan cómo se usa el kit con cualquier guion (la palabra clave de cada frase hecha imagen). No es de ningún
// tema: en cada vídeo se borra y se escriben sus planos, uno por idea, con los segundos de su voz (GUIA.md del look).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).palabras, v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr } (mira main.js). Todo sale de t.
// Lo que enseña, además del contrato:
//   - el gancho: la palabra clave ya está en el primer fotograma, en contorno, y se LLENA cuando se dice (llenado);
//     así el primer fotograma dice de qué va aunque la palabra llegue tarde en la frase;
//   - nunca un rato vacío: mientras se dicen las palabras de relleno, algo crece (un filete, la cámara a golpes).
import * as K from './kit.js';
import { v } from '/escena/voz.js';

K.ponSenal('rojo');          // UN color de señal por vídeo: 'rojo', 'naranja', 'azul' o 'verde' (o un '#hex')
export const DURATION = v.duracion;

// los segundos salen de la voz: la palabra clave de cada frase (o, si no se encuentra tal cual, un poco después)
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.4; } };
const f1 = v.frase(1), f2 = v.frases.length > 1 ? v.frase(2) : null;
const T = { c1: Math.max(0.35, enClave(f1)), c2: f2 ? enClave(f2) : null, corte: f2 ? f2.inicio - 0.2 : DURATION + 1 };

// ============ 1. LA CLAVE DE LA FRASE 1 ============
function clave1(g, lt, T0, t) {
  // la cámara: deriva lineal lenta (de 1,00 a 1,04) y un golpe que se acerca un poco al decir la clave
  const c = K.saltos(t, [[0, K.cam(540, 980, 1)], [T.c1, K.cam(540, 960, 1.05)]], 0.42, 1 + 0.04 * K.lineal(lt / T0));
  K.papel(g);
  K.conCamara(g, c, (g) => {
    K.rejilla(g, { u: K.recto(t, 0, 0.9) });                        // las guías de columna crecen desde el fotograma 0
    // la palabra clave, a 6 columnas y con tope de alto (nunca se mete en las marcas ni baja de la zona útil): ya está
    // en el fotograma 0 en contorno y se llena de abajo arriba aterrizando en su palabra
    K.llenado(g, f1.clave || 'clave', K.col(0), 1000, { ancho: K.cols(6), altoMax: 380, k: K.golpe(t, T.c1, 0.4) });
    // lo que no es letra: un bloque en señal (lo único en señal del plano) y un suelo que crece lineal
    K.bloque(g, K.col(0), 1060, K.cols(2), 48, { u: K.golpe(t, T.c1), color: 'senal' });
    K.suelo(g, K.col(2) + 24, K.col(6), 1084, { u: K.recto(t, 0, Math.max(0.6, T0)) });
  });
  // encima, fuera de la cámara: la frase entera como nota y las marcas técnicas (un solo contador: el del plano)
  K.nota(g, f1.texto.slice(0, 38), K.col(0), 1240, { u: K.avance(t, 0.1, 0.5), ancho: K.cols(4) });
  K.marcas(g, { t, izq: f2 ? '01 / 02' : '01 / 01' });
}

// ============ 2. LA CLAVE DE LA FRASE 2 ============
function clave2(g, lt, T0, t) {
  const c = K.saltos(t, [[0, K.cam(540, 960, 1)], [T.c2, K.cam(540, 990, 1.06)]], 0.42, 1 + 0.03 * K.lineal(lt / T0));
  K.papel(g);
  K.conCamara(g, c, (g) => {
    K.rejilla(g, { u: 1 });
    // la clave de la frase 2 está desde el corte, en contorno, a 5 columnas (contraste con la nota pequeña)
    K.llenado(g, f2.clave || '', K.col(0), 900, { ancho: K.cols(5), altoMax: 320, k: K.golpe(t, T.c2, 0.4) });
    // mientras llega la clave: un filete que crece lineal de la primera palabra a la clave (nunca un rato vacío)
    K.filete(g, K.col(0), 960, K.col(6), 960, { u: K.recto(t, f2.inicio, Math.max(0.3, T.c2 - f2.inicio)), grosor: 6 });
    K.bloque(g, K.col(0), 1000, K.cols(1), 140, { u: K.golpe(t, T.c2), color: 'senal', desde: 'arriba' });
  });
  K.nota(g, f2.texto.slice(0, 38), K.col(1) + 24, 1120, { u: K.avance(t, f2.inicio, 0.5), ancho: K.cols(4) });
  K.marcas(g, { t, izq: '02 / 02' });
}

export const SHOTS = f2
  ? [{ nombre: 'clave1', start: 0, end: T.corte, dibuja: clave1, tr: 'cuchilla' }, { nombre: 'clave2', start: T.corte, end: DURATION + 1, dibuja: clave2 }]
  : [{ nombre: 'clave1', start: 0, end: DURATION + 1, dibuja: clave1 }];
