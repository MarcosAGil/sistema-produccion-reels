// El montaje del cuaderno: dibuja el plano que toca en el segundo t (la página, la cámara y lo que se dibuja encima),
// las transiciones entre planos y el grano. window.renderAt(t), window.SHOT_SPANS y window.ready son lo que usa la
// carpeta para hacer cada fotograma (motor/lib/escena-hilo.mjs). No hace falta tocarlo: los planos van en shots.js.
//
// Las transiciones las dice el plano que se va (tr):
//   'corte'    corte seco (lo normal dentro de una misma idea)
//   'sigue'    el mismo sitio partido en dos: no cambia nada, solo el plano
//   'pasa'     se pasa la página: la hoja vieja se levanta por la esquina de abajo y deja ver la nueva (0,55 s)
//   'desliza'  la hoja se arranca hacia arriba y deja ver la siguiente, quieta debajo (0,45 s; sin hueco oscuro)
import { S, W, H, TAU, clamp, EZ } from "./base.js";
import { pagina, grano } from "./pagina.js";
import { ponCamara, porDefecto } from "./camara.js";
import { SHOTS } from "./shots.js";

const lienzo = document.getElementById("c");
lienzo.width = W; lienzo.height = H;
const g = lienzo.getContext("2d");
const nuevo = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
const bufA = nuevo(), bufB = nuevo();
const DURA = { pasa: 0.55, desliza: 0.45 };

window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.DURATION = SHOTS.length ? SHOTS[SHOTS.length - 1].end : 0;

function plano(ctx, i, t) {
  const s = SHOTS[i], lt = t - s.start, u = clamp(lt / Math.max(1e-3, s.end - s.start));
  S.g = ctx; S.t = t; S.B = Math.floor(t * 12 + 1e-6);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ponCamara(ctx, (s.camara || porDefecto)(u, lt));
  ctx.save(); pagina(s.pagina || {}); ctx.restore();
  ctx.save(); s.dibujo(lt, t, u); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (s.encima) { ctx.save(); s.encima(lt, t, u); ctx.restore(); }   // lo que va pegado a la pantalla, no a la página
}

// la hoja que se pasa: A (la vieja) se dobla por una línea que avanza desde la esquina de abajo a la derecha
function pasaPagina(A, k) {
  const L = Math.hypot(W, H) * 2.15, dx = -W, dy = -H * 0.9, dl = Math.hypot(dx, dy), nx = dx / dl, ny = dy / dl;
  const D = [W + nx * L * k, H + ny * L * k], M = [(W + D[0]) / 2, (H + D[1]) / 2], px = -ny, py = nx, BIG = 6000;
  const semi = (sg) => { g.beginPath(); g.moveTo(M[0] + px * BIG, M[1] + py * BIG); g.lineTo(M[0] - px * BIG, M[1] - py * BIG); g.lineTo(M[0] - px * BIG + sg * nx * BIG, M[1] - py * BIG + sg * ny * BIG); g.lineTo(M[0] + px * BIG + sg * nx * BIG, M[1] + py * BIG + sg * ny * BIG); g.closePath(); };
  // la sombra que la hoja levantada echa sobre la nueva
  g.save(); semi(-1); g.clip();
  const sb = g.createLinearGradient(M[0], M[1], M[0] - nx * 90, M[1] - ny * 90); sb.addColorStop(0, "rgba(30,20,10,0.35)"); sb.addColorStop(1, "rgba(30,20,10,0)");
  g.fillStyle = sb; g.fillRect(0, 0, W, H); g.restore();
  // lo que queda de la hoja vieja
  g.save(); semi(1); g.clip(); g.drawImage(A, 0, 0); g.restore();
  // la solapa: el revés de la hoja (se trasluce el dibujo, al revés), reflejada sobre la línea del doblez
  const m = 2 * (M[0] * nx + M[1] * ny);
  g.save(); semi(1); g.clip();
  g.setTransform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, m * nx, m * ny);
  g.shadowColor = "rgba(30,20,10,0.35)"; g.shadowBlur = 30;
  g.fillStyle = "#ebe0c9"; g.fillRect(0, 0, W, H);
  g.shadowColor = "rgba(0,0,0,0)"; g.globalAlpha = 0.1; g.drawImage(A, 0, 0); g.globalAlpha = 1;
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  g.setTransform(1, 0, 0, 1, 0, 0);
  const lz = g.createLinearGradient(M[0], M[1], M[0] + nx * 420, M[1] + ny * 420); lz.addColorStop(0, "rgba(255,252,240,0.35)"); lz.addColorStop(0.3, "rgba(0,0,0,0)"); lz.addColorStop(1, "rgba(60,40,20,0.18)");
  g.fillStyle = lz; g.fillRect(0, 0, W, H);
  g.restore();
}

// 'desliza': la hoja vieja sube y se va por arriba, como una hoja que se arranca del taco; la nueva está debajo, quieta.
// Sin hueco oscuro entre las dos: solo el borde de la hoja (una línea de grafito) y una sombra corta sobre la nueva.
function arrancaHoja(A, B, e) {
  const dy = -e * (H + 40), borde = H + dy, inc = 0.035 * Math.sin(e * Math.PI);   // la hoja se tuerce un poco al subir
  g.drawImage(B, 0, 0);
  if (borde <= 0) return;
  g.save();
  const sb = g.createLinearGradient(0, borde, 0, borde + 46); sb.addColorStop(0, "rgba(40,30,20,0.28)"); sb.addColorStop(1, "rgba(40,30,20,0)");
  g.fillStyle = sb; g.fillRect(0, borde, W, 46);
  g.translate(W / 2, borde); g.rotate(inc); g.translate(-W / 2, -borde);
  g.drawImage(A, 0, dy);
  g.strokeStyle = "rgba(111,106,99,0.8)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-20, borde); g.lineTo(W + 20, borde); g.stroke();
  g.restore();
}

window.renderAt = (t) => {
  if (!SHOTS.length) return;
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const prev = SHOTS[i - 1], d = prev ? DURA[prev.tr] : 0, k = d ? (t - SHOTS[i].start) / d : 1;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (prev && d && k < 1) {
    const ctxA = bufA.getContext("2d"), ctxB = bufB.getContext("2d");
    plano(ctxA, i - 1, t); plano(ctxB, i, t);
    S.g = g; g.setTransform(1, 0, 0, 1, 0, 0);
    if (prev.tr === "pasa") { g.drawImage(bufB, 0, 0); pasaPagina(bufA, EZ.io(k)); }
    else arrancaHoja(bufA, bufB, EZ.io(k));
  } else plano(g, i, t);
  S.g = g; S.t = t; S.B = Math.floor(t * 12 + 1e-6);
  grano();
};
window.ready = Promise.resolve(true);
void TAU;
