// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look aurora: UN plano mínimo que enseña cómo se usa
// el kit sobre cualquier guion (la luz, una tarjeta de cristal que entra subiendo, un icono que se dibuja, el titular
// en la palabra clave y una pastilla). No es de ningún tema: en cada vídeo se borra y se escriben sus planos, con los
// segundos de su voz (mira estilos/aurora/GUIA.md, apartados 3 a 5).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(3).t('palabra'), v.frase(1).palabras (cada una con su .inicio), v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr } (mira main.js). El grano y la viñeta los pone main.js
// encima de todo plano: aquí no se dibujan. Todo sale de t; nada se guarda de un fotograma al siguiente.
import * as K from './kit.js';
import { v } from '/escena/voz.js';

export const DURATION = v.duracion;

// el segundo de la palabra clave de una frase (o, si no se encuentra tal cual, un poco después de que empiece)
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };
const f1 = v.frase(1), f2 = v.frases.length > 1 ? v.frase(2) : null;
const T = { clave1: enClave(f1), clave2: f2 ? enClave(f2) : null };

// ============ EL PLANO: la luz, una cosa de cristal grande y los rótulos ============
function plano(g, lt, T0, t) {
  // 1. la cámara: empuja un 15 % en seno (lenta: el look no tiene golpes; menos de un 15 % el detector de revisar.mjs
  //    lo cuenta como quieto). Con lt y T0 empieza de cero en cada plano; si el plano sigue a otro con tr 'sigue',
  //    usa t y DURATION (o los segundos del sitio entero), o la cámara saltará en el corte.
  const c = K.deriva(lt, T0, K.cam(540, 990, 0.94), K.cam(540, 960, 1.1));

  // 2. la luz, en la pantalla: la aurora con su semilla (cada plano de un vídeo, otra) y un foco detrás de la cosa.
  //    deriva: la luz se mueve un poco con la cámara (parallax). Paletas: 'aurora', 'fria', 'calida', 'noche'.
  K.aurora(g, t, { semilla: 1, foco: { x: 540, y: 1000, r: 420, i: 0.6 }, deriva: { x: c.x - 540, y: c.y - 960 } });

  // 3. la cosa principal, dentro de la cámara: una tarjeta de cristal que entra subiendo (aparece) y flota. Dentro,
  //    la cabecera y un icono de línea de luz que se dibuja. En un vídeo es lo que diga la voz: una persona, un objeto
  //    (silueta con formas base), una pantalla, una cifra... Llena media pantalla y se mueve desde el fotograma 0.
  K.conCamara(g, c, (g) => {
    K.suelo(g, 540, 1350, 820, { p: K.aparece(t, 0.2).a });     // el suelo de luz: usa el tercio de abajo (hasta y 1440)
    K.panel(g, 110, 720 + K.flota(t, 8), 840, 560, {
      p: K.llegaDesde(t, 0, 0.9), inclina: -0.3, brillo: K.bucleBrillo(t, 2.4, 1.2),   // entra desde abajo; un destello cruza cada 2,4 s
      contenido: (g, caja) => {
        K.cabecera(g, caja, 'Idea', { dato: 'ahora', p: K.aparece(t, 0.2) });
        K.icono(g, 'bombilla', caja[0] + caja[2] / 2, caja[1] + 330, 230, { grosor: 11, brillo: 22, u: K.avance(t, 0.3, 1.2) });
      },
    });
  });

  // 4. lo de encima, en la pantalla (no se escala con la cámara), fuera de la franja de subtítulos (y 318-482) y
  //    dentro de la zona útil: el titular llega palabra a palabra en la clave de la frase 1...
  K.titulo(g, f1.clave || 'la clave', 540, 600, { tam: 110, max: 840, t, t0: T.clave1 - 0.25 });
  //    ...y la clave de la frase 2 entra como pastilla de cristal debajo de la cosa, y se enciende
  if (f2) K.etiqueta(g, f2.clave || '', 540, 1385, { p: K.aparece(t, T.clave2 - 0.25), activo: K.avance(t, T.clave2, 0.6) });
}

export const SHOTS = [
  { nombre: 'plano', start: 0, end: DURATION + 1, dibuja: plano },
];
