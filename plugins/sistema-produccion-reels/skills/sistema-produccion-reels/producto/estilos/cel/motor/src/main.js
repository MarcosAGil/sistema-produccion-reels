// main.js: el render de la escena. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando la letra está cargada
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr }:
//   dibuja   pinta el fotograma (el papel ya está puesto si no se pinta otro): t es el segundo EN DOSES (12 dibujos por
//            segundo, como un dibujo animado); lt, el segundo dentro del plano; T, lo que dura. Para una acción rápida
//            en unos (24 por segundo), K.S.t es el segundo de verdad: K.enUnos(K.S.t).
//   tr       cómo se pasa AL SIGUIENTE: sin tr, corte; 'sigue', el mismo sitio partido en dos; 'iris', un círculo con
//            borde de tinta que se abre desde el centro (o desde tr.x, tr.y: { tipo: 'iris', x, y }) en 0,35 s;
//            'barrido', una banda de color con rayas de velocidad que cruza la pantalla en 0,3 s.
// Al final de cada fotograma va el diente del papel multiplicado encima de todo.
import { SHOTS } from './shots.js';
import { S, PAL, W, H, ponTiempo, limita, curva } from './base.js';
import { fondo, diente } from './papel.js';
import { trazo, pinta } from './tinta.js';
import { P } from './formas.js';
import { velocidad } from './efectos.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const nuevo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const bufA = nuevo(), bufB = nuevo();
const hud = document.getElementById('hud');
const DURA = { iris: 0.35, barrido: 0.3 };

window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.DURATION = SHOTS.length ? SHOTS[SHOTS.length - 1].end : 0;

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]);
}
function plano(c, i) {
  const s = SHOTS[i];
  S.g = c; limpia(c); S.z = 1;
  fondo();
  c.save();
  s.dibuja(c, S.tq - s.start, s.end - s.start, S.tq);
  c.restore();
  limpia(c);
}
const tipoDe = (tr) => (tr && typeof tr === 'object' ? tr.tipo : tr);

window.renderAt = (t) => {
  if (!SHOTS.length) return 0;
  ponTiempo(t);
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const ant = i > 0 ? SHOTS[i - 1] : null, tipo = ant ? tipoDe(ant.tr) : null, lt = t - SHOTS[i].start;
  if (ant && DURA[tipo] && lt < DURA[tipo]) {
    // el plano de antes sigue un momento (con su tiempo congelado en su último dibujo) y el nuevo entra
    const k = limita(Math.floor((lt / DURA[tipo]) * 12 * DURA[tipo] * 2) / (12 * DURA[tipo] * 2));   // en doses
    const tq = S.tq; S.tq = Math.min(tq, ant.end - 1 / 12);
    plano(bufA.getContext('2d'), i - 1); S.tq = tq;
    plano(bufB.getContext('2d'), i);
    S.g = g; limpia(g);
    g.drawImage(bufA, 0, 0);
    if (tipo === 'iris') {
      const x = ant.tr.x ?? W / 2, y = ant.tr.y ?? H / 2, r = curva.entra(k) * Math.hypot(W, H) * 1.05 + 1;
      g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip(); g.drawImage(bufB, 0, 0); g.restore();
      pinta(P.circulo(x, y, r, 120), { relleno: null, grosor: 14, semilla: 501 });
    } else {
      // barrido: una banda inclinada de color cruza de izquierda a derecha y deja el plano nuevo detrás
      const e = curva.suave(k), x = -500 + e * (W + 1000), inc = 260;
      g.save(); g.beginPath(); g.moveTo(-200, 0); g.lineTo(x + inc, 0); g.lineTo(x - inc, H); g.lineTo(-200, H); g.closePath(); g.clip(); g.drawImage(bufB, 0, 0); g.restore();
      const banda = (dx, color) => pinta(P.poligono([[x + inc + dx, -40], [x + inc + dx + 150, -40], [x - inc + dx + 150, H + 40], [x - inc + dx, H + 40]]), { relleno: color, grosor: 9, semilla: 511 + dx, desfase: [-8, 0] });
      banda(-150, PAL.amarillo); banda(0, PAL.rojo);
      velocidad(x - 180, H * 0.3, 1, 0, { n: 4, largo: 300, ancho: 260, grosor: 7 });
      velocidad(x - 260, H * 0.7, 1, 0, { n: 4, largo: 300, ancho: 260, grosor: 7, semilla: 7 });
    }
  } else plano(g, i);
  S.g = g; limpia(g);
  diente();
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ''}`;
  return i;
};

// La letra: Nunito 800 y 900 (rótulos, OFL, fonts/OFL-nunito.txt) y JetBrains Mono 500 (pantallas, fonts/OFL-jetbrainsmono.txt).
const letras = [
  new FontFace('Nunito', 'url(./fonts/nunito-900.ttf)', { weight: '900' }),
  new FontFace('Nunito', 'url(./fonts/nunito-800.ttf)', { weight: '800' }),
  new FontFace('JetBrains Mono', 'url(./fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }),
].map((f) => f.load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render') && !navigator.webdriver) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % (window.DURATION || 1)); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
