// Objetos de casa hechos con las formas base (cilindro, caja, bola, pinta). Están aquí como modelo de CÓMO se
// construye un objeto nuevo con el look: forma con sus proporciones de verdad, luz desde LUZ, textura, sombra en el
// suelo y, si se enciende, su luz sumada alrededor. Mira el código de cada uno antes de dibujar uno tuyo.
import { azar, redondo } from "./base.js";
import { brillo } from "./luz.js";
import { caja, cilindro, pinta, sombraSuelo, tonos } from "./volumen.js";

// taza(g, x, y, alto, o): una taza con su asa, de pie con la base en (x, y). o.color ("#e9e4dc") · o.dentro (café:
// "#4a2a18"; null, vacía) · o.vapor: el segundo t para que eche vapor (null, sin vapor).
// Cómo está hecha: un cilindro abierto + el asa (un arco grueso con pinta) + vapor (curvas claras que suben).
export function taza(g, x, y, alto, o = {}) {
  const { color = "#e9e4dc", dentro = "#4a2a18", vapor = null } = o, w = alto * 0.95;
  // el asa, detrás del lado derecho
  g.save();
  g.beginPath(); g.ellipse(x + w * 0.5, y - alto * 0.52, alto * 0.26, alto * 0.24, 0, -Math.PI * 0.5, Math.PI * 0.5);
  g.lineWidth = alto * 0.1; g.strokeStyle = tonos(color)[2]; g.stroke();
  g.lineWidth = alto * 0.04; g.strokeStyle = tonos(color)[0]; g.beginPath(); g.ellipse(x + w * 0.5, y - alto * 0.52, alto * 0.24, alto * 0.22, 0, -Math.PI * 0.4, Math.PI * 0.05); g.stroke();
  g.restore();
  cilindro(g, x, y, w, alto, color, { hueco: true, dentro });
  if (vapor != null) {
    g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const fase = vapor * 0.9 + i * 0.33, u = fase % 1, x0 = x + (i - 1) * w * 0.22, y0 = y - alto - alto * 0.1 - u * alto * 0.9;
      g.strokeStyle = `rgba(255,255,255,${0.35 * Math.sin(u * Math.PI)})`; g.lineWidth = alto * 0.07;
      g.beginPath(); g.moveTo(x0, y0 + alto * 0.35); g.bezierCurveTo(x0 + alto * 0.15, y0 + alto * 0.2, x0 - alto * 0.15, y0 + alto * 0.1, x0 + alto * 0.05 * Math.sin(vapor * 2 + i), y0); g.stroke();
    }
    g.restore();
  }
}

// lampara(g, x, y, alto, enciende, o): una lámpara de techo colgada de un cable que baja desde arriba de la imagen
// hasta (x, y) (la boca de la pantalla), con su cono de luz que cae hasta el suelo (o.suelo: la y donde acaba) y su
// bombilla. enciende: de 0 a 1. o.color de la pantalla · o.luz "r,g,b".
export function lampara(g, x, y, alto, enciende = 1, o = {}) {
  const { color = "#2f3440", luz = "255,214,150", suelo = 1700 } = o, w = alto * 1.25;
  g.save();
  // el cono de luz
  if (enciende > 0.01) {
    g.globalCompositeOperation = "lighter";
    const cg = g.createLinearGradient(0, y, 0, suelo);
    cg.addColorStop(0, `rgba(${luz},${0.32 * enciende})`); cg.addColorStop(1, `rgba(${luz},${0.05 * enciende})`);
    g.fillStyle = cg; g.beginPath(); g.moveTo(x - w * 0.42, y); g.lineTo(x + w * 0.42, y); g.lineTo(x + w * 1.6, suelo); g.lineTo(x - w * 1.6, suelo); g.closePath(); g.fill();
    g.save(); g.translate(x, suelo); g.scale(1, 0.22);
    const pg = g.createRadialGradient(0, 0, 0, 0, 0, w * 1.7); pg.addColorStop(0, `rgba(${luz},${0.4 * enciende})`); pg.addColorStop(1, `rgba(${luz},0)`);
    g.fillStyle = pg; g.beginPath(); g.arc(0, 0, w * 1.7, 0, Math.PI * 2); g.fill(); g.restore();
    g.globalCompositeOperation = "source-over";
  }
  // el cable
  g.strokeStyle = "#111318"; g.lineWidth = Math.max(3, alto * 0.025); g.beginPath(); g.moveTo(x, -20); g.lineTo(x, y - alto); g.stroke();
  // la pantalla: una campana
  g.beginPath(); g.moveTo(x - w * 0.12, y - alto); g.lineTo(x + w * 0.12, y - alto); g.quadraticCurveTo(x + w * 0.2, y - alto * 0.45, x + w / 2, y); g.lineTo(x - w / 2, y); g.quadraticCurveTo(x - w * 0.2, y - alto * 0.45, x - w * 0.12, y - alto); g.closePath();
  pinta(g, x - w / 2, y - alto, w, alto, color, { textura: 0.2, borde: 0.5 });
  // la boca encendida y la bombilla
  const bg = g.createLinearGradient(0, y - alto * 0.06, 0, y + alto * 0.06);
  bg.addColorStop(0, `rgba(${luz},${0.4 + 0.6 * enciende})`); bg.addColorStop(1, `rgba(255,255,255,${0.3 + 0.7 * enciende})`);
  g.fillStyle = bg; g.beginPath(); g.ellipse(x, y, w / 2, alto * 0.08, 0, 0, Math.PI * 2); g.fill();
  if (enciende > 0.01) { brillo(g, x, y, alto * 2.4, luz, 0.9 * enciende); brillo(g, x, y + alto * 0.04, alto * 0.7, "255,255,255", enciende); }
  g.restore();
}

// planta(g, x, y, alto, o): una planta en su maceta, con la base en (x, y). Hojas alargadas de verde iluminado que se
// mecen un poco con o.t. o.maceta ("#c8673f") · o.hoja ("#3fa060") · o.semilla.
export function planta(g, x, y, alto, o = {}) {
  const { maceta = "#c8673f", hoja = "#3fa060", t = 0, semilla = 5 } = o, az = azar(semilla), hm = alto * 0.36, wm = alto * 0.42;
  const yb = y - hm * 0.9;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (az() - 0.5) * 1.9 + 0.04 * Math.sin(t * 1.3 + i), L = alto * (0.45 + az() * 0.4), wh = alto * 0.1;
    g.save(); g.translate(x + (az() - 0.5) * wm * 0.4, yb); g.rotate(a + Math.PI / 2);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(wh, -L * 0.5, 0, -L); g.quadraticCurveTo(-wh, -L * 0.5, 0, 0); g.closePath();
    pinta(g, -wh, -L, wh * 2, L, i % 3 === 0 ? tonos(hoja)[0] : hoja, { textura: 0.15, borde: 0.35, lx: -0.8, ly: -0.2 });
    g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(wh * 0.2, -L * 0.5, 0, -L * 0.95); g.stroke();
    g.restore();
  }
  // la maceta: un tronco de cono con su borde
  sombraSuelo(g, x, y, wm * 1.4, 0.55);
  g.beginPath(); g.moveTo(x - wm / 2, y - hm); g.lineTo(x + wm / 2, y - hm); g.lineTo(x + wm * 0.38, y); g.lineTo(x - wm * 0.38, y); g.closePath();
  pinta(g, x - wm / 2, y - hm, wm, hm, maceta, { lx: -1, ly: -0.2, textura: 0.3 });
  redondo(g, x - wm * 0.55, y - hm - hm * 0.14, wm * 1.1, hm * 0.2, hm * 0.06);
  pinta(g, x - wm * 0.55, y - hm - hm * 0.14, wm * 1.1, hm * 0.2, tonos(maceta)[0], { textura: 0.2 });
}

// cajaCarton(g, x, y, w, h, d, o): una caja de cartón cerrada con su cinta (un envío, una mudanza, un almacén):
// es caja() con color de cartón, cinta y una etiqueta en el frente. o.cinta (true) · o.etiqueta (true) · o.color.
export function cajaCarton(g, x, y, w, h, d, o = {}) {
  const { cinta = true, etiqueta = true, color = "#c08a52" } = o, dx = d * 0.62, dy = -d * 0.5;
  caja(g, x, y, w, h, d, color, {
    cara: (c, X, Y, W, H) => {
      if (cinta) { c.fillStyle = "rgba(220,190,140,0.75)"; c.fillRect(X + W * 0.44, Y, W * 0.12, H * 0.3); }
      if (etiqueta) { c.fillStyle = "#f2efe8"; c.fillRect(X + W * 0.1, Y + H * 0.5, W * 0.38, H * 0.3); c.fillStyle = "rgba(0,0,0,0.35)"; for (let i = 0; i < 3; i++) c.fillRect(X + W * 0.14, Y + H * (0.56 + i * 0.07), W * (0.3 - i * 0.06), H * 0.03); }
    },
  });
  if (cinta) {
    g.save(); g.fillStyle = "rgba(225,196,146,0.85)";
    g.beginPath(); g.moveTo(x + w * 0.44, y); g.lineTo(x + w * 0.56, y); g.lineTo(x + w * 0.56 + dx, y + dy); g.lineTo(x + w * 0.44 + dx, y + dy); g.closePath(); g.fill();
    g.restore();
  }
}
