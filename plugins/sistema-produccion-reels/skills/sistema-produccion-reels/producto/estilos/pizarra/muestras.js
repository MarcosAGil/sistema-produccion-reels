// La hoja de muestras de la pizarra: cada pieza del kit escrita en su celda, con su nombre. La hace muestras.mjs.
// Cada celda es un trozo de pizarra de 900 × 1000 del mundo, a 0,4; se pinta igual que en un plano: pizarra, capa de
// tiza y el grano que se come la tiza.
import { S, lazo, elipse, rect as rectB, mueve } from "./motor/src/base.js";
import { pizarra, borrador, borron } from "./motor/src/pizarra.js";
import * as T from "./motor/src/tiza.js";
import * as X from "./motor/src/texto.js";
import * as G from "./motor/src/signos.js";
import * as F from "./motor/src/figuras.js";
import * as O from "./motor/src/objetos.js";
import * as P from "./motor/src/pantallas.js";
import * as D from "./motor/src/datos.js";

window.ERRORES = [];
const COLS = 6, CW = 360, CH = 400, K = 0.4;
const piezas = [
  ["pizarra (restos 1)", () => {}, { restos: 1 }],
  ["pizarra (rejilla cuadros)", () => {}, { rejilla: "cuadros", restos: 0.5 }],
  ["pizarra (marco, bandeja, pared)", () => { X.rotulo("AULA", 450, 470, 90, { align: "center" }); }, { marco: { x: 110, y: 230, w: 680, h: 420 } }],
  ["borrador · velo de lo borrado", () => { X.rotulo("LO DE ANTES", 450, 330, 80, { align: "center" }); borron(120, 470, 660, 260); S.g.save(); S.g.globalCompositeOperation = "destination-out"; S.g.fillStyle = "#000"; S.g.fillRect(380, 250, 600, 120); S.g.restore(); borrador(S.fondo, 600, 640, 1.3, -0.08); }],
  ["tiza: blanca y 4 colores", () => { ["blanca", "amarilla", "rosa", "azul", "naranja"].forEach((c, i) => T.linea([[110, 200 + i * 150], [480, 170 + i * 150], [790, 210 + i * 150]], { col: c, w: 10, key: "c" + i })); }],
  ["trazo a medio escribir (polvo)", () => { T.linea(lazo(450, 500, 280, 280), { p: 0.62, w: 11, key: "medio" }); X.rotulo("ESCRIBE", 450, 520, 90, { align: "center", p: 0.5 }); }],
  ["rellenos: rayado · cruzado · canto", () => { const a = elipse(200, 500, 140, 200), b = elipse(450, 500, 100, 200), c = elipse(700, 500, 130, 200); T.escribe([{ P: lazo(200, 500, 140, 200), w: 7 }, { relleno: a, col: "amarilla" }, { P: lazo(450, 500, 100, 200), w: 7 }, { relleno: b, col: "rosa", modo: "cruzado" }, { P: lazo(700, 500, 130, 200), w: 7 }, { relleno: c, col: "azul", modo: "canto" }]); }],
  ["rotulo (la letra)", () => { X.rotulo("¿QUÉ ES ESTO?", 50, 260, 80); X.rotulo("ÁÉÍÓÚ Ñ Ü 0123", 50, 420, 80); X.rotulo("456789 % € (!)", 50, 580, 80); X.rotulo("ABCDEFGHIJKLM", 50, 740, 68); X.rotulo("nopqrstuvwxyz", 50, 880, 68); }],
  ["titulo", () => X.titulo("LA IDEA", 120, 520, 140)],
  ["cifra (repasada)", () => X.cifra("365", 60, 640, 300, { rodea: "amarilla", unidad: "días" })],
  ["etiqueta", () => { X.etiqueta("ESTO", 90, 300, 70, [560, 640]); G.rodea(620, 680, 90, 70, { col: "amarilla" }); }],
  ["recuadro", () => X.recuadro(["UNA REGLA", "EN DOS LÍNEAS"], 90, 330, 720, 340, { tam: 66, relleno: "azul" })],
  ["bocadillo", () => X.bocadillo(["¡HOLA!", "¿QUÉ TAL?"], 160, 230, 600, 380, [300, 800], { tam: 64 })],
  ["flecha · doble · curva", () => { G.flecha([[120, 250], [780, 250]]); G.flecha([[120, 450], [780, 450]], { doble: true, col: "azul" }); G.flecha([[150, 820], [420, 560], [760, 760]], { col: "amarilla", w: 9 }); }],
  ["subraya · rodea · tacha", () => { const r = X.rotulo("ANTES", 90, 300, 90); G.tacha(r.x0 - 10, 230, r.x1 + 10, 310, { col: "rosa" }); const q = X.rotulo("AHORA", 90, 520, 90); G.subraya(q.x0, q.x1, 545, { doble: true, col: "amarilla" }); X.rotulo("ESTO", 520, 760, 80); G.rodea(620, 730, 160, 80); G.tacha(560, 250, 820, 400, { modo: "garabato" }); }],
  ["halo (luz de tiza) · polvoAire", () => { G.halo(450, 470, 330, 300, { p: 1 }); O.moneda ? O.moneda(450, 470, 300, {}) : null; T.polvoAire(80, 120, 820, 900, { t: 1.3, n: 40, alfa: 0.8 }); }],
  ["check · cruz · ? · !", () => { G.check(250, 330, 2.2, { col: "amarilla" }); G.cruz(620, 330, 2.0, { col: "rosa" }); G.pregunta(280, 700, 260); G.exclama(620, 700, 260); }],
  ["chispa · estrella · corazon", () => { G.chispa(240, 330, 80, { col: "amarilla" }); T.punto(240, 330, 26, { col: "amarilla" }); G.estrella(640, 330, 110); G.corazon(450, 700, 260, { col: "rosa", relleno: "rosa" }); }],
  ["llave · movimiento · ondas", () => { X.rotulo("UNO", 120, 300, 60); X.rotulo("DOS", 120, 420, 60); X.rotulo("TRES", 120, 540, 60); G.llave(340, 220, 560); X.rotulo("TODO", 420, 410, 70); T.punto(680, 780, 28); G.movimiento(680, 780, 0, 200); G.ondas(650, 320, 50, -0.6, { col: "azul" }); }],
];
// lo demás (personas, objetos, pantallas, datos) se añade cuando exista
if (F.MUESTRAS) piezas.push(...F.MUESTRAS); if (O.MUESTRAS) piezas.push(...O.MUESTRAS); if (P.MUESTRAS) piezas.push(...P.MUESTRAS); if (D.MUESTRAS) piezas.push(...D.MUESTRAS);

const solo = new URLSearchParams(location.search).get("solo");
const lista = solo ? piezas.filter(([n]) => n.includes(solo)) : piezas;
const filas = Math.ceil(lista.length / COLS), cab = 64;
const hoja = document.getElementById("hoja");
hoja.width = COLS * CW; hoja.height = cab + filas * (CH + 40);
const h = hoja.getContext("2d");
h.fillStyle = "#15201b"; h.fillRect(0, 0, hoja.width, hoja.height);
h.fillStyle = "#f2efe4"; h.font = "bold 34px sans-serif"; h.fillText("pizarra: las piezas del kit (motor/src)", 16, 44);
const celda = document.createElement("canvas"); celda.width = CW; celda.height = CH;
const capa = document.createElement("canvas"); capa.width = CW; capa.height = CH;
lista.forEach(([nombre, fn, fondo], i) => {
  const c = celda.getContext("2d"), k = capa.getContext("2d"), m = [K, 0, 0, K, 0, 0];
  c.setTransform(...m); S.fondo = c; S.g = c; S.t = 2; S.B = 24;
  try { pizarra(c, { semilla: i + 1, ...(fondo || {}) }); } catch (e) { window.ERRORES.push(nombre + " (fondo): " + e.message); }
  k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, CW, CH); k.setTransform(...m); S.g = k;
  try { fn(); } catch (e) { window.ERRORES.push(nombre + ": " + e.message); }
  T.erosiona(k, m);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(capa, 0, 0);
  const x = (i % COLS) * CW, y = cab + Math.floor(i / COLS) * (CH + 40);
  h.drawImage(celda, x, y);
  h.fillStyle = "#0e1512"; h.fillRect(x, y + CH, CW, 40);
  h.fillStyle = "#e9e4d4"; h.font = "22px sans-serif"; h.fillText(nombre, x + 8, y + CH + 28);
  h.strokeStyle = "#0e1512"; h.lineWidth = 2; h.strokeRect(x, y, CW, CH);
});
void [rectB, mueve];
window.LISTO = true;
