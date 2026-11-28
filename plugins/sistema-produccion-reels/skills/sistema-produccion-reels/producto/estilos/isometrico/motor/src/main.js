// El render del look isométrico: dibuja cada fotograma en un canvas 2D y da window.renderAt(t), lo que usa la carpeta
// para hacer el vídeo. No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(lt, T, t), tr, foco }:
//   dibuja    dibuja el fotograma con K.cuadro(...): lt, el segundo dentro del plano; T, lo que dura; t, el del vídeo
//   tr        cómo se pasa AL SIGUIENTE: nada (corte), 'sigue', 'deslizar', 'subir', 'iris' o 'blanco' (camara.js)
//   foco      [x, y] en la pantalla: de dónde se abre el 'iris'
import { L, W, H } from './trazo.js';
import { TRANSICIONES, transicion } from './camara.js';
import { ponIso } from './proyeccion.js';
import { SHOTS, DURATION } from './shots.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const nuevo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const A = nuevo(), B = nuevo();
const hud = document.getElementById('hud');

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function dibujaPlano(i, t, en) {
  const s = SHOTS[i], ctx = en.getContext('2d');
  L.ctx = ctx; L.t = t;
  ctx.save(); ponIso();
  s.dibuja(t - s.start, s.end - s.start, t);
  ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.setLineDash([]);
}

window.renderAt = (t) => {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const ant = i > 0 ? SHOTS[i - 1] : null, tipo = ant && ant.tr, d = tipo ? TRANSICIONES[tipo] : 0, lt = t - SHOTS[i].start;
  if (d && lt < d) {
    dibujaPlano(i - 1, t, A); dibujaPlano(i, t, B);
    L.ctx = g; transicion(g, tipo, A, B, lt / d, ant.foco);
  } else dibujaPlano(i, t, lienzo);
  hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ''}`;
  return i;
};

// Las letras: Inter (sans) y JetBrains Mono (mono), OFL (fonts/OFL-*.txt).
const letras = [
  new FontFace('Inter', 'url(./fonts/inter-500-normal.woff2)', { weight: '500' }),
  new FontFace('Inter', 'url(./fonts/inter-600-normal.woff2)', { weight: '600' }),
  new FontFace('JetBrains Mono', 'url(./fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }),
].map((f) => f.load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa: ?t=3.2 para un fotograma; si no, se reproduce en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const t0 = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
