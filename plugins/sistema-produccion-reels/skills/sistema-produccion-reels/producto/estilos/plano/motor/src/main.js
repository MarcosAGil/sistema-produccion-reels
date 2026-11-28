// main.js: el render de la escena. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando la letra está cargada
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr }:
//   dibuja   pinta el fotograma en g (el contexto 2D, ya limpio): lt, el segundo dentro del plano; T, lo que dura;
//            t, el segundo del vídeo
//   tr       cómo se pasa AL SIGUIENTE: sin tr (o 'cut'), corte; 'sigue', sin cambio (el mismo sitio partido en dos);
//            'fundido', un fundido de 0,3 s que dibuja la escena
import { SHOTS, DURATION } from './shots.js';
import { LOOK, aPaso } from './base.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas');
aparte.width = lienzo.width; aparte.height = lienzo.height;
const hud = document.getElementById('hud');
const FUNDIDO = 0.3;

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
  limpia(c);
  c.save();
  s.dibuja(c, t - s.start, s.end - s.start, t);
  c.restore();
}

window.renderAt = (t0) => {
  // el plano se elige con el segundo de verdad y se dibuja con el tiempo en doses (sin bajar del principio del plano):
  // si se eligiera con el tiempo en doses, el fotograma justo del corte aún enseñaría el plano de antes
  let i = SHOTS.findIndex((s) => t0 >= s.start && t0 < s.end);
  if (i < 0) i = t0 < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const t = Math.max(aPaso(t0), Math.min(t0, SHOTS[i].start));
  dibujaPlano(g, i, t);
  const ant = i > 0 ? SHOTS[i - 1] : null, lt = t - SHOTS[i].start;
  if (ant && ant.tr === 'fundido' && lt < FUNDIDO) {
    // lo de antes encima, apagándose
    const ga = aparte.getContext('2d');
    dibujaPlano(ga, i - 1, t);
    const u = lt / FUNDIDO, k = u * u * (3 - 2 * u);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - k; g.drawImage(aparte, 0, 0); g.restore();
  }
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ''}`;
  return i;
};

// La letra: casi todo se rotula con la letra de un trazo de src/letra.js (sin archivo). JetBrains Mono (OFL,
// fonts/OFL-jetbrainsmono.txt) solo para lo que esa letra no tiene.
const letra = [new FontFace('JetBrains Mono', 'url(./fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }).load().then((f) => document.fonts.add(f))];
window.ready = Promise.all(letra).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
