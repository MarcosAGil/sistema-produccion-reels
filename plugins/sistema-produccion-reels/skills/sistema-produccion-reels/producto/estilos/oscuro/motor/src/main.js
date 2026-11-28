// El montaje del look oscuro: dibuja el SVG del plano que toca en el segundo t, lo encuadra con su cámara y le pone
// encima el goteo. window.renderAt(t), window.SHOT_SPANS y window.ready son lo que usa la carpeta para hacer cada
// fotograma (motor/lib/escena-hilo.mjs). No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
import { SHOTS } from "./shots.js";
import { encuadre, goteo, semilla } from "./camara.js";

const dib = document.getElementById("dib"), cam = document.getElementById("cam"), got = document.getElementById("goteo");
let ultimo = null, ultimoGoteo = null;

window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.DURATION = SHOTS.length ? SHOTS[SHOTS.length - 1].end : 0;

window.renderAt = (t) => {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < (SHOTS[0] ? SHOTS[0].start : 0) ? 0 : SHOTS.length - 1;
  const s = SHOTS[i], lt = t - s.start, u = Math.min(1, Math.max(0, lt / Math.max(1e-3, s.end - s.start)));
  // el dibujo solo se vuelve a poner si ha cambiado (un dibujo quieto se queda y solo se mueve la cámara)
  const svg = s.dibujo(lt, t, u);
  if (svg !== ultimo) { dib.innerHTML = svg; ultimo = svg; }
  const e = encuadre(s.camara, u, t);
  cam.setAttribute("transform", `scale(${e.k.toFixed(5)}) translate(${(-e.x0).toFixed(3)},${(-e.y0).toFixed(3)})`);
  // el goteo: true (el de su nombre), un número (otra semilla) o false
  const g = s.goteo === false || s.goteo == null ? "" : goteo(s.goteo === true ? semilla(s.nombre + i) : s.goteo, u);
  if (g !== ultimoGoteo) { got.innerHTML = g; ultimoGoteo = g; }
};
// la letra de los rótulos se carga antes del primer fotograma (si no, el primero saldría con otra letra)
window.ready = (document.fonts ? document.fonts.load("800 100px Lapiz").then(() => document.fonts.ready) : Promise.resolve()).then(() => true);
