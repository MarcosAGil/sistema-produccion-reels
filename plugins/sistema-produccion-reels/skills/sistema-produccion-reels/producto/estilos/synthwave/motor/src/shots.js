// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look synthwave: UN plano mínimo que enseña cómo se
// usa el kit sobre cualquier guion (el sitio, una cosa de alambre, un titular cromado y un letrero de neón que salen en
// sus palabras). No es de ningún tema: en cada vídeo se borra y se escriben sus planos, con los segundos de su voz
// (mira estilos/synthwave/GUIA.md, apartados 3 a 5).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(3).t('palabra'), v.frase(1).palabras (cada una con su .inicio), v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr, cinta, osd } (mira main.js). El acabado de cinta VHS y
// el letrero de la cinta los pone main.js encima de todo plano: aquí no se dibujan. Todo sale de t.
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const L = K.LOOK;
export const DURATION = v.duracion;

// el segundo de la palabra clave de una frase (o, si no se encuentra tal cual, un poco después de que empiece)
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };
const f1 = v.frase(1), f2 = v.frases.length > 1 ? v.frase(2) : null;
const T = { clave1: enClave(f1), clave2: f2 ? enClave(f2) : null };

// ============ EL PLANO: el sitio del look y una cosa grande en él ============
function plano(g, lt, T0, t) {
  // 1. el fondo, en la pantalla: cielo, sol rayado, montañas de alambre y la rejilla que corre hacia la cámara.
  //    yH es el horizonte: alto (900-1000) si la cosa va en el suelo; bajo (1150-1250) si va en el cielo.
  K.horizonte(g, t, { yH: 1180, sol: { x: 540, y: 1000, r: 300 } });

  // 2. la cosa principal, dentro de la cámara (empuja un 15 % todo el plano). Aquí una caja de cristal con aristas de
  //    neón que gira despacio: en un vídeo es lo que diga la voz, hecho con los sólidos (caja, cilindro, esfera,
  //    prisma), con silueta() o con la persona. Llena media pantalla y se mueve desde el fotograma 0.
  const c = K.deriva(lt, T0, K.cam(540, 990, 0.95), K.cam(540, 960, 1.1));
  K.conCamara(g, c, (g) => {
    const vis = K.vista({ x: 540, y: 1010 + K.flota(t, 14, 0.5), escala: 150, giroY: 0.5 + t * 0.35, giroX: 0.38 });
    K.caja(g, vis, { an: 2.3, al: 2.3, fo: 2.3 }, { color: L.cian, u: K.avance(t, 0, 0.9) });   // las aristas se dibujan al empezar
  });

  // 3. lo de encima, en la pantalla (no se escala con la cámara), fuera de la franja de subtítulos (y 318-482) y
  //    dentro de la zona útil: el titular cromado cae en la palabra clave de la frase 1 y lo barre su destello...
  K.titular(g, (f1.clave || 'la clave').toUpperCase(), 540, 640, { tam: 150, max: 860, p: K.avance(t, T.clave1 - 0.1, 0.45), brillo: K.avance(t, T.clave1 + 0.35, 0.9) });
  //    ...y la clave de la frase 2 se enciende como un letrero de neón, debajo de la cosa
  if (f2) K.letrero(g, f2.clave || '', 540, 1330, { tam: 130, u: K.avance(t, T.clave2 - 0.15, 0.7) });
}

export const SHOTS = [
  { nombre: 'plano', start: 0, end: DURATION + 1, dibuja: plano },
];
