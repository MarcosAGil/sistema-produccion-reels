// main.js: el render de la escena neón. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando la letra está cargada
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr }:
//   dibuja   pinta el fotograma en g (ya limpio, casi negro): lt, el segundo dentro del plano; T, lo que dura; t, el del vídeo
//   tr       cómo se pasa AL SIGUIENTE: sin tr (o 'cut'), corte; 'sigue', sin cambio; 'fundido', 0,3 s;
//            'apagon': el plano de antes se apaga de golpe (0,08 s de resto) y el nuevo arranca en negro (0,12 s)
// Después de cada plano, main.js pone SIEMPRE la luz (luz.js, posproceso): halo, pared iluminada, reflejo en el suelo
// si el plano lo pidió, lluvia, viñeta y grano.
import { SHOTS, DURATION } from './shots.js';
import { LOOK, aPaso, suave } from './base.js';
import { empieza, posproceso } from './luz.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas');
aparte.width = lienzo.width; aparte.height = lienzo.height;
const hud = document.getElementById('hud');
const FUNDIDO = 0.3, APAGON = 0.12;

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]);
  c.fillStyle = LOOK.fondo; c.fillRect(0, 0, lienzo.width, lienzo.height);
}
function dibujaPlano(c, i, t) {
  const s = SHOTS[i];
  empieza();
  limpia(c);
  c.save();
  s.dibuja(c, t - s.start, s.end - s.start, t);
  c.restore();
  posproceso(c, t);
}

window.renderAt = (t0) => {
  const t = aPaso(t0);
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  dibujaPlano(g, i, t);
  const ant = i > 0 ? SHOTS[i - 1] : null, lt = t - SHOTS[i].start;
  if (ant && ant.tr === 'fundido' && lt < FUNDIDO) {
    const ga = aparte.getContext('2d');
    dibujaPlano(ga, i - 1, t);
    const k = suave(lt / FUNDIDO);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - k; g.drawImage(aparte, 0, 0); g.restore();
  }
  if (ant && ant.tr === 'apagon' && lt < APAGON) {
    // el corte del neón: un instante a oscuras con el resto del letrero de antes y, encima, lo nuevo que arranca
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.85 * (1 - lt / APAGON); g.fillStyle = LOOK.fondo; g.fillRect(0, 0, lienzo.width, lienzo.height); g.restore();
  }
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ''}`;
  return i;
};

// La letra pintada: Nunito (OFL, fonts/OFL-nunito.txt). Los rótulos no usan letra: son tubos (glifos.js).
const letra = [new FontFace('Nunito', 'url(./fonts/nunito-800.ttf)', { weight: '800' }).load().then((f) => document.fonts.add(f))];
window.ready = Promise.all(letra).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
