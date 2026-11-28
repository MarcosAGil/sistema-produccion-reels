// El fondo: la pizarra verde con su grano, su moteado lento y los restos de borrado de otras clases; y, si se quiere
// ver el aula, el marco de madera, la bandeja con tizas y la pared. Lo llama main.js en cada plano con la cámara
// puesta (coordenadas del mundo, 1080 × 1920); el plano lo elige con su campo «pizarra»:
//
//   pizarra: { semilla: 3, restos: 1, rejilla: false | "cuadros" | "renglones", marco: false | { x, y, w, h } }
//
//   semilla   cambia el dibujo de los restos de borrado (una por vídeo, o una por pizarra si se ven varias)
//   restos    0 = recién lavada; 1 = la de siempre (velos suaves de borrador); 2 = muy usada (no más)
//   rejilla   líneas pintadas, finas y apagadas, para escribir encima (la tiza siempre gana)
//   marco     el plano general del aula: la pizarra es ese rectángulo, con marco, bandeja y pared alrededor
//
// borron(x, y, w, h) deja en la pizarra el velo de algo que se borró (lo usa main.js al borrar; se puede usar suelto).
import { S, RNG, lienzo } from "./base.js";
import { PIZARRA } from "./tiza.js";

const X0 = -800, Y0 = -1100, AN = 2680, AL = 4120, ESC = 0.3;   // el trozo de mundo que cubre la pizarra cacheada
const CACHE = new Map();

function pizarraBase(semilla, restos) {
  const k = semilla + ":" + restos;
  if (CACHE.has(k)) return CACHE.get(k);
  const w = Math.round(AN * ESC), h = Math.round(AL * ESC), c = lienzo(w, h), g = c.getContext("2d"), R = RNG("pizarra", semilla);
  g.fillStyle = PIZARRA.verde; g.fillRect(0, 0, w, h);
  // el moteado lento: manchas muy grandes un 4 % más claras u oscuras
  g.save(); g.filter = "blur(30px)";
  for (let i = 0; i < 70; i++) {
    const x = R.r(0, w), y = R.r(0, h), r = R.r(40, 160);
    g.fillStyle = R.f() < 0.5 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.06)";
    g.beginPath(); g.ellipse(x, y, r, r * R.r(0.5, 1), R.r(0, 3), 0, Math.PI * 2); g.fill();
  }
  g.restore();
  // los restos de borrado: barridas anchas en arco, casi invisibles, de otras clases
  if (restos > 0) {
    g.save(); g.filter = "blur(5px)"; g.lineCap = "round";
    const n = Math.round(22 * restos);
    for (let i = 0; i < n; i++) {
      const cx = R.r(0, w), cy = R.r(0, h), rr = R.r(60, 190), a0 = R.r(0, 6.3), a1 = a0 + R.r(0.8, 2.2);
      g.strokeStyle = `rgba(235,240,230,${R.r(0.018, 0.04) * Math.min(1.4, restos)})`; g.lineWidth = R.r(18, 45);
      g.beginPath(); g.arc(cx, cy, rr, a0, a1); g.stroke();
      // las rayas que deja el fieltro dentro de la barrida
      g.lineWidth = 1.2; g.strokeStyle = `rgba(235,240,230,${R.r(0.02, 0.05)})`;
      for (let k2 = -2; k2 <= 2; k2++) { g.beginPath(); g.arc(cx, cy, rr + k2 * 5, a0 + 0.1, a1 - 0.1); g.stroke(); }
    }
    // algún fantasma de letra o de línea mal borrada, muy flojo
    for (let i = 0; i < Math.round(8 * restos); i++) {
      g.strokeStyle = `rgba(240,240,230,${R.r(0.025, 0.05)})`; g.lineWidth = R.r(1.5, 2.5);
      const x = R.r(0, w), y = R.r(0, h);
      g.beginPath(); g.moveTo(x, y); for (let k2 = 0; k2 < 5; k2++) g.lineTo(x + k2 * R.r(8, 16), y + R.n(8)); g.stroke();
    }
    g.restore();
  }
  CACHE.set(k, c);
  return c;
}

// el grano fino de la pizarra: motas claras y oscuras de 1 px, pegadas al mundo
let GRANO = null;
const PAT = new WeakMap();
function granoFino() {
  if (GRANO) return GRANO;
  const N = 256, c = lienzo(N, N), g = c.getContext("2d"), im = g.createImageData(N, N), R = RNG("grano-pizarra");
  for (let i = 0; i < N * N; i++) {
    const v = R.f(), j = i * 4;
    if (v < 0.07) { im.data[j] = im.data[j + 1] = im.data[j + 2] = 255; im.data[j + 3] = Math.round(R.r(8, 22)); }
    else if (v > 0.9) { im.data[j] = im.data[j + 1] = im.data[j + 2] = 0; im.data[j + 3] = Math.round(R.r(18, 40)); }
  }
  g.putImageData(im, 0, 0);
  return (GRANO = c);
}

export function pizarra(g, o = {}) {
  const semilla = o.semilla ?? 1, restos = o.restos ?? 1, m = o.marco;
  g.save();
  if (m) {
    // la pared del aula (cálida), con su zócalo pintado abajo
    g.fillStyle = PIZARRA.pared; g.fillRect(X0, Y0, AN, AL);
    g.fillStyle = PIZARRA.zocalo; g.fillRect(X0, m.y + m.h + 170, AN, AL);
    g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(X0, m.y + m.h + 170, AN, 6);
    g.beginPath(); g.rect(m.x, m.y, m.w, m.h); g.clip();
  }
  g.imageSmoothingEnabled = true;
  g.drawImage(pizarraBase(semilla, restos), X0, Y0, AN, AL);
  let pat = PAT.get(g); if (!pat) { pat = g.createPattern(granoFino(), "repeat"); PAT.set(g, pat); }
  g.fillStyle = pat; g.fillRect(X0, Y0, AN, AL);
  if (o.rejilla) rejilla(g, o.rejilla, m);
  g.restore();
  if (m) marco(g, m, semilla);
}

function rejilla(g, tipo, m) {
  const x0 = m ? m.x : -400, x1 = m ? m.x + m.w : 1480, y0 = m ? m.y : -400, y1 = m ? m.y + m.h : 2300;
  g.save(); g.strokeStyle = "rgba(232,214,140,0.13)"; g.lineWidth = 2;
  if (tipo === "cuadros") {
    for (let x = 0; x < x1; x += 90) if (x > x0) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
    for (let x = -90; x > x0; x -= 90) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
  }
  for (let y = 60; y < y1; y += tipo === "cuadros" ? 90 : 120) if (y > y0) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); if (tipo === "renglones") { g.beginPath(); g.moveTo(x0, y + 34); g.lineTo(x1, y + 34); g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1; } }
  g.restore();
}

// el marco de madera, la bandeja con tres tizas y el borrador apoyado
function marco(g, m, semilla) {
  const b = 30, R = RNG("marco", semilla);
  g.save();
  // sombra del marco sobre la pared
  g.fillStyle = "rgba(40,30,20,0.25)"; g.fillRect(m.x - b + 8, m.y - b + 10, m.w + 2 * b, m.h + 2 * b);
  g.fillStyle = PIZARRA.madera;
  g.fillRect(m.x - b, m.y - b, m.w + 2 * b, b); g.fillRect(m.x - b, m.y + m.h, m.w + 2 * b, b);
  g.fillRect(m.x - b, m.y, b, m.h); g.fillRect(m.x + m.w, m.y, b, m.h);
  // la veta y los cantos (luz arriba, sombra abajo)
  g.strokeStyle = "rgba(60,35,15,0.35)"; g.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) { const y = m.y - b + 4 + i * 4.5 + R.n(1); g.beginPath(); g.moveTo(m.x - b, y); g.lineTo(m.x + m.w + b, y + R.n(2)); g.stroke(); }
  g.fillStyle = "rgba(255,230,190,0.25)"; g.fillRect(m.x - b, m.y - b, m.w + 2 * b, 3);
  g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(m.x, m.y, m.w, 5); g.fillRect(m.x, m.y, 5, m.h);
  // la bandeja
  const ty = m.y + m.h + b;
  g.fillStyle = PIZARRA.maderaOscura; g.fillRect(m.x - b - 10, ty - 6, m.w + 2 * b + 20, 34);
  g.fillStyle = PIZARRA.maderaClara; g.fillRect(m.x - b - 10, ty - 6, m.w + 2 * b + 20, 6);
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(m.x - b - 4, ty + 28, m.w + 2 * b + 8, 10);
  // tres tizas y el borrador
  const tizas = [["#f2efe4", 0.18], ["#f6d86b", 0.24], ["#f2a1b4", 0.29]];
  for (const [c, k] of tizas) { const x = m.x + m.w * k; g.fillStyle = c; g.fillRect(x, ty - 16, 54, 11); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x, ty - 8, 54, 3); }
  borrador(g, m.x + m.w * 0.72, ty - 22, 1, 0);
  g.restore();
}

// el borrador de fieltro: un taco de madera con el fieltro gris debajo. (x, y) es su centro; s, la escala; ang, el giro
export function borrador(g, x, y, s = 1, ang = 0) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.roundRect(-118, -26, 244, 66, 12); g.fill();
  g.fillStyle = PIZARRA.fieltro; g.beginPath(); g.roundRect(-122, 8, 244, 26, 6); g.fill();
  g.fillStyle = "rgba(255,255,255,0.18)"; for (let i = -110; i < 110; i += 9) g.fillRect(i, 12, 2, 18);
  g.fillStyle = PIZARRA.madera; g.beginPath(); g.roundRect(-118, -34, 236, 46, 14); g.fill();
  g.fillStyle = PIZARRA.maderaClara; g.beginPath(); g.roundRect(-112, -30, 224, 12, 6); g.fill();
  g.strokeStyle = "rgba(60,35,15,0.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo(-100, -4); g.bezierCurveTo(-30, -10, 30, 2, 100, -6); g.stroke();
  g.restore();
}

// el velo de algo que se borró: una nube de tiza muy floja, alargada en el sentido de la barrida
export function borron(x, y, w, h, o = {}) {
  const g = S.fondo || S.g, R = RNG("borron", o.key ?? x + ":" + y);
  g.save(); g.filter = "blur(10px)";
  for (let i = 0; i < 7; i++) {
    g.fillStyle = `rgba(235,238,228,${(o.fuerza ?? 1) * R.r(0.03, 0.06)})`;
    g.beginPath(); g.ellipse(x + R.r(0.1, 0.9) * w, y + R.r(0.2, 0.8) * h, w * R.r(0.2, 0.45), h * R.r(0.25, 0.5), R.n(0.2), 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
