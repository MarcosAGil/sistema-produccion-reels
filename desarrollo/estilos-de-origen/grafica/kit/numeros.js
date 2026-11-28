// Los números y las letras de la hoja. El número grande es la estrella del estilo: Inter Tight muy negra, en formato
// español (70.000, 2,5, 35 %), con las cifras de ancho fijo para que no baile mientras cuenta.
//
//   const n = cuenta(t, v.t("siete"), v.t("pagar"), 0, 70);       // de 0 a 70 entre dos palabras, frenando al final
//   cifra(g, cam, 0, -300, n, { sufijo: " %", tam: 260 });         // el número, centrado en (0, -300) de la hoja
import * as k from "#kit";
import { enHoja } from "./camara.js";
import { color, tema } from "./tema.js";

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
