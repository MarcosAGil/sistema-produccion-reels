// main.js: el render de la escena aurora. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando las letras están cargadas
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr }:
//   dibuja   pinta el fotograma en g (el contexto 2D, ya limpio): lt, el segundo dentro del plano; T, lo que dura;
//            t, el segundo del vídeo
//   tr       cómo se pasa AL SIGUIENTE: sin tr (o 'cut'), corte; 'sigue', sin cambio (el mismo sitio partido en dos);
//            'niebla' (la del look, 0,35 s; revisar.mjs la llama «barrido» porque no conoce su nombre): lo de antes se desenfoca y se apaga mientras lo nuevo se aclara desde un
//            desenfoque; 'fundido', un fundido de 0,4 s
// Después de dibujar el plano, main.js le pone SIEMPRE el acabado del look (grano y viñeta, luz.js).
import { SHOTS, DURATION } from './shots.js';
import { LOOK, aPaso, curva } from './base.js';
import { acabado } from './luz.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas');
aparte.width = lienzo.width; aparte.height = lienzo.height;
const nuevo = document.createElement('canvas');
nuevo.width = lienzo.width; nuevo.height = lienzo.height;
const hud = document.getElementById('hud');
const FUNDIDO = 0.4, NIEBLA = 0.35;   // la niebla, corta: más larga deja la escena borrosa demasiado tiempo

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.letterSpacing = '0px';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.shadowOffsetX = c.shadowOffsetY = 0; c.setLineDash([]);
  c.fillStyle = LOOK.fondo; c.fillRect(0, 0, lienzo.width, lienzo.height);
}
function dibujaPlano(c, i, t) {
  const s = SHOTS[i];
  limpia(c);
  c.save();
  s.dibuja(c, t - s.start, s.end - s.start, t);
  c.restore();
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.shadowBlur = 0; c.setLineDash([]);
}

window.renderAt = (t0) => {
  const t = aPaso(t0);
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const ant = i > 0 ? SHOTS[i - 1] : null, lt = t - SHOTS[i].start;
  if (ant && ant.tr === 'niebla' && lt < NIEBLA) {
    // lo nuevo se aclara desde un desenfoque; lo de antes, encima, se desenfoca y se apaga
    const k = curva.seno(lt / NIEBLA);
    dibujaPlano(nuevo.getContext('2d'), i, t);
    dibujaPlano(aparte.getContext('2d'), i - 1, t);
    limpia(g);
    g.filter = `blur(${(1 - k) * 12}px)`; g.drawImage(nuevo, 0, 0);
    g.filter = `blur(${k * 16}px)`; g.globalAlpha = 1 - k; g.drawImage(aparte, 0, 0);
    g.filter = 'none'; g.globalAlpha = 1;
  } else {
    dibujaPlano(g, i, t);
    if (ant && ant.tr === 'fundido' && lt < FUNDIDO) {
      dibujaPlano(aparte.getContext('2d'), i - 1, t);
      g.save(); g.globalAlpha = 1 - curva.seno(lt / FUNDIDO); g.drawImage(aparte, 0, 0); g.restore();
    }
  }
  acabado(g, t);
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ''}`;
  return i;
};

// Las letras (OFL, con su licencia en fonts/): Montserrat 300 y 200 (títulos y cifras, ligera como la Sora 200 de la
// fuente) e Inter 500 y 600 (la interfaz, la misma de la fuente).
const letras = [
  ['Montserrat', 'montserrat-latin-300-normal.woff2', '300'],
  ['Montserrat', 'montserrat-latin-200-normal.woff2', '200'],
  ['Inter', 'inter-500-normal.woff2', '500'],
  ['Inter', 'inter-600-normal.woff2', '600'],
  ['JetBrains Mono', 'jetbrains-mono-latin-500-normal.woff2', '500'],
].map(([n, f, w]) => new FontFace(n, `url(./fonts/${f})`, { weight: w }).load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
