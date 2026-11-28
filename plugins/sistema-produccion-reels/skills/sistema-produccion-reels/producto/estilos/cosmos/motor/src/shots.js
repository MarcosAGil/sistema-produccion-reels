// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look cosmos: UN plano mínimo que enseña cómo se usa
// el kit sobre cualquier guion (el sitio, una cosa grande con el material del look que llega deslizando, una píldora
// en la palabra clave de la frase 1 y la etiqueta héroe con su latido en la de la frase 2). No es de ningún tema: en
// cada vídeo se borra y se escriben sus planos, con los segundos de su voz (mira estilos/cosmos/GUIA.md, apartados 3 a 5).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(3).t('palabra'), v.frase(1).palabras (cada una con su .inicio), v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr, acabado } (mira main.js). La viñeta y el grano los pone
// main.js encima de todo plano: aquí no se dibujan. Todo sale de t; nada se guarda de un fotograma al siguiente.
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
  // 1. la cámara: deriva lenta y un empuje del 12 %; en el remate, el latido (escala 1,035 y vuelve)
  let c = K.deriva(lt, T0, K.cam(540, 990, 0.96), K.cam(540, 950, 1.08));
  if (T.clave2 != null) c = K.conLatido(c, K.latido(t, T.clave2));

  // 2. el sitio, en la pantalla con la cámara (las capas lejanas se mueven menos). espacio, horizonte o interior.
  K.espacio(g, t, { c, brillo: { x: 540, y: 960, r: 640, color: L.violeta, a: 0.55 } });

  // 3. la cosa principal, dentro de la cámara: llena media pantalla y ya está en el fotograma 0 (llega en 0,34 s con
  //    su rebote). Aquí una mancha cualquiera con el material del look; en un vídeo, lo que diga la voz, hecho con los
  //    cuerpos base (esfera, caja, cilindro...), con cuerpo() sobre una silueta propia, o con la persona.
  const x = 540, y = 960 + K.flota(t, 12, 0.35);
  K.conCamara(g, c, (g) => {
    K.entrando(g, K.llega(t, 0), { lado: -1, x, y }, (g) => {
      K.cuerpo(g, K.P.mancha(x, y, 300, 6, 0.12), L.azul, { tam: 600, halo: 0.5, caja: [x - 300, y - 300, 600, 600] });
    });
    K.estallido(g, x, y, 420, t, T.clave2 ?? -9);
  });

  // 4. lo de encima, en la pantalla (no se escala con la cámara), junto a lo que nombra y dentro de la zona útil
  //    (y 330-1270; los subtítulos van abajo, en y 1300-1420): una píldora en la clave de la frase 1...
  const [px, py] = K.aPantalla(c, x + 250, y - 250);
  K.pildora(g, f1.clave || 'la clave', Math.min(px, 600), py, { color: L.rosa, tam: 48, p: K.salta(t, T.clave1 - 0.1) });
  //    ...y la etiqueta héroe del remate, una sola por vídeo, en la clave de la frase 2
  if (f2) K.heroe(g, f2.clave || '', 540, 430, { tam: 62, p: K.salta(t, T.clave2 - 0.05, 0.32) });
}

export const SHOTS = [
  { nombre: 'plano', start: 0, end: DURATION + 1, dibuja: plano },
];
