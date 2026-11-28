// El render del look Cómic: cada fotograma es un SVG que dibuja el plano que toca (shots.js) con las piezas del
// kit (tinta.js, camara.js, figuras.js...), con el papel encima, y window.renderAt(t), lo que usa la carpeta para dibujar cada fotograma en un Chrome
// sin ventana (motor/lib/escena-hilo.mjs le hace una captura). No hace falta tocarlo para hacer un vídeo: los planos
// van en shots.js.
//
// Un plano de SHOTS: { nombre, start, end, dibuja(lt, T, t), tr }
//   dibuja devuelve el SVG del fotograma: lt, los segundos dentro del plano; T, lo que dura; t, el segundo del vídeo.
//   tr, cómo se pasa al siguiente: 'corte' (lo normal), 'sigue' (el mismo sitio con la cámara en marcha: el primer
//   fotograma del siguiente es igual que el último de este), 'barrido' (un latigazo de cámara con desenfoque, 0,24 s
//   repartidos entre los dos planos) o 'destello' (un fogonazo blanco de 0,1 s al entrar en el siguiente).
import { SHOTS, DURATION } from './shots.js';

const C = window.Comic, W = 1080, H = 1920;
const svg = document.getElementById('s'), hud = document.getElementById('hud');
document.getElementById('paper').src = C.paperURL();

window.DURATION = DURATION;
window.SHOTS = SHOTS; window.FADES = []; window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

const BARRIDO = 0.12; // cada mitad del latigazo, en segundos
const lerp = (a, b, k) => a + (b - a) * k;
window.renderAt = (t) => {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const s = SHOTS[i], lt = t - s.start, T = s.end - s.start, antes = SHOTS[i - 1];
  window.PLANO = s.nombre;
  let out = s.dibuja ? s.dibuja(lt, T, t) : C.missing(s.nombre);
  // el barrido: el plano que se va sale disparado hacia la izquierda y el que llega entra desde la derecha, borrosos
  let k = 0, lado = 0;
  if (s.tr === 'barrido' && SHOTS[i + 1] && s.end - t < BARRIDO) { k = 1 - (s.end - t) / BARRIDO; lado = -1; }
  if (antes && antes.tr === 'barrido' && lt < BARRIDO) { k = 1 - lt / BARRIDO; lado = 1; }
  let defs = '';
  if (k > 0) {
    const e = k * k;
    defs = `<defs><filter id="barrido" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="${(70 * e).toFixed(1)} 0"/></filter></defs>`;
    out = `<g filter="url(#barrido)" transform="translate(${(lado * 420 * e).toFixed(1)} 0)">${out}</g>`
      + `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" opacity="${(0.18 * e).toFixed(3)}"/>`;
  }
  // el destello: un fogonazo blanco al entrar
  if (antes && antes.tr === 'destello' && lt < 0.1) out += C.flash(lerp(0.9, 0, lt / 0.1));
  svg.innerHTML = C.DEFS + defs + out;
  hud.textContent = `t=${t.toFixed(2)} plano ${i} ${s.nombre}`;
  return i;
};

// la letra (Nunito, para las cifras del marcador) y el papel, antes del primer fotograma
const letra = [];
for (const w of [700, 800, 900]) for (const [sub, rango] of [['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'], ['latin-ext', 'U+0100-024F,U+0259,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20CF,U+2113,U+2C60-2C7F,U+A720-A7FF']])
  letra.push(new FontFace('Nunito', `url(./fonts/nunito-${sub}-${w}-normal.woff2)`, { weight: String(w), unicodeRange: rango }).load().then((f) => document.fonts.add(f)));
const papel = new Promise((ok) => { const im = document.getElementById('paper'); if (im.complete) ok(); else im.onload = ok; });
window.ready = Promise.all([...letra, papel]).then(() => document.fonts.ready).then(() => true);

// vista previa: ?t=3.2 para un fotograma; si no, se reproduce en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const t0 = performance.now();
  const loop = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
