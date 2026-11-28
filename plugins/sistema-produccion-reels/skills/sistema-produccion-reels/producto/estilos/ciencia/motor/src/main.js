// El render del estilo ciencia: monta el SVG de cada fotograma y da window.renderAt(t), lo que usa la carpeta para
// dibujar el vídeo. No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(lt, T, t), tr, foco }:
//   dibuja    devuelve el SVG del fotograma (F.cuadro(...)): lt, el segundo dentro del plano; T, lo que dura; t, el del vídeo
//   tr        cómo se pasa AL SIGUIENTE: sin tr (o 'cut'), corte; 'sigue', sin cambio (el mismo sitio); 'zoom', 'deslizar',
//             'lateral', 'iris', 'latigo' o 'salto', una transición que dibuja la escena en el arranque del siguiente
//   foco      [x, y] en la pantalla: hacia dónde va el 'zoom' o de dónde se abre el 'iris'
import * as F from './piezas.js';
import { SHOTS, DURATION } from './shots.js';

const svg = document.getElementById('s');
document.getElementById('grano').style.backgroundImage = `url(${F.grano()})`;
const hud = document.getElementById('hud');

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function dibujaPlano(i, t) {
  const s = SHOTS[i];
  return s.dibuja(t - s.start, s.end - s.start, t);
}

window.renderAt = (t) => {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  F.reinicia();
  let out = dibujaPlano(i, t);
  const ant = i > 0 ? SHOTS[i - 1] : null, tipo = ant && ant.tr, d = tipo ? F.TRANSICIONES[tipo] : 0, lt = t - SHOTS[i].start;
  if (d && lt < d) out = F.transicion(tipo, dibujaPlano(i - 1, t), out, lt / d, ant.foco);
  svg.innerHTML = out;
  hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ''}`;
  return i;
};

// La letra: Nunito (OFL, fonts/OFL-nunito.txt), en sus tres pesos, y la de máquina, JetBrains Mono (OFL,
// fonts/OFL-jetbrainsmono.txt), para terminales y código (texto(..., { mono: true })).
const letra = [700, 800, 900].map((w) => new FontFace('Nunito', `url(./fonts/nunito-${w}.ttf)`, { weight: String(w) }).load().then((f) => document.fonts.add(f)))
  .concat([new FontFace('JetBrains Mono', 'url(./fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }).load().then((f) => document.fonts.add(f))]);
window.ready = Promise.all(letra).then(() => document.fonts.ready).then(() => true);

// vista previa: ?t=3.2 para un fotograma; si no, se reproduce en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const t0 = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
