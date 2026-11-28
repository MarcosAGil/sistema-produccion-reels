// Los fondos del look pixel: cielos tramados por bandas (nunca degradados suaves), estrellas que parpadean, suelos con
// su borde iluminado de 1 px, ciudades y colinas en capas que se desplazan por píxeles enteros, paredes de interior,
// la rejilla de datos para lo abstracto, charcos de luz y la viñeta. Cada uno se dibuja en coordenadas del mundo.
import { hex, mix, scale, rand, clamp, noise, fbm, WHITE } from "../pixelfx/core/index.js";
import { W, H, TINTA, NOCHE, RAMPA, rampa, bayer, npaso, recorte } from "./pantalla.js";

// los cielos: de arriba abajo, en bandas tramadas con Bayer 4x4
export const CIELOS = {
  noche: ["#0d0b14", "#131026", "#1b1734", "#221d33", "#2f2956"],
  atardecer: ["#1b1734", "#432468", "#8a2a5e", "#d8513a", "#ff9a4a", "#ffd27a"],
  amanecer: ["#2f2956", "#5e3290", "#c45a8a", "#ff9a8a", "#ffd8b0"],
  dia: ["#2f5fa8", "#3f7cc8", "#5fa4e6", "#8ccaf4", "#c4ecff"],
  neon: ["#07060d", "#1a0516", "#3d0a33", "#2c1a4a", "#14508c"],
  oficina: ["#15131d", "#1d1a28", "#262233", "#2e2a3c"],
  bosque: ["#08100c", "#0c1a12", "#13281a", "#1d3a24", "#2b5030"],
  datos: ["#020a04", "#041418", "#08303a", "#0c3640"],
};

/** El cielo entero (o de y0 a y1), en bandas tramadas. tipo: un nombre de CIELOS o una lista de colores. */
export function cielo(p, tipo = "noche", { y0 = 0, y1 = H, x0 = 0, x1 = W } = {}) {
  const cs = (Array.isArray(tipo) ? tipo : CIELOS[tipo] || CIELOS.noche).map(hex), n = cs.length;
  const ox = p.frame.ox, oy = p.frame.oy;
  p.place(0, 0);
  // el cielo no se mueve con la cámara (está lejísimos): se dibuja en pantalla
  for (let sy = Math.max(0, y0); sy < Math.min(H, y1); sy++)
    for (let sx = Math.max(0, x0); sx < Math.min(W, x1); sx++) {
      const v = ((sy - y0) / Math.max(1, y1 - y0)) * (n - 1), i = Math.floor(v), f = v - i;
      const c = i >= n - 1 ? cs[n - 1] : f > bayer(sx, sy) ? cs[i + 1] : cs[i];
      p.put(sx + ox, sy + oy, c, 1);
    }
}

/** Estrellas de 1 px que parpadean (encendidas o apagadas, nunca fundidas), y alguna en cruz con su luz. */
export function estrellas(p, t, { n = 40, semilla = 3, y1 = H * 0.6, color = "#cfc8ff", desplaza = 0 } = {}) {
  const ox = p.frame.ox, oy = p.frame.oy, c = hex(color);
  p.place(0, 0);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(((rand(i, semilla) * W - desplaza * 0.1) % W + W) % W), y = Math.floor(rand(i, semilla + 1) * y1);
    const ritmo = 1 + Math.floor(rand(i, semilla + 2) * 4), on = (npaso(t, 6) + i) % (ritmo + 3) !== 0;
    if (!on) continue;
    const grande = rand(i, semilla + 3) > 0.9;
    p.px(x + ox, y + oy, grande ? WHITE : c);
    if (grande) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + dx + ox, y + dy + oy, c); p.glow(x + ox + 0.5, y + oy + 0.5, 4, c, 0.35); }
  }
}

/** Una luna o un sol redondo, con su halo tramado y su luz. */
export function astro(p, x, y, r, { rampa: R = ["#8a806c", "#e4dcc8", "#fffaf0"], halo = "#cfc8ff", k = 0.35 } = {}) {
  const cs = R.map(hex);
  p.place(0, 0);
  p.glow(x, y, r * 3.2, hex(halo), k);
  p.circle(x, y, r, (d, a) => (d > 0.86 ? cs[0] : Math.cos(a + 2.3) * d > 0.35 ? cs[0] : d < 0.45 && Math.cos(a + 2.3) < -0.2 ? cs[2] : cs[1]));
}

// ---- suelos: una línea de borde de 1 px iluminada y debajo el material
export const SUELOS = {
  piedra: { borde: "#4a4263", base: "#2b2639", oscuro: "#211d2d", junta: "#1a1724" },
  cesped: { borde: "#7cc048", base: "#357530", oscuro: "#225224", junta: "#163418" },
  madera: { borde: "#d8a464", base: "#8e5c2c", oscuro: "#6a421e", junta: "#2e1a0c" },
  baldosa: { borde: "#d0d0da", base: "#7d7d8c", oscuro: "#5c5c6b", junta: "#2c2c38" },
  asfalto: { borde: "#6e7a90", base: "#2e3648", oscuro: "#1c2230", junta: "#f6d64a" },
  arena: { borde: "#fff09a", base: "#d8a428", oscuro: "#9a6c18", junta: "#5a3e10" },
  moqueta: { borde: "#6b2cc0", base: "#2c1a4a", oscuro: "#1c1230", junta: "#140a26" },
  agua: { borde: "#c4ecff", base: "#1c76bc", oscuro: "#14508c", junta: "#36a2e0" },
};
/**
 * El suelo desde y hasta abajo. tipo: un nombre de SUELOS. t mueve el agua. fuga: la x del mundo hacia la que se
 * juntan las juntas (suelo en perspectiva: las tablas, baldosas o piedras crecen hacia abajo y el suelo tiene fondo en
 * vez de ser un papel pintado). Con fuga, la parte de abajo se lee como suelo de verdad; añade penumbra() encima.
 */
export function suelo(p, y, tipo = "piedra", { t = 0, x0 = -400, x1 = 800, y1 = 2000, fuga = null, g0 = 14, F = 34 } = {}) {
  const S = SUELOS[tipo] || SUELOS.piedra, b = hex(S.borde), c = hex(S.base), o = hex(S.oscuro), j = hex(S.junta);
  const ox = p.frame.ox, oy = p.frame.oy;
  p.place(0, 0);
  const ya = Math.max(y, oy), yb = Math.min(y1, oy + H), xa = Math.max(x0, ox), xb = Math.min(x1, ox + W);
  for (let sy = ya; sy < yb; sy++)
    for (let SX = xa; SX < xb; SX++) {
      const GY = sy - y;
      // en perspectiva: (sx, gy) pasan a ser coordenadas de la textura del suelo
      const sx = fuga == null || GY === 0 ? SX : Math.floor(fuga + (SX - fuga) * F / (GY + g0));
      const gy = fuga == null || GY === 0 ? GY : 1 + Math.floor(F * Math.log((GY + g0) / g0));
      let col;
      if (gy === 0) col = b;
      else if (tipo === "cesped") col = gy < 3 ? (rand(sx, 5) > 0.6 && gy === 1 ? b : c) : rand(Math.floor(sx / 3), Math.floor(gy / 3), 9) > 0.86 ? o : gy > 10 && (sx + gy) % 9 === 0 ? j : c;
      else if (tipo === "madera") col = gy % 6 === 5 ? j : (sx + (Math.floor(gy / 6) % 2) * 13) % 26 === 0 ? j : gy % 6 === 0 ? mix(c, b, 0.5) : rand(Math.floor(sx / 4), Math.floor(gy / 6), 3) > 0.7 ? o : c;
      else if (tipo === "baldosa") col = gy % 10 === 9 || (sx + (Math.floor(gy / 10) % 2) * 5) % 10 === 0 ? j : (sx + gy) % 10 < 2 && gy % 10 < 3 ? mix(c, b, 0.4) : c;
      else if (tipo === "asfalto") col = gy > 6 && gy < 9 && Math.floor((sx + t * 0) / 8) % 2 === 0 ? j : rand(sx, sy, 2) > 0.93 ? o : c;
      else if (tipo === "arena") col = rand(sx, sy, 4) > 0.9 ? b : rand(sx, sy, 5) > 0.85 ? o : c;
      else if (tipo === "agua") { const v = Math.sin(sx * 0.35 + gy * 0.9 - t * 3) + Math.sin(sx * 0.13 - t * 1.7); col = v > 1.4 ? b : v > 0.6 ? hex(S.junta) : gy > 14 ? o : c; }
      else if (tipo === "moqueta") col = (sx + sy) % 4 === 0 ? o : c;
      else {
        // piedra de pixelfx: hiladas de 5 px con juntas al tresbolillo
        const row = Math.floor((gy - 1) / 5), off = row % 2 ? 6 : 0;
        col = (gy - 1) % 5 === 4 || (sx + off) % 12 === 0 ? j : gy < 3 ? c : o;
      }
      p.put(SX, sy, col, 1);
    }
}

/**
 * Una ciudad de noche en silueta: edificios con ventanas que se encienden y apagan a ritmo, un borde de luz de 1 px y la
 * capa lejana más oscura. y: la base; desplaza: cuánto se ha movido la cámara (las capas lejanas se mueven menos).
 */
export function ciudad(p, y, t, { semilla = 1, capa = 1, desplaza = 0, rampa: R = null, luz = "#f6d64a", alto = 1 } = {}) {
  const lejos = capa === 0, cs = (R || (lejos ? ["#131026", "#1b1734", "#241f44"] : ["#17121f", "#232a4e", "#2f2956"])).map(hex);
  const vent = hex(luz), apag = mix(cs[1], vent, 0.18), borde = mix(cs[2], hex("#cfc8ff"), lejos ? 0.15 : 0.3);
  const fac = lejos ? 0.3 : 0.6, base = Math.floor(desplaza * fac), ox = p.frame.ox, oy = p.frame.oy;
  p.place(0, 0);
  let x = -40 - (base % 400);
  for (let i = Math.floor(-base / 400) * 50; x < W + 40; i++) {
    const bw = 14 + Math.floor(rand(i, semilla) * 16), bh = Math.floor((lejos ? 40 : 30) + rand(i, semilla + 1) * (lejos ? 70 : 90) * alto);
    const bx = x + ox, top = y - bh;
    for (let yy = top; yy < y; yy++)
      for (let xx = bx; xx < bx + bw; xx++) {
        let c = xx === bx || yy === top ? borde : cs[0];
        if (!lejos && xx > bx + 1 && xx < bx + bw - 2 && yy > top + 2) {
          const wx = xx - bx - 2, wy = yy - top - 3;
          if (wx % 4 < 2 && wy % 5 < 3) {
            const id = Math.floor(wx / 4) * 31 + Math.floor(wy / 5) * 7 + i;
            const on = rand(id, semilla + 5) > 0.45 && (npaso(t, 2) + id) % 11 !== 0;
            c = on ? vent : apag;
          }
        } else if (lejos && (xx - bx) % 3 === 1 && (yy - top) % 4 === 2 && rand(xx, yy, semilla) > 0.75) c = mix(cs[1], vent, 0.5);
        p.put(xx, yy + oy, c, 1);
      }
    x += bw + 1 + Math.floor(rand(i, semilla + 2) * 4);
  }
}

/** Colinas o montañas en una capa: un perfil de ruido con su cresta iluminada. */
export function colinas(p, y, { semilla = 2, alto = 40, rampa: R = ["#13281a", "#1d3a24", "#2b5030"], desplaza = 0, fac = 0.4, picos = false } = {}) {
  const cs = R.map(hex), ox = p.frame.ox, oy = p.frame.oy, d = desplaza * fac;
  p.place(0, 0);
  for (let sx = 0; sx < W; sx++) {
    const u = (sx + d) / (picos ? 18 : 40);
    const hh = Math.round(alto * (0.55 + 0.45 * (picos ? Math.abs(noise(u, semilla)) * 1.6 : noise(u, semilla))));
    for (let yy = y - hh; yy < y + 4; yy++) {
      const g = yy - (y - hh);
      p.put(sx + ox, yy + oy, g === 0 ? cs[2] : g < 3 && bayer(sx, yy) > 0.5 ? cs[2] : g > 12 && bayer(sx, yy) > 0.7 ? cs[0] : cs[1], 1);
    }
  }
}

/**
 * Nubes de pixel art que pasan despacio (de píxel en píxel). recorte: [x0, y0, x1, y1] de pantalla (las que se ven por
 * una ventana o un hueco no salen encima de la pared).
 */
export function nubes(p, t, o = {}) {
  if (o.recorte) { const { recorte: r, ...resto } = o; return recorte(p, r, (q) => nubes(q, t, resto)); }
  // zona: [xa, xb] de pantalla por donde pasan (por defecto toda); tam: 1, o menos para nubes pequeñas de ventana
  const { n = 4, y0 = 20, y1 = 120, semilla = 4, rampa: R = ["#2e2a35", "#433e4b", "#5c5664"], velocidad = 3, zona = [0, W], tam = 1 } = o;
  const cs = R.map(hex), ox = p.frame.ox, oy = p.frame.oy, span = zona[1] - zona[0] + 80 * tam;
  p.place(0, 0);
  for (let i = 0; i < n; i++) {
    const w = Math.round((22 + Math.floor(rand(i, semilla) * 26)) * tam), y = y0 + Math.floor(rand(i, semilla + 1) * (y1 - y0));
    const x = zona[0] + Math.floor((((rand(i, semilla + 2) * span + Math.floor(t * velocidad * (0.6 + rand(i, 9)))) % span) + span) % span) - Math.round(40 * tam);
    for (let k = 0; k < 4; k++) {
      const cx = x + (k / 3) * w, cy = y - (k === 1 || k === 2 ? Math.round(4 * tam) : 0), r = Math.max(2, Math.round((k === 1 || k === 2 ? 7 : 5) * tam));
      p.ellipse(cx + ox, cy + oy, r + 1, r, (dd, a) => (Math.sin(a) < -0.3 && dd > 0.55 ? cs[2] : Math.sin(a) > 0.4 && dd > 0.6 ? cs[0] : cs[1]));
    }
    p.rect(x + ox, y + oy, w, Math.max(2, Math.round(4 * tam)), cs[0]);
  }
}

/**
 * Una pared de interior de y0 a y: el color con un tramado arriba (la luz del techo baja), su zócalo y, si se pide, una
 * ventana con su luz que cae en el suelo. ventana: { x, y, w, h, cielo (nombre de CIELOS), luz (color), nubes (true:
 * nubes que pasan, solo dentro del cristal), paisaje(q, x, y, w, h): lo que se ve fuera, recortado al cristal }.
 */
export function pared(p, y, { y0 = -400, color = ["#1d1a28", "#262233", "#2e2a3c"], zocalo = "#15131d", ventana = null, t = 0, x0 = -400, x1 = 800 } = {}) {
  const cs = color.map(hex), z = hex(zocalo), ox = p.frame.ox, oy = p.frame.oy;
  p.place(0, 0);
  for (let sy = Math.max(y0, oy); sy < Math.min(y, oy + H); sy++)
    for (let sx = Math.max(x0, ox); sx < Math.min(x1, ox + W); sx++) {
      const g = y - sy;
      p.put(sx, sy, g <= 5 ? (g === 5 ? mix(z, cs[2], 0.6) : z) : (sy - y0) / (y - y0) > 0.4 + bayer(sx, sy) * 0.25 ? cs[1] : sy % 14 === 0 ? cs[0] : cs[2], 1);
    }
  if (ventana) {
    const { x, y: vy, w, h } = ventana, l = hex(ventana.luz ?? "#ffd27a");
    p.rect(x - 2, vy - 2, w + 4, h + 4, TINTA);
    p.rect(x - 1, vy - 1, w + 2, h + 2, hex("#5c5664"));
    const cc = (CIELOS[ventana.cielo ?? "dia"] || CIELOS.dia).map(hex);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const v = (yy / h) * (cc.length - 1), i = Math.floor(v); p.px(x + xx, vy + yy, i >= cc.length - 1 ? cc[cc.length - 1] : v - i > bayer(xx, yy) ? cc[i + 1] : cc[i]); }
    const hueco = [x - ox, vy - oy, x + w - ox, vy + h - oy];
    if (ventana.nubes) nubes(p, t, { n: 2, y0: vy - oy + 5, y1: vy - oy + h * 0.55, velocidad: 4, zona: [x - ox, x + w - ox], tam: Math.min(1, w / 60), rampa: ["#c4d8ec", "#e4eef8", "#ffffff"], recorte: hueco, semilla: 7 });
    if (ventana.paisaje) recorte(p, hueco, (q) => ventana.paisaje(q, x, vy, w, h));
    p.rect(x + Math.floor(w / 2), vy, 1, h, hex("#5c5664"));
    p.rect(x, vy + Math.floor(h / 2), w, 1, hex("#5c5664"));
    // la luz que entra: un rombo en el suelo y un halo en la ventana
    p.glow(x + w / 2, vy + h / 2, Math.max(w, h) * 1.1, l, 0.22);
    charco(p, x + w / 2 + 12, y + 8, w * 0.9, l, 0.3);
  }
}

/** Un charco de luz en el suelo (elipse plana de luz que se suma). La luz de un fuego, una lámpara, una pantalla. */
export function charco(p, x, y, r, color = "#ffae35", k = 0.35, aplasta = 0.28) {
  const c = hex(color);
  p.place(0, 0);
  p.shade(x - r, y - r * aplasta, x + r, y + r * aplasta, (px, py, o) => {
    const dx = (px - x) / r, dy = (py - y) / (r * aplasta), d = dx * dx + dy * dy;
    if (d >= 1) return;
    const f = 1 - Math.sqrt(d);
    o.k = f * f * k; o.l = c; o.a = 0;
    return 0;
  });
}

/**
 * La rejilla de datos: fondo oscuro con una cuadrícula de 1 px, puntos en los cruces que se encienden y una línea de
 * barrido. Para temas sin sitio físico (software, dinero, ideas). color: la rampa de la rejilla.
 */
export function rejilla(p, t, { paso: s = 12, rampa: R = ["#020a04", "#08303a", "#108088", "#4ce8d8"], barrido = true, desplaza = [0, 0] } = {}) {
  const cs = R.map(hex), ox = p.frame.ox, oy = p.frame.oy;
  p.place(0, 0);
  const bar = barrido ? Math.floor((t * 40) % (H + 40)) - 20 : -999;
  for (let sy = 0; sy < H; sy++)
    for (let sx = 0; sx < W; sx++) {
      const gx = ((sx + desplaza[0]) % s + s) % s, gy = ((sy + desplaza[1]) % s + s) % s;
      let c = cs[0];
      if (gx === 0 && gy === 0) c = (Math.floor((sx + desplaza[0]) / s) * 7 + Math.floor((sy + desplaza[1]) / s) * 3 + npaso(t, 3)) % 9 === 0 ? cs[3] : cs[2];
      else if (gx === 0 || gy === 0) c = cs[1];
      if (Math.abs(sy - bar) < 2) c = mix(c, cs[3], 0.45);
      p.put(sx + ox, sy + oy, c, 1);
    }
}

/** Oscurece las esquinas con tramado (un tubo curvo). Se dibuja al final, en pantalla. */
export function vineta(p, { color = "#000000", fuerza = 0.55 } = {}) {
  const c = hex(color), ox = p.frame.ox, oy = p.frame.oy;
  p.place(0, 0);
  for (let sy = 0; sy < H; sy++)
    for (let sx = 0; sx < W; sx++) {
      const dx = (sx - W / 2) / (W / 2), dy = (sy - H / 2) / (H / 2), d = Math.max(0, Math.sqrt(dx * dx * 0.9 + dy * dy * 0.7) - 0.72) * fuerza * 3;
      if (d > bayer(sx, sy)) p.put(sx + ox, sy + oy, c, 1);
    }
}

/** Un foco: un cono de luz que baja desde (x, y) y su charco. */
export function foco(p, x, y, yS, ancho = 40, color = "#fff3a6", k = 0.18) {
  const c = hex(color);
  p.place(0, 0);
  p.shade(x - ancho, y, x + ancho, yS, (px, py, o) => {
    const u = (py - y) / (yS - y), half = 2 + ancho * u;
    if (Math.abs(px - x) > half) return;
    o.k = k * (1 - Math.abs(px - x) / half) * (0.5 + 0.5 * u); o.l = c; o.a = 0;
    return 0;
  });
  charco(p, x, yS, ancho * 1.1, color, k * 1.6);
}
