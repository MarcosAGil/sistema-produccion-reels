// main.js: el montaje del look plumilla. Busca el plano del segundo t, le pone su cámara, lo dibuja, le pone encima lo
// que va quieto en la pantalla (K.encima) y el grano del papel, y hace las transiciones. window.renderAt(t),
// window.SHOT_SPANS y window.ready son lo que usa la carpeta para hacer cada fotograma (motor/lib/escena-hilo.mjs).
// No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// El dibujo va «a unos»: 24 dibujos por segundo (el segundo se redondea), y la línea hierve 12 veces por segundo.
// Transiciones (las dice el plano que se va, en tr):
//   "cut"      corte seco (lo normal)
//   "sigue"    nada: el mismo sitio partido en dos planos
//   "barrido"  la hoja se va entera hacia la izquierda y la siguiente entra pegada a ella (nada se parte)
//   "iris"     un círculo de tinta con el borde rayado se cierra en s.iris [x, y] y se abre en el siguiente (irisEntra)
//   "hoja"     la hoja siguiente sube por encima, con su sombra rayada, como una página nueva del cuaderno
import { SHOTS } from "./shots.js";
import { C, S, W, H, TAU, EZ, azar, clamp, empieza, grano, tiembla, traza, elipse } from "./tinta.js";
import { aplica, respira } from "./camara.js";

const lienzo = document.getElementById("c");
lienzo.width = W; lienzo.height = H;
const out = lienzo.getContext("2d");
const hace = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c.getContext("2d"); };
const bufA = hace(), bufB = hace();

window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.DURATION = SHOTS.length ? SHOTS[SHOTS.length - 1].end : 0;

const a24 = (t) => Math.floor(t * 24 + 1e-6) / 24;

function pinta(g, i, t) {
  const s = SHOTS[i], tq = a24(t), lt = tq - s.start, u = clamp(lt / Math.max(1e-3, s.end - s.start));
  empieza(g, tq);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none";
  g.fillStyle = s.noche ? C.marino : C.papel; g.fillRect(0, 0, W, H);
  g.save();
  aplica((s.camara || respira())(lt, u));
  s.dibuja(lt, tq, u);
  g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (const f of S.encima) { g.save(); f(); g.restore(); }
  // el papel por encima de todo: grano y un poco de sombra en los bordes, como una hoja bajo una lámpara
  const v = g.createRadialGradient(W / 2, H * 0.45, H * 0.32, W / 2, H * 0.5, H * 0.72);
  v.addColorStop(0, "rgba(90,55,25,0)"); v.addColorStop(1, s.noche ? "rgba(0,0,0,0.35)" : "rgba(90,55,25,0.16)");
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  grano(s.noche ? { oscuro: "rgba(0,0,0,0.18)", claro: "rgba(200,210,255,0.08)" } : {});
}

// el iris de tinta: todo negro tinta menos un círculo de borde rayado
function iris(g, cx, cy, r) {
  S.g = g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const col = "#1d120b";
  g.beginPath(); g.rect(-10, -10, W + 20, H + 20);
  const P = tiembla(elipse(cx, cy, Math.max(1, r), Math.max(1, r), 0, 140), true, Math.min(4, 0.6 + r * 0.02), "iris", 9);
  g.moveTo(P[0][0], P[0][1]); for (const p of P) g.lineTo(p[0], p[1]); g.closePath();
  g.fillStyle = col; g.fill("evenodd");
  if (r > 2) {
    const R = azar("irisR", S.B), n = Math.min(1600, Math.floor(r * TAU / 2.2));
    g.strokeStyle = col; g.lineWidth = 1.8; g.lineCap = "round"; g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = R.r(0, TAU), L = R.r(3, 12) + (R.f() < 0.28 ? R.r(10, 34) : 0), sl = R.n(0.4), r0 = r + R.r(2, 6), r1 = r - L, ax = Math.cos(a), ay = Math.sin(a);
      g.moveTo(cx + ax * r0, cy + ay * r0); g.lineTo(cx + ax * r1 - ay * L * sl, cy + ay * r1 + ax * L * sl);
    }
    g.stroke();
  }
  g.restore();
}

function renderFrame(t) {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < (SHOTS[0] ? SHOTS[0].start : 0) ? 0 : SHOTS.length - 1;
  const s = SHOTS[i], prev = SHOTS[i - 1], ult = i === SHOTS.length - 1, tq = a24(t);
  out.setTransform(1, 0, 0, 1, 0, 0);
  const WB = 0.24, IT = 0.32, HT = 0.42;
  // barrido: la hoja de antes se va entera hacia la izquierda y la nueva entra pegada a ella desde la derecha, con su
  // canto de tinta y una sombra rayada. Las dos hojas se ven enteras: nada se parte ni se repite.
  const sale = !ult && s.tr === "barrido" && tq > s.end - WB, entra = prev && prev.tr === "barrido" && tq < s.start + WB;
  if (sale || entra) {
    const a = sale ? i : i - 1, b = a + 1, A = SHOTS[a], B = SHOTS[b];
    const p = sale ? (tq - (A.end - WB)) / (2 * WB) : 0.5 + (tq - B.start) / (2 * WB), k = EZ.va(clamp(p));
    pinta(bufA, a, Math.min(t, A.end - 1e-3)); pinta(bufB, b, Math.max(t, B.start));
    const xb = Math.round((1 - k) * W);
    out.fillStyle = C.papel; out.fillRect(0, 0, W, H);
    out.drawImage(bufA.canvas, xb - W, 0);
    // la sombra que la hoja nueva deja sobre la vieja: rayas en diagonal que se apagan hacia la izquierda
    S.g = out; empieza(out, tq);
    out.save(); out.beginPath(); out.rect(xb - 70, 0, 70, H); out.clip();
    out.fillStyle = "rgba(58,36,23,0.12)"; out.fillRect(xb - 70, 0, 70, H);
    out.strokeStyle = "rgba(58,36,23,0.45)"; out.lineWidth = 1.4; out.beginPath();
    for (let y = -80; y < H + 80; y += 6) { out.moveTo(xb, y); out.lineTo(xb - 70, y + 40); }
    out.stroke(); out.restore();
    out.drawImage(bufB.canvas, xb, 0);
    // el canto de la hoja nueva, una línea de tinta que tiembla
    const P = []; for (let y = -20; y <= H + 20; y += 60) P.push([xb, y]);
    out.strokeStyle = C.tinta; out.lineWidth = 4.5; out.lineCap = "round"; traza(tiembla(P, false, 2, "canto", 20), false); out.stroke();
    return;
  }
  // hoja: la nueva sube por encima de la de antes
  if (prev && prev.tr === "hoja" && tq < s.start + HT) {
    const k = EZ.va((tq - s.start) / HT), y = (1 - k) * H;
    pinta(bufA, i - 1, t); pinta(bufB, i, t);
    out.drawImage(bufA.canvas, 0, 0);
    S.g = out; empieza(out, tq);
    out.save(); out.beginPath(); out.rect(0, y - 60, W, 60); out.clip();
    out.strokeStyle = "rgba(58,36,23,0.5)"; out.lineWidth = 1.3; out.beginPath();
    for (let x = -60; x < W + 60; x += 6) { out.moveTo(x, y); out.lineTo(x + 40, y - 40 - (x % 18)); }
    out.stroke(); out.restore();
    out.drawImage(bufB.canvas, 0, 0, W, H, 0, y, W, H);
    out.strokeStyle = C.tinta; out.lineWidth = 4; out.beginPath(); out.moveTo(0, y + 1); out.lineTo(W, y + 3); out.stroke();
    return;
  }
  pinta(out, i, t);
  if (!ult && s.tr === "iris" && tq > s.end - IT) { const [x, y] = s.iris || [W / 2, H / 2]; iris(out, x, y, (1 - EZ.va((tq - (s.end - IT)) / IT)) * 2300); }
  if (prev && prev.tr === "iris" && tq < s.start + IT) { const [x, y] = s.irisEntra || [W / 2, H / 2]; iris(out, x, y, EZ.va((tq - s.start) / IT) * 2300); }
}

window.renderAt = (t) => renderFrame(t);
// las letras se cargan antes del primer dibujo (un lienzo no espera a que lleguen)
const letras = ['700 60px "Lora Plumilla"', '400 60px "Lora Plumilla"', 'italic 400 60px "Instrument Plumilla"', '500 60px "Mono Plumilla"'];
window.ready = Promise.all(letras.map((f) => document.fonts.load(f))).then(() => document.fonts.ready).then(() => true);
