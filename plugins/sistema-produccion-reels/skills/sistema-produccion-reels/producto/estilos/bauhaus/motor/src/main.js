// main.js: el montaje del look bauhaus. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando la letra está cargada y la prensa preparada
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr, trTinta }:
//   dibuja   pinta el fotograma en g (ya con el papel): lt, el segundo dentro del plano; T, lo que dura; t, el del vídeo
//   tr       cómo se pasa AL SIGUIENTE:
//              sin tr (o 'corte')  corte seco (lo normal en este look)
//              'sigue'             el mismo sitio partido en dos (sin cambio)
//              'cascada'           columnas de un módulo bajan una tras otra y tapan la pantalla de una tinta
//                                  (trTinta: 'azul' por defecto) en los últimos 0,25 s, y se van por abajo en los
//                                  primeros 0,25 s del siguiente. Es la transición del look.
// Después del plano (y de la transición) pasa la prensa (prensa.js): dientes en los cantos, papel, tinta desigual, grano.
import { SHOTS, DURATION } from './shots.js';
import { aPaso } from './base.js';
import { papel, acabado, preparaPrensa } from './prensa.js';
import { cortina } from './rejilla.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d', { willReadFrequently: true });
const hud = document.getElementById('hud');
const CORTINA = 0.25;
const qs = new URLSearchParams(location.search);
const sinPrensa = qs.has('sinprensa');

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]); c.letterSpacing = '0px';
  papel(c);
}
function dibujaPlano(c, i, t) {
  const s = SHOTS[i];
  limpia(c);
  c.save();
  s.dibuja(c, t - s.start, s.end - s.start, t);
  c.restore();
}

window.renderAt = (t0) => {
  const t = aPaso(t0);
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const s = SHOTS[i], ant = i > 0 ? SHOTS[i - 1] : null, lt = t - s.start;
  dibujaPlano(g, i, t);
  if (s.tr === 'cascada' && i < SHOTS.length - 1 && t > s.end - CORTINA) cortina(g, (t - (s.end - CORTINA)) / CORTINA, s.trTinta || 'azul');
  if (ant && ant.tr === 'cascada' && lt < CORTINA) cortina(g, 1 + lt / CORTINA, ant.trTinta || 'azul');
  if (!sinPrensa) acabado(g, t);
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${s.nombre || ''}`;
  return i;
};

// La letra: Poppins (OFL, fonts/OFL-poppins.txt), 700 para lo grande y 400 para las versalitas.
const letra = [['700', './fonts/poppins-700.ttf'], ['400', './fonts/poppins-400.woff2']]
  .map(([w, u]) => new FontFace('Poppins', `url(${u})`, { weight: w }).load().then((f) => document.fonts.add(f)));
window.ready = Promise.all(letra).then(() => document.fonts.ready).then(() => { preparaPrensa(); return true; });

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
