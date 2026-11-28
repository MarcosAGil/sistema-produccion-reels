// main.js: el render de la escena del look goma. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js)
//   window.ready         una promesa que se cumple cuando las letras están cargadas
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Lo que hace por su cuenta en CADA fotograma (por eso un plano no lo pide):
//   - el tiempo de los dibujos va en doses: 12 dibujos por segundo (K.enDoses), y lo deja en K.reloj.t para que la
//     línea hierva y las cosas respiren con el compás
//   - el iris de entrada y salida de los planos con tr: 'iris'
//   - la copia de película encima de todo (pelicula.js): vaivén, parpadeo, rayas, polvo, grano, viñeta, ventanilla
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr, iris }:
//   dibuja   pinta el plano en g (ya limpio, con el gris de fondo): lt, el segundo dentro del plano; T, lo que dura; t,
//            el segundo del vídeo (ya en doses)
//   tr       cómo se pasa AL SIGUIENTE: sin tr (o 'cut'), corte seco (con el saltito del proyector); 'sigue', sin
//            cambio; 'iris', se cierra un iris al final de este plano y se abre al principio del siguiente (0,4 s)
//   iris     [x, y]: dónde se cierra y se abre el iris (por defecto el centro de lo importante, 540, 980)
import { SHOTS, DURATION } from './shots.js';
import { LOOK, reloj, enDoses, ANCHO, ALTO } from './base.js';
import { pelicula, iris } from './pelicula.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const escena = document.createElement('canvas'); escena.width = ANCHO; escena.height = ALTO;
const ge = escena.getContext('2d');
const hud = document.getElementById('hud');
const IRIS = 0.4;
const qs = new URLSearchParams(location.search);

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]);
  c.fillStyle = LOOK.fondo; c.fillRect(0, 0, ANCHO, ALTO);
}

window.renderAt = (t0) => {
  let i = SHOTS.findIndex((s) => t0 >= s.start && t0 < s.end);
  if (i < 0) i = t0 < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const s = SHOTS[i], t = Math.max(s.start, enDoses(t0)), lt = t - s.start;
  reloj.t = t;
  limpia(ge);
  ge.save(); s.dibuja(ge, lt, s.end - s.start, t); ge.restore();
  // el iris: se cierra al final de un plano con tr 'iris' y se abre al principio del siguiente
  const ant = i > 0 ? SHOTS[i - 1] : null;
  if (s.tr === 'iris' && i < SHOTS.length - 1 && s.end - t0 < IRIS) iris(ge, ...(s.iris || [540, 980]), Math.max(0, (s.end - t0) / IRIS - 0.04));
  if (ant && ant.tr === 'iris' && t0 - s.start < IRIS) iris(ge, ...(s.iris || ant.iris || [540, 980]), Math.max(0, (t0 - s.start) / IRIS - 0.04));
  // la película encima: el saltito solo en los cortes secos
  const desdeCorte = ant && (!ant.tr || ant.tr === 'cut') ? t0 - s.start : 9;
  if (qs.has('limpio')) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(escena, 0, 0); }
  else pelicula(g, escena, t0, desdeCorte, { suave: qs.has('suave') });
  if (hud) hud.textContent = `t=${t0.toFixed(2)} plano ${i + 1} ${s.nombre || ''}`;
  return i;
};

// Las letras (OFL, en fonts/ con su licencia): Lora (carteles y etiquetas) y Nunito 900 (cifras y títulos gordos).
const letras = [
  new FontFace('Lora', 'url(./fonts/Lora-Variable.ttf)', { weight: '400 700' }),
  new FontFace('Nunito', 'url(./fonts/nunito-900.ttf)', { weight: '900' }),
].map((f) => f.load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
