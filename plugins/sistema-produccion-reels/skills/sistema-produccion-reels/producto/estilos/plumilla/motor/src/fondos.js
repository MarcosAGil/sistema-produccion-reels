// fondos.js: los fondos del look plumilla, a sangre (llenan de sobra la pantalla aunque la cámara se aleje un poco).
// Un fondo nunca es un color plano: el papel lleva lápiz claro, la pared su lápiz vertical, el suelo sus tablas en
// perspectiva y la noche su polvo. Son ingredientes: un salón, una oficina, un almacén o una cocina se hacen con
// habitacion() y las cosas que se ponen encima.
import { C, S, W, H, TAU, azar, caja, claro, oscuro, alfa, forma, trazo, elipse, rrect, solido, clamp, luzSuave } from "./tinta.js";

const M = 500; // lo que sobra por cada lado (para el zum hacia fuera y los giros)

// la hoja de papel: color papel o crema, con lápiz blanco y, si se pide, las rayas azules de un cuaderno
export function papel(o = {}) {
  forma(caja(-M, -M, W + 2 * M, H + 2 * M), { crudo: true, linea: false, relleno: o.color || C.papel, key: "papel", tex: [{ k: "lapiz", c: "#fffaf0", al: 0.45, per: 700, a: -0.6 }] });
  if (o.rayado) {
    const g = S.g; g.save(); g.strokeStyle = C.azulRegla; g.lineWidth = 1.6; g.beginPath();
    for (let y = -M + 20; y < H + M; y += o.rayado === true ? 64 : o.rayado) { const R = azar("ray", y); g.moveTo(-M, y); g.lineTo(W + M, y + R.n(2)); }
    g.stroke();
    g.strokeStyle = "rgba(212,56,44,0.35)"; g.beginPath(); g.moveTo(120, -M); g.lineTo(122, H + M); g.stroke(); g.restore();
  }
}

// una pared de color con su lápiz vertical y una mancha de luz arriba a la izquierda
export function pared(y0 = -M, y1 = H + M, color = C.crema, key = "pared") {
  forma(caja(-M, y0, W + 2 * M, y1 - y0), { crudo: true, linea: false, relleno: color, key, tex: [
    { k: "lapiz", c: claro(color, 0.55), al: 0.5, per: 520, a: -1.45, len: 26 },
    { k: "lapiz", c: oscuro(color, 0.12), al: 0.22, per: 900, a: -1.5, len: 30, dens: (x, y) => clamp((x + y * 0.4) / 1500) },
  ] });
  luzSuave(elipse(260, y0 + (y1 - y0) * 0.3, 520, 380, -0.3, 40), "#fff6dc", key + "luz", 0.35);
}

// el suelo desde y0 hacia abajo. tipo: "tarima" (tablas que se van al fondo), "baldosa" (cuadros en perspectiva),
// "liso" (solo lápiz). color: el de la madera o la baldosa. fuga: el punto [x, y] hacia el que se van las líneas
export function suelo(y0 = 1300, o = {}) {
  const tipo = o.tipo || "tarima", color = o.color || (tipo === "baldosa" ? "#e9dcc4" : C.madera), key = o.key || "suelo";
  const [fx, fy] = o.fuga || [W / 2, y0 - 700];
  forma(caja(-M, y0, W + 2 * M, H + M - y0), { crudo: true, linea: false, relleno: color, key, tex: [
    { k: "lapiz", c: claro(color, 0.4), al: 0.35, per: 700, a: 0.03, len: 40 },
    { k: "lapiz", c: oscuro(color, 0.25), al: 0.22, per: 1100, a: -0.02, len: 30 },
  ] });
  const g = S.g;
  g.save(); g.strokeStyle = C.tinta; g.lineWidth = 2; g.globalAlpha = 0.55; g.beginPath();
  // las líneas que se van al fondo
  const paso = tipo === "baldosa" ? 150 : 120;
  for (let x = -M * 3; x <= W + M * 3; x += paso) {
    const k = (y0 - fy) / (H + M - fy);
    g.moveTo(fx + (x - fx) * k, y0); g.lineTo(x, H + M);
  }
  // las juntas que cruzan: cada vez más separadas al acercarse
  const filas = tipo === "baldosa" ? 9 : 14;
  for (let i = 1; i <= filas; i++) {
    const y = y0 + (H + M - y0) * Math.pow(i / filas, 1.7);
    if (tipo === "baldosa") { g.moveTo(-M, y); g.lineTo(W + M, y); }
    else { const R = azar(key, i); for (let x = -M + R.r(0, 300); x < W + M; x += R.r(260, 520)) { g.moveTo(x, y); g.lineTo(x + R.r(90, 240), y); } }
  }
  g.stroke();
  if (tipo === "tarima") { // la veta
    g.globalAlpha = 0.25; g.lineWidth = 1.2; g.beginPath(); const R = azar(key + "v");
    for (let k = 0; k < 60; k++) { const x = R.r(-M, W + M), y = R.r(y0 + 30, H + M), l = R.r(40, 140); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + R.n(5), x + l, y + R.n(3)); }
    g.stroke();
  }
  g.restore();
  // la sombra que deja la pared en el suelo, rayada
  forma(caja(-M, y0, W + 2 * M, 70), { crudo: true, linea: false, key: key + "sh", tex: [{ k: "trama", a: 0.8, gap: 6, al: 0.4, dens: (x, y) => 1 - (y - y0) / 70 }] });
}

// un cuarto visto de frente: pared, zócalo y suelo. Lo que va dentro (mesa, ventana, persona) se dibuja encima.
// o: horizonte (y del suelo), pared (color), suelo ({ tipo, color }), zocalo (true/false)
export function habitacion(o = {}) {
  const y0 = o.horizonte ?? 1300;
  pared(-M, y0, o.pared || C.crema, (o.key || "hab") + "p");
  suelo(y0, { key: (o.key || "hab") + "s", ...(o.suelo || {}) });
  if (o.zocalo !== false) solido(caja(-M, y0 - 34, W + 2 * M, 34), claro(o.pared || C.crema, 0.15), { key: (o.key || "hab") + "z", w: 3, crudo: true, hondo: 0 });
  trazo([[-M, y0], [W + M, y0]], { w: 4, key: (o.key || "hab") + "h" });
}

// una superficie de madera vista desde arriba (una mesa, un mostrador, una tabla de cocina), con su veta
export function madera(x0 = -M, y0 = -M, x1 = W + M, y1 = H + M, key = "madera", o = {}) {
  const Sd = azar("woodS", key), R = azar("woodR", key, S.B);
  forma(caja(x0, y0, x1 - x0, y1 - y0), { crudo: true, linea: o.borde ? C.tinta : false, w: 4, relleno: o.color || C.madera, key, tex: [
    { k: "lapiz", c: C.maderaC, al: 0.32, a: 0.02, len: 46, per: 900 }, { k: "lapiz", c: C.maderaO, al: 0.16, a: -0.03, len: 30, per: 1400 },
  ] });
  const g = S.g; g.beginPath();
  for (let y = y0; y < y1; y += Sd.r(11, 24)) {
    const f = Sd.r(0.002, 0.006), ph = Sd.r(0, TAU), A = Sd.r(1, 5);
    let baja = Sd.f() < 0.8, queda = Sd.r(40, 420);
    for (let x = x0; x <= x1; x += 22) {
      const yy = y + Math.sin(x * f + ph) * A + R.n(0.5);
      if (baja) g.lineTo(x, yy); else g.moveTo(x, yy);
      queda -= 22;
      if (queda <= 0) { baja = !baja; queda = baja ? Sd.r(60, 480) : Sd.r(10, 70); if (baja) g.moveTo(x, yy); }
    }
  }
  g.strokeStyle = C.tinta; g.lineWidth = 1.3; g.globalAlpha = 0.4; g.stroke(); g.globalAlpha = 1;
  // un nudo
  if (o.nudo !== false) { const nx = Sd.r(x0 + 150, x1 - 150), ny = Sd.r(y0 + 150, y1 - 150); for (let k = 1; k <= 4; k++) trazo(elipse(nx, ny, 12 * k, 5 * k, 0.05, 24), { cerrado: true, w: 1.4, alfa: 0.45, key: key + "n" + k }); }
}

// fuera: cielo con su lápiz, colinas con trama y, si se pide, un sol. o: horizonte, cielo, campo, sol [x, y, r], nubes
export function exterior(o = {}) {
  const y0 = o.horizonte ?? 1250, key = o.key || "fuera";
  forma(caja(-M, -M, W + 2 * M, y0 + M + 10), { crudo: true, linea: false, relleno: o.cielo || C.cieloC, key: key + "c", tex: [
    { k: "lapiz", c: C.cielo, al: 0.5, per: 500, a: -0.5, len: 22, dens: (x, y) => clamp(1 - (y + M) / (y0 + M) * 0.9) },
    { k: "lapiz", c: "#fffaf0", al: 0.4, per: 800, a: -0.5 },
  ] });
  if (o.sol) { const [sx, sy, sr] = o.sol; solido(elipse(sx, sy, sr, sr, 0, 40), C.amarillo, { key: key + "sol", hondo: 0, liso: true }); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; trazo([[sx + Math.cos(a) * sr * 1.25, sy + Math.sin(a) * sr * 1.25], [sx + Math.cos(a) * sr * 1.6, sy + Math.sin(a) * sr * 1.6]], { w: 4, key: key + "r" + k }); } }
  for (const [i, [nx, ny, ns]] of (o.nubes || []).entries()) nube(nx, ny, ns, key + "n" + i);
  // dos filas de colinas: la de atrás más clara
  const colina = (yb, A, col, k2) => { const P = [[-M, H + M]]; for (let x = -M; x <= W + M; x += 40) P.push([x, yb - A * (0.6 + 0.4 * Math.sin(x * 0.004 + k2)) - 30 * Math.sin(x * 0.011 + k2 * 2)]); P.push([W + M, H + M]); solido(P, col, { key: key + "col" + k2, hondo: 0.2, w: 3.5 }); };
  colina(y0 - 20, 120, o.lejos || C.verdeC, 1.3);
  colina(y0 + 60, 70, o.campo || C.verde, 4.1);
}
// una nube de lápiz con su contorno (s: su ancho)
export function nube(x, y, s, key = "nube") {
  // bultos redondos por arriba y unos más pequeños por abajo: una nube plana por debajo parece un pan
  const P = []; const R = azar(key);
  for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, r = s * (0.32 + R.r(0, 0.12)); P.push([x + Math.cos(a) * s * 0.5 + R.n(8), y + Math.sin(a) * r * 0.9]); }
  for (let i = 1; i <= 7; i++) { const u = i / 8, bx = x + s * 0.5 - u * s, bump = Math.sin(u * Math.PI * 4) ** 2; P.push([bx, y + s * (0.1 + 0.07 * bump) * Math.sin(u * Math.PI) + s * 0.04]); }
  forma(P, { relleno: "#fbf6ea", key, w: 3.5, tex: [{ k: "trama", a: 0.1, gap: 6, al: 0.35, dens: (px, py) => clamp((py - y + s * 0.02) / (s * 0.15)) }] });
}

// la noche: «dentro de la máquina» o una escena de noche. Marino con polvo y crucecitas que hierven.
// o: color, polvo (cuántas motas), hex (true: una rejilla hexagonal abajo, de circuito)
export function noche(o = {}) {
  const g = S.g; g.save(); g.fillStyle = o.color || C.marino; g.fillRect(-M, -M, W + 2 * M, H + 2 * M);
  const R = azar("polvo", o.key || "n"), J = azar("polvoj", o.key || "n", S.B);
  g.fillStyle = "rgba(150,160,220,0.28)"; g.beginPath();
  for (let i = 0; i < (o.polvo ?? 320); i++) g.rect(R.r(-M, W + M) + J.n(0.6), R.r(-M, H + M) + J.n(0.6), R.r(1, 2.6), R.r(1, 2.6));
  g.fill();
  g.strokeStyle = "rgba(80,88,160,0.55)"; g.lineWidth = 1.2; g.beginPath();
  for (let i = 0; i < 90; i++) { const x = R.r(-M, W + M), y = R.r(-M, H + M); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.moveTo(x, y - 5); g.lineTo(x, y + 5); }
  g.stroke();
  if (o.hex) {
    const y0 = o.hex === true ? 1350 : o.hex, size = 64, h = size * Math.sqrt(3);
    g.strokeStyle = "rgba(150,164,230,0.22)"; g.lineWidth = 1.4; g.beginPath(); let fila = 0;
    for (let y = y0; y < H + M; y += h * 0.5, fila++) for (let x = -M + (fila % 2) * size * 1.5; x < W + M; x += size * 3) {
      for (let k = 0; k <= 6; k++) { const a = k / 6 * TAU, px = x + Math.cos(a) * size + J.n(0.6), py = y + Math.sin(a) * size + J.n(0.6); if (k) g.lineTo(px, py); else g.moveTo(px, py); }
    }
    g.stroke();
  }
  g.restore();
}
// una estrellita de cuatro puntas que parpadea (de noche: brillos, ideas, magia)
export function estrella(x, y, s, color = C.blanco, key = "e") {
  const g = S.g, k = 0.75 + 0.25 * ((S.B + key.length) % 2);
  g.save(); g.fillStyle = color; g.beginPath(); s *= k;
  g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s);
  g.fill(); g.restore();
}
// un panel de color con borde de tinta (una pared de fondo detrás de un objeto, un recuadro de una viñeta)
export function panel(x, y, w, h, color = C.cieloC, key = "panel", o = {}) {
  solido(o.r ? rrect(x, y, w, h, o.r) : caja(x, y, w, h), color, { key, hondo: 0.2, w: o.w ?? 4, ...o });
}
