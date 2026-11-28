// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look acuarela: UN plano mínimo que enseña cómo se usa
// el kit sobre cualquier guion (el papel, un sitio en dos lavados, una cosa pintada capa a capa, su nota con guía de
// pluma, una medida y la cámara). No es de ningún tema: en cada vídeo se borra y se escriben sus planos con los
// segundos de su voz (GUIA.md del look, apartados 2 y 5).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).inicio, v.frase(1).clave, v.frases, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr } (mira main.js). Todo sale de t; nada se guarda de un
// fotograma al siguiente. Un segundo plano se añade así:
//   { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro }   y en el de antes   tr: 'barrido' (o 'niebla')
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const L = K.LOOK, P = L.pig;
export const DURATION = v.duracion;
const ANTES = 0.22;   // la imagen nueva llega 0,22 s antes que su palabra

// el segundo de la palabra clave de una frase (o, si no se encuentra tal cual, un poco después de que empiece)
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };
const f1 = v.frase(1), f2 = v.frases.length > 1 ? v.frase(2) : null;
export const T = { clave1: enClave(f1), clave2: f2 ? enClave(f2) : null };

// La paleta de ESTE vídeo: de 3 a 5 pigmentos de LOOK.pig, más la tinta y el acento (que es para una sola cosa).
const PALETA = { cielo: P.azul, suelo: P.ocre, cosa: P.turquesa };

// ============ EL PLANO: la cosa principal, grande, que se pinta sola desde el fotograma 0 ============
function cosa(g, lt, T0, t) {
  // 1. el papel (siempre lo primero) y la cámara: se acerca un 35 % sin frenar al final (nunca se queda quieta)
  K.papel(g);
  const c = K.vaiven(lt, T0, K.cam(560, 1030, 0.92), K.cam(520, 980, 1.25));
  const x = 540, y = 1010, r = 270;
  K.conCamara(g, c, (g) => {
    // 2. el sitio: cielo y suelo en dos lavados; ya está pintado en el fotograma 0 (u: avance desde -0,6)
    K.horizonte(g, { y: 1270, cielo: PALETA.cielo, suelo: PALETA.suelo, u: K.avance(t, -0.6, 1.2) });
    // la mancha de su color que se extiende detrás durante todo el plano (lo que sigue pasando cuando la cosa ya está)
    K.florece(g, x, y - 40, r * 1.9, { color: PALETA.cosa, alfa: 0.22, u: K.tramo(t, -0.3, T0) });
    K.sombra(g, x + 30, 1290, r * 1.7, { u: K.avance(t, 0, 0.8) });
    // 3. la cosa: una lista de capas en el orden en que se pintan (lápiz, aguada con su luz, sombra del mismo pigmento
    //    más cargado, un detalle de pincel). Para un objeto nuevo se cambian las formas, nunca el orden.
    const u = K.avance(t, -0.35, 1.9);   // ya ha empezado en el fotograma 0: el primer fotograma enseña algo
    K.pinta(g, [
      { tipo: 'lapiz', pts: K.F.circulo(x, y, r * 1.02, 40), cerrado: true },
      { tipo: 'mancha', pts: K.F.circulo(x, y, r), color: PALETA.cosa, alfa: 0.55, luz: [x - r * 0.4, y - r * 0.45, r * 0.95], desde: [x - r * 0.3, y - r * 0.3] },
      { tipo: 'mancha', pts: K.F.creciente(x, y, r, 0.8, 0.5), color: K.carga(PALETA.cosa, 0.3), alfa: 0.4 },
      { tipo: 'trazo', pts: [2.75, 2.2, 1.6, 1.0, 0.55].map((a) => [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8]), color: K.carga(PALETA.cosa, 0.4), ancho: 30, perfil: 'punta' },
    ], u, { semilla: 3 });
    // 4. el acento: una sola cosa en bermellón, cuando la voz la marca
    K.salpica(g, x + r * 0.55, y - r * 0.75, 50, { color: L.acento, u: K.avance(t, T.clave1, 0.5), n: 7 });
  });
  // 5. lo de encima va en la pantalla (no se escala con la cámara), en la zona útil y fuera de la franja de subtítulos
  //    (y 318-482). La guía de la nota llega a la cosa en su palabra.
  K.medida(g, 'nota 01', 90, 600, { u: K.avance(t, 0.2, 0.6) });
  const [ax, ay] = K.aPantalla(c, x + r * 0.62, y - r * 0.66);
  K.etiqueta(g, f1.clave || 'la clave', 130, 720, [ax, ay], { u: K.avance(t, T.clave1 - ANTES, 0.9), tam: 76 });
  if (T.clave2 != null) K.etiqueta(g, f2.clave || '', 930, 1420, K.aPantalla(c, x + r * 0.5, y + r * 0.8), { u: K.avance(t, T.clave2 - ANTES, 0.9), tam: 68, alinea: 'right' });
}

export const SHOTS = [
  { nombre: 'cosa', start: 0, end: DURATION + 1, dibuja: cosa },
];
