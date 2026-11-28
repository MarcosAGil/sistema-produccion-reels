// main.js: el render de la escena. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando las letras están cargadas
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr }:
//   dibuja   pinta el fotograma en g (ya limpio, color papel): lt, el segundo dentro del plano; T, lo que dura;
//            t, el segundo del vídeo
//   tr       cómo se pasa AL SIGUIENTE (en la acuarela no hay cortes secos entre sitios que no tienen que ver):
//            'barrido'  un filo de pincel ondulado que cruza de izquierda a derecha y descubre el plano nuevo (0,55 s)
//            'niebla'   la niebla de papel sube y borra el plano, y baja descubriendo el nuevo (0,4 s + 0,4 s)
//            'sigue'    sin transición: el mismo sitio partido en dos (la misma cámara sigue)
//            sin tr     corte (solo entre dos planos del mismo sitio)
import { SHOTS, DURATION } from './shots.js';
import { LOOK, aPaso, ruido, mezcla } from './base.js';
import { niebla } from './papel.js';
import { trazo } from './pincel.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas');
aparte.width = lienzo.width; aparte.height = lienzo.height;
const hud = document.getElementById('hud');
const BARRIDO = 0.55, NIEBLA = 0.4;

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]);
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
  const s = SHOTS[i], ant = i > 0 ? SHOTS[i - 1] : null, lt = t - s.start;
  // el barrido: lo de antes sigue a la derecha del filo de pincel, que avanza
  if (ant && ant.tr === 'barrido' && lt < BARRIDO) {
    const ga = aparte.getContext('2d');
    dibujaPlano(ga, i - 1, t);
    const k = lt / BARRIDO, e = k * k * (3 - 2 * k), W = lienzo.width, H = lienzo.height, filo = [];
    for (let y = -40; y <= H + 40; y += 40) filo.push([-160 + (W + 320) * e + (ruido(y / 160, 3) - 0.5) * 150, y]);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const p = new Path2D(); p.moveTo(W + 10, -40); filo.forEach(([x, y]) => p.lineTo(x, y)); p.lineTo(W + 10, H + 40); p.closePath();
    g.clip(p); g.drawImage(aparte, 0, 0); g.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    trazo(g, filo, { color: mezcla(LOOK.papel2, LOOK.pig.sombra, 0.25), ancho: 34, perfil: 'igual', alfa: 0.32, semilla: 7, cerdas: 4, seco: 0.6 });
    g.restore();
  }
  // la niebla: sube al final del plano que la lleva y baja al principio del siguiente
  if (s.tr === 'niebla' && t > s.end - NIEBLA) niebla(g, (t - (s.end - NIEBLA)) / NIEBLA);
  if (ant && ant.tr === 'niebla' && lt < NIEBLA) niebla(g, 1 - lt / NIEBLA);
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${s.nombre || ''}`;
  return i;
};

// Las letras (OFL, sus licencias en fonts/): Lora (títulos y cifras), Instrument Serif cursiva (notas) y JetBrains
// Mono (medidas).
const letras = [
  new FontFace('Lora', 'url(./fonts/Lora-Variable.ttf)', { weight: '400 700' }),
  new FontFace('Instrument Serif', 'url(./fonts/InstrumentSerif-Italic.ttf)', { style: 'italic', weight: '400' }),
  new FontFace('JetBrains Mono', 'url(./fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }),
].map((f) => f.load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
