// El montaje de la pizarra: dibuja el plano que toca en el segundo t (la pizarra, la cámara y la tiza encima), las
// transiciones entre planos y la luz del aula. window.renderAt(t), window.SHOT_SPANS y window.ready son lo que usa la
// carpeta para hacer cada fotograma (motor/lib/escena-hilo.mjs). No hace falta tocarlo: los planos van en shots.js.
//
// Cada plano se pinta en dos capas: la pizarra (fondo) y la tiza (todo lo que se escribe). Al acabar, el grano de la
// pizarra se come la tiza (tiza.erosiona), así que cualquier pieza sale con su textura sin hacer nada.
//
// Las transiciones las dice el plano que se va (tr):
//   'corte'   corte seco (lo normal dentro de una misma idea)
//   'sigue'   el mismo sitio partido en dos: no cambia nada, solo el plano
//   'borra'   el borrador de fieltro barre la pizarra en cinco pasadas (0,8 s) y deja un velo; debajo, el plano nuevo
//             empieza a escribirse sobre la pizarra limpia. Es el cambio de idea.
//   'panel'   la hoja de la pizarra se desliza a la izquierda con su canto de madera y descubre la de detrás (0,6 s):
//             «y detrás de esto...», un capítulo nuevo.
import { S, W, H, clamp, EZ, RNG } from "./base.js";
import { pizarra, borrador } from "./pizarra.js";
import { erosiona, PIZARRA } from "./tiza.js";
import { porDefecto, matriz } from "./camara.js";
import { SHOTS } from "./shots.js";

const lienzo = document.getElementById("c");
lienzo.width = W; lienzo.height = H;
const g = lienzo.getContext("2d");
const nuevo = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
const capaA = nuevo(), capaB = nuevo(), bufA = nuevo(), bufB = nuevo();
const DURA = { borra: 0.8, panel: 0.6 };

window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.DURATION = SHOTS.length ? SHOTS[SHOTS.length - 1].end : 0;

const camaraDe = (s, t) => { const lt = t - s.start, u = clamp(lt / Math.max(1e-3, s.end - s.start)); return { lt, u, m: matriz((s.camara || porDefecto)(u, lt)) }; };

// la tiza de un plano en su capa (sin la pizarra)
function tiza(i, t, capa) {
  const s = SHOTS[i], { lt, u, m } = camaraDe(s, t), k = capa.getContext("2d");
  k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = "source-over"; k.filter = "none";
  k.clearRect(0, 0, W, H);
  S.g = k; S.t = t; S.B = Math.floor(t * 12 + 1e-6);
  k.setTransform(...m);
  k.save(); s.dibujo(lt, t, u); k.restore();
  if (s.encima) { k.setTransform(1, 0, 0, 1, 0, 0); k.save(); s.encima(lt, t, u); k.restore(); }
  erosiona(k, m);
  return m;
}
// un plano entero (pizarra + tiza) en el lienzo D
function plano(D, i, t, capa) {
  const s = SHOTS[i], { lt, u, m } = camaraDe(s, t);
  D.setTransform(1, 0, 0, 1, 0, 0); D.globalAlpha = 1; D.globalCompositeOperation = "source-over"; D.filter = "none";
  D.fillStyle = PIZARRA.verde; D.fillRect(0, 0, W, H);
  D.setTransform(...m);
  S.fondo = D; S.g = D; S.t = t; S.B = Math.floor(t * 12 + 1e-6);
  pizarra(D, s.pizarra || {});
  if (s.fondo) { D.save(); s.fondo(lt, t, u); D.restore(); }
  tiza(i, t, capa);
  D.setTransform(1, 0, 0, 1, 0, 0); D.drawImage(capa, 0, 0);
}

// el camino del borrador: cinco pasadas de lado a lado, de arriba abajo (en la pantalla)
const PASADAS = [[-140, 330], [1220, 420], [-140, 640], [1220, 760], [-140, 990], [1220, 1120], [-140, 1330], [1220, 1440], [-140, 1650]];
function caminoHasta(k) {
  const n = PASADAS.length - 1, f = clamp(k) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i;
  const pts = PASADAS.slice(0, i + 1), a = PASADAS[i], b = PASADAS[i + 1];
  pts.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]);
  return { pts, dir: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
function barrido(t, iA, iB, k) {
  plano(g, iB, t, capaB);
  tiza(iA, t, capaA);
  const ka = capaA.getContext("2d"), { pts, dir } = caminoHasta(EZ.io(k));
  // el velo: lo borrado no desaparece del todo enseguida (se va apagando hasta el final de la barrida)
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.1 * (1 - k * k); g.filter = "blur(5px)"; g.drawImage(capaA, 0, 0); g.restore();
  // el fieltro se lleva la tiza por donde pasa
  ka.save(); ka.setTransform(1, 0, 0, 1, 0, 0); ka.globalCompositeOperation = "destination-out";
  ka.lineCap = "round"; ka.lineJoin = "round"; ka.lineWidth = 300; ka.strokeStyle = "#000";
  ka.beginPath(); pts.forEach((p, j) => (j ? ka.lineTo(p[0], p[1]) : ka.moveTo(p[0], p[1]))); ka.stroke(); ka.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(capaA, 0, 0);
  // las rayas del fieltro en la pizarra, muy flojas
  g.globalAlpha = 0.05 * (1 - k); g.strokeStyle = "#e8ece0"; g.lineWidth = 2;
  for (let r = -120; r <= 120; r += 22) { g.beginPath(); pts.forEach((p, j) => (j ? g.lineTo(p[0], p[1] + r) : g.moveTo(p[0], p[1] + r))); g.stroke(); }
  g.globalAlpha = 1;
  // el borrador y el polvo que suelta
  const p = pts[pts.length - 1], R = RNG("polvo-borrador", Math.floor(t * 12));
  g.fillStyle = "rgba(240,240,230,0.7)";
  for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(p[0] + R.n(130), p[1] + 40 + R.r(0, 90), R.r(0.8, 2.2), 0, Math.PI * 2); g.fill(); }
  borrador(g, p[0], p[1], 1.25, Math.max(-0.25, Math.min(0.25, dir * 0.12)) + (Math.cos(dir) > 0 ? -0.06 : 0.06));
  g.restore();
}
function panel(t, iA, iB, k) {
  const e = EZ.io(k), dx = -e * (W + 60);
  plano(bufA.getContext("2d"), iA, t, capaA);
  plano(bufB.getContext("2d"), iB, t, capaB);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(bufB, 0, 0);
  const borde = W + dx;
  // la sombra del panel sobre la pizarra de detrás
  const sb = g.createLinearGradient(borde, 0, borde + 70, 0); sb.addColorStop(0, "rgba(0,0,0,0.45)"); sb.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = sb; g.fillRect(borde, 0, 70, H);
  g.drawImage(bufA, dx, 0);
  // el canto de madera del panel
  g.fillStyle = PIZARRA.madera; g.fillRect(borde, 0, 26, H);
  g.fillStyle = PIZARRA.maderaClara; g.fillRect(borde, 0, 5, H);
  g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(borde + 20, 0, 6, H);
}

// la luz del aula: una ventana arriba a la izquierda y una caída suave hacia las esquinas
function luz() {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const l = g.createRadialGradient(280, 420, 40, 280, 420, 1300);
  l.addColorStop(0, "rgba(255,248,225,0.07)"); l.addColorStop(1, "rgba(255,248,225,0)");
  g.fillStyle = l; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H * 0.5, H * 0.78);
  v.addColorStop(0, "rgba(5,15,10,0)"); v.addColorStop(1, "rgba(5,15,10,0.42)");
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.restore();
}

window.renderAt = (t) => {
  if (!SHOTS.length) return;
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const prev = SHOTS[i - 1], d = prev ? DURA[prev.tr] : 0, k = d ? (t - SHOTS[i].start) / d : 1;
  if (prev && d && k < 1) { if (prev.tr === "borra") barrido(t, i - 1, i, k); else panel(t, i - 1, i, k); }
  else plano(g, i, t, capaB);
  luz();
};
window.ready = Promise.resolve(true);
