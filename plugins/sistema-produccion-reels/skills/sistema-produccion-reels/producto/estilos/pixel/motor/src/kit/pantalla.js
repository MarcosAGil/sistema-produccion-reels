import { seleccion } from '../seleccion.js';
// La pantalla del look pixel: la resolución interna, la paleta de la casa, la cámara por píxeles enteros, el paso a
// 12 fps, el golpe (fotograma blanco, congelado y sacudida) y las piezas con contorno de 1 px.
//
// Todo se dibuja en un frame de pixelfx de 180 x 320 píxeles (x6 = 1080 x 1920, exacto): un búfer de color (píxeles
// opacos, fundidos con tramado Bayer) y uno de luz (se suma encima). main.js lo compone y lo amplía sin suavizado.
// Coordenadas: x a la derecha, y hacia abajo, 1 unidad = 1 píxel del look. El mundo se mueve con camara(); lo que va
// fijo a la pantalla (marcadores, cajas, cifras) se dibuja después de fija().
import { createFrame, painterFor, hex, mix, scale, rand, clamp, WHITE } from "../pixelfx/core/index.js";

export const W = 180, H = 320, ESCALA = 6;
export const FPS_DIBUJO = 12; // los sprites cambian de dibujo a 12 fps (en «doses»); la cámara y la luz, a 60

// ---- la paleta de la casa (de pixelfx): el fondo oscuro, la tinta y las rampas con cambio de tono
export const TINTA = hex("#0b0a10");          // contorno de 1 px de todo lo que se dibuja
export const NOCHE = ["#0d0b14", "#15131d", "#221d33", "#2b2639", "#4a4263"].map(hex); // del cielo al borde del suelo
export const C = {
  tinta: TINTA, blanco: WHITE, papel: hex("#f4f0e6"), gris: hex("#8a8ca0"), pizarra: hex("#4a4e66"),
  amarillo: hex("#f6d64a"), naranja: hex("#f08a32"), rojo: hex("#d83a3a"), rosa: hex("#f07aa8"), magenta: hex("#f53cd1"),
  verde: hex("#3ec466"), lima: hex("#a8e04a"), cian: hex("#4ce8d8"), azul: hex("#3f8cff"), cielo: hex("#78ccf4"), morado: hex("#9a48ec"),
};
// rampas de 5 pasos, de la sombra a la luz, con cambio de tono (sombras frías, luces cálidas); el último paso es el
// brillo. Cualquier rampa de PAL (pixelfx) vale también: fit(PAL.gold, 5).
const r5 = (...h) => h.map(hex);
export const RAMPA = {
  piel1: r5("#5e2c22", "#a3564a", "#d98d6c", "#f3c49d", "#ffe6c8"),
  piel2: r5("#3a1d16", "#6e3a26", "#a3643e", "#c98b5c", "#e8b48a"),
  piel3: r5("#24120e", "#45261a", "#6e4026", "#94603a", "#b9845a"),
  piel4: r5("#6a3a30", "#b9786a", "#e8b49a", "#ffd8bc", "#fff2e4"),
  rojo: r5("#3a0a14", "#8c1d1c", "#cc3a1a", "#ff5a50", "#ff9a8a"),
  naranja: r5("#4a1712", "#a8301a", "#f2701f", "#ffae35", "#ffe27a"),
  oro: r5("#4a2c08", "#86520c", "#f0b424", "#ffe066", "#fff6c4"),
  verde: r5("#0f3f2c", "#17663e", "#3ec466", "#7ee88a", "#c8ffc4"),
  azul: r5("#0e2e5a", "#14508c", "#2f7fcc", "#58b4ec", "#c4ecff"),
  cian: r5("#08303a", "#108088", "#18b4b0", "#4ce8d8", "#b4fff0"),
  morado: r5("#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff"),
  rosa: r5("#3d0a33", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6"),
  gris: r5("#1c1c24", "#42424f", "#7d7d8c", "#a4a4b2", "#d0d0da"),
  blanco: r5("#4a4e66", "#8a8ca0", "#c8c8d8", "#f4f0e6", "#ffffff"),
  negro: r5("#0b0a10", "#17121f", "#2c2c38", "#42424f", "#6e7a90"),
  madera: r5("#2e1a0c", "#4a2c14", "#8e5c2c", "#b47c40", "#d8a464"),
  pelo1: r5("#17121f", "#2e1a12", "#4a2c1a", "#6e4426", "#8a5a34"),
  pelo2: r5("#2a1405", "#7a4128", "#a35d34", "#d48e18", "#f5b92c"),
  pelo3: r5("#0b0a10", "#17121f", "#2c2638", "#433e4b", "#5c5664"),
  pelo4: r5("#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"),
  vaquero: r5("#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec"),
  metal: r5("#1c2230", "#2e3648", "#6e7a90", "#9aa6ba", "#d0d8e6"),
  papel: r5("#5e5648", "#b8ad96", "#e4dcc8", "#f4f0e6", "#ffffff"),
};
export const rampa = (r) => (Array.isArray(r) ? r.map(hex) : RAMPA[r] || RAMPA.gris);

// ---- tiempo
/** El segundo t llevado al paso de 12 fps (los sprites y los ciclos cambian en doses). */
export const paso = (t, fps = FPS_DIBUJO) => Math.floor(t * fps + 1e-6) / fps;
/** El número de paso a 12 fps (para elegir el dibujo de un ciclo: paso n % 4). */
export const npaso = (t, fps = FPS_DIBUJO) => Math.floor(t * fps + 1e-6);
/** 0..1 entre a y b, sin salirse. */
export const tramo = (t, a, b) => clamp((t - a) / (b - a));
/** Una posición que va de a a b entre t0 y t1, redondeada a píxel entero (nada se mueve medio píxel). */
export const ir = (t, t0, t1, a, b, curva = (u) => 1 - Math.pow(1 - u, 3)) => Math.round(a + (b - a) * curva(tramo(t, t0, t1)));
/** Un salto en parábola, en píxeles enteros: la altura en t (0 fuera de [t0, t0 + dur]). */
export const salto = (t, t0, dur, alto) => { const u = (t - t0) / dur; return u <= 0 || u >= 1 ? 0 : Math.round(alto * 4 * u * (1 - u)); };
/** Parpadeo encendido/apagado (las cosas parpadean, no se funden). */
export const parpadea = (t, hz = 4, fase = 0) => Math.floor(t * hz * 2 + fase) % 2 === 0;

// ---- el golpe: fotograma blanco, congelado y sacudida (la regla de impacto de pixelfx)
/**
 * Lo que pasa en el instante de un impacto en tg (segundos locales): durante `congela` s el tiempo se para (t queda en
 * tg), los dos primeros fotogramas (a 30 fps) son blancos y la pantalla tiembla `amp` píxeles durante `sacude` s.
 * Devuelve { t (el tiempo a usar para dibujar), blanco (true en el fotograma blanco), dx, dy (la sacudida, enteros) }.
 * Con varios impactos: golpes(t, [t1, t2], o).
 */
export function golpe(t, tg, { congela = 0.12, sacude = 0.3, amp = 2, semilla = 1 } = {}) {
  const d = t - tg;
  let tt = t, dx = 0, dy = 0;
  if (d >= 0 && d < congela) tt = tg;
  else if (d >= congela) tt = t - congela;
  if (d >= 0 && d < sacude) {
    const k = 1 - d / sacude, n = Math.floor(d * 30);
    dx = Math.round((rand(n, semilla) * 2 - 1) * amp * k);
    dy = Math.round((rand(n, semilla + 7) * 2 - 1) * amp * k);
  }
  return { t: tt, blanco: d >= 0 && d < 2 / 30, dx, dy };
}
export function golpes(t, lista, o = {}) {
  let tt = t, dx = 0, dy = 0, blanco = false, quita = 0;
  const cg = o.congela ?? 0.12;
  for (const tg of lista) {
    const g = golpe(t, tg, o);
    if (t >= tg) quita += Math.min(cg, t - tg);
    dx += g.dx; dy += g.dy; blanco = blanco || g.blanco;
  }
  tt = t - quita;
  return { t: tt, blanco, dx, dy };
}

// ---- cámara: el mundo se desplaza por píxeles enteros (nunca zoom: para acercarse se corta a otro plano)
/** Pone la cámara: el píxel del mundo (x, y) queda arriba a la izquierda de la pantalla. dx, dy: sacudida. */
export function camara(p, x = 0, y = 0, dx = 0, dy = 0) {
  const paso = seleccion?.parametros.pasoCamaraPx ?? 1;
  p.frame.ox = Math.round(x / paso) * paso + (dx | 0);
  p.frame.oy = Math.round(y / paso) * paso + (dy | 0);
  return p.reset();
}
/** Lo que se dibuja después va fijo a la pantalla (sin cámara): marcadores, cajas de diálogo, cifras. */
export const fija = (p, dx = 0, dy = 0) => camara(p, 0, 0, dx, dy);
/** Un paneo suave de a a b ([x, y]) entre t0 y t1, en enteros. */
export const paneo = (t, t0, t1, a, b, curva) => [ir(t, t0, t1, a[0], b[0], curva), ir(t, t0, t1, a[1], b[1], curva)];
/** El vaivén lento de la cámara en un plano quieto: 1 o 2 píxeles, a paso de 2 fps (el plano nunca está muerto). */
export const deriva = (t, amp = 1, semilla = 0) => [Math.round(Math.sin(t * 0.9 + semilla) * amp), Math.round(Math.cos(t * 0.7 + semilla) * amp)];

// ---- piezas con contorno: se dibujan aparte y se pegan con su contorno de tinta de 1 px y su borde de luz
const PILA = [];
let hondo = 0;
const BASE = { ox: 0, oy: 0 };
function hoja(n = hondo) {
  if (!PILA[n]) PILA[n] = createFrame(W * 3, H * 2);
  return PILA[n];
}
const GIRO = { f: null };
/**
 * Dónde está la cámara de verdad (la del fotograma, no la de la pieza en la que se esté dibujando): [ox, oy]. Lo usan
 * las letras para apuntarse en la medida de la zona segura aunque se dibujen dentro de una pieza.
 */
export const origen = (p) => (hondo > 0 ? [BASE.ox, BASE.oy] : [p.frame.ox | 0, p.frame.oy | 0]);

// lo que tuerce una pieza: sesgo (los píxeles que se va la parte de arriba hacia la derecha, desde la base) y ángulo
// (radianes, horario), los dos alrededor de su pivote. Se hace por vecino más cercano: sigue en la rejilla.
function torcer(f, w, h, x0, y0, o) {
  const ang = o.angulo ?? 0, sg = o.sesgo ?? 0;
  const piv = o.pivote ?? [x0 + w / 2, y0 + h - 3];
  const cs = Math.cos(ang), sn = Math.sin(ang), alto = Math.max(1, (y0 + h - 3) - (y0 + 2));
  // la caja de destino: las cuatro esquinas transformadas, con margen
  const fw = (X, Y) => { const dx = X - piv[0], dy = Y - piv[1]; let rx = dx * cs - dy * sn, ry = dx * sn + dy * cs; rx += sg * (-ry) / alto; return [piv[0] + rx, piv[1] + ry]; };
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const [X, Y] of [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]]) { const [u, v] = fw(X, Y); a = Math.min(a, u); b = Math.min(b, v); c = Math.max(c, u); d = Math.max(d, v); }
  const nx0 = Math.floor(a) - 2, ny0 = Math.floor(b) - 2, nw = Math.min(W * 3, Math.ceil(c) - nx0 + 3), nh = Math.min(H * 2, Math.ceil(d) - ny0 + 3);
  if (!GIRO.f) GIRO.f = createFrame(W * 3, H * 2);
  const g = GIRO.f;
  g.color.fill(0, 0, nw * nh); g.light.fill(0, 0, nw * nh);
  for (let j = 0; j < nh; j++)
    for (let i = 0; i < nw; i++) {
      // inverso: deshace el sesgo y luego el giro
      const X = nx0 + i + 0.5, Y = ny0 + j + 0.5;
      let ry = Y - piv[1], rx = X - piv[0] - sg * (-ry) / alto;
      const dx = rx * cs + ry * sn, dy = -rx * sn + ry * cs;
      const si = Math.floor(piv[0] + dx - x0), sj = Math.floor(piv[1] + dy - y0);
      if (si < 0 || sj < 0 || si >= w || sj >= h) continue;
      g.color[j * nw + i] = f.color[sj * w + si]; g.light[j * nw + i] = f.light[sj * w + si];
    }
  return { Cc: g.color, L: g.light, w: nw, h: nh, x0: nx0, y0: ny0 };
}

/**
 * Dibuja una pieza aparte y la pega en p con un contorno de 1 px (la regla de la casa). caja: [x0, y0, x1, y1] en
 * coordenadas del mundo, lo que ocupa la pieza (con un poco de margen). dibuja(q): dibuja la pieza en q, otro painter
 * con las mismas coordenadas. o: { contorno (color o null), luz: { color, lado: [lx, ly], k } (borde de luz de 1 px
 * por el lado de la luz; solo un objeto: un color suelto no hace nada), a (alfa, tramado),
 * sesgo (px enteros que se va la parte de arriba a la derecha: algo que se tuerce o se inclina; negativo, a la
 * izquierda), angulo (radianes, horario: algo que se cae o gira), pivote ([x, y]: alrededor de qué; por defecto el
 * centro de abajo de la caja) }. Torcida sigue en la rejilla (vecino más cercano) y con su contorno por fuera.
 */
export function pieza(p, caja, dibuja, o = {}) {
  let x0 = Math.floor(caja[0]) - 2, y0 = Math.floor(caja[1]) - 2;
  let w = Math.min(W * 3, Math.ceil(caja[2]) - x0 + 3), h = Math.min(H * 2, Math.ceil(caja[3]) - y0 + 3);
  if (w <= 0 || h <= 0) return;
  if (hondo === 0) { BASE.ox = p.frame.ox | 0; BASE.oy = p.frame.oy | 0; }
  const f = hoja();
  f.w = w; f.h = h; f.ox = x0; f.oy = y0;
  f.color.fill(0, 0, w * h); f.light.fill(0, 0, w * h);
  hondo++;
  const q = painterFor(f);
  try { dibuja(q); } finally { hondo--; }
  let Cc = f.color, L = f.light;
  if (o.sesgo || o.angulo) ({ Cc, L, w, h, x0, y0 } = torcer(f, w, h, x0, y0, o));
  const lleno = (i, j) => i >= 0 && j >= 0 && i < w && j < h && Cc[j * w + i] >>> 24 === 255;
  const ink = o.contorno === undefined ? TINTA : o.contorno, a = o.a ?? 1;
  const luz = o.luz && typeof o.luz === "object" && o.luz.color ? o.luz : null;
  const lx = luz ? Math.sign(luz.lado?.[0] ?? -1) : 0, ly = luz ? Math.sign(luz.lado?.[1] ?? -1) : 0, lc = luz ? hex(luz.color) : 0, lk = luz?.k ?? 0.55;
  p.place(0, 0);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const c = Cc[j * w + i];
      if (c >>> 24 === 255) {
        let cc = c;
        if (luz && (!lleno(i + lx, j) || !lleno(i, j + ly))) cc = mix(c, lc, lk);
        p.put(x0 + i, y0 + j, cc, a);
      } else if (c) p.blendPx(x0 + i, y0 + j, c | 0xff000000, ((c >>> 24) / 255) * a);
      else if (ink && (lleno(i - 1, j) || lleno(i + 1, j) || lleno(i, j - 1) || lleno(i, j + 1))) p.put(x0 + i, y0 + j, ink, a);
      const l = L[j * w + i] & 0xffffff;
      if (l) p.add(x0 + i, y0 + j, l | 0xff000000, a);
    }
}

/**
 * Recorta lo que se dibuja dentro de fn(q) a un rectángulo de la pantalla [x0, y0, x1, y1] (en píxeles de pantalla,
 * no del mundo): nubes que solo se ven por una ventana, un efecto de clima que no baja del suelo, lo que hay dentro de
 * un marco o de un cristal. q es el mismo painter con los píxeles de fuera tirados.
 */
export function recorte(p, [x0, y0, x1, y1], fn) {
  const q = Object.create(p), ok = (sx, sy) => {
    const X = sx - (p.frame.ox | 0), Y = sy - (p.frame.oy | 0);
    return X >= x0 && X < x1 && Y >= y0 && Y < y1;
  };
  q.put = (sx, sy, c, a) => { if (ok(sx, sy)) p.put(sx, sy, c, a); };
  q.add = (sx, sy, c, k) => { if (ok(sx, sy)) p.add(sx, sy, c, k); };
  q.blendPx = (sx, sy, c, a) => { if (ok(sx, sy)) p.blendPx(sx, sy, c, a); };
  return fn(q);
}

/**
 * La penumbra de abajo: oscurece con tramado de y0 hasta el final de la pantalla, cada vez más, para que lo que hay
 * debajo del suelo (la parte de la caja de diálogo y lo que tapa Instagram) siga siendo escena (perspectiva, primer
 * plano, reflejos) pero en bajo contraste. fuerza: 0..1 al final; color: hacia qué se oscurece. En pantalla.
 */
export function penumbra(p, y0 = 200, { fuerza = 0.75, color = "#0b0a10", y1 = H } = {}) {
  const c = hex(color), ox = p.frame.ox | 0, oy = p.frame.oy | 0;
  p.place(0, 0);
  for (let sy = Math.max(0, Math.floor(y0)); sy < Math.min(H, y1); sy++) {
    const k = fuerza * Math.min(1, (sy - y0) / Math.max(1, H - y0) * 1.3);
    for (let sx = 0; sx < W; sx++) if (k > bayer(sx, sy)) p.put(sx + ox, sy + oy, c, 1);
  }
}

// ---- utilidades de color
export { hex, mix, scale };
/** El paso de una rampa para un valor 0..1, sin mezclar (pixel art elige un color, no funde dos). */
export const pasoDe = (R, v) => R[clamp(Math.floor(v * R.length), 0, R.length - 1)];
/**
 * Sombreado de volumen con la luz arriba a la izquierda: v (0 sombra .. 1 luz) a partir de una normal (nx, ny).
 * Pasos duros: el resultado se usa con pasoDe.
 */
export const luzDe = (nx, ny, lx = -0.55, ly = -0.83) => clamp(0.5 - 0.62 * (nx * lx + ny * ly) * -1, 0, 0.999);
/** Umbral Bayer 4x4 del píxel (x, y), 0..1: para tramar dos colores a mano. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[((Math.floor(y) & 3) << 2) | (Math.floor(x) & 3)];
