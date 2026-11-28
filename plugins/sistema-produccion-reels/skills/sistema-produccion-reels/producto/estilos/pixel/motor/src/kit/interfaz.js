// La interfaz de videojuego del look pixel: paneles de 1 px con esquinas cortadas, la caja de diálogo que escribe, el
// marcador, la barra que se llena, la etiqueta con su línea, la flecha que avanza, los iconos, el bocadillo, la gráfica
// de barras, los pasos de un proceso y el cursor. Van fijos a la pantalla (fija(p) antes) o en el mundo, como quieras.
import { hex, mix, clamp, WHITE } from "../pixelfx/core/index.js";
import { TINTA, RAMPA, rampa, npaso, parpadea, bayer } from "./pantalla.js";
import { linea, parrafo, rotulo, ancho } from "./letra.js";

export const UI = { fondo: hex("#141225"), fondo2: hex("#1d1a33"), claro: hex("#e4dcf0"), medio: hex("#6b5f9a"), oscuro: hex("#2c2648"), acento: hex("#f6d64a") };

/**
 * Un panel: relleno oscuro, borde claro de 1 px con las esquinas cortadas, un filo interior más oscuro y su sombra.
 * o: { fondo, borde, interior, sombra (bool), a, titulo: texto en una pestaña arriba a la izquierda, acento }.
 */
export function panel(p, x, y, w, h, o = {}) {
  const f = hex(o.fondo ?? UI.fondo), b = hex(o.borde ?? UI.claro), i = hex(o.interior ?? UI.oscuro), a = o.a ?? 1;
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  p.place(0, 0);
  if (o.sombra !== false) { p.rect(x + 2, y + h, w - 2, 2, TINTA, a); p.rect(x + w, y + 2, 2, h - 2, TINTA, a); }
  p.rect(x + 1, y, w - 2, h, TINTA, a); p.rect(x, y + 1, w, h - 2, TINTA, a);
  p.rect(x + 2, y + 1, w - 4, h - 2, b, a); p.rect(x + 1, y + 2, w - 2, h - 4, b, a);
  p.rect(x + 2, y + 2, w - 4, h - 4, i, a);
  p.rect(x + 3, y + 3, w - 6, h - 6, f, a);
  if (o.titulo) {
    const tw = ancho(o.titulo, "pequena") + 6;
    p.rect(x + 4, y - 6, tw + 2, 8, TINTA, a); p.rect(x + 5, y - 5, tw, 6, hex(o.acento ?? UI.acento), a);
    linea(p, o.titulo, x + 8, y - 6, { font: "pequena", color: TINTA, a });
  }
  return [x + 4, y + 4, x + w - 4, y + h - 4]; // el hueco de dentro
}

/**
 * La caja de diálogo: un panel con un texto que se escribe letra a letra desde t0 (cps letras por segundo), el cursor
 * ▼ cuando acaba, un nombre en pestaña y un retrato opcional a la izquierda (retrato(q, x, y, lado)).
 */
export function dialogo(p, x, y, w, h, texto, t, o = {}) {
  const [ix, iy, ix1] = panel(p, x, y, w, h, { titulo: o.nombre, ...o });
  let tx = ix + 2;
  if (o.retrato) { const lado = h - 12; o.retrato(p, ix + 1, iy + 1, lado); tx = ix + lado + 5; }
  const n = Math.max(0, Math.floor((t - (o.t0 ?? 0)) * (o.cps ?? 30))), total = [...String(texto)].length;
  parrafo(p, texto, tx, iy, { max: ix1 - tx - 2, cuantas: n, color: o.color, clave: o.clave, font: o.font });
  if (n >= total && parpadea(t, 2)) { const cx = x + w - 10, cy = y + h - 8; p.place(0, 0); p.tri(cx, cy, cx + 5, cy, cx + 2.5, cy + 3, UI.acento); }
}

/** Un marcador de videojuego: una etiqueta pequeña y un número con ceros delante (o.digitos), con sombra. */
export function marcador(p, x, y, etiqueta, valor, o = {}) {
  const d = o.digitos ?? 6, v = typeof valor === "number" ? String(Math.round(valor)).padStart(d, "0") : String(valor);
  const c = hex(o.color ?? WHITE), e = hex(o.colorEtiqueta ?? UI.acento);
  const r1 = linea(p, etiqueta, x, y + 2, { font: "pequena", color: e, sombra: TINTA });
  linea(p, v, r1[2] + 3, y, { font: "big", color: c, sombra: TINTA, escala: o.escala ?? 1 });
}

/**
 * Una barra que se llena (vida, progreso, batería, capacidad): marco de 1 px, segmentos, el relleno con su brillo arriba
 * y un tramo blanco que se va cuando baja de golpe. frac 0..1; o: { rampa, segmentos, antes (frac de antes, para el
 * tramo blanco), icono (nombre de ICONOS a la izquierda) }.
 */
export function barra(p, x, y, w, h, frac, o = {}) {
  const R = rampa(o.rampa ?? "verde"), n = o.segmentos ?? 0, f = clamp(frac), antes = clamp(o.antes ?? f);
  x = Math.round(x); y = Math.round(y);
  p.place(0, 0);
  if (o.icono) { icono(p, o.icono, x, y + Math.floor((h - 7) / 2), { color: R[3] }); x += 10; w -= 10; }
  p.rect(x - 1, y - 1, w + 2, h + 2, TINTA);
  p.rect(x, y, w, h, hex("#2c2648"));
  const ww = Math.round((w - 2) * f), wa = Math.round((w - 2) * antes);
  if (wa > ww) p.rect(x + 1 + ww, y + 1, wa - ww, h - 2, WHITE);
  if (ww > 0) {
    p.rect(x + 1, y + 1, ww, h - 2, R[2]);
    p.rect(x + 1, y + 1, ww, 1, R[4]);
    if (h > 4) p.rect(x + 1, y + h - 2, ww, 1, R[1]);
    p.glow(x + 1 + ww, y + h / 2, h * 1.5, R[3], 0.25);
  }
  if (n > 1) for (let k = 1; k < n; k++) p.rect(x + Math.round((k * w) / n), y, 1, h, TINTA);
}

/**
 * Una etiqueta: un panel pequeño con su texto y una línea de 1 px que lo une a lo que nombra ([ax, ay]), con un punto
 * que parpadea. o: { font ("pequena" | "texto"), color, fondo, avance (0..1: la línea se dibuja y luego sale el texto) }.
 */
export function etiqueta(p, texto, x, y, o = {}) {
  const font = o.font ?? "texto", tw = ancho(texto, font), th = font === "texto" ? 12 : 7, pad = 3, av = o.avance ?? 1;
  const w = tw + pad * 2 + 2, h = th + pad * 2 - (font === "texto" ? 1 : 0), x0 = Math.round(o.alinea === "der" ? x - w : o.alinea === "izq" ? x : x - w / 2), y0 = Math.round(y - h / 2);
  p.place(0, 0);
  if (o.apunta) {
    const [ax, ay] = o.apunta, bx = ax < x0 ? x0 : ax > x0 + w ? x0 + w : ax, by = ay < y0 ? y0 : ay > y0 + h ? y0 + h : y;
    const u = clamp(av / 0.5), ex = bx + (ax - bx) * u, ey = by + (ay - by) * u;
    p.line(bx, by, ex, ey, hex(o.linea ?? UI.claro));
    if (u >= 1) { p.rect(Math.round(ax) - 1, Math.round(ay) - 1, 3, 3, TINTA); p.px(Math.round(ax), Math.round(ay), parpadea(o.t ?? 0, 3) ? WHITE : hex(o.linea ?? UI.claro)); p.glow(ax, ay, 5, WHITE, 0.3); }
  }
  if (av < 0.5) return;
  const s = av >= 0.6 ? 1 : 0;
  if (!s) { p.rect(x0, y0 + h / 2 - 1, w, 2, hex(o.borde ?? UI.claro)); return; }
  p.rect(x0 + 1, y0, w - 2, h, TINTA); p.rect(x0, y0 + 1, w, h - 2, TINTA);
  p.rect(x0 + 1, y0 + 1, w - 2, h - 2, hex(o.fondo ?? UI.claro));
  p.rect(x0 + 1, y0 + h - 2, w - 2, 1, mix(hex(o.fondo ?? UI.claro), TINTA, 0.35));
  linea(p, texto, x0 + pad + 1, y0 + pad - (font === "texto" ? 2 : 0), { font, color: o.color ?? TINTA });
  return [x0, y0, x0 + w, y0 + h];
}

/**
 * Una flecha gorda de pixel art de (x0, y0) a (x1, y1): cuerpo de 3 px con canto claro, punta de triángulo, contorno de
 * tinta, y unos píxeles de luz que corren por dentro (t). avance 0..1: crece desde el origen.
 */
export function flecha(p, x0, y0, x1, y1, o = {}) {
  const c = rampa(o.rampa ?? "oro"), av = clamp(o.avance ?? 1), t = o.t ?? 0, g = o.grosor ?? 3;
  if (av <= 0) return;
  const ex = x0 + (x1 - x0) * av, ey = y0 + (y1 - y0) * av, L = Math.hypot(ex - x0, ey - y0) || 1, ux = (ex - x0) / L, uy = (ey - y0) / L;
  const cab = Math.min(L, g * 2.6), bx = ex - ux * cab, by = ey - uy * cab, nx = -uy, ny = ux;
  p.place(0, 0);
  const cuerpo = (w, col) => { if (L > cab) p.beam(x0, y0, bx, by, w, col); p.poly([[ex + ux * (w - g) * 0.7, ey + uy * (w - g) * 0.7], [bx + nx * (g * 1.8 + (w - g)), by + ny * (g * 1.8 + (w - g))], [bx - nx * (g * 1.8 + (w - g)), by - ny * (g * 1.8 + (w - g))]], col); };
  cuerpo(g + 2, TINTA);
  cuerpo(g, c[2]);
  if (L > cab) p.line(x0 - nx, y0 - ny, bx - nx, by - ny, c[4]);
  // la luz que corre
  for (let k = 0; k < 3; k++) {
    const u = ((t * 1.2 + k / 3) % 1) * Math.max(0, L - cab);
    p.px(x0 + ux * u, y0 + uy * u, WHITE);
    p.glow(x0 + ux * u, y0 + uy * u, 5, c[3], 0.25);
  }
}

// ---- iconos de 7 x 7 (dibujados con letras: k tinta, a color, b claro, w blanco)
export const ICONOS = {
  corazon: [".kk.kk.", "kaabaak", "kaaaaak", "kaaaaak", ".kaaak.", "..kak..", "...k..."],
  estrella: ["...k...", "..kbk..", "kkkakkk", "kaaaaak", ".kaaak.", ".kakak.", "kk...kk"],
  check: ["......k", ".....kb", "k...kak", "kak.kak", ".kakak.", "..kak..", "...k..."],
  cruz: ["kk...kk", "kak.kak", ".kakak.", "..kak..", ".kakak.", "kak.kak", "kk...kk"],
  rayo: ["...kkk.", "..kak..", ".kakk..", "kaaaak.", "..kak..", ".kak...", ".kk...."],
  alerta: ["...k...", "..kak..", "..kak..", ".kaaak.", ".kakak.", "kaaaaak", "kkkkkkk"],
  pregunta: [".kkkkk.", "kaaaaak", "kk..kak", "...kak.", "..kak..", "..kk...", "..kak.."],
  euro: ["..kkkk.", ".kaaaak", "kakkkk.", "kaaak..", "kakkkk.", ".kaaaak", "..kkkk."],
  reloj: [".kkkkk.", "kbbabbk", "kbbabbk", "kbbaakk", "kbbbbbk", "kbbbbbk", ".kkkkk."],
  candado: ["..kkk..", ".k...k.", ".k...k.", "kkkkkkk", "kaabaak", "kaakaak", "kkkkkkk"],
  lupa: [".kkk...", "kbbbk..", "kbwbk..", "kbbbk..", ".kkkak.", "....kak", ".....kk"],
  casa: ["...k...", "..kak..", ".kaaak.", "kaaaaak", ".kakak.", ".kakak.", ".kkkkk."],
  persona: ["..kkk..", ".kaaak.", ".kaaak.", "..kkk..", ".kaaak.", "kaaaaak", "kkkkkkk"],
  flecha: ["...k...", "..kak..", ".kaaak.", "kkaaakk", "..kak..", "..kak..", "..kkk.."],
  nota: ["...kkk.", "...kak.", "...k.k.", "...k...", ".kkk...", "kaaak..", ".kkk..."],
  bateria: ["..kkk..", ".kkkkk.", ".kbbbk.", ".kaaak.", ".kaaak.", ".kaaak.", ".kkkkk."],
  carro: ["kk.....", ".kkkkkk", ".kaaaak", ".kaaaak", ".kkkkkk", "..k..k.", "..k..k."],
  chispa: ["...k...", "...a...", "..kwk..", "kawwwak", "..kwk..", "...a...", "...k..."],
};
/** Un icono de ICONOS (o tus propias filas) en (x, y), arriba a la izquierda. o: { color, escala, claro }. */
export function icono(p, nombre, x, y, o = {}) {
  const rows = Array.isArray(nombre) ? nombre : ICONOS[nombre] || ICONOS.estrella;
  const c = hex(o.color ?? RAMPA.oro[2]);
  p.place(0, 0);
  p.sprite(rows, { k: TINTA, a: c, b: hex(o.claro ?? mix(c, WHITE, 0.55)), w: WHITE }, Math.round(x), Math.round(y), { scale: o.escala ?? 1, a: o.a ?? 1 });
}

/**
 * Un bocadillo de pixel art con su pico hacia (px, py) y dentro un icono (o.icono), un signo grande (o.signo: "!", "?",
 * "♥"...) o un texto corto (o.texto). Sale con un bote (o.u: 0..1 de su entrada).
 */
export function bocadillo(p, x, y, px, py, o = {}) {
  const u = clamp(o.u ?? 1), k = u < 1 ? (u < 0.5 ? 0.6 : 1.15 - (u - 0.5) * 0.3) : 1;
  if (u <= 0) return;
  const txt = o.texto, w = Math.round((txt ? ancho(txt, "texto") + 10 : 17) * k), h = Math.round((txt ? 18 : 17) * k), x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  p.place(0, 0);
  const pico = (col, g) => p.tri(x - 3 - g, y0 + h - 1, x + 3 + g, y0 + h - 1, px, py + g, col);
  pico(TINTA, 1);
  p.rect(x0 + 1, y0, w - 2, h, TINTA); p.rect(x0, y0 + 1, w, h - 2, TINTA);
  pico(WHITE, 0);
  p.rect(x0 + 1, y0 + 1, w - 2, h - 2, WHITE);
  p.rect(x0 + 1, y0 + h - 2, w - 2, 1, hex("#c8c8d8"));
  if (k < 0.9) return;
  if (txt) linea(p, txt, x, y0 + 2, { alinea: "centro", color: TINTA });
  else if (o.icono) icono(p, o.icono, x - 3, y - 4, { color: o.color ?? RAMPA.rojo[2] });
  else rotulo(p, o.signo ?? "!", x, y0 + 2, { escala: 1, rampa: o.rampa ?? "rojo" });
}

/**
 * Una gráfica de barras de pixel art: barras con volumen que crecen por orden (avance 0..1), su cifra encima y su
 * etiqueta debajo. valores: números; o: { etiquetas, rampas (una por barra), max, formato(v) }.
 */
export function barras(p, x, y, w, h, valores, o = {}) {
  const n = valores.length, gap = o.hueco ?? 6, bw = Math.floor((w - gap * (n - 1)) / n), max = o.max ?? Math.max(...valores), av = o.avance ?? 1;
  p.place(0, 0);
  p.rect(x - 2, y, w + 4, 1, UI.claro);
  valores.forEach((v, i) => {
    const R = rampa((o.rampas ?? [])[i] ?? (i === n - 1 ? "oro" : "cian"));
    const u = clamp(av * (n + 1) - i), hh = Math.round((h * v / max) * (1 - Math.pow(1 - u, 3)));
    const bx = x + i * (bw + gap);
    if (hh > 0) {
      p.rect(bx - 1, y - hh - 1, bw + 2, hh + 1, TINTA);
      p.rect(bx, y - hh, bw, hh, R[2]);
      p.rect(bx, y - hh, 2, hh, R[3]);
      p.rect(bx + bw - 2, y - hh, 2, hh, R[1]);
      p.rect(bx, y - hh, bw, 1, R[4]);
      p.glow(bx + bw / 2, y - hh, bw, R[3], 0.18);
    }
    if (u >= 1 && o.cifras !== false) linea(p, o.formato ? o.formato(v) : String(v), bx + bw / 2, y - hh - 9, { font: "pequena", alinea: "centro", color: WHITE, sombra: TINTA });
    if (o.etiquetas) linea(p, o.etiquetas[i], bx + bw / 2, y + 3, { font: "pequena", alinea: "centro", color: UI.claro });
  });
}

/**
 * Los pasos de un proceso: casillas en fila (o columna) unidas por flechas; la activa se ilumina y late, las hechas
 * llevan su check. dibujo(q, i, cx, cy): lo que va dentro de cada casilla (un icono, una cosa pequeña).
 */
export function pasos(p, x, y, n, activo, o = {}) {
  const lado = o.lado ?? 24, sep = o.sep ?? 14, vertical = !!o.vertical, t = o.t ?? 0;
  for (let i = 0; i < n; i++) {
    const cx = x + (vertical ? 0 : i * (lado + sep)), cy = y + (vertical ? i * (lado + sep) : 0);
    const on = i === Math.floor(activo), hecho = i < Math.floor(activo);
    if (i > 0) {
      const ax = vertical ? cx + lado / 2 : cx - sep + 1, ay = vertical ? cy - sep + 1 : cy + lado / 2;
      flecha(p, ax, ay, vertical ? ax : ax + sep - 3, vertical ? ay + sep - 3 : ay, { avance: clamp(activo - i + 1), t, grosor: 2 });
    }
    const late = on && npaso(t, 4) % 2 ? 1 : 0;
    panel(p, cx - late, cy - late, lado + late * 2, lado + late * 2, { borde: on ? UI.acento : hecho ? RAMPA.verde[3] : UI.medio, sombra: true });
    if (o.dibujo) o.dibujo(p, i, cx + lado / 2, cy + lado / 2, on);
    if (hecho) icono(p, "check", cx + lado - 6, cy - 3, { color: RAMPA.verde[3] });
    if (on) { p.place(0, 0); p.glow(cx + lado / 2, cy + lado / 2, lado, UI.acento, 0.2); }
  }
}

/** El cursor de ratón o un dedo que pulsa: en (x, y) la punta; pulsa: 0..1 (un destello al pulsar). */
export function cursor(p, x, y, o = {}) {
  // o: { mano (la mano que pulsa en vez de la flecha), escala (1: 9 px; 2 o 3 para que se vea en un plano), pulsa (0..1) }
  const rows = o.mano
    ? ["..kk....", ".kwwk...", ".kwwk...", ".kwwkkk.", "kkwwwwwk", "kwwwwwwk", "kwwwwwwk", ".kwwwwk.", "..kkkk.."]
    : ["k.......", "kk......", "kwk.....", "kwwk....", "kwwwk...", "kwwwwk..", "kwwkkk..", "kk.kwk..", "....kk.."];
  const k = Math.max(1, Math.round(o.escala ?? 1));
  p.place(0, 0);
  p.sprite(rows, { k: TINTA, w: WHITE }, Math.round(x) - (o.mano ? 2 * k : 0), Math.round(y), { scale: k });
  const u = o.pulsa ?? 0;
  if (u > 0 && u < 1) { p.ring(x, y, (2 + u * 10) * k, 1.5, WHITE, 1 - u); p.glow(x, y, (8 + u * 8) * k, WHITE, 0.4 * (1 - u)); }
}
