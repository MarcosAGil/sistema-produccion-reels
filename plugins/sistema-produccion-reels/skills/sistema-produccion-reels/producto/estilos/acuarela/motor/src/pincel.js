// pincel.js: el corazón del look. Cuatro maneras de poner algo en el papel, y una de encadenarlas:
//   mancha(g, puntos, o)   una aguada: primero el agua que se extiende, luego el pigmento que llega, en 3 pasadas
//                          translúcidas que no coinciden (por eso el borde sale más oscuro, como al secarse) y con el
//                          grano del papel que asoma. Se compone en «multiply»: donde dos manchas se cruzan, oscurece.
//   trazo(g, puntos, o)    una pincelada: una cinta de ancho variable (perfil) al 60 % con pistas de cerdas y huecos
//                          de pincel seco al final (el «blanco volador»). Se puede pintar hasta cualquier punto (u).
//   lapiz(g, puntos, o)    la línea fina de grafito de debajo, que se pasa un poco del final, como un boceto.
//   pluma(g, puntos, o)    la línea de tinta de las notas, las guías y las flechas finas.
//   salpica(g, x, y, r, o) unas gotas sueltas.
//   pinta(g, capas, u, o)  pinta una lista de capas en orden (lo que va antes, antes): así aparece cualquier cosa.
// Todas aceptan u (de 0 a 1, cuánto se ha pintado) y semilla. Nada se guarda de un fotograma al siguiente.
import { LOOK, azar, ruido, limita, lerp, suave, tramo, curva, carga, lienzoDe, enSerie } from './base.js';
import { circulo, deforma, centro, suaviza, densa } from './formas.js';

// ============ las texturas quietas (con semilla): el grano del pigmento ============
let granoTex = null;
function textura() {
  if (granoTex) return granoTex;
  const N = 384, c = document.createElement('canvas'); c.width = c.height = N;
  const gg = c.getContext('2d'), im = gg.createImageData(N, N), r = azar(77);
  const red = (P) => { const v = []; for (let i = 0; i < P * P; i++) v.push(r()); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, a = v[((j % P) * P + (i % P))], b = v[((j % P) * P + ((i + 1) % P))], cc = v[(((j + 1) % P) * P + (i % P))], d = v[(((j + 1) % P) * P + ((i + 1) % P))], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return lerp(lerp(a, b, sx), lerp(cc, d, sx), sy); }; };
  const fino = red(64), medio = red(24), grueso = red(8);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = 0.45 * fino((x / N) * 64, (y / N) * 64) + 0.35 * medio((x / N) * 24, (y / N) * 24) + 0.2 * grueso((x / N) * 8, (y / N) * 8);
    const k = (y * N + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 0; im.data[k + 3] = Math.round(limita((v - 0.5) * 2.6 + r() * 0.12) * 255);
  }
  gg.putImageData(im, 0, 0);
  return (granoTex = c);
}

// ============ ayudas ============
function cajaPantalla(m, pts, pad, S) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { const X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
  x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad)); x1 = Math.min(S.width, Math.ceil(x1 + pad)); y1 = Math.min(S.height, Math.ceil(y1 + pad));
  return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}
function camino(pts, cerrado = true) { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (cerrado) p.closePath(); return p; }
function empieza(g, nombre, pts, pad) {
  const m = g.getTransform(), S = lienzoDe(g, nombre), s = S.getContext('2d'), bb = cajaPantalla(m, pts, pad, S);
  if (!bb) return null;
  s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1; s.filter = 'none'; s.setLineDash([]);
  s.clearRect(bb.x, bb.y, bb.w, bb.h);
  s.setTransform(m);
  return { S, s, bb, m, zoom: Math.hypot(m.a, m.b) || 1 };
}
function granea(w, cuanto) {
  if (!(cuanto > 0)) return;
  const { s, bb } = w;
  s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'destination-out'; s.globalAlpha = cuanto;
  s.fillStyle = s.createPattern(textura(), 'repeat'); s.fillRect(bb.x, bb.y, bb.w, bb.h); s.restore();
}
function compone(g, w, modo = 'multiply') {
  const { S, bb } = w;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = modo;
  g.drawImage(S, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); g.restore();
}
/** Los puntos de una línea hasta la fracción u de su largo (con el último punto interpolado). */
export function parcial(L, u) {
  if (u >= 1) return L; if (u <= 0 || L.length < 2) return [];
  const d = [0]; for (let i = 1; i < L.length; i++) d.push(d[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const fin = d[d.length - 1] * u, r = [L[0]];
  for (let i = 1; i < L.length; i++) { if (d[i] <= fin) r.push(L[i]); else { const k = (fin - d[i - 1]) / (d[i] - d[i - 1] || 1); r.push([lerp(L[i - 1][0], L[i][0], k), lerp(L[i - 1][1], L[i][1], k)]); break; } }
  return r;
}

// ============ MANCHA: la aguada ============
/** o: { color, alfa (lo que cubre, 0,6), u (0 a 1: agua que se extiende y pigmento que llega), desde ([x, y]: donde cae
 *  el agua; si no, el centro), tiembla (px del borde, 5), pasadas (3), borde (cuánto oscurece el borde al secar, 1),
 *  luz ([x, y, r]: una zona levantada, más clara, para dar volumen), funde ([x0, y0, x1, y1]: se va al papel de
 *  (x0, y0) a (x1, y1), para un cielo o un suelo que no llegan al borde), grano (LOOK.grano), semilla } */
export function mancha(g, pts, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0 || !pts || pts.length < 3) return;
  const color = o.color || LOOK.pig.azul, alfa = o.alfa ?? LOOK.opacidad, sem = o.semilla ?? 1, tiembla = o.tiembla ?? 5, pasadas = o.pasadas ?? 3;
  const w = empieza(g, 'mancha', pts, 24 + tiembla * 3);
  if (!w) return;
  const { s, zoom } = w, kAgua = curva.sale3(tramo(u, 0, 0.6)), kPig = suave(tramo(u, 0.16, 1));
  s.save();
  if (kAgua < 1) {
    const [cx, cy] = o.desde || centro(pts);
    let R = 0; for (const [x, y] of pts) R = Math.max(R, Math.hypot(x - cx, y - cy));
    const r = Math.max(1, R * 1.08 * kAgua);
    s.clip(camino(deforma(circulo(cx, cy, r, 40), r * 0.09, sem + 5)));
  }
  // el agua: el papel mojado se oscurece apenas
  s.fillStyle = color; s.globalAlpha = 0.13 * (1 - kPig * 0.6);
  s.fill(camino(deforma(pts, tiembla * 1.4, sem + 99)));
  // el pigmento, en pasadas que no coinciden: las tres suman «alfa»
  const a = 1 - Math.pow(1 - alfa * kPig, 1 / pasadas), bordeC = carga(color, 0.35);
  s.lineJoin = 'round';
  for (let p = 0; p < pasadas; p++) {
    const q = camino(deforma(pts, tiembla, sem + p * 7.3));
    s.globalAlpha = a; s.fillStyle = color; s.fill(q);
    s.globalAlpha = Math.min(1, a * 1.25 * (o.borde ?? 1)); s.strokeStyle = bordeC; s.lineWidth = (LOOK.borde * (0.7 + 0.35 * p)) / zoom; s.stroke(q);
  }
  s.restore();
  // la luz: el pigmento levantado con el pincel limpio (más claro hacia ese punto)
  if (o.luz && kPig > 0) {
    const [lx, ly, lr] = o.luz, gr = s.createRadialGradient(lx, ly, 0, lx, ly, lr);
    gr.addColorStop(0, 'rgba(0,0,0,0.62)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    s.save(); s.globalCompositeOperation = 'destination-out'; s.fillStyle = gr; s.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); s.restore();
  }
  // el lavado que se funde con el papel: o.funde = [x0, y0, x1, y1]: entero en (x0, y0), nada en (x1, y1)
  if (o.funde) {
    const [a0, b0, a1, b1] = o.funde, gr = s.createLinearGradient(a0, b0, a1, b1);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
    s.save(); s.globalCompositeOperation = 'destination-out'; s.fillStyle = gr;
    s.fillRect(-1e5, -1e5, 2e5, 2e5);   // en coordenadas del mundo; solo cuenta lo que cae en la caja de la mancha
    s.restore();
  }
  granea(w, o.grano ?? LOOK.grano);
  compone(g, w);
}

// ============ TRAZO: la pincelada ============
const PERFILES = {
  pincel: (s) => Math.min(1, s / 0.1) * (1 - 0.55 * s * s),        // entra con fuerza y se va secando
  punta: (s) => Math.sin(Math.PI * limita(s)) ** 0.7,               // fina en los dos extremos
  igual: (s) => Math.min(1, s / 0.04, (1 - s) / 0.04),              // de ancho constante (un brazo, una barra)
  hoja: (s) => Math.sin(Math.PI * limita(s)) ** 1.2,                // una hoja, un pétalo
  tronco: (s) => (1 - 0.6 * s) * Math.min(1, s / 0.03 + 0.4),       // ancho abajo, fino arriba
};
/** o: { color, ancho (px del mundo, 18), perfil ('pincel', 'punta', 'igual', 'hoja', 'tronco'), u (0 a 1: hasta dónde
 *  ha llegado el pincel), alfa (0,62), cerdas (LOOK.cerdas), seco (0 a 1: cuánto blanco volador al final, 0,5),
 *  aspereza (0,22: lo que cambia el ancho), semilla } */
export function trazo(g, pts, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0 || !pts || pts.length < 2) return;
  const color = o.color || LOOK.tinta2, ancho = o.ancho ?? 18, perfil = PERFILES[o.perfil || 'pincel'] || PERFILES.pincel, sem = o.semilla ?? 1;
  const alfa = o.alfa ?? 0.62, asp = o.aspereza ?? 0.22, L = suaviza(pts, Math.max(3, ancho / 5));
  const d = [0]; for (let i = 1; i < L.length; i++) d.push(d[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const total = d[d.length - 1] || 1, P = parcial(L, u);
  if (P.length < 2) return;
  const dd = [0]; for (let i = 1; i < P.length; i++) dd.push(dd[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const anchoEn = (len) => ancho * Math.max(0.04, perfil(len / total)) * (1 + asp * (ruido(len / (ancho * 1.6), sem) - 0.5) * 2);
  const nor = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const desvia = (k) => P.map((q, i) => { const [nx, ny] = nor(i), h = anchoEn(dd[i]) * k / 2; return [q[0] + nx * h, q[1] + ny * h]; });
  const izq = desvia(1), der = desvia(-1);
  const w = empieza(g, 'trazo', P, ancho * 1.5 + 10);
  if (!w) return;
  const { s } = w, r = azar(sem * 3 + 1);
  s.lineCap = 'round'; s.lineJoin = 'round';
  // la cinta
  s.globalAlpha = alfa; s.fillStyle = color; s.fill(camino([...izq, ...der.reverse()]));
  // las cerdas: pistas más cargadas que se cortan y acaban antes
  const nC = o.cerdas ?? LOOK.cerdas;
  for (let k = 0; k < nC; k++) {
    const off = (r() - 0.5) * 1.5, fin = (0.62 + 0.38 * r()) * dd[dd.length - 1], tr = desvia(off).filter((_, i) => dd[i] <= fin);
    if (tr.length < 2) continue;
    s.globalAlpha = alfa * (0.25 + 0.45 * r()); s.strokeStyle = carga(color, 0.3); s.lineWidth = ancho * (0.05 + 0.07 * r());
    s.setLineDash([20 + r() * 70, 3 + r() * 16, 10 + r() * 40, 2 + r() * 10]); s.lineDashOffset = r() * 60;
    s.stroke(camino(tr, false));
  }
  // el pincel seco: huecos de papel en la segunda mitad (el blanco volador)
  const seco = o.seco ?? 0.5;
  if (seco > 0) {
    s.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 2 + Math.round(seco * 3); k++) {
      const off = (r() - 0.5) * 1.4, ini = (0.35 + 0.3 * r()) * total, tr = desvia(off).filter((_, i) => dd[i] >= ini);
      if (tr.length < 2) continue;
      s.globalAlpha = 0.5 + 0.4 * seco; s.lineWidth = ancho * (0.04 + 0.06 * r());
      s.setLineDash([8 + r() * 40, 6 + r() * 26]); s.lineDashOffset = r() * 40;
      s.stroke(camino(tr, false));
    }
    s.globalCompositeOperation = 'source-over';
  }
  s.setLineDash([]);
  granea(w, (o.grano ?? LOOK.grano) * 0.8);
  compone(g, w);
}

// ============ LÁPIZ: el boceto fino de debajo ============
/** o: { u, cerrado, suave (curvo por los puntos), color (LOOK.lapiz), grosor (px de pantalla, LOOK.lineaLapiz), alfa (0,55), semilla, pasa (px que se
 *  pasa del final, 10) } */
export function lapiz(g, pts, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0 || !pts || pts.length < 2) return;
  const zoom = Math.hypot(g.getTransform().a, g.getTransform().b) || 1, sem = o.semilla ?? 1, r = azar(sem + 11);
  // recto entre los puntos que se le dan (las esquinas quedan esquinas); o.suave: true lo curva por ellos
  let L = o.suave ? suaviza(pts, 6, !!o.cerrado) : densa(pts, 6, !!o.cerrado);
  if (o.cerrado) L = [...L, L[0]];
  // se pasa un poco del final, como un boceto
  const pasa = o.pasa ?? 10, a = L[L.length - 2] || L[0], b = L[L.length - 1], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  L = [...L, [b[0] + ((b[0] - a[0]) / dl) * pasa, b[1] + ((b[1] - a[1]) / dl) * pasa]];
  g.save(); g.globalCompositeOperation = 'multiply'; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = o.color || LOOK.lapiz;
  const base = g.globalAlpha * (o.alfa ?? 0.55);
  for (let p = 0; p < 2; p++) {
    const j = (2.2 + p * 1.5) / zoom, fase = r() * 50;
    const q = parcial(L, u).map(([x, y], i) => [x + (ruido(i * 0.13 + fase, sem + p) - 0.5) * j, y + (ruido(i * 0.13 + fase + 9, sem + p) - 0.5) * j]);
    if (q.length < 2) continue;
    g.globalAlpha = base * (p ? 0.55 : 1);
    g.lineWidth = ((o.grosor ?? LOOK.lineaLapiz) * (p ? 0.7 : 1)) / zoom;
    g.stroke(camino(q, false));
  }
  g.restore();
}

// ============ PLUMA: la línea de tinta ============
/** o: { u, color (LOOK.tinta2), grosor (px de pantalla, LOOK.lineaTinta), alfa (0,9), punto (un punto al final),
 *  fijo (true: el grosor no cambia con el zoom) } */
export function pluma(g, pts, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0 || !pts || pts.length < 2) return;
  const zoom = o.fijo === false ? 1 : Math.hypot(g.getTransform().a, g.getTransform().b) || 1;
  const L = parcial(suaviza(pts, 5), u);
  if (L.length < 2) return;
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha *= o.alfa ?? 0.9; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = o.color || LOOK.tinta2; g.lineWidth = (o.grosor ?? LOOK.lineaTinta) / zoom;
  g.stroke(camino(L, false));
  if (o.punto && u >= 1) { const [x, y] = L[L.length - 1]; g.beginPath(); g.arc(x, y, (o.grosor ?? LOOK.lineaTinta) * 1.8 / zoom, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// ============ SALPICA: gotas sueltas ============
/** n gotas alrededor de (x, y) en un radio r. o: { color, n (9), u, tam (px, 7), semilla } */
export function salpica(g, x, y, r, o = {}) {
  const u = o.u ?? 1; if (u <= 0) return;
  const rr = azar(o.semilla ?? 3), n = o.n ?? 9;
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = o.color || LOOK.pig.azul;
  for (let i = 0; i < n; i++) {
    const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r, t = (o.tam ?? 7) * (0.35 + rr()) * curva.sale(tramo(u, i / n * 0.5, i / n * 0.5 + 0.4));
    if (t <= 0.2) continue;
    g.globalAlpha = 0.35 + 0.35 * rr(); g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, t, t * (0.7 + 0.3 * rr()), rr() * 3, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// ============ PINTA: cualquier cosa como una lista de capas ============
/** capas: [{ tipo: 'lapiz' | 'mancha' | 'trazo' | 'pluma', pts, ...opciones de esa pieza }, ...] en el orden en que se
 *  pintan: primero el lápiz, luego las aguadas grandes (estructura), luego las sombras y los detalles, al final la
 *  tinta. u de 0 a 1 reparte el tiempo entre ellas (o.solape: cuánto se pisan, 0,55). */
export function pinta(g, capas, u = 1, o = {}) {
  const lista = capas.filter(Boolean), n = lista.length, solape = o.solape ?? 0.55, sem = o.semilla ?? 1;
  lista.forEach((c, i) => {
    const k = enSerie(u, i, n, solape);
    if (k <= 0) return;
    const f = { lapiz, mancha, trazo, pluma }[c.tipo || 'mancha'];
    f(g, c.pts, { ...c, u: k, semilla: c.semilla ?? sem * 31 + i });
  });
}
