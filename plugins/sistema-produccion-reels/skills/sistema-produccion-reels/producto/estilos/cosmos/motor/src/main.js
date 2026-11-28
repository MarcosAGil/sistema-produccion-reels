// main.js: el render de la escena cosmos. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando la letra está cargada
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr, acabado }:
//   dibuja   pinta el fotograma en g (el contexto 2D, ya limpio con la noche): lt, el segundo dentro del plano; T, lo
//            que dura; t, el segundo del vídeo
//   tr       cómo se pasa AL SIGUIENTE: sin tr (o 'cut'), corte; 'sigue', sin cambio (el mismo sitio partido en dos);
//            'fundido', un fundido de 0,3 s; 'zoom', el plano nuevo sale de un punto del centro y crece (0,35 s), como
//            cuando la cámara se mete dentro de algo
//   acabado  { vineta, grano } para cambiar el acabado de ese plano (lo pone siempre main.js encima de todo)
import { SHOTS, DURATION } from './shots.js';
import { LOOK, aPaso, suave, curva } from './base.js';
import { acabado } from './fondos.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas');
aparte.width = lienzo.width; aparte.height = lienzo.height;
const hud = document.getElementById('hud');
const FUNDIDO = 0.3, ZOOM = 0.35;

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

const limpia = (c) => {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]);
};
function dibujaPlano(c, i, t) {
  const s = SHOTS[i];
  limpia(c);
  c.fillStyle = LOOK.fondo; c.fillRect(0, 0, lienzo.width, lienzo.height);
  c.save();
  s.dibuja(c, t - s.start, s.end - s.start, t);
  c.restore();
  limpia(c);
}

window.renderAt = (t0) => {
  const t = aPaso(t0);
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const ant = i > 0 ? SHOTS[i - 1] : null, lt = t - SHOTS[i].start;
  if (ant && ant.tr === 'zoom' && lt < ZOOM) {
    // el plano nuevo sale de un círculo que crece desde el centro, encima del de antes
    const ga = aparte.getContext('2d');
    dibujaPlano(ga, i, t);
    dibujaPlano(g, i - 1, t);
    const k = curva.entra(lt / ZOOM), r = 30 + k * 1150;
    g.save(); g.beginPath(); g.arc(540, 960, r, 0, Math.PI * 2); g.clip(); g.drawImage(aparte, 0, 0); g.restore();
    g.save(); g.strokeStyle = 'rgba(217,210,255,0.8)'; g.lineWidth = 10 * (1 - k) + 2; g.shadowColor = '#8d7dff'; g.shadowBlur = 30;
    g.beginPath(); g.arc(540, 960, r, 0, Math.PI * 2); g.stroke(); g.restore();
  } else {
    dibujaPlano(g, i, t);
  }
  if (ant && ant.tr === 'fundido' && lt < FUNDIDO) {
    const ga = aparte.getContext('2d');
    dibujaPlano(ga, i - 1, t);
    const k = suave(lt / FUNDIDO);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - k; g.drawImage(aparte, 0, 0); g.restore();
  }
  acabado(g, t, SHOTS[i].acabado || {});
  limpia(g);
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ''}`;
  return i;
};

// La letra: Poppins 700 (rótulos, cifras, píldoras) y 400 (texto que se escribe). OFL: fonts/OFL-poppins.txt.
const letras = [['poppins-700.ttf', '700'], ['poppins-400.woff2', '400']]
  .map(([f, w]) => new FontFace('Poppins', `url(./fonts/${f})`, { weight: w }).load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
