// Pantallas e interfaz con luz: un móvil y un portátil de metal y cristal cuya pantalla ilumina lo que tienen
// alrededor, y las piezas de una interfaz (un panel de cristal oscuro, líneas de texto, un botón, una barra que se
// llena, el puntero que hace clic). Sin logos ni marcas: la interfaz es inventada y genérica.
import { lienzo, mezRgb, redondo } from "./base.js";
import { brillo } from "./luz.js";
import { metal, reflejo } from "./materiales.js";
import { azar } from "./base.js";

const pantallaAparte = new Map();
function lienzoPantalla(w, h) {
  const k = `${Math.round(w)}x${Math.round(h)}`;
  if (!pantallaAparte.has(k)) pantallaAparte.set(k, lienzo(w, h));
  const c = pantallaAparte.get(k), cx = c.getContext("2d");
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; cx.clearRect(0, 0, c.width, c.height);
  return c;
}

// movil(g, x, y, alto, dibuja, o): un móvil centrado en (x, y), de alto px, girado o.ang. dibuja(c, w, h) pinta lo
// que sale en la pantalla en un lienzo de w × h (de 0,0 a w,h; ya recortado y con su brillo). o.luz: "r,g,b" de la luz
// que echa la pantalla alrededor (null, ninguna) · o.al: transparencia de todo el móvil · o.marco: tonos del metal.
export function movil(g, x, y, alto, dibuja, o = {}) {
  const { ang = 0, luz = "140,180,255", al = 1, marco = ["#3a3d44", "#c9ced6", "#6b707a", "#e6e9ee", "#33363c"] } = o;
  const H = alto, W = H * 0.49, R = W * 0.16, b = W * 0.035;
  if (al <= 0.003) return;
  g.save(); g.globalAlpha *= al;
  if (luz) brillo(g, x, y, H * 1.9, luz, 0.45);
  g.translate(x, y); g.rotate(ang);
  g.save(); g.shadowColor = "rgba(0,0,0,0.75)"; g.shadowBlur = H * 0.07; g.shadowOffsetY = H * 0.035;
  redondo(g, -W / 2, -H / 2, W, H, R); g.fillStyle = "#1c1d22"; g.fill(); g.restore();
  redondo(g, -W / 2, -H / 2, W, H, R); metal(g, -W / 2, W / 2, marco);
  const sw = W - b * 2, sh = H - b * 2;
  g.save(); redondo(g, -sw / 2, -sh / 2, sw, sh, R - b); g.clip();
  g.fillStyle = "#05070c"; g.fillRect(-sw / 2, -sh / 2, sw, sh);
  if (dibuja) {
    const c = lienzoPantalla(Math.ceil(sw), Math.ceil(sh)), cx = c.getContext("2d");
    dibuja(cx, c.width, c.height);
    g.drawImage(c, -sw / 2, -sh / 2, sw, sh);
  }
  // la isla de la cámara y el cristal
  redondo(g, -W * 0.14, -sh / 2 + H * 0.018, W * 0.28, H * 0.032, H * 0.016); g.fillStyle = "#020203"; g.fill();
  const cg = g.createLinearGradient(-sw / 2, -sh / 2, sw / 2, sh / 2);
  cg.addColorStop(0, "rgba(255,255,255,0.13)"); cg.addColorStop(0.35, "rgba(255,255,255,0)"); cg.addColorStop(0.7, "rgba(255,255,255,0)"); cg.addColorStop(1, "rgba(255,255,255,0.06)");
  g.fillStyle = cg; g.fillRect(-sw / 2, -sh / 2, sw, sh);
  g.restore();
  reflejo(g, -W / 2 + b * 0.4, -H / 2 + R, b * 0.5, H - R * 2, 0.35);
  g.restore();
}

// portatil(g, x, y, ancho, dibuja, o): un portátil abierto visto de frente y un poco desde arriba; (x, y) es el
// centro de la bisagra. dibuja(c, w, h) pinta la pantalla. o.luz: la luz de la pantalla alrededor · o.al.
export function portatil(g, x, y, ancho, dibuja, o = {}) {
  const { luz = "140,180,255", al = 1 } = o, W = ancho, H = W * 0.64, b = W * 0.025;
  if (al <= 0.003) return;
  g.save(); g.globalAlpha *= al;
  if (luz) brillo(g, x, y - H / 2, W * 2, luz, 0.4);
  // la base (el teclado, en perspectiva)
  const bw = W * 1.08, bh = W * 0.2;
  g.beginPath(); g.moveTo(x - W / 2, y); g.lineTo(x + W / 2, y); g.lineTo(x + bw / 2, y + bh); g.lineTo(x - bw / 2, y + bh); g.closePath();
  metal(g, x - bw / 2, x + bw / 2, ["#2c2f35", "#9aa0aa", "#5d626b", "#b8bec7", "#2a2d33"]);
  g.fillStyle = "rgba(0,0,0,0.45)";
  for (let f = 0; f < 4; f++) for (let c = 0; c < 12; c++) {
    const v = (f + 0.6) / 4.6, fw = (W + (bw - W) * v) * 0.86, kx = x - fw / 2 + (c + 0.12) * (fw / 12), ky = y + bh * 0.1 + f * bh * 0.17;
    g.fillRect(kx, ky, fw / 12 * 0.76, bh * 0.12);
  }
  g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(x - bw / 2, y + bh - 3, bw, 3);
  // la tapa con la pantalla
  g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 40;
  redondo(g, x - W / 2, y - H, W, H, W * 0.025); g.fillStyle = "#16171b"; g.fill(); g.restore();
  const sw = W - b * 2, sh = H - b * 2.4;
  g.save(); g.beginPath(); g.rect(x - sw / 2, y - H + b, sw, sh); g.clip();
  g.fillStyle = "#05070c"; g.fillRect(x - sw / 2, y - H + b, sw, sh);
  if (dibuja) { const c = lienzoPantalla(Math.ceil(sw), Math.ceil(sh)); dibuja(c.getContext("2d"), c.width, c.height); g.drawImage(c, x - sw / 2, y - H + b, sw, sh); }
  const cg = g.createLinearGradient(x - sw / 2, y - H, x + sw / 2, y);
  cg.addColorStop(0, "rgba(255,255,255,0.1)"); cg.addColorStop(0.4, "rgba(255,255,255,0)");
  g.fillStyle = cg; g.fillRect(x - sw / 2, y - H + b, sw, sh);
  g.restore();
  g.restore();
}

// fondoPantalla(c, w, h, colores): el fondo de una pantalla encendida, un degradado vivo con una luz suave.
// colores: [arriba, abajo] en "#rrggbb".
export function fondoPantalla(c, w, h, colores = ["#1d2b6b", "#0b1030"]) {
  const gr = c.createLinearGradient(0, 0, w * 0.4, h); gr.addColorStop(0, colores[0]); gr.addColorStop(1, colores[1]);
  c.fillStyle = gr; c.fillRect(0, 0, w, h);
  const rg = c.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.3, h * 0.2, w * 1.1);
  rg.addColorStop(0, "rgba(255,255,255,0.16)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = rg; c.fillRect(0, 0, w, h);
}

// panel(g, x, y, w, h, o): una ventana o tarjeta de interfaz de cristal oscuro con borde de luz, flotando con su
// sombra. o.titulo: texto de su barra (opcional) · o.color: "r,g,b" del borde y del título · o.al · o.brillo: 0 a 1
// (se enciende el borde, cuando se nombra). Devuelve la caja de dentro { x, y, w, h } para dibujar el contenido.
export function panel(g, x, y, w, h, o = {}) {
  const { titulo = "", color = "140,190,255", al = 1, brillo: br = 0, radio = 34 } = o;
  if (al <= 0.003) return { x, y, w, h };
  const A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al;
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 60; g.shadowOffsetY = 28;
  redondo(g, x, y, w, h, radio); g.fillStyle = "rgba(14,18,32,0.9)"; g.fill();
  g.shadowColor = "rgba(0,0,0,0)";
  const pg = g.createLinearGradient(x, y, x + w * 0.3, y + h);
  pg.addColorStop(0, "rgba(255,255,255,0.10)"); pg.addColorStop(0.5, "rgba(255,255,255,0.02)"); pg.addColorStop(1, `rgba(${color},0.06)`);
  g.fillStyle = pg; g.fill();
  if (br > 0.01) { g.shadowColor = `rgba(${color},${0.9 * br})`; g.shadowBlur = 40 * br; }
  redondo(g, x + 1.5, y + 1.5, w - 3, h - 3, radio - 1.5); g.strokeStyle = `rgba(${mezRgb(color, "255,255,255", 0.3)},${0.35 + 0.55 * br})`; g.lineWidth = 3 + 2 * br; g.stroke();
  g.shadowColor = "rgba(0,0,0,0)"; g.shadowBlur = 0;
  let dy = 0;
  if (titulo) {
    const bh = 84;
    g.fillStyle = "rgba(255,255,255,0.05)"; g.save(); redondo(g, x, y, w, h, radio); g.clip(); g.fillRect(x, y, w, bh); g.restore();
    for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,255,255,${0.25 - i * 0.05})`; g.beginPath(); g.arc(x + 42 + i * 34, y + bh / 2, 9, 0, Math.PI * 2); g.fill(); }
    g.font = "700 38px Figtree"; g.fillStyle = `rgb(${mezRgb(color, "255,255,255", 0.5)})`; g.textBaseline = "middle"; g.fillText(titulo, x + 150, y + bh / 2 + 2);
    dy = bh;
  }
  g.restore();
  return { x: x + 36, y: y + dy + 30, w: w - 72, h: h - dy - 60 };
}

// lineasTexto(g, x, y, w, n, o): n renglones de texto de mentira (barras redondas) que aparecen uno a uno con u
// (0 a 1). Para un documento, un mensaje, un correo o un código sin escribir el texto. o.u, o.color, o.alto (24),
// o.semilla, o.acentos: cada cuántas líneas una va de color.
export function lineasTexto(g, x, y, w, n, o = {}) {
  const { u = 1, color = "255,255,255", alto = 24, semilla = 7, acento = "120,200,255", acentos = 4 } = o, az = azar(semilla);
  g.save();
  for (let i = 0; i < n; i++) {
    const largo = (i % 5 === 4 ? 0.45 : 0.62 + az() * 0.38) * w, ap = Math.max(0, Math.min(1, u * n - i));
    if (ap <= 0) continue;
    const ind = i % 6 === 2 ? 40 : 0;
    redondo(g, x + ind, y + i * alto * 1.9, (largo - ind) * ap, alto, alto / 2);
    g.fillStyle = acentos && i % acentos === 1 ? `rgba(${acento},0.85)` : `rgba(${color},${0.28 + 0.12 * (i % 2)})`; g.fill();
  }
  g.restore();
}

// boton(g, x, y, w, h, texto, o): un botón con volumen y luz propia, centrado en (x, y). o.color "r,g,b" ·
// o.pulsa: 0 a 1 (se hunde y destella cuando se pulsa) · o.al.
export function boton(g, x, y, w, h, texto, o = {}) {
  const { color = "70,140,255", pulsa = 0, al = 1, tam = Math.round(h * 0.42) } = o;
  if (al <= 0.003) return;
  const A = g.globalAlpha, hunde = h * 0.06 * pulsa;
  g.save(); g.globalAlpha = A * al;
  brillo(g, x, y, w * 1.8, color, 0.35 + 0.5 * pulsa);
  g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 30 * (1 - pulsa); g.shadowOffsetY = 14 * (1 - pulsa);
  redondo(g, x - w / 2, y - h / 2 + hunde, w, h, h / 2);
  const bg = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  bg.addColorStop(0, `rgb(${mezRgb(color, "255,255,255", 0.35)})`); bg.addColorStop(0.55, `rgb(${color})`); bg.addColorStop(1, `rgb(${mezRgb(color, "0,0,0", 0.35)})`);
  g.fillStyle = bg; g.fill();
  g.shadowColor = "rgba(0,0,0,0)";
  redondo(g, x - w / 2 + 6, y - h / 2 + 5 + hunde, w - 12, h * 0.42, h * 0.3); g.fillStyle = "rgba(255,255,255,0.22)"; g.fill();
  g.font = `800 ${tam}px Figtree`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff";
  g.fillText(texto, x, y + hunde + tam * 0.05);
  g.restore();
}

// barraProgreso(g, x, y, w, h, u, o): una barra que se llena de luz de izquierda a derecha (u de 0 a 1), con su
// cabeza brillante. o.color "r,g,b" · o.al.
export function barraProgreso(g, x, y, w, h, u, o = {}) {
  const { color = "110,230,160", al = 1 } = o;
  if (al <= 0.003) return;
  const A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al;
  redondo(g, x, y, w, h, h / 2); g.fillStyle = "rgba(255,255,255,0.08)"; g.fill(); g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; g.stroke();
  const ww = Math.max(h, w * Math.max(0, Math.min(1, u)));
  if (u > 0.001) {
    redondo(g, x, y, ww, h, h / 2);
    const bg = g.createLinearGradient(x, 0, x + ww, 0); bg.addColorStop(0, `rgba(${mezRgb(color, "0,0,0", 0.3)},1)`); bg.addColorStop(1, `rgb(${mezRgb(color, "255,255,255", 0.3)})`);
    g.fillStyle = bg; g.fill();
    brillo(g, x + ww - h / 2, y + h / 2, h * 5, color, 0.8);
  }
  g.restore();
}

// puntero(g, x, y, o): la flecha del ratón con la punta en (x, y). o.clic: 0 a 1 (la onda del clic) · o.al.
export function puntero(g, x, y, o = {}) {
  const { clic = 0, al = 1, tam = 70, color = "255,255,255" } = o;
  if (al <= 0.003) return;
  const A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al;
  if (clic > 0 && clic < 1) { g.strokeStyle = `rgba(${color},${1 - clic})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 20 + 70 * clic, 0, Math.PI * 2); g.stroke(); }
  g.translate(x, y); g.scale(tam / 70, tam / 70);
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 14; g.shadowOffsetY = 6;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 58); g.lineTo(15, 45); g.lineTo(26, 68); g.lineTo(36, 63); g.lineTo(25, 41); g.lineTo(44, 41); g.closePath();
  g.fillStyle = "#ffffff"; g.fill(); g.shadowColor = "rgba(0,0,0,0)"; g.strokeStyle = "#111"; g.lineWidth = 4; g.stroke();
  g.restore();
}
