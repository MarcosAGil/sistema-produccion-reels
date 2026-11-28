// Las metáforas: figuras hechas solo con líneas finas y puntos, para contar con ellas cualquier idea. Todas se
// dibujan hasta u (0 a 1), en coordenadas del mundo 2D (con la vista que haya puesta) y aceptan las opciones de trazo
// (ancho, color, al, brillo...). Las que se mueven solas reciben t.
import { TINTA, c } from "./tinta.js";
import { arco, circulo, elipse, linea, rect, suavizar, trazo } from "./trazo.js";
import { punto } from "./puntos.js";

const tr = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
// u repartido en n partes seguidas: parte(u, i, n) va de 0 a 1 mientras u pasa por la parte i.
export const parte = (u, i, n, solapa = 0) => tr(u * n, i - solapa * i / n, i + 1);

// ---------------------------------------------------------------- escalones
// n escalones de contorno fino que suben de izquierda a derecha, desde (x, y) (la base del primero) hasta ancho × alto.
// u: cuántos se han levantado (cada uno sube desde abajo). Devuelve el centro de arriba de cada escalón, para que un
// punto salte por ellos (salto() de puntos.js).
export function escalones(g, x, y, n, ancho, alto, u = 1, o = {}) {
  const w = ancho / n, cimas = [];
  for (let i = 0; i < n; i++) {
    const h = (alto * (i + 1)) / n, s = parte(u, i, n), top = y - h * (1 - Math.pow(1 - s, 3));
    cimas.push([x + w * i + w / 2, y - h]);
    if (s <= 0) continue;
    rect(g, x + w * i + w * 0.08, top, w * 0.84, y - top, 1, o);
  }
  return cimas;
}

// ---------------------------------------------------------------- órbita
// Una órbita discontinua (rx, ry, girada giro) alrededor de (x, y), con su satélite en el ángulo ang. u: lo dibujado.
export function orbita(g, x, y, rx, ry, ang, u = 1, o = {}) {
  elipse(g, x, y, rx, ry, o.giro || 0, u, { ancho: 1.6, discontinua: [6, 10], brillo: 0.6, ...o });
  if (u < 1) return null;
  const cg = Math.cos(o.giro || 0), sg = Math.sin(o.giro || 0), ex = Math.cos(ang) * rx, ey = Math.sin(ang) * ry;
  const sx = x + ex * cg - ey * sg, sy = y + ex * sg + ey * cg;
  punto(g, sx, sy, o.satelite || 9, { color: o.color, al: o.al ?? 1 });
  return [sx, sy];
}

// ---------------------------------------------------------------- red
// Todas las parejas de n cosas, en orden: [[0,1], [0,2], [1,2], [0,3]...]. Cada cosa nueva se une con las de antes.
export const pares = (n) => { const p = []; for (let b = 1; b < n; b++) for (let a = 0; a < b; a++) p.push([a, b]); return p; };
// Nodos repartidos en un círculo (o en un óvalo si ry): [[x, y], ...].
export const enCirculo = (n, x, y, r, ry = r, giro = 0) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + giro + (i / n) * 6.2832; return [x + Math.cos(a) * r, y + Math.sin(a) * ry]; });
// Una red: los nodos (puntos) y las líneas entre las parejas que digas (todas si no). u: cuántas líneas se han dibujado
// (cada una sale de su nodo y llega al otro). o.radio: el de los puntos; o.nodos: cuántos se ven (puede ser 3,4: el
// cuarto está entrando); o.lineas: opciones de las líneas.
export function red(g, nodos, u = 1, o = {}) {
  const P = o.pares || pares(nodos.length), n = P.length, vistos = o.nodos ?? nodos.length;
  P.forEach(([a, b], i) => {
    if (a >= Math.ceil(vistos) || b >= Math.ceil(vistos)) return;
    const s = tr(u * n, i, i + (o.solapa ?? 2.5));
    if (s > 0) linea(g, nodos[a][0], nodos[a][1], nodos[b][0], nodos[b][1], s, { ancho: 1.6, brillo: 0.8, ...(o.lineas || {}) });
  });
  nodos.forEach((p, i) => {
    const s = Math.max(0, Math.min(1, vistos - i));
    if (s > 0) punto(g, p[0], p[1], (o.radio || 14) * (0.4 + 0.6 * s), { al: s, color: o.color });
  });
}

// ---------------------------------------------------------------- gráfica
// Unos ejes en L (x, y: el origen, abajo a la izquierda) y la curva de fn (de 0 a 1 en x → 0 a 1 en y) dibujada hasta
// u. Devuelve la punta de la curva. o.ejes: false para no dibujarlos; o.ejesU: lo dibujado de los ejes.
export function grafica(g, x, y, w, h, fn, u = 1, o = {}) {
  if (o.ejes !== false) trazo(g, [[x, y - h * 1.04], [x, y], [x + w * 1.04, y]], o.ejesU ?? 1, { ancho: 1.6, color: TINTA.tenue, brillo: 0.3 });
  const pts = [];
  for (let i = 0; i <= 80; i++) { const s = i / 80; pts.push([x + w * s, y - h * fn(s)]); }
  return trazo(g, pts, u, { ancho: 3, cabeza: 10, ...o });
}

// ---------------------------------------------------------------- reloj
// Un reloj: esfera, doce marcas y dos agujas. horas: la hora (3,5 son las tres y media; si corre, las agujas giran).
export function reloj(g, x, y, r, horas, u = 1, o = {}) {
  circulo(g, x, y, r, u, o);
  if (u < 1) return;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, r0 = r * (i % 3 ? 0.88 : 0.8); linea(g, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, 1, { ...o, ancho: 1.4, brillo: 0.4 }); }
  const ah = (horas / 12) * 6.2832 - Math.PI / 2, am = (horas % 1) * 6.2832 - Math.PI / 2;
  linea(g, x, y, x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5, 1, { ...o, ancho: 3.2 });
  linea(g, x, y, x + Math.cos(am) * r * 0.75, y + Math.sin(am) * r * 0.75, 1, { ...o, ancho: 2.2 });
  punto(g, x, y, 6, { color: o.color, halo: 0 });
}

// ---------------------------------------------------------------- meta
// Una meta: un mástil en (x, y) (el pie) y su bandera, que ondea con t. u: lo dibujado (primero el mástil).
export function meta(g, x, y, alto, t = 0, u = 1, o = {}) {
  linea(g, x, y, x, y - alto, Math.min(1, u * 1.6), { ancho: 2.6, ...o });
  const s = tr(u, 0.55, 1);
  if (s <= 0) return;
  const w = alto * 0.42, h = alto * 0.26, pts = [];
  for (let i = 0; i <= 12; i++) { const q = i / 12; pts.push([x + w * q, y - alto + Math.sin(t * 5 - q * 4) * h * 0.08 * q]); }
  for (let i = 12; i >= 0; i--) { const q = i / 12; pts.push([x + w * q, y - alto + h + Math.sin(t * 5 - q * 4) * h * 0.08 * q]); }
  trazo(g, pts, s, { ancho: 2.2, ...o });
}

// ---------------------------------------------------------------- porciones
// Un círculo partido en n porciones (una tarta, una pizza, un reparto). u: primero el círculo, luego los cortes uno a
// uno. o.fuera: { i: separación } aparta esas porciones del centro (la que se lleva alguien).
export function porciones(g, x, y, r, n, u = 1, o = {}) {
  const fuera = o.fuera || {};
  const cuantas = Object.keys(fuera).length;
  if (!cuantas) circulo(g, x, y, r, Math.min(1, u * 2), o);
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + (i / n) * 6.2832, a1 = a0 + 6.2832 / n, sep = fuera[i] || 0, am = (a0 + a1) / 2;
    const cx = x + Math.cos(am) * sep, cy = y + Math.sin(am) * sep, s = tr(u, 0.5 + (i / n) * 0.5, 0.5 + ((i + 1) / n) * 0.5);
    if (cuantas) arco(g, cx, cy, r, a0, a1, Math.min(1, u * 2), o);
    if (s > 0) linea(g, cx, cy, cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, s, { ancho: 1.8, ...o });
    if (cuantas && sep > 0) linea(g, cx, cy, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, 1, { ancho: 1.8, ...o });
  }
}

// ---------------------------------------------------------------- libro
const bez = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n, r = 1 - q; return [r * r * a[0] + 2 * r * q * c[0] + q * q * b[0], r * r * a[1] + 2 * r * q * c[1] + q * q * b[1]]; });
// Un libro abierto de frente, con el lomo en (x, y) (abajo) y ancho w. hoja: una hoja que pasa de la derecha a la
// izquierda mientras va de 0 a 1 (si corre, pasan hojas). u: lo dibujado.
export function libro(g, x, y, w, hoja = 0, u = 1, o = {}) {
  const m = w / 2, h = w * 0.6, caida = h * 0.07;
  // una página: el borde de abajo cae un poco hacia fuera, el de fuera sube recto y el de arriba vuelve al lomo hundido
  const pagina = (lado, ex = 1, alza = 0) => {
    const xo = x + lado * m * ex, yb = y - caida - alza, yt = y - h - caida * 0.4 - alza;
    return [...bez([x, y], [x + lado * m * ex * 0.45, y + caida * 0.3 - alza * 0.6], [xo, yb]), [xo, yt], ...bez([xo, yt], [x + lado * m * ex * 0.5, y - h - caida * 0.6 - alza * 0.6], [x, y - h + caida * 0.6]).slice(1), [x, y]];
  };
  // la tapa, debajo y un poco más ancha
  trazo(g, [...bez([x - m * 1.04, y - caida + 16], [x - m * 0.4, y + 22], [x, y + 18]), ...bez([x, y + 18], [x + m * 0.4, y + 22], [x + m * 1.04, y - caida + 16]).slice(1)], u, { ...o, color: o.color || TINTA.tenue, ancho: (o.ancho || 2.4) * 0.8 });
  trazo(g, pagina(-1), u, o); trazo(g, pagina(1), u, o);
  if (u < 1) return;
  // las líneas de texto de cada página
  for (let i = 0; i < 7; i++) for (const lado of [-1, 1]) {
    const yy = y - h * (0.82 - i * 0.1), x0 = x + lado * m * 0.14, x1 = x + lado * m * (i === 6 ? 0.55 : 0.84);
    trazo(g, [[x0, yy - caida * 0.15], [x1, yy - caida * 0.35]], 1, { ...o, ancho: 1.2, color: TINTA.tenue, brillo: 0 });
  }
  const f = hoja % 1;
  if (f > 0.01 && f < 0.99) { const lado = Math.cos(f * Math.PI); trazo(g, pagina(Math.sign(lado) || 1, Math.abs(lado), Math.sin(f * Math.PI) * h * 0.1), 1, { ...o, ancho: (o.ancho || 2.4) * 0.8 }); }
}

// ---------------------------------------------------------------- balanza
// Una balanza con el pie en (x, y) y los platos a w de distancia. inclina: de -1 (pesa la izquierda) a 1.
export function balanza(g, x, y, w, inclina = 0, u = 1, o = {}) {
  const alto = w * 0.9, a = inclina * 0.32, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2, top = y - alto;
  trazo(g, [[x - w * 0.22, y], [x + w * 0.22, y]], u, o);
  linea(g, x, y, x, top, u, o);
  if (u < 1) return;
  linea(g, x - dx, top - dy, x + dx, top + dy, 1, o);
  for (const [px, py] of [[x - dx, top - dy], [x + dx, top + dy]]) {
    linea(g, px, py, px - w * 0.14, py + w * 0.3, 1, { ...o, ancho: 1.4 }); linea(g, px, py, px + w * 0.14, py + w * 0.3, 1, { ...o, ancho: 1.4 });
    arco(g, px, py + w * 0.3, w * 0.16, 0, Math.PI, 1, o);
  }
  punto(g, x, top, 8, { color: o.color, halo: 0.5 });
}

// ---------------------------------------------------------------- engranaje
// Una rueda dentada que gira (giro en radianes): un proceso, una máquina, algo que funciona. r es el radio de paso (a
// media altura del diente): dos engranajes que se tocan están a rA + rB. Los dientes son trapecios del mismo tamaño
// en todos los engranajes si tienen el mismo paso (2πr / dientes): para que casen, usa engrana(). o: las de trazo,
// velo (0,05), eje (radio del agujero, r × 0,3), radios (n de radios dentro; 0 sin ellos).
export function engranaje(g, x, y, r, dientes = 10, giro = 0, u = 1, o = {}) {
  const paso = (6.2832 * r) / dientes, h = Math.min(r * 0.22, paso * 0.55), pts = [];
  const re = r + h / 2, ri = r - h / 2, ap = 6.2832 / dientes;
  for (let i = 0; i < dientes; i++) {
    const a = giro + i * ap;
    // hueco, flanco que sube, cima y flanco que baja (la cima más estrecha que la base: un trapecio)
    pts.push([x + Math.cos(a - ap * 0.5) * ri, y + Math.sin(a - ap * 0.5) * ri]);
    pts.push([x + Math.cos(a - ap * 0.27) * ri, y + Math.sin(a - ap * 0.27) * ri]);
    pts.push([x + Math.cos(a - ap * 0.16) * re, y + Math.sin(a - ap * 0.16) * re]);
    pts.push([x + Math.cos(a + ap * 0.16) * re, y + Math.sin(a + ap * 0.16) * re]);
    pts.push([x + Math.cos(a + ap * 0.27) * ri, y + Math.sin(a + ap * 0.27) * ri]);
  }
  pts.push(pts[0]);
  if ((o.velo ?? 0.05) > 0 && u > 0) {
    g.save(); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
    g.fillStyle = c(o.colorVelo || o.color || TINTA.linea, (o.velo ?? 0.05) * (o.al ?? 1) * Math.min(1, u * 1.4)); g.fill(); g.restore();
  }
  trazo(g, pts, u, o);
  const eje = o.eje ?? r * 0.3;
  circulo(g, x, y, eje, u, o);
  for (let i = 0; i < (o.radios || 0); i++) { const a = giro + (i / o.radios) * 6.2832; linea(g, x + Math.cos(a) * eje, y + Math.sin(a) * eje, x + Math.cos(a) * ri * 0.82, y + Math.sin(a) * ri * 0.82, tr(u, 0.5, 1), { ...o, ancho: 1.4, al: 0.6 * (o.al ?? 1) }); }
}
// El engranaje que casa con A ({ x, y, r, n, giro }) en la dirección ang (radianes; 0 a la derecha), con n dientes:
// devuelve { x, y, r, n, giro } con el centro a la distancia justa y girado para que sus dientes entren en los huecos
// de A. Gira al revés que A y más deprisa si es más pequeño: si A gira, vuelve a llamar a engrana con el giro nuevo.
export function engrana(A, n, ang = 0) {
  const r = (A.r * n) / A.n, x = A.x + Math.cos(ang) * (A.r + r), y = A.y + Math.sin(ang) * (A.r + r);
  const giro = ang + Math.PI + Math.PI / n - (ang - (A.giro || 0)) * (A.n / n);
  return { x, y, r, n, giro };
}

// ---------------------------------------------------------------- marcas
// Un visto (bien) o una cruz (mal) dentro de un círculo, en (x, y). que: "bien" o "mal".
export function marca(g, x, y, r, que = "bien", u = 1, o = {}) {
  const col = o.color || (que === "bien" ? TINTA.frio : TINTA.acento);
  circulo(g, x, y, r, Math.min(1, u * 1.6), { ...o, color: col });
  const s = tr(u, 0.5, 1);
  if (que === "bien") trazo(g, [[x - r * 0.42, y + r * 0.02], [x - r * 0.1, y + r * 0.34], [x + r * 0.46, y - r * 0.3]], s, { ...o, color: col, ancho: 3 });
  else { linea(g, x - r * 0.38, y - r * 0.38, x + r * 0.38, y + r * 0.38, Math.min(1, s * 2), { ...o, color: col, ancho: 3 }); linea(g, x + r * 0.38, y - r * 0.38, x - r * 0.38, y + r * 0.38, Math.max(0, s * 2 - 1), { ...o, color: col, ancho: 3 }); }
}

// ---------------------------------------------------------------- cinta
// Una línea discontinua cuyos trazos corren hacia delante a velocidad vel (px por segundo): un camino que avanza,
// un flujo, algo que se mueve. Con vel 0, quieta (lo que se ha parado).
export function cinta(g, pts, t, vel = 120, u = 1, o = {}) {
  return trazo(g, pts, u, { discontinua: [22, 16], corre: t * vel, ...o });
}

// ---------------------------------------------------------------- nudo
// Un ovillo de líneas que se enredan alrededor de (x, y): lo complicado, lo atascado. lio: de 0 (una línea casi
// recta) a 1 (un nudo apretado); t lo hace bullir despacio. n: vueltas.
export function nudo(g, x, y, r, lio = 1, t = 0, u = 1, o = {}) {
  const pts = [], n = o.vueltas || 7, N = 420;
  for (let i = 0; i <= N; i++) {
    const s = i / N, a = s * n * 6.2832, b = s * (n * 1.618) * 6.2832 + t * 0.6;
    const rr = r * (0.55 + 0.45 * Math.sin(b + t * 0.4));
    const nx = x + (s - 0.5) * r * 3.2 * (1 - lio) + Math.cos(a + t * 0.3) * rr * lio, ny = y + Math.sin(a * 1.07) * rr * lio * 0.9;
    pts.push([nx, ny]);
  }
  return trazo(g, pts, u, { ancho: 1.8, ...o });
}
