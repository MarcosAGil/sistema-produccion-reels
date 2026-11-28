// Los números y las letras de la hoja. El número grande es la estrella del estilo: Inter Tight muy negra, en formato
// español (70.000, 2,5, 35 %), con las cifras de ancho fijo para que no baile mientras cuenta.
//
//   const n = cuenta(t, v.t("siete"), v.t("pagar"), 0, 70);       // de 0 a 70 entre dos palabras, frenando al final
//   cifra(g, cam, 0, -300, n, { sufijo: " %", tam: 260 });         // el número, centrado en (0, -300) de la hoja
import * as k from "#kit";
import { enHoja } from "./camara.js";
import { color, tema } from "./paleta.js";

// Un número que corre de a a b entre t0 y t1: arranca rápido y frena largo (como un contador que se posa).
// redondeo: a cuántos decimales se queda en cada momento (0 = enteros).
export function cuenta(t, t0, t1, a, b, redondeo = 0) {
  const u = k.tramo(t, t0, t1), f = 1 - Math.pow(1 - u, 2.6), x = a + (b - a) * f, m = Math.pow(10, redondeo);
  return u >= 1 ? b : Math.round(x * m) / m;
}

// Un número como se escribe en España, con su prefijo y su sufijo: fmtNum(70.22, 1, "", " %") → "70,2 %".
export const fmtNum = (v, dec = 0, prefijo = "", sufijo = "") => prefijo + k.fmt(v, dec) + sufijo;

// Escribe texto con las cifras de ancho fijo (para que un número que corre no se mueva). Devuelve el ancho.
function escribirFijo(g, s, x, y, alinea, dibujar = true) {
  const ancho0 = g.measureText("0").width;
  const anchos = [...s].map((ch) => (/[0-9]/.test(ch) ? ancho0 : g.measureText(ch).width));
  const total = anchos.reduce((a, b) => a + b, 0);
  let cx = alinea === "center" ? x - total / 2 : alinea === "right" ? x - total : x;
  if (dibujar) [...s].forEach((ch, i) => {
    const w = anchos[i];
    if (/[0-9]/.test(ch)) { g.textAlign = "center"; g.fillText(ch, cx + w / 2, y); } else { g.textAlign = "left"; g.fillText(ch, cx, y); }
    cx += w;
  });
  return total;
}

// cifra(g, cam, x, y, valor, opciones): el número grande en la hoja, con su centro (o su borde) en (x, y).
//   tam       el alto de la letra en píxeles de hoja (220)
//   dec       decimales; prefijo, sufijo: " %", " €", "+" delante...
//   alinea    "center" (lo normal), "left" o "right"
//   color     "tinta", "rojo"...; al: transparencia
//   sube      de 0 a 1: el número entra subiendo un poco desde abajo y aclarándose (k.entra de su tramo)
//   sufijoPeq true: el sufijo («%», «M€») a media altura, como en una revista
export function cifra(g, cam, x, y, valor, { tam = 220, dec = 0, prefijo = "", sufijo = "", alinea = "center", color: col = "tinta", al = 1, sube = 1, sufijoPeq = true, alto = 0 } = {}) {
  if (al <= 0.003 || sube <= 0) return;
  const num = typeof valor === "string" ? valor : k.fmt(valor, dec);
  enHoja(g, cam, x, y, () => {
    g.save();
    g.globalAlpha *= al * Math.min(1, sube * 1.4);
    g.translate(0, (1 - sube) * tam * 0.25);
    g.textBaseline = "middle"; g.fillStyle = tema[col] || col;
    g.font = `800 ${tam}px "Inter Tight"`;
    const wPre = prefijo ? g.measureText(prefijo).width : 0, wNum = escribirFijo(g, num, 0, 0, "left", false);
    g.font = `800 ${sufijoPeq ? tam * 0.5 : tam}px "Inter Tight"`;
    const wSuf = sufijo ? g.measureText(sufijo).width : 0, total = wPre + wNum + wSuf;
    let cx = alinea === "center" ? -total / 2 : alinea === "right" ? -total : 0;
    g.font = `800 ${tam}px "Inter Tight"`;
    if (prefijo) { g.textAlign = "left"; g.fillText(prefijo, cx, tam * 0.04); cx += wPre; }
    escribirFijo(g, num, cx, tam * 0.04, "left"); cx += wNum;
    if (sufijo) { g.font = `800 ${sufijoPeq ? tam * 0.5 : tam}px "Inter Tight"`; g.textAlign = "left"; g.fillText(sufijo, cx, sufijoPeq ? -tam * 0.13 : tam * 0.04); }
    g.restore();
  }, alto);
}

// Texto en la hoja: un nombre, un rótulo, una etiqueta de eje. (x, y) es su punto de anclaje.
//   tam, peso (500 a 800), familia: "texto" (Inter), "titulo" (Inter Tight), "mono" (JetBrains Mono)
//   alinea: "left", "center", "right"; base: "middle", "alphabetic", "top"
//   mayus: true, en mayúsculas y con aire entre letras (un rótulo pequeño de gráfica)
//   aparece: de 0 a 1, entra subiendo un poco; recuadro: true, con un fondo del color del papel detrás
export function texto(g, cam, x, y, s, { tam = 40, peso = 600, familia = "texto", color: col = "tinta", alinea = "left", base = "middle", al = 1, mayus = false, aparece = 1, recuadro = false, ancho = 0, alto = 0 } = {}) {
  if (al <= 0.003 || aparece <= 0 || !s) return;
  const fam = { texto: "Inter", titulo: "Inter Tight", mono: "JetBrains Mono" }[familia] || familia;
  enHoja(g, cam, x, y, () => {
    g.save();
    g.globalAlpha *= al * Math.min(1, aparece * 1.3);
    g.translate(0, (1 - k.entra(aparece)) * tam * 0.35);
    g.font = `${peso} ${tam}px "${fam}"`; g.textAlign = alinea; g.textBaseline = base;
    const str = mayus ? s.toUpperCase() : s;
    if (mayus) g.letterSpacing = `${(tam * 0.09).toFixed(1)}px`;
    if (recuadro) {
      const w = g.measureText(str).width, x0 = alinea === "center" ? -w / 2 : alinea === "right" ? -w : 0;
      k.redondo(g, x0 - tam * 0.35, -tam * 0.72, w + tam * 0.7, tam * 1.44, tam * 0.3); g.fillStyle = color("fondo", 0.9); g.fill();
      g.fillStyle = tema[col] || col;
    }
    g.fillStyle = tema[col] || col;
    if (ancho) {
      // en varias líneas, si no cabe en ese ancho
      const palabras = str.split(" "), lineas = [""];
      for (const p of palabras) { const prueba = lineas[lineas.length - 1] ? lineas[lineas.length - 1] + " " + p : p; if (g.measureText(prueba).width > ancho && lineas[lineas.length - 1]) lineas.push(p); else lineas[lineas.length - 1] = prueba; }
      lineas.forEach((l, i) => g.fillText(l, 0, i * tam * 1.18));
    } else g.fillText(str, 0, 0);
    g.restore();
  }, alto);
}

// Una etiqueta con su puntito de color delante (la leyenda de una serie): «● Visitas».
export function leyenda(g, cam, x, y, s, { color: col = "tinta", tam = 36, al = 1, aparece = 1 } = {}) {
  if (al <= 0.003 || aparece <= 0) return;
  enHoja(g, cam, x, y, () => {
    g.save(); g.globalAlpha *= al * Math.min(1, aparece * 1.3);
    g.fillStyle = tema[col] || col; g.beginPath(); g.arc(tam * 0.3, 0, tam * 0.28, 0, Math.PI * 2); g.fill();
    g.font = `600 ${tam}px Inter`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = tema.tinta;
    g.fillText(s, tam * 0.95, tam * 0.03);
    g.restore();
  });
}

// Una etiqueta de papel pegada a la hoja con un trozo de cinta: un nombre, un rótulo, «antes», «tú», «paso 2».
// (x, y) es su centro. giro: lo torcida que está (radianes, poco: −0,05 a 0,05). color: la tinta; fondo: el papel.
// aparece: de 0 a 1, entra cayendo un poco y posándose. cinta: false, sin cinta. alto: lo que flota sobre el papel.
export function etiqueta(g, cam, x, y, s, { tam = 46, color: col = "tinta", fondo = "tarjeta", giro = -0.03, cinta: conCinta = true, aparece = 1, alto = 6, al = 1, peso = 800 } = {}) {
  if (al <= 0.003 || aparece <= 0 || !s) return;
  const e = k.entra(Math.min(1, aparece));
  enHoja(g, cam, x, y, () => {
    g.save();
    g.globalAlpha *= al * Math.min(1, aparece * 1.6);
    g.rotate(giro + (1 - e) * 0.12); g.scale(0.9 + 0.1 * e, 0.9 + 0.1 * e); g.translate(0, -(1 - e) * tam * 0.6);
    g.font = `${peso} ${tam}px "Inter Tight"`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(s).width + tam * 1.1, h = tam * 1.6;
    g.shadowColor = `rgba(${tema.sombra},${tema.oscuro ? 0.7 : 0.3})`; g.shadowBlur = tam * 0.5; g.shadowOffsetY = tam * 0.2;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, tam * 0.18); g.fillStyle = tema[fondo] || fondo; g.fill();
    g.shadowColor = "rgba(0,0,0,0)";
    g.strokeStyle = color("tinta", 0.85); g.lineWidth = Math.max(3, tam * 0.08); g.stroke();
    g.fillStyle = tema[col] || col; g.fillText(s, 0, tam * 0.04);
    if (conCinta) cinta(g, 0, -h / 2, Math.min(w * 0.45, tam * 2.4), tam * 0.62, 0.06);
    g.restore();
  }, alto);
}

// Un trozo de cinta adhesiva de papel (semitransparente, con los bordes picados), centrado en (x, y), en las unidades
// de ahora. Para pegar etiquetas, tarjetas o fotos a la hoja.
export function cinta(g, x, y, ancho = 110, alto = 34, giro = 0.05, c = "ambar") {
  g.save(); g.translate(x, y); g.rotate(giro);
  g.beginPath();
  const n = 6, w = ancho / 2, h = alto / 2;
  g.moveTo(-w, -h);
  g.lineTo(w, -h);
  for (let i = 0; i <= n; i++) g.lineTo(w + (i % 2 ? -alto * 0.08 : 0), -h + (alto * i) / n);
  g.lineTo(-w, h);
  for (let i = n; i >= 0; i--) g.lineTo(-w + (i % 2 ? alto * 0.08 : 0), -h + (alto * i) / n);
  g.closePath();
  g.fillStyle = color(c, tema.oscuro ? 0.55 : 0.62); g.fill();
  g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(-w, -h, ancho, alto * 0.35);
  g.restore();
}

// Un bocadillo de cómic de papel (lo que dice o piensa una persona): (x, y) es la punta de su cola, y el globo queda
// encima, hacia el lado (1 a la derecha, −1 a la izquierda). aparece: de 0 a 1, sale con un pequeño salto.
export function bocadillo(g, cam, x, y, s, { tam = 44, lado = 1, color: col = "tinta", fondo = "tarjeta", aparece = 1, ancho = 0, al = 1 } = {}) {
  if (al <= 0.003 || aparece <= 0 || !s) return;
  const e = rebota(Math.min(1, aparece));
  enHoja(g, cam, x, y, () => {
    g.save(); g.globalAlpha *= al * Math.min(1, aparece * 2); g.scale(e, e);
    g.font = `700 ${tam}px "Inter Tight"`; g.textAlign = "left"; g.textBaseline = "middle";
    const lineas = partir(g, s, ancho || tam * 9), w = Math.max(...lineas.map((l) => g.measureText(l).width)) + tam * 1.1, h = lineas.length * tam * 1.2 + tam * 0.9;
    const bx = lado > 0 ? -tam * 0.6 : -w + tam * 0.6, by = -tam * 0.9 - h;
    g.shadowColor = `rgba(${tema.sombra},${tema.oscuro ? 0.7 : 0.3})`; g.shadowBlur = tam * 0.5; g.shadowOffsetY = tam * 0.2;
    g.beginPath(); g.roundRect(bx, by, w, h, tam * 0.5);
    g.moveTo(lado * tam * 0.2 + tam * 0.1, by + h - 1); g.lineTo(0, 0); g.lineTo(lado * tam * 0.9 + tam * 0.1, by + h - 1);
    g.fillStyle = tema[fondo] || fondo; g.fill(); g.shadowColor = "rgba(0,0,0,0)";
    g.strokeStyle = tema.tinta; g.lineWidth = Math.max(4, tam * 0.1); g.lineJoin = "round"; g.stroke();
    g.beginPath(); g.rect(bx + 3, by + h - tam * 0.12, w - 6, tam * 0.3); g.fillStyle = tema[fondo] || fondo; g.fill();
    g.fillStyle = tema[col] || col;
    lineas.forEach((l, i) => g.fillText(l, bx + tam * 0.55, by + tam * 0.45 + tam * 0.6 + i * tam * 1.2));
    g.restore();
  });
}
const rebota = (u) => { const c = 1.7, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
function partir(g, s, ancho) {
  const out = [""];
  for (const p of s.split(" ")) { const pr = out[out.length - 1] ? out[out.length - 1] + " " + p : p; if (g.measureText(pr).width > ancho && out[out.length - 1]) out.push(p); else out[out.length - 1] = pr; }
  return out;
}

// Un número en un círculo de color (los pasos de un proceso, el orden de algo): insignia(g, cam, x, y, 2).
export function insignia(g, cam, x, y, n, { tam = 80, color: col = "azul", aparece = 1, al = 1 } = {}) {
  if (al <= 0.003 || aparece <= 0) return;
  const e = rebota(Math.min(1, aparece));
  enHoja(g, cam, x, y, () => {
    g.save(); g.globalAlpha *= al; g.scale(e, e);
    g.shadowColor = `rgba(${tema.sombra},${tema.oscuro ? 0.7 : 0.3})`; g.shadowBlur = tam * 0.25; g.shadowOffsetY = tam * 0.1;
    g.beginPath(); g.arc(0, 0, tam / 2, 0, Math.PI * 2); g.fillStyle = tema[col] || col; g.fill(); g.shadowColor = "rgba(0,0,0,0)";
    g.strokeStyle = tema.tinta; g.lineWidth = Math.max(4, tam * 0.07); g.stroke();
    g.fillStyle = "#ffffff"; g.font = `800 ${tam * 0.56}px "Inter Tight"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 0, tam * 0.03);
    g.restore();
  });
}
