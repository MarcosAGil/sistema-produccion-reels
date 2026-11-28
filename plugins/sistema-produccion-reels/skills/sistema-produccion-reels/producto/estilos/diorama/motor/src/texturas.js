// Las texturas, hechas con código en un canvas (nada se descarga): color, relieve (mapa de normales) y rugosidad.
// Todas se repiten sin costura. Se hacen una vez y se guardan.
import * as THREE from 'three';
import { azar } from './anim.js';

const cache = new Map();
const una = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

// ---------- ruido que se repite (periodo entero) ----------
function ruido(seed, periodo) {
  const r = azar(seed), P = periodo, g = new Float32Array(P * P);
  for (let i = 0; i < P * P; i++) g[i] = r();
  const at = (x, y) => g[(((y % P) + P) % P) * P + (((x % P) + P) % P)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
// fbm: u, v de 0 a 1; base = celdas de la primera octava
export function fbm(seed, base = 4, oct = 5, gan = 0.5) {
  const capas = Array.from({ length: oct }, (_, i) => ruido(seed + i * 101, base << i));
  return (u, v) => {
    let s = 0, a = 1, n = 0;
    for (let i = 0; i < oct; i++) { s += capas[i](u * (base << i), v * (base << i)) * a; n += a; a *= gan; }
    return s / n;
  };
}

function lienzo(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function textura(c, { repetir = true, srgb = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
// de un relieve (Float32Array w*h, 0..1) a un mapa de normales que se repite
function normalDe(alto, w, h, fuerza = 2) {
  const c = lienzo(w, h), g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
  const A = (x, y) => alto[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (A(x + 1, y) - A(x - 1, y)) * fuerza, dy = (A(x, y + 1) - A(x, y - 1)) * fuerza;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return textura(c, { srgb: false });
}
function grises(alto, w, h, f = (x) => x) {
  const c = lienzo(w, h), g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
  for (let i = 0; i < w * h; i++) { const v = Math.max(0, Math.min(255, f(alto[i]) * 255)); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  return c;
}
// lee el relieve de un canvas dibujado (su luminancia)
function relieveDe(c) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) a[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.55 + d[i * 4 + 2] * 0.15) / 255;
  return a;
}

// ---------- la tierra: el detalle de la pared excavada (gris neutro; el color lo pone la capa) ----------
// arañazos verticales de la pala, grumos, granos y piedrecitas. Una repetición = 2 m.
export const tierra = () => una('tierra', () => {
  const N = 1024, alto = new Float32Array(N * N), luz = new Float32Array(N * N);
  const f = fbm(11, 6, 6, 0.55), raya = fbm(12, 3, 4), grano = fbm(13, 64, 3, 0.6), grumo = fbm(14, 16, 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, i = y * N + x;
    const r = raya(u * 8 % 1, v * 0.5 % 1); // arañazos: estirados en vertical
    const s = Math.abs(Math.sin((u * 8 + r * 0.9) * Math.PI * 6));
    const gr = grano(u, v), gm = grumo(u, v), b = f(u, v);
    alto[i] = b * 0.45 + gm * 0.3 + gr * 0.15 + (1 - s) * 0.1 * r;
    luz[i] = 0.78 + (b - 0.5) * 0.5 + (gr - 0.5) * 0.45 + (gm - 0.5) * 0.25 - (gm < 0.3 ? 0.15 : 0);
  }
  // piedrecitas y granos claros, con su relieve
  const r = azar(77);
  for (let k = 0; k < 520; k++) {
    const cx = r() * N, cy = r() * N, rad = 1.2 + r() ** 4 * 7, tono = 0.75 + r() * 0.45;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      const q = 1 - (dx * dx + dy * dy) / (rad * rad); if (q <= 0) continue;
      const i = (((Math.round(cy + dy) % N) + N) % N) * N + (((Math.round(cx + dx) % N) + N) % N);
      alto[i] += Math.sqrt(q) * 0.12 * rad / 6; luz[i] = luz[i] * (1 - q * 0.7) + tono * q * 0.7;
    }
  }
  const c = grises(luz, N, N);
  return { map: textura(c), normalMap: normalDe(alto, N, N, 9) };
});

// ---------- el césped visto de cerca (de arriba): briznas cortadas en todas direcciones. Una repetición = 1,5 m ----------
export const cesped = () => una('cesped', () => {
  const N = 1024, c = lienzo(N), g = c.getContext('2d');
  g.fillStyle = '#3d6b22'; g.fillRect(0, 0, N, N);
  const r = azar(21), manchas = fbm(22, 4, 4);
  const pinta = (x, y, ang, l, col, w) => {
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
      g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(ang) * l, y + oy + Math.sin(ang) * l);
      g.strokeStyle = col; g.lineWidth = w; g.stroke();
    }
  };
  g.lineCap = 'round';
  for (let k = 0; k < 52000; k++) {
    const x = r() * N, y = r() * N, m = manchas(x / N, y / N);
    const h = 74 + r() * 24 + (m - 0.5) * 20, s = 48 + r() * 25, li = 24 + r() * 26 + (m - 0.5) * 14;
    pinta(x, y, r() * Math.PI * 2, 4 + r() * 10, `hsl(${h},${s}%,${li}%)`, 1 + r() * 1.6);
  }
  // alguna hoja de trébol y brizna seca, sin pasarse
  for (let k = 0; k < 900; k++) pinta(r() * N, r() * N, r() * 6.3, 3 + r() * 6, `hsl(${48 + r() * 20},${30 + r() * 20}%,${40 + r() * 15}%)`, 1);
  const alto = relieveDe(c);
  return { map: textura(c), normalMap: normalDe(alto, N, N, 5) };
});

// ---------- madera: tablas de valla, mangos ----------
// 512 × 2048: de cerca (una mesa en primer plano) no se ven los píxeles
export const madera = (tono = 'pino') => una('madera' + tono, () => {
  const W = 512, H = 2048, c = lienzo(W, H), g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
  const veta = fbm(31, 4, 5), fino = fbm(32, 64, 3), poro = fbm(33, 256, 1);
  const base = tono === 'pino' ? [176, 132, 88] : tono === 'gris' ? [150, 140, 128] : [112, 76, 48];
  const alto = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const w = Math.sin((u * 14 + veta(u, v * 0.25) * 6) * Math.PI) * 0.5 + 0.5;
    const po = poro(u, v * 0.25);
    const k = 0.82 + w * 0.22 + (fino(u, v) - 0.5) * 0.18 - (po > 0.72 ? 0.08 : 0);
    alto[i] = w * 0.6 + fino(u, v) * 0.3 + po * 0.1;
    d[i * 4] = base[0] * k; d[i * 4 + 1] = base[1] * k; d[i * 4 + 2] = base[2] * k; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return { map: textura(c), normalMap: normalDe(alto, W, H, 3) };
});

// ---------- tejado de teja cerámica (teja mixta): filas de tejas curvas. Una repetición = 2 × 2 m ----------
export const tejas = () => una('tejas', () => {
  const N = 1024, filas = 6, cols = 9, c = lienzo(N), g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data;
  const alto = new Float32Array(N * N), r = azar(41), tonos = Array.from({ length: filas * cols }, () => 0.82 + r() * 0.3);
  const suc = fbm(42, 8, 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fy = y / N * filas, fila = Math.floor(fy), py = fy - fila;
    const fx = x / N * cols + (fila % 2) * 0.5, col = Math.floor(fx), px = fx - col;
    const curva = Math.sin(px * Math.PI);                     // la teja es una onda
    const solape = py < 0.12 ? py / 0.12 : 1;                 // la sombra de la fila de arriba
    const h = curva * 0.7 + py * 0.3;
    const i = y * N + x, tn = tonos[(fila * cols + ((col % cols) + cols) % cols) % tonos.length] * (0.75 + curva * 0.3) * (0.55 + 0.45 * solape);
    const s = 0.85 + suc(x / N, y / N) * 0.3;
    alto[i] = h;
    d[i * 4] = 178 * tn * s; d[i * 4 + 1] = 86 * tn * s; d[i * 4 + 2] = 58 * tn * s; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return { map: textura(c), normalMap: normalDe(alto, N, N, 6) };
});

// ---------- revoco blanco (las paredes) ----------
export const revoco = () => una('revoco', () => {
  const N = 512, f = fbm(51, 8, 5), gr = fbm(52, 64, 2), alto = new Float32Array(N * N), luz = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, a = f(x / N, y / N), b = gr(x / N, y / N); alto[i] = a * 0.5 + b * 0.5; luz[i] = 0.9 + (a - 0.5) * 0.08 + (b - 0.5) * 0.05; }
  return { map: textura(grises(luz, N, N)), normalMap: normalDe(alto, N, N, 2.5) };
});

// ---------- baldosas del patio (piedra gris con junta). Una repetición = 1,2 m ----------
export const baldosas = () => una('baldosas', () => {
  const N = 512, n = 4, f = fbm(61, 8, 4), r = azar(62), tonos = Array.from({ length: n * n }, () => 0.85 + r() * 0.25);
  const c = lienzo(N), g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data, alto = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fx = x / N * n, fy = y / N * n, px = fx % 1, py = fy % 1, junta = Math.min(px, 1 - px, py, 1 - py) < 0.03;
    const i = y * N + x, k = junta ? 0.55 : tonos[Math.floor(fy) * n + Math.floor(fx)] * (0.9 + f(x / N, y / N) * 0.2);
    alto[i] = junta ? 0 : 0.6 + f(x / N, y / N) * 0.2;
    d[i * 4] = 196 * k; d[i * 4 + 1] = 190 * k; d[i * 4 + 2] = 180 * k; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return { map: textura(c), normalMap: normalDe(alto, N, N, 4) };
});

// ---------- corteza ----------
export const corteza = () => una('corteza', () => {
  const W = 256, H = 512, f = fbm(71, 6, 5), alto = new Float32Array(W * H), luz = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x, s = Math.abs(Math.sin((u * 7 + f(u, v * 0.3) * 2.5) * Math.PI));
    alto[i] = s * 0.7 + f(u, v) * 0.3; luz[i] = 0.35 + s * 0.35 + (f(u, v) - 0.5) * 0.2;
  }
  const c = grises(luz, W, H);
  const g = c.getContext('2d'); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8a6d55'; g.fillRect(0, 0, W, H);
  return { map: textura(c), normalMap: normalDe(alto, W, H, 6) };
});

// ---------- hojas: un racimo de hojas con transparencia, para las tarjetas de las copas ----------
export const hojas = (tono = 0) => una('hojas' + tono, () => {
  const N = 256, c = lienzo(N), g = c.getContext('2d'), r = azar(81 + tono);
  for (let k = 0; k < 26; k++) {
    const x = 20 + r() * (N - 40), y = 20 + r() * (N - 40), l = 26 + r() * 22, a = r() * Math.PI * 2;
    g.save(); g.translate(x, y); g.rotate(a);
    const h = 95 + tono * 12 + r() * 25, li = 22 + r() * 18;
    const gr = g.createLinearGradient(0, -l * 0.3, 0, l * 0.3);
    gr.addColorStop(0, `hsl(${h},55%,${li + 10}%)`); gr.addColorStop(1, `hsl(${h},60%,${li}%)`);
    g.beginPath(); g.moveTo(-l * 0.5, 0); g.quadraticCurveTo(0, -l * 0.32, l * 0.5, 0); g.quadraticCurveTo(0, l * 0.32, -l * 0.5, 0);
    g.fillStyle = gr; g.fill();
    g.beginPath(); g.moveTo(-l * 0.5, 0); g.lineTo(l * 0.45, 0); g.strokeStyle = `hsla(${h},40%,${li + 22}%,0.6)`; g.lineWidth = 1.2; g.stroke();
    g.restore();
  }
  return { map: textura(c, { repetir: false }) };
});

// ---------- el agua: olas pequeñas que se repiten (normales) ----------
export const olas = () => una('olas', () => {
  const N = 512, alto = new Float32Array(N * N), r = azar(91);
  const ondas = Array.from({ length: 14 }, () => ({ kx: Math.round((r() - 0.5) * 16), ky: Math.round((r() - 0.5) * 16), f: r() * 6.3, a: 0.3 + r() }));
  const f = fbm(92, 8, 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let h = 0; const u = x / N, v = y / N;
    for (const o of ondas) h += Math.sin((o.kx * u + o.ky * v) * Math.PI * 2 + o.f) * o.a / (1 + Math.hypot(o.kx, o.ky) * 0.15);
    alto[y * N + x] = h * 0.08 + f(u, v) * 0.5;
  }
  return { normalMap: normalDe(alto, N, N, 5) };
});

// ---------- plástico de manguera: estrías finas a lo largo ----------
export const estrias = () => una('estrias', () => {
  const W = 64, H = 256, alto = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) alto[y * W + x] = Math.sin(y / H * Math.PI * 2 * 24) * 0.5 + 0.5;
  return { normalMap: normalDe(alto, W, H, 2) };
});

// ---------- asfalto: grano fino con piedrecitas claras y alguna mancha. Una repetición = 2 m ----------
export const asfalto = () => una('asfalto', () => {
  const N = 512, f = fbm(101, 6, 4), gr = fbm(102, 128, 2, 0.7), alto = new Float32Array(N * N), luz = new Float32Array(N * N), r = azar(103);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, a = f(x / N, y / N), b = gr(x / N, y / N); alto[i] = b * 0.8 + a * 0.2; luz[i] = 0.62 + (b - 0.5) * 0.5 + (a - 0.5) * 0.22; }
  for (let k = 0; k < 2600; k++) { const i = Math.floor(r() * N) * N + Math.floor(r() * N); luz[i] = 0.85 + r() * 0.15; alto[i] += 0.3; }
  return { map: textura(grises(luz, N, N)), normalMap: normalDe(alto, N, N, 5) };
});

// ---------- tarima de madera: tablas largas con juntas y vetas. Una repetición = 1,2 × 1,2 m ----------
export const tarima = () => una('tarima', () => {
  const N = 2048, tablas = 8, c = lienzo(N), g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data;
  const alto = new Float32Array(N * N), veta = fbm(111, 4, 5), fino = fbm(112, 96, 3), r = azar(113);
  const tonos = Array.from({ length: tablas * 3 }, () => 0.8 + r() * 0.35), cortes = Array.from({ length: tablas }, () => r());
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fy = (y / N) * tablas, fila = Math.floor(fy), py = fy - fila;
    const u = (x / N + cortes[fila]) % 1, tramo = Math.floor(u * 2.0), pu = (u * 2.0) % 1;
    const junta = py < 0.035 || pu < 0.006;
    const w = Math.sin(((y / N) * 40 + veta(x / N * 0.5, y / N) * 5 + fila) * Math.PI) * 0.5 + 0.5;
    const k = junta ? 0.45 : tonos[fila * 3 + tramo] * (0.84 + w * 0.18 + (fino(x / N, y / N) - 0.5) * 0.14);
    const i = y * N + x;
    alto[i] = junta ? 0 : 0.7 + w * 0.15;
    d[i * 4] = 176 * k; d[i * 4 + 1] = 128 * k; d[i * 4 + 2] = 84 * k; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return { map: textura(c), normalMap: normalDe(alto, N, N, 3) };
});

// ---------- azulejo blanco con junta (cocina, baño, metro). Una repetición = 0,6 m ----------
export const azulejo = () => una('azulejo', () => {
  const N = 512, n = 4, f = fbm(121, 8, 3), r = azar(122), tonos = Array.from({ length: n * n }, () => 0.94 + r() * 0.06);
  const c = lienzo(N), g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data, alto = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fx = (x / N) * n, fy = (y / N) * n, px = fx % 1, py = fy % 1, m = Math.min(px, 1 - px, py, 1 - py);
    const i = y * N + x, junta = m < 0.025, k = junta ? 0.72 : tonos[Math.floor(fy) * n + Math.floor(fx)] * (0.97 + f(x / N, y / N) * 0.05);
    alto[i] = junta ? 0 : Math.min(1, m * 12);
    d[i * 4] = 238 * k; d[i * 4 + 1] = 238 * k; d[i * 4 + 2] = 234 * k; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return { map: textura(c), normalMap: normalDe(alto, N, N, 3) };
});

// ---------- hormigón: gris con poros y manchas suaves. Una repetición = 2 m ----------
export const hormigon = () => una('hormigon', () => {
  const N = 512, f = fbm(131, 5, 5), gr = fbm(132, 96, 2), alto = new Float32Array(N * N), luz = new Float32Array(N * N), r = azar(133);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, a = f(x / N, y / N), b = gr(x / N, y / N); alto[i] = a * 0.4 + b * 0.6; luz[i] = 0.82 + (a - 0.5) * 0.28 + (b - 0.5) * 0.1; }
  for (let k = 0; k < 900; k++) { const cx = Math.floor(r() * N), cy = Math.floor(r() * N); for (let q = 0; q < 3; q++) { const i = ((cy + q) % N) * N + ((cx + (q % 2)) % N); luz[i] *= 0.6; alto[i] -= 0.3; } }
  return { map: textura(grises(luz, N, N)), normalMap: normalDe(alto, N, N, 3) };
});

// ---------- tela: trama fina (sofás, ropa de cerca, cortinas). Una repetición = 0,25 m ----------
export const tela = () => una('tela', () => {
  const N = 256, alto = new Float32Array(N * N), luz = new Float32Array(N * N), f = fbm(141, 4, 3);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, a = Math.sin((x / N) * Math.PI * 2 * 48), b = Math.sin((y / N) * Math.PI * 2 * 48);
    const h = (y % 6 < 3 ? a : b) * 0.5 + 0.5; alto[i] = h; luz[i] = 0.86 + h * 0.12 + (f(x / N, y / N) - 0.5) * 0.1;
  }
  return { map: textura(grises(luz, N, N)), normalMap: normalDe(alto, N, N, 1.5) };
});

// ---------- metal cepillado: rayas finas en una dirección ----------
export const cepillado = () => una('cepillado', () => {
  const W = 512, H = 64, alto = new Float32Array(W * H), r = azar(151), filas = Array.from({ length: H }, () => r());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) alto[y * W + x] = filas[y] * 0.7 + r() * 0.3;
  return { normalMap: normalDe(alto, W, H, 0.6) };
});

// ---------- escarcha: hielo y cristal escarchado. Vetas blancas, grietas finas y burbujas. Una repetición = 0,5 m ----------
export const escarcha = () => una('escarcha', () => {
  const N = 512, f = fbm(161, 4, 5), g2 = fbm(162, 16, 3), alto = new Float32Array(N * N), luz = new Float32Array(N * N), r = azar(163);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, i = y * N + x, a = f(u, v), b = g2(u, v);
    const grieta = 1 - Math.min(1, Math.abs(a - 0.5) * 22);          // líneas finas donde el ruido cruza 0,5
    alto[i] = b * 0.5 + a * 0.3 - grieta * 0.2;
    luz[i] = 0.84 + (b - 0.5) * 0.18 + grieta * 0.16 + Math.max(0, a - 0.62) * 0.5;
  }
  // burbujas: puntos claros con un borde
  for (let k = 0; k < 260; k++) {
    const cx = r() * N, cy = r() * N, rad = 1 + r() ** 3 * 6;
    for (let dy = -rad - 1; dy <= rad + 1; dy++) for (let dx = -rad - 1; dx <= rad + 1; dx++) {
      const d = Math.hypot(dx, dy) / rad; if (d > 1.2) continue;
      const i = (((Math.round(cy + dy) % N) + N) % N) * N + (((Math.round(cx + dx) % N) + N) % N);
      luz[i] = Math.min(1, luz[i] + (d > 0.75 ? 0.22 : 0.08)); alto[i] += (1 - Math.min(1, d)) * 0.15;
    }
  }
  return { map: textura(grises(luz, N, N)), normalMap: normalDe(alto, N, N, 2.2) };
});
