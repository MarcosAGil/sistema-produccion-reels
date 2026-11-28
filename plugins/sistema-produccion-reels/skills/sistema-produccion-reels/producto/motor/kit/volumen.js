// Formas base con luz y volumen: con ellas se construye casi cualquier cosa (un mueble, una caja, una taza, una
// pila, un edificio, un botón). Todas reciben la luz desde la misma dirección (LUZ, arriba a la izquierda) y cada una
// lleva lo que pide el look: degradado según la luz, textura encima, su lado de sombra y su borde de luz.
// Los colores se dan como "#rrggbb" (el tono medio); los tonos de luz y sombra salen solos (tonos()).
import { mezColor, redondo } from "./base.js";
import { brillo } from "./luz.js";
import { manchas, red } from "./texturas.js";

// La luz principal: de arriba a la izquierda hacia abajo a la derecha. Todo el kit la usa si no se le dice otra.
export const LUZ = { x: -0.55, y: -0.83 };

// Un color a medio camino entre dos, otra vez en "#rrggbb" (para que algo cambie de color poco a poco y siga
// valiendo para tonos y pinta): mezTono("#3f6fd8", "#e04a3a", u).
export const mezTono = (a, b, u) => { const rgb = mezColor(a, b, u).match(/\d+/g).map(Number); return "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join(""); };

// tonos("#3f6fd8") → [luz, medio, sombra]. Si ya es una lista de tres, se devuelve tal cual.
export function tonos(c) {
  if (Array.isArray(c)) return c;
  return [mezTono(c, "#ffffff", 0.38), c, mezTono(c, "#000000", 0.66)];
}

// pinta(g, x, y, w, h, color, o): da volumen al camino ya trazado (beginPath ... closePath), cuya caja es (x, y, w, h).
//   o.lx, o.ly: de dónde viene la luz (por defecto LUZ) · o.textura: cuánta textura (0,22) · o.borde: el borde de
//   luz del lado iluminado (0,55) · o.contraluz: "r,g,b" de una segunda luz por detrás (borde de color del otro lado).
// Así se pinta cualquier forma propia: se traza y se llama a pinta.
export function pinta(g, x, y, w, h, color, o = {}) {
  const { lx = LUZ.x, ly = LUZ.y, textura = 0.22, borde = 0.55, contraluz = null } = o;
  const [cl, cm, cs] = tonos(color), cx = x + w / 2, cy = y + h / 2, R = Math.max(w, h) / 2, A = g.globalAlpha;
  g.save();
  const gr = g.createLinearGradient(cx + lx * R, cy + ly * R, cx - lx * R, cy - ly * R);
  gr.addColorStop(0, cl); gr.addColorStop(0.42, cm); gr.addColorStop(1, cs);
  g.fillStyle = gr; g.fill();
  g.clip();
  if (textura > 0) {
    g.globalCompositeOperation = "multiply";
    g.globalAlpha = A * textura; g.drawImage(red, x - 20, y - 20, Math.max(w, 300) + 40, Math.max(h, 300) + 40);
    g.globalAlpha = A * textura * 0.9; g.drawImage(manchas, x, y, Math.max(w, 200), Math.max(h, 200));
    g.globalCompositeOperation = "source-over"; g.globalAlpha = A;
  }
  const lw = Math.max(3, Math.min(w, h) * 0.07);
  if (borde > 0) {
    const bg = g.createLinearGradient(cx + lx * R, cy + ly * R, cx, cy);
    bg.addColorStop(0, `rgba(255,255,255,${borde})`); bg.addColorStop(1, "rgba(255,255,255,0)");
    g.strokeStyle = bg; g.lineWidth = lw; g.stroke();
  }
  if (contraluz) {
    const bg = g.createLinearGradient(cx - lx * R, cy - ly * R, cx, cy);
    bg.addColorStop(0, `rgba(${contraluz},0.85)`); bg.addColorStop(1, `rgba(${contraluz},0)`);
    g.globalCompositeOperation = "lighter"; g.strokeStyle = bg; g.lineWidth = lw * 1.3; g.stroke();
  }
  g.restore();
}

// La sombra blanda que deja algo apoyado en el suelo o en una mesa: centrada en (x, y), de ancho w.
export function sombraSuelo(g, x, y, w, al = 0.6) {
  if (al <= 0.01 || w < 2) return;
  g.save();
  g.translate(x, y); g.scale(1, 0.22);
  const sg = g.createRadialGradient(0, 0, 0, 0, 0, w / 2);
  sg.addColorStop(0, `rgba(0,0,0,${al})`); sg.addColorStop(0.6, `rgba(0,0,0,${al * 0.45})`); sg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = sg; g.beginPath(); g.arc(0, 0, w / 2, 0, Math.PI * 2); g.fill();
  g.restore();
}

// Un bloque de esquinas redondas (una tarjeta gruesa, un cojín, una pieza, un botón grande, un ladrillo), con su
// esquina de arriba a la izquierda en (x, y). o: lo de pinta, más o.r (el radio de las esquinas) y o.sombra (si deja
// sombra en el suelo, debajo).
export function bloque(g, x, y, w, h, color, o = {}) {
  const r = o.r ?? Math.min(w, h) * 0.18;
  if (o.sombra !== false) sombraSuelo(g, x + w / 2, y + h, w * 1.1, 0.5);
  redondo(g, x, y, w, h, r);
  pinta(g, x, y, w, h, color, o);
}

// Una bola de radio r en (x, y): sombreado de esfera, textura, brillo especular y, si se pide, contraluz de color.
// Una cabeza, una naranja, una pelota, una gota, una bombilla apagada, una célula.
export function bola(g, x, y, r, color, o = {}) {
  if (r < 0.5) return;
  const { lx = LUZ.x, ly = LUZ.y, textura = 0.2, contraluz = null, especular = 0.55 } = o;
  const [cl, cm, cs] = tonos(color), A = g.globalAlpha;
  g.save();
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.closePath();
  const gr = g.createRadialGradient(x + lx * r * 0.42, y + ly * r * 0.42, r * 0.05, x, y, r * 1.02);
  gr.addColorStop(0, cl); gr.addColorStop(0.5, cm); gr.addColorStop(1, cs);
  g.fillStyle = gr; g.fill();
  g.clip();
  if (textura > 0) {
    g.globalCompositeOperation = "multiply"; g.globalAlpha = A * textura;
    g.drawImage(red, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
    g.globalAlpha = A * textura; g.drawImage(manchas, x - r, y - r, r * 2, r * 2);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = A;
  }
  if (contraluz) {
    // un filo de luz de color en el lado contrario a LUZ
    const cg = g.createLinearGradient(x - lx * r, y - ly * r, x, y);
    cg.addColorStop(0, `rgba(${contraluz},0.95)`); cg.addColorStop(0.45, `rgba(${contraluz},0)`);
    g.globalCompositeOperation = "lighter"; g.strokeStyle = cg; g.lineWidth = r * 0.16;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    g.globalCompositeOperation = "source-over";
  }
  if (especular > 0) {
    const ex = x + lx * r * 0.5, ey = y + ly * r * 0.5, eg = g.createRadialGradient(ex, ey, 0, ex, ey, r * 0.38);
    eg.addColorStop(0, `rgba(255,255,255,${especular})`); eg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = eg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();
}

// Un cilindro de pie (una taza, una lata, una pila, un vaso opaco, una columna, una moneda de canto): x es su centro,
// y su base (abajo), w su ancho y h su alto. o.tapa: color de la tapa de arriba (por defecto, el tono de luz);
// o.hueco: true si está abierto por arriba (se ve el interior oscuro); o.dentro: "#rrggbb" de lo que hay dentro (café,
// agua) cuando está abierto.
export function cilindro(g, x, y, w, h, color, o = {}) {
  const [cl, cm, cs] = tonos(color), rx = w / 2, ry = Math.max(4, w * 0.16), A = g.globalAlpha;
  if (o.sombra !== false) sombraSuelo(g, x + w * 0.08, y, w * 1.35, 0.55);
  g.save();
  // el cuerpo: sombra a los lados y luz del lado de LUZ
  g.beginPath(); g.moveTo(x - rx, y - h); g.lineTo(x - rx, y); g.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); g.lineTo(x + rx, y - h); g.closePath();
  const cg = g.createLinearGradient(x - rx, 0, x + rx, 0);
  cg.addColorStop(0, cs); cg.addColorStop(0.18, cm); cg.addColorStop(0.32, cl); cg.addColorStop(0.55, cm); cg.addColorStop(0.85, cs); cg.addColorStop(1, mezTono(cs, "#000000", 0.4));
  g.fillStyle = cg; g.fill();
  g.save(); g.clip();
  g.globalCompositeOperation = "multiply"; g.globalAlpha = A * (o.textura ?? 0.2);
  g.drawImage(red, x - rx - 20, y - h - 20, Math.max(w, 300) + 40, Math.max(h, 300) + 40);
  g.restore();
  // un reflejo vertical
  g.fillStyle = "rgba(255,255,255,0.22)"; redondo(g, x - rx * 0.55, y - h + ry * 1.6, rx * 0.12, h - ry * 2.4, rx * 0.06); g.fill();
  // la tapa
  g.beginPath(); g.ellipse(x, y - h, rx, ry, 0, 0, Math.PI * 2);
  if (o.hueco) {
    g.fillStyle = cs; g.fill();
    g.save(); g.clip();
    g.fillStyle = o.dentro ? tonos(o.dentro)[1] : "#0a0a0d"; g.beginPath(); g.ellipse(x, y - h + ry * 0.35, rx * 0.9, ry * 0.8, 0, 0, Math.PI * 2); g.fill();
    if (o.dentro) { g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.ellipse(x - rx * 0.35, y - h + ry * 0.2, rx * 0.25, ry * 0.2, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.strokeStyle = cl; g.lineWidth = Math.max(2, w * 0.03); g.beginPath(); g.ellipse(x, y - h, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  } else {
    const tg = g.createLinearGradient(x - rx, y - h - ry, x + rx, y - h + ry);
    tg.addColorStop(0, o.tapa ? tonos(o.tapa)[0] : mezTono(cl, "#ffffff", 0.25)); tg.addColorStop(1, o.tapa ? tonos(o.tapa)[1] : cm);
    g.fillStyle = tg; g.fill();
  }
  g.restore();
}

// Una caja vista de tres cuartos (un mueble, un paquete, un libro, un edificio, un electrodoméstico): la cara de
// delante con su esquina de arriba a la izquierda en (x, y), de w × h, y fondo d (la tapa sube hacia la derecha).
// La tapa recibe más luz, el frente la media y el lateral derecho la sombra. o.r: esquinas del frente;
// o.cara(g, x, y, w, h): para dibujar algo en el frente (cajones, una etiqueta, ventanas), ya recortado.
export function caja(g, x, y, w, h, d, color, o = {}) {
  const [cl, cm, cs] = tonos(color), dx = d * 0.62, dy = -d * 0.5, A = g.globalAlpha;
  if (o.sombra !== false) sombraSuelo(g, x + w / 2 + dx * 0.5, y + h + 4, (w + dx) * 1.25, 0.6);
  g.save();
  // el lateral
  g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + dx, y + dy); g.lineTo(x + w + dx, y + h + dy); g.lineTo(x + w, y + h); g.closePath();
  const lg = g.createLinearGradient(x + w, 0, x + w + dx, 0); lg.addColorStop(0, cs); lg.addColorStop(1, mezTono(cs, "#000000", 0.35));
  g.fillStyle = lg; g.fill();
  // la tapa
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.lineTo(x + w + dx, y + dy); g.lineTo(x + w, y); g.closePath();
  const tg = g.createLinearGradient(x, y + dy, x + w, y); tg.addColorStop(0, mezTono(cl, "#ffffff", 0.18)); tg.addColorStop(1, cl);
  g.fillStyle = tg; g.fill();
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke();
  // el frente
  g.beginPath(); g.rect(x, y, w, h);
  pinta(g, x, y, w, h, [mezTono(cl, cm, 0.4), cm, mezTono(cm, cs, 0.55)], { textura: o.textura ?? 0.22, borde: 0.3 });
  if (o.cara) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); o.cara(g, x, y, w, h); g.restore(); }
  // la arista de luz entre la tapa y el frente
  g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke();
  g.restore();
  g.globalAlpha = A;
}

// La luz que una cosa encendida echa alrededor (una pantalla, una lámpara, un piloto): se suma y tiñe lo que tiene
// cerca. Es un brillo grande y suave.
export function aura(g, x, y, tam, color = "255,214,160", al = 0.5) { brillo(g, x, y, tam, color, al); }

