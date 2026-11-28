// main.js: el render de la escena synthwave. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando las letras están cargadas
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr, cinta, osd }:
//   dibuja   pinta el fotograma en g (el contexto 2D, ya limpio): lt, el segundo dentro del plano; T, lo que dura;
//            t, el segundo del vídeo
//   tr       cómo se pasa AL SIGUIENTE: sin tr (o 'cut'), corte; 'sigue', sin cambio (el mismo sitio partido en dos);
//            'cinta', el plano nuevo baja como una banda de tracking (0,4 s); 'fundido', un fundido de 0,3 s
//   cinta    la fuerza del acabado VHS en ese plano (1 por defecto; nunca 0 en un vídeo: es el look)
//   osd      false: sin el letrero de la cinta en ese plano; o sus opciones (cinta.js, osd)
// Después de dibujar el plano, main.js le pone SIEMPRE el acabado de cinta y el letrero de la cinta.
import { SHOTS, DURATION } from './shots.js';
import { LOOK, aPaso, suave } from './base.js';
import { cinta, osd, barridoCinta } from './cinta.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas');
aparte.width = lienzo.width; aparte.height = lienzo.height;
const hud = document.getElementById('hud');
const FUNDIDO = 0.3, BARRIDO = 0.4;

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.letterSpacing = '0px';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]);
  c.fillStyle = LOOK.fondo; c.fillRect(0, 0, lienzo.width, lienzo.height);
}
function dibujaPlano(c, i, t) {
  const s = SHOTS[i];
  limpia(c);
  c.save();
  s.dibuja(c, t - s.start, s.end - s.start, t);
  c.restore();
  limpia2(c);
}
const limpia2 = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0; c.setLineDash([]); c.letterSpacing = '0px'; };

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
  if (ant && ant.tr === 'cinta' && lt < BARRIDO) {
    const ga = aparte.getContext('2d');
    dibujaPlano(ga, i - 1, t);
    barridoCinta(g, aparte, suave(lt / BARRIDO), t);
  }
  const s = SHOTS[i];
  cinta(g, t, { fuerza: s.cinta ?? 1 });
  if (s.osd !== false && !window.SIN_OSD) osd(g, t, typeof s.osd === 'object' ? s.osd : {});
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${s.nombre || ''}`;
  return i;
};

// Las letras (todas OFL, con su licencia en fonts/): Inter Tight (titulares y cromo), JetBrains Mono (la cinta y las
// pantallas) e Instrument Serif cursiva (el letrero de neón).
const letras = [
  ['Inter Tight', 'inter-tight-latin-800-normal.woff2', { weight: '800' }],
  ['Inter Tight', 'inter-tight-latin-700-normal.woff2', { weight: '700' }],
  ['JetBrains Mono', 'jetbrains-mono-latin-500-normal.woff2', { weight: '500' }],
  ['Instrument Serif', 'InstrumentSerif-Italic.ttf', { weight: '400', style: 'italic' }],
].map(([n, f, d]) => new FontFace(n, `url(./fonts/${f})`, d).load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('sinosd')) window.SIN_OSD = true;
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
