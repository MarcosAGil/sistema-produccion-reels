// El montaje del estilo profesor: el papel con su grano, los planos (shots.js), la cabecera (etiqueta y dato), el
// profesor y la cortina de puntos, y window.renderAt(t), lo que usa la carpeta para dibujar cada fotograma.
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
import { SHOTS, DURATION, CORTINAS, GESTOS } from "./shots.js";
import { crearProfesor } from "./profesor.js";
import { cortina } from "./piezas.js";
import { numero, range } from "./anim.js";

const W = 1080, H = 1920;
const $ = (id) => document.getElementById(id);

// el grano del papel: ruido fijo, con semilla (igual en todos los fotogramas)
{
  const c = $("grano"), g = c.getContext("2d"), im = g.createImageData(c.width, c.height);
  let r = 12345;
  for (let k = 0; k < im.data.length; k += 4) { r = (r * 1103515245 + 12345) & 0x7fffffff; const v = 200 + (r % 56); im.data[k] = v; im.data[k + 1] = v - 3; im.data[k + 2] = v - 8; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0);
}

let voz = null;
try { voz = (await import("/escena/voz.js")).v; } catch { voz = null; } // sin voz (la hoja de piezas): la boca quieta
const prof = crearProfesor($("profesor"), voz);
const pintaCortina = cortina($("cortina"));
const planos = $("planos"), etiqueta = $("etiqueta"), dato = $("dato"), hud = $("hud");

const hechos = new Map();
function plano(i) {
  if (!hechos.has(i)) {
    const capa = document.createElement("div");
    capa.className = "plano"; capa.style.display = "block"; // a la vista mientras se construye: las piezas se miden
    planos.appendChild(capa);
    hechos.set(i, { capa, s: SHOTS[i].build({ capa, W, H }) });
  }
  return hechos.get(i);
}

window.DURATION = DURATION;
window.SHOTS = SHOTS; window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.renderAt = (t) => {
  let idx = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const def = SHOTS[idx], p = plano(idx);
  for (const [i, h] of hechos) h.capa.style.display = i === idx ? "block" : "none";
  const r = (p.s.update && p.s.update(t - def.start, t)) || {};
  // la cabecera: la etiqueta del apartado («// 01 · el problema») y su dato («VISITAS 53»: la cifra corre desde `a`)
  const et = r.etiqueta || "";
  if (etiqueta.textContent !== et) etiqueta.textContent = et;
  let html = "";
  if (r.dato) {
    const d = r.dato, v = d.valor == null || (d.a != null && t < d.a) ? "" : d.texto ? d.texto : numero(d.valor * (d.a == null ? 1 : 1 - (1 - range(t, d.a, d.a + 0.6)) ** 3));
    html = `${d.rotulo || ""}<b>${v}</b>${d.despues || ""}`;
  }
  if (dato.innerHTML !== html) dato.innerHTML = html;
  // todo el plano se acerca o se aleja (r.mueve: [escala, y, origen x, origen y, x] o nada): un acercamiento lento para
  // que nunca esté quieto del todo, o un golpe de cámara en el hook
  const [esc, dy, ox = 540, oy = 900, dx = 0] = r.mueve || [1, 0];
  p.capa.style.transformOrigin = `${ox}px ${oy}px`;
  p.capa.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${esc.toFixed(4)})`;
  prof.en(t, r.gestos || GESTOS);
  pintaCortina(t, CORTINAS);
  hud.textContent = `t=${t.toFixed(2)} plano ${idx}`;
  return idx;
};

// vista previa: ?t=3.2 para un fotograma; si no, se reproduce (?render: la carpeta dibuja, nada se reproduce)
const qs = new URLSearchParams(location.search);
const letras = ["100px Anton", "500 100px ISans", "600 100px ISans", "italic 100px ISerif", "500 100px JMono"];
window.ready = Promise.all(letras.map((f) => document.fonts.load(f))).then(() => document.fonts.ready).then(() => true);
if (qs.has("t")) window.ready.then(() => window.renderAt(parseFloat(qs.get("t"))));
else if (!qs.has("render")) {
  const t0 = performance.now();
  const loop = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
