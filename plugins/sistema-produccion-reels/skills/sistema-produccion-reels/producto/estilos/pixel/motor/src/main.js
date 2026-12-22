// El render del look pixel: dibuja cada fotograma en un frame de pixelfx de 180 x 320 (color + luz que se suma), lo
// compone, lo amplía x6 sin suavizado al canvas de 1080 x 1920 y da window.renderAt(t), lo que usa la carpeta para
// dibujar el vídeo. No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(p, lt, T, t, f), tr, trDura, crt }:
//   dibuja   pinta el fotograma con el painter p (kit: K.persona(p, ...), K.fx(p, ...)): lt, el segundo dentro del plano;
//            T, lo que dura; t, el del vídeo; f, avisos para el compositor: f.blanco = true pide el fotograma de impacto
//            (las luces en blanco y lo demás en tinta, como pixelfx), f.oscuro = 0..1 apaga la escena (tramado).
//   tr       cómo se pasa AL SIGUIENTE: sin tr (o 'corte'), corte; 'sigue', el mismo sitio sin cambio; 'blanco', corte con
//            fotograma de impacto; o una transición de pixel art de pixelfx: 'persianas', 'quemar', 'crt', 'diamante',
//            'glitch', 'iris', 'disolver', 'astillas', 'tajo', 'iris-estrella'. Tapa la pantalla alrededor del corte.
//   trDura   lo que dura esa transición (0,7 s si no se dice); trColor, el color con el que tapa (tinta si no).
//   crt      true: líneas de barrido de tubo encima (para pantallas viejas, recuerdos, arcade).
import { createFrame, clearFrame, painterFor, composite, luma, hex } from "./pixelfx/core/index.js";
import * as K from "./kit/index.js";
import { SHOTS, DURATION } from "./shots.js";

import { seleccion } from './seleccion.js';
import { prepararConsola } from './tratamiento.js';
const convertir = seleccion?.id === 'consola-monocroma' ? prepararConsola(seleccion.parametros) : null;
const { W, H, ESCALA, TINTA } = K;
const frame = createFrame(W, H), p = painterFor(frame);
const chico = document.createElement("canvas"); chico.width = W; chico.height = H;
const cg = chico.getContext("2d"), img = cg.createImageData(W, H);
const lienzo = document.getElementById("c"), g = lienzo.getContext("2d");
g.imageSmoothingEnabled = false;
const hud = document.getElementById("hud");
window.__ESCALA = ESCALA;

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

function plano(i, t, f) {
  const s = SHOTS[i];
  clearFrame(frame);
  K.camara(p, 0, 0);
  p.fade = 1; p.lightK = 1;
  s.dibuja(p, t - s.start, s.end - s.start, t, f);
  K.fija(p);
}

// la transición de pixelfx sobre el corte: tapa la pantalla (a su mitad, la pantalla está tapada y se cambia de plano)
function transicion(t, i, f) {
  const s = SHOTS[i], ant = SHOTS[i - 1];
  const tiene = (x) => x && x.tr && K.TRANSICIONES[x.tr];
  let tr = null, tau = 0, dura = 0;
  if (tiene(ant) && t - s.start < (ant.trDura ?? 0.7) / 2) { tr = ant; dura = ant.trDura ?? 0.7; tau = dura / 2 + (t - s.start); }
  else if (tiene(s) && i < SHOTS.length - 1 && s.end - t < (s.trDura ?? 0.7) / 2) { tr = s; dura = s.trDura ?? 0.7; tau = dura / 2 - (s.end - t); }
  if (!tr) return;
  const mod = K.TRANSICIONES[tr.tr], D = mod.meta.duration;
  K.fija(p);
  K.fx(p, mod, tau, W, 0, { angle: Math.PI / 2, vel: D / dura, color: tr.trColor ?? "#0b0a10", ...(tr.trOpciones || {}) });
  if (ant && ant.tr === "blanco" && t - s.start < 2 / 30) f.blanco = true;
}

window.renderAt = (t) => {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const f = { blanco: false, oscuro: 0 };
  plano(i, t, f);
  transicion(t, i, f);
  const ant = SHOTS[i - 1];
  if (ant && ant.tr === "blanco" && t - SHOTS[i].start < 2 / 30) f.blanco = true;
  composite(frame, img.data, TINTA);
  const d = img.data;
  if (f.blanco) {
    // el fotograma de impacto: lo claro en blanco, lo demás en tinta
    for (let k = 0; k < d.length; k += 4) { const l = (0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]) / 255, v = l > 0.42 ? 255 : 0; d[k] = v || 11; d[k + 1] = v || 10; d[k + 2] = v || 16; }
  }
  if (f.oscuro > 0) {
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (f.oscuro * 16 > B[((y & 3) << 2) | (x & 3)] + 0.5) { const k = (y * W + x) * 4; d[k] = 11; d[k + 1] = 10; d[k + 2] = 16; }
  }
  if (convertir) convertir(d,W,H);
  cg.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(chico, 0, 0, W * ESCALA, H * ESCALA);
  if (!convertir && SHOTS[i].crt) { g.fillStyle = "rgba(0,0,0,0.22)"; for (let y = ESCALA - 1; y < H * ESCALA; y += ESCALA) g.fillRect(0, y, W * ESCALA, 1); }
  hud.textContent = `t=${t.toFixed(2)} plano ${i + 1} ${SHOTS[i].nombre || ""}`;
  return i;
};

window.ready = Promise.resolve(true);

// vista previa: ?t=3.2 para un fotograma; si no, se reproduce en bucle
const qs = new URLSearchParams(location.search);
if (qs.has("t")) window.renderAt(parseFloat(qs.get("t")));
else if (!qs.has("render")) {
  const t0 = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(bucle); };
  bucle();
}
