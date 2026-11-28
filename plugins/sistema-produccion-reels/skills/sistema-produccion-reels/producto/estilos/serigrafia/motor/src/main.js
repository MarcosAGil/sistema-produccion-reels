// main.js: el montaje del look serigrafía. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando las letras están cargadas
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Un plano: { nombre, start, end, paleta, camara, dibuja(g, lt, T, t, c), tr }
//   paleta   el nombre de una paleta de imprenta.js (noche, alba, puerto, invierno, bosque, desierto, verbena) o un
//            objeto con sus siete tintas. main.js la pone antes de dibujar (usa()).
//   camara   de camara.js (quieta, acerca, aleja, paneo, claves) o una función (lt, u) => { x, y, z, r }
//   dibuja   imprime el fotograma en g, ya con el papel puesto y la cámara aplicada: lt, el segundo dentro del plano;
//            T, lo que dura; t, el segundo del vídeo; c, la cámara de este fotograma (para aPantalla)
//   tr       cómo se pasa AL SIGUIENTE (no hay fundidos en este look):
//              'rasqueta' (por defecto) una rasqueta ancha cruza en diagonal en 0,4 s e imprime el plano nuevo detrás
//              'silueta'  una silueta oscura de primer término cruza la pantalla y el cambio ocurre cuando la tapa
//              'sigue'    el mismo sitio partido en dos planos (sin transición)
//              'corte'    corte seco (solo si hay un motivo: el look prefiere las dos primeras)
import { SHOTS } from './shots.js';
import { W, H, limita, azar, ruido } from './base.js';
import { usa, hoja, acabado, registro, pasada, tinta, P, TI } from './imprenta.js';
import { quieta, ponCamara } from './camara.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas'); aparte.width = W; aparte.height = H;
const ga = aparte.getContext('2d');
const hud = document.getElementById('hud');
const RASQUETA = 0.4, SILUETA = 0.5;

window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.DURATION = SHOTS.length ? SHOTS[SHOTS.length - 1].end : 0;

function dibujaPlano(c, i, t, encima) {
  const s = SHOTS[i], T = Math.max(1e-3, s.end - s.start), lt = Math.max(0, t - s.start), u = limita(lt / T);
  usa(s.paleta || 'noche'); registro(1);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  const cm = (s.camara || quieta())(lt, u);
  ponCamara(c, cm);
  hoja(c);
  c.save(); s.dibuja(c, lt, T, t, cm); c.restore();
  if (encima) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); encima(c); c.restore(); }
  ponCamara(c, cm); acabado(c);
  c.setTransform(1, 0, 0, 1, 0, 0); registro(1);
}

// la silueta de primer término que cruza (copas y troncos en la tinta «cerca» del plano que se va); k de 0 a 1, en
// k 0,5 tapa toda la pantalla
function silueta(c, k, sem) {
  const ancho = 1900, x = W + 40 - k * (W + ancho + 80), r = azar(sem);
  const p = new Path2D();
  p.rect(x + 300, -40, ancho - 600, H + 80);
  for (let i = 0; i < 16; i++) { const cx = x + 40 + r() * (ancho - 80), cy = -60 + r() * (H + 120), rr = 230 + r() * 260; p.moveTo(cx + rr, cy); p.arc(cx, cy, rr, 0, Math.PI * 2); }
  for (const lado of [0, 1]) {   // los bordes: copas redondas a lo alto
    for (let y = -80; y < H + 120; y += 150) { const rr = 120 + 90 * ruido(y / 150, sem + lado), cx = lado ? x + ancho - 300 + 150 * ruido(y / 210, sem) : x + 300 - 150 * ruido(y / 210, sem + 9); p.moveTo(cx + rr, y); p.arc(cx, y, rr, 0, Math.PI * 2); }
  }
  tinta(c, p, TI.cerca, { hueco: false, canto: 3 });
}

window.renderAt = (t) => {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < (SHOTS[0] ? SHOTS[0].start : 0) ? 0 : SHOTS.length - 1;
  const s = SHOTS[i], antes = SHOTS[i - 1], lt = t - s.start, tr = (x) => x.tr || 'rasqueta';
  // la silueta: los últimos 0,25 s del plano que se va y los primeros 0,25 s del nuevo
  const sale = tr(s) === 'silueta' && SHOTS[i + 1] && t > s.end - SILUETA / 2;
  const entra = antes && tr(antes) === 'silueta' && lt < SILUETA / 2;
  if (sale || entra) {
    const k = sale ? (t - (s.end - SILUETA / 2)) / SILUETA : 0.5 + lt / SILUETA, pal = (sale ? s : antes).paleta;
    dibujaPlano(g, i, t, (c) => { usa(pal || 'noche'); silueta(c, k, 'silueta' + (sale ? i : i - 1)); });
  } else if (antes && tr(antes) === 'rasqueta' && lt < RASQUETA) {
    // lo de antes sigue en su sitio; la rasqueta cruza en diagonal e imprime el plano nuevo detrás de ella
    dibujaPlano(ga, i, t);
    dibujaPlano(g, i - 1, t);
    usa(s.paleta || 'noche');
    g.save(); g.translate(W / 2, H / 2); g.rotate(-0.22);
    pasada(g, lt / RASQUETA, [-1000, -1300, 1000, 1300], () => { g.save(); g.rotate(0.22); g.drawImage(aparte, -W / 2, -H / 2); g.restore(); },
      { dir: 'abajo', colores: [TI.claro, TI.medio, TI.acento], cola: 46, semilla: 'cambio' + i });
    g.restore();
  } else dibujaPlano(g, i, t);
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${s.nombre || ''}`;
  return i;
};

// Las letras (todas OFL, con su licencia en fonts/): Anton para el cartel y las cifras, Montserrat Bold para los
// rótulos espaciados, JetBrains Mono para código.
const letras = [
  new FontFace('Anton', 'url(./fonts/Anton-Regular.ttf)'),
  new FontFace('Montserrat', 'url(./fonts/Montserrat-Bold-latin.woff2)', { weight: '700' }),
  new FontFace('JetBrains Mono', 'url(./fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }),
].map((f) => f.load().then((x) => document.fonts.add(x)));
window.ready = Promise.all(letras).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % window.DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
