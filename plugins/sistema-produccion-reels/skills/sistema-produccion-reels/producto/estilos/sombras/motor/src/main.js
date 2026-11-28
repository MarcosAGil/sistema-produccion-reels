// main.js: el montaje del look sombras. Da lo que pide la carpeta (motor/lib/escena.mjs y escena-hilo.mjs):
//   window.renderAt(t)   dibuja el fotograma del segundo t en el canvas #c (1080 × 1920)
//   window.SHOT_SPANS    [[desde, hasta], ...] de cada plano, en segundos de la voz
//   window.SHOTS         los planos (de shots.js), para sus nombres y sus transiciones
//   window.ready         una promesa que se cumple cuando la letra está cargada
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(g, lt, T, t), tr, acabado }:
//   dibuja   pinta el fotograma en g (el contexto 2D, ya limpio): lt, el segundo dentro del plano; T, lo que dura;
//            t, el segundo del vídeo. Empieza siempre por K.pantalla(g, t).
//   acabado  (opcional) { halo, tela, vineta }: para cambiar el acabado de ese plano
//   tr       cómo se pasa AL SIGUIENTE (lo dice el plano que se va):
//              sin tr o 'cut'  corte seco (lo normal: un golpe de tambor)
//              'sigue'         nada: el mismo sitio partido en dos planos
//              'apaga'         la lámpara se apaga al final (0,28 s) y prende con un fogonazo en el siguiente
//              'barre'         un pilar borroso pasa por delante de la cámara y tapa el cambio (0,5 s)
//              'fundido'       un fundido de 0,3 s (con mesura: el teatro no funde, cambia piezas)
// Encima de cada plano, main.js pone el acabado del look (K.acabado: halo, tela, viñeta, grano).
import { SHOTS, DURATION } from './shots.js';
import * as K from './kit.js';

const lienzo = document.getElementById('c'), g = lienzo.getContext('2d');
const aparte = document.createElement('canvas');
aparte.width = lienzo.width; aparte.height = lienzo.height;
const hud = document.getElementById('hud');
const FUNDIDO = 0.3, APAGA = 0.28, BARRE = 0.25;

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function limpia(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.setLineDash([]);
  c.fillStyle = K.LOOK.fondo; c.fillRect(0, 0, lienzo.width, lienzo.height);
}
function dibujaPlano(c, i, t) {
  const s = SHOTS[i];
  limpia(c);
  c.save();
  s.dibuja(c, t - s.start, s.end - s.start, t);
  c.restore();
  K.acabado(c, t, s.acabado || {});
}
// el pilar que pasa por delante: una silueta enorme, muy borrosa (está pegada a la cámara), con un calado
function pilar(c, cx) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'blur(26px)'; c.fillStyle = '#0d0603';
  c.fillRect(cx - 760, -100, 1520, 2120);
  c.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'blur(30px)'; c.fillStyle = 'rgba(255,190,110,0.18)';
  for (let y = 120; y < 1920; y += 260) c.fill(K.P.rombo(cx, y, 70, 110));
  c.restore();
}

window.renderAt = (t0) => {
  const t = K.aPaso(t0);
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const s = SHOTS[i], ant = i > 0 ? SHOTS[i - 1] : null, sig = SHOTS[i + 1], lt = t - s.start;
  dibujaPlano(g, i, t);
  if (ant && ant.tr === 'fundido' && lt < FUNDIDO) {
    const ga = aparte.getContext('2d');
    dibujaPlano(ga, i - 1, t);
    const u = lt / FUNDIDO, k = u * u * (3 - 2 * u);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - k; g.drawImage(aparte, 0, 0); g.restore();
  }
  // la lámpara se apaga y prende
  if (sig && s.tr === 'apaga' && t > s.end - APAGA) K.apagon(g, K.curva.entra((t - (s.end - APAGA)) / APAGA));
  if (ant && ant.tr === 'apaga' && lt < APAGA * 1.6) { const u = lt / (APAGA * 1.6); K.apagon(g, 1 - K.curva.sale(u * 1.4)); K.fogonazo(g, Math.sin(Math.PI * K.limita(u))); }
  // el pilar: entra por la derecha al final del plano y sale por la izquierda al principio del siguiente
  if (sig && s.tr === 'barre' && t > s.end - BARRE) pilar(g, K.lerp(1900, 540, K.curva.entra((t - (s.end - BARRE)) / BARRE)));
  if (ant && ant.tr === 'barre' && lt < BARRE) pilar(g, K.lerp(540, -820, K.curva.sale(lt / BARRE)));
  if (hud) hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${s.nombre || ''}`;
  return i;
};

// las letras: Lora (OFL, fonts/OFL-lora.txt) y JetBrains Mono (OFL, fonts/OFL-jetbrainsmono.txt)
const letras = [`700 60px "${K.LOOK.letra}"`, `500 60px "${K.LOOK.letra}"`, `500 60px "${K.LOOK.mono}"`];
window.ready = Promise.all(letras.map((f) => document.fonts.load(f))).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const inicio = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - inicio) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
