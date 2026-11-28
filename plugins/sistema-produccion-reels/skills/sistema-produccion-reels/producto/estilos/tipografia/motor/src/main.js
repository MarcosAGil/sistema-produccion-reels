// main.js: el render de la escena. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando las letras están cargadas
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr }:
//   tr  cómo se pasa AL SIGUIENTE (nunca un fundido: este look no funde):
//       sin tr (o 'corte')  corte seco
//       'cuchilla'          un filete en señal cruza la pantalla por el centro y lo de antes se aplasta hacia él (0,36 s)
//       'barrido'           una barra de tinta (28 px) baja de arriba abajo y deja detrás el plano nuevo (0,36 s)
//       'sigue'             sin cambio (el mismo sitio partido en dos planos)
import { SHOTS, DURATION } from './shots.js';
import { LOOK, aPaso, exacta, limita } from './kit.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas');
aparte.width = lienzo.width; aparte.height = lienzo.height;
const hud = document.getElementById('hud');
const DUR = 0.36;

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]); c.letterSpacing = '0px';
  c.fillStyle = LOOK.papel; c.fillRect(0, 0, lienzo.width, lienzo.height);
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
  dibujaPlano(g, i, t);
  const ant = i > 0 ? SHOTS[i - 1] : null, lt = t - SHOTS[i].start;
  if (ant && (ant.tr === 'cuchilla' || ant.tr === 'barrido') && lt < DUR) {
    const ga = aparte.getContext('2d');
    dibujaPlano(ga, i - 1, t);
    const u = lt / DUR;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (ant.tr === 'cuchilla') {
      // primero el filete cruza (lineal), luego lo de antes se aplasta hacia él (exacta)
      const corta = limita(u / 0.4), k = exacta((u - 0.3) / 0.7), y = 960;
      if (k < 1) g.drawImage(aparte, 0, 0, 1080, 1920, 0, y - y * (1 - k), 1080, 1920 * (1 - k));
      g.fillStyle = LOOK.senal; g.fillRect(0, y - 3, 1080 * corta, 6);
    } else {
      // la barra baja: encima de ella, lo nuevo; debajo, lo de antes. Es una barra del look (LOOK.barra, 28 px), no un
      // telón: con 120 px parecía un fallo de carga en los fotogramas sueltos
      const y = 1920 * exacta(u), alto = LOOK.barra;
      g.drawImage(aparte, 0, y, 1080, 1920 - y, 0, y, 1080, 1920 - y);
      g.fillStyle = LOOK.tinta; g.fillRect(0, y - alto, 1080, alto);
    }
    g.restore();
  }
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ''}`;
  return i;
};

// Las letras (todas OFL, con su licencia en fonts/): Anton (la grande), Inter Tight 700 y 800 (rótulos), Inter 500 y
// 600 (notas) y JetBrains Mono 500 (marcas técnicas).
const letras = [
  ['Anton', './fonts/Anton-Regular.ttf', '400'],
  ['Inter Tight', './fonts/inter-tight-latin-700-normal.woff2', '700'],
  ['Inter Tight', './fonts/inter-tight-latin-800-normal.woff2', '800'],
  ['Inter', './fonts/inter-500-normal.woff2', '500'],
  ['Inter', './fonts/inter-600-normal.woff2', '600'],
  ['JetBrains Mono', './fonts/jetbrains-mono-latin-500-normal.woff2', '500'],
].map(([f, u, w]) => new FontFace(f, `url(${u})`, { weight: w }).load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
