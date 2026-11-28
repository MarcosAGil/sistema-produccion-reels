// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA: dos planos mínimos que enseñan cómo se usa el kit
// (fondo, forma, texto, cámara, tiempos, azar) sobre cualquier guion. No son de ningún tema: en cada vídeo se borran y
// se escriben los suyos, con los segundos de su voz (mira la GUIA.md del look).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(3).t('palabra'), v.frase(1).palabras (cada una con su .inicio), v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr } (mira main.js). Todo sale de t; nada se guarda de un
// fotograma al siguiente.
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const L = K.LOOK;
export const DURATION = v.duracion;
const ANTES = 0.22;   // la imagen nueva llega 0,22 s antes que su palabra

// el segundo de la palabra clave de una frase (o, si no se encuentra tal cual, un poco después de que empiece)
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };
const f1 = v.frase(1), f2 = v.frases.length > 1 ? v.frase(2) : null;
export const T = { clave1: enClave(f1), corte: f2 ? f2.inicio - ANTES : DURATION + 1, clave2: f2 ? enClave(f2) : null };

// ============ PLANO 1: la cosa principal, grande y ya en marcha desde el fotograma 0 ============
// Una forma que llena media pantalla, un anillo de puntos que gira (con azar con semilla), un trazo que se dibuja
// hasta el rótulo y el rótulo, que salta en la palabra clave. La cámara empuja un poco todo el plano.
function cosa(g, lt, T0, t) {
  const c = K.deriva(lt, T0, K.cam(560, 1010, 0.92), K.cam(520, 960, 1.18));   // que se note: un 15 % o más
  K.fondo(g, { luz: { x: 540, y: 1000, r: 820, a: 0.08 } });
  const x = 520, y = 1000, r = 250 * (0.86 + 0.14 * K.curva.sale(K.avance(t, 0, 0.6))) * (1 + 0.04 * K.pulso(t, T.clave1, 0.4));
  K.conCamara(g, c, (g) => {
    K.forma(g, K.P.circulo(x, y, r), { relleno: K.mezcla(L.fondo2, L.tinta, 0.22), trazo: L.tinta, grosor: L.linea, sombra: 18 });
    K.forma(g, K.P.circulo(x, y, r * (0.45 + 0.08 * Math.sin(t * 3))), { relleno: K.mezcla(L.fondo, L.acento, 0.9 * K.avance(t, T.clave1, 0.3)), trazo: K.mezcla(L.tinta, L.acento, K.avance(t, T.clave1, 0.3)), grosor: L.linea * 0.7 });
    const az = K.azar(11);
    for (let i = 0; i < 9; i++) {
      const a = i * (Math.PI * 2 / 9) + t * 1.1 + az() * 0.3, rr = r * (1.28 + 0.12 * az());
      K.forma(g, K.P.circulo(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 16 + 20 * az()), { relleno: i % 3 ? L.tinta : L.acento, trazo: null });   // de 16 a 36 px
    }
    // el trazo que se dibuja hasta el rótulo (u de 0 a 1; largo: lo que mide más o menos el camino)
    K.forma(g, K.P.curva([[x + r * 0.7, y - r * 0.7], [x + r * 0.95, y - r * 1.0], [x + r * 0.75, y - r * 1.4]]), { trazo: L.tinta, grosor: L.linea * 0.6, u: K.avance(t, T.clave1 - 0.35, 0.4), largo: 260 });
  });
  // el rótulo, en la pantalla (no se escala con la cámara), junto al final del trazo; nunca en la franja de los
  // subtítulos (y 318-482): como poco en y 560
  const [rx, ry] = K.aPantalla(c, x + r * 0.75, y - r * 1.4 - 46);
  K.texto(g, f1.clave || 'la clave', Math.min(860, rx), Math.max(560, ry), { tam: 64, color: L.tinta, p: K.salta(t, T.clave1) });
  K.grano(g, t);
}

// ============ PLANO 2: otro sitio: una serie que llega de una en una y se une con una línea ============
function serie(g, lt, T0, t) {
  const c = K.deriva(lt, T0, K.cam(520, 1020, 1.08), K.cam(560, 980, 0.92));   // se aleja por la serie (sin cortarla: x < 950)
  // otro sitio, otro fondo: se nota el corte desde el primer fotograma
  K.fondo(g, { arriba: K.mezcla(L.fondo2, L.acento, 0.35), abajo: K.mezcla(L.fondo, L.acento, 0.18), luz: { x: 540, y: 980, r: 900, color: L.acento, a: 0.08 + 0.1 * K.pulso(t, T.clave2 ?? 0, 0.5) } });
  // el primero ya está entero en el corte (el primer fotograma de un plano enseña lo que es); los otros llegan después
  const t0 = T.corte - 0.42, xs = [270, 540, 810];
  K.conCamara(g, c, (g) => {
    xs.forEach((x, i) => {
      const p = K.salta(t, K.escalon(t0, i, 0.3)), y = 1000 + K.flota(t, 22, 0.7, i * 1.3);
      const enc = i === 2 && T.clave2 != null ? K.avance(t, T.clave2, 0.3) : 0;
      if (p > 0) K.forma(g, K.P.rect(x - 100 * p, y - 160 * p, 200 * p, 320 * p), { relleno: K.mezcla(K.mezcla(L.fondo2, L.tinta, 0.2), L.acento, 0.8 * enc), trazo: K.mezcla(L.tinta, L.acento, enc), sombra: 14 });
    });
    K.forma(g, K.P.poligono([[270, 1200], [540, 1200], [810, 1200]], false), { trazo: L.apagado, grosor: L.linea * 0.5, u: K.avance(t, T.corte + 0.4, 0.8), largo: 580 });
    // lo que viaja: un punto que va y viene por la línea en cuanto está dibujada
    const ida = K.curva.seno((lt - 1.2) / 1.4 % 2 > 1 ? 2 - ((lt - 1.2) / 1.4 % 2) : (lt - 1.2) / 1.4 % 2);
    if (lt > 1.2) K.forma(g, K.P.circulo(K.lerp(270, 810, ida), 1200, 22 * K.salta(t, T.corte + 1.2)), { relleno: L.acento, trazo: null });
  });
  K.texto(g, f2 ? (f2.clave || '') : '', 540, 640, { tam: 60, color: L.tinta, p: T.clave2 != null ? K.salta(t, T.clave2) : 0 });
  K.grano(g, t);
}

export const SHOTS = [
  { nombre: 'cosa', start: 0, end: T.corte, dibuja: cosa },
  ...(f2 ? [{ nombre: 'serie', start: T.corte, end: DURATION + 1, dibuja: serie }] : []),
];
