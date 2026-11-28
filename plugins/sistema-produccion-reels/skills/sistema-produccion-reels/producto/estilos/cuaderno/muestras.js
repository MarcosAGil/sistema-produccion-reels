// La hoja de muestras del cuaderno: cada pieza del kit dibujada con su nombre. La hace muestras.mjs.
import { S, W, TAU, lazo } from "./motor/src/base.js";
import * as T from "./motor/src/trazo.js";
import * as X from "./motor/src/texto.js";
import * as F from "./motor/src/figuras.js";
import * as O from "./motor/src/objetos.js";
import * as D from "./motor/src/datos.js";
import * as G from "./motor/src/signos.js";
import { rotuloEn } from "./motor/src/letra.js";
const { C } = T;
window.ERRORES = [];
const COLS = 6, CW = 360, CH = 400, K = 0.4;   // cada celda: un mundo de 900 × 1000 a 0,4
const piezas = [
  ["papel: puntos", () => fondo("puntos")], ["papel: rayas", () => fondo("rayas")], ["papel: cuadros", () => fondo("cuadros")],
  ["tinta / grafito", () => { T.tinta([[120, 300], [450, 220], [780, 320]], { w: 7, key: "a" }); T.grafito([[120, 520], [450, 440], [780, 540]], { w: 4, key: "b" }); X.rotulo("tinta", 450, 400, 70, { align: "center" }); X.rotulo("grafito", 450, 640, 70, { align: "center", col: C.grafito }); }],
  ["pinta (lápiz, tinta, color)", () => { [0.25, 0.6, 1].forEach((d, i) => T.pinta([{ P: lazo(0, 0, 0.45, 0.45, 0.07), c: true, color: C.azul, trama: true, luz: true, papel: true }], { dib: d, x: 160 + i * 290, y: 480, s: 230, key: "pt" + i, lapizS: 0.6 })); }],
  ["garabato · colorea · trama", () => { const P = lazo(250, 450, 150, 150, 0); T.garabato(P, C.salvia, { key: "g" }); T.tinta(P, { key: "go" }); const Q = [[520, 300], [800, 300], [800, 600], [520, 600]]; T.colorea(Q, C.rosa); S.g.save(); T.recorta(Q); T.trama(520, 300, 800, 600, { cruzada: true, key: "t" }); S.g.restore(); T.tinta([...Q, Q[0]], { key: "qo" }); }],
  ["resalta · subraya · rodea", () => { X.rotulo("lo importante", 450, 330, 90, { align: "center", resalta: "importante" }); const [a, b] = X.rotulo("una idea", 450, 560, 90, { align: "center" }); T.subraya(a, b, 600, { col: C.rojo }); T.rodea(320, 700, 580, 820, {}); X.rotulo("esto", 450, 790, 80, { align: "center" }); }],
  ["tacha · flecha · maraña", () => { X.rotulo("antes", 250, 330, 90, { align: "center" }); T.tacha(130, 250, 370, 350, { una: true }); T.flecha([[460, 300], [600, 220], [780, 320]], { tinta: true }); T.maraña(300, 620, 300, 200, "m"); T.flecha([[480, 620], [620, 700], [780, 620]], {}); }],
  ["lapiz · goma · mancha", () => { T.mancha(450, 700, 260, 80, 0.3, -0.2); T.lapiz(200, 450, -0.6, 1.4); T.goma(560, 720, -0.2, 1.4, { migas: 0.6 }); }],
  ["rotulo (la letra)", () => { X.rotulo("¿Qué es esto?", 60, 300, 80); X.rotulo("ÁÉÍÓÚ ñ 0123", 60, 470, 80); X.rotulo("456789 % € (!)", 60, 640, 80); X.rotulo("$ > _ | < [ ]", 560, 300, 60); X.rotulo("escrito a mano", 60, 810, 80, { col: C.grafito }); }],
  ["titulo", () => X.titulo("el título", 120, 480, 100)],
  ["cifra", () => X.cifra("365", 420, 640, 300, { rodea: true, unidad: "días" })],
  ["etiqueta", () => { O.taza(620, 640, 300, { key: "tz" }); X.etiqueta("la taza", 80, 340, 70, [520, 560], { resalta: "taza" }); }],
  ["bocadillo", () => { F.persona(220, 900, 520, { key: "pb" }); X.bocadillo(["¡hola!", "¿qué tal?"], 600, 350, 420, [300, 560], { resalta: "hola" }); }],
  ["nota", () => { X.nota(330, 420, 420, 300, -0.05, { color: C.azul, lineas: ["lunes", "martes"] }); X.nota(620, 700, 360, 260, 0.06, {}); }],
  ["cara (seis ánimos)", () => ["normal", "feliz", "sorpresa", "duda", "triste", "enfado"].forEach((a, i) => { const x = 170 + (i % 3) * 280, y = 330 + Math.floor(i / 3) * 360; T.pinta([{ P: lazo(0, 0, 1, 1, 0.07), papel: true }], { x, y, s: 110 }); F.cara(x, y + 10, 100, { animo: a, key: "c" + i }); rotuloEn(S.g, a, x, y + 170, 46, { align: "center", col: C.grafito }); })],
  ["persona (poses y pelo)", () => { F.persona(170, 920, 700, { pose: F.POSES.saluda(0.4), pelo: "largo", ropa: C.salvia, animo: "feliz", key: "p1" }); F.persona(450, 920, 700, { pose: F.POSES.piensa, pelo: "moño", ropa: C.lila, animo: "duda", key: "p2" }); F.persona(730, 920, 700, { pose: F.POSES.señala, pelo: "gorra", ropa: C.azul, gira: -1, key: "p3" }); }],
  ["persona (protagonista, sentada)", () => { O.silla(560, 700, 420); F.persona(500, 900, 620, { sentado: true, pelo: "rizos", protagonista: true, pose: F.POSES.encoge, animo: "sorpresa", key: "p4" }); F.persona(170, 900, 620, { pose: F.POSES.anda(1.1), pelo: "corto", ropa: C.gris, key: "p5" }); }],
  ["protagonista (la bola)", () => { F.protagonista(260, 480, 150, { piernas: true, brazos: [1.2, 1.3], animo: "feliz", key: "h1" }); F.protagonista(660, 520, 110, { piernas: true, paso: 0.8, brazos: [-0.9, 0.9], animo: "duda", key: "h2", sx: 1.1, sy: 0.9 }); G.pregunta(760, 320, 100); }],
  ["caja · bolsa", () => { O.caja(300, 480, 380); O.bolsa(680, 520, 300); }],
  ["movil · cursor", () => { O.movil(330, 500, 560, { pantalla: (x, y, w, h) => { X.rotulo("12:30", x + w / 2, y + 110, 64, { align: "center" }); O.ventana(x + 20, y + 170, w - 40, 250, { lineas: 2, key: "vm" }); } }); O.cursor(560, 640, 150, { key: "cu" }); }],
  ["portatil", () => O.portatil(450, 500, 650)],
  ["ventana (app)", () => O.ventana(80, 220, 740, 560, { titulo: "pedidos", lineas: ["3 nuevos", "2 enviados"], boton: "ver" })],
  ["ventana (terminal)", () => O.ventana(80, 220, 740, 560, { tipo: "terminal", titulo: "terminal", lineas: ["$ instalar", "hecho"] })],
  ["moneda · bombilla", () => { O.moneda(260, 520, 300); O.bombilla(640, 520, 420); }],
  ["casa · arbol", () => { O.casa(300, 520, 420); O.arbol(680, 520, 420); }],
  ["reloj · taza", () => { O.reloj(270, 480, 360, { hora: 4.2 }); O.taza(680, 540, 320); }],
  ["silla · mesa", () => { O.silla(250, 560, 380); O.mesa(620, 600, 420); }],
  ["hoja · nube · sol", () => { O.hoja(220, 560, 400); O.nube(620, 380, 360); O.sol(650, 700, 200); }],
  ["objeto protagonista · a medio dibujar", () => { O.caja(260, 500, 360, { protagonista: true, key: "cp" }); O.casa(660, 500, 380, { dib: 0.55, key: "cm" }); }],
  ["barras", () => D.barras(140, 760, 640, 460, [3, 5, 8], { destaca: 2, etiquetas: ["ene", "feb", "mar"], valoresTxt: ["3", "5", "8"] })],
  ["tarta", () => D.tarta(450, 500, 280, [0.25, 0.45, 0.3], { destaca: 0, textos: ["25%", "", ""] })],
  ["curva", () => D.curva(130, 760, 620, 480, [[0, 0.1], [0.3, 0.2], [0.6, 0.45], [1, 0.95]], { marca: 3 })],
  ["pasos", () => D.pasos([[170, 450], [450, 600], [730, 450]], { textos: ["pedir", "enviar", "recibir"], activo: 1 })],
  ["lista", () => D.lista(140, 330, ["leche", "pan", "café", "fruta"], { hechos: 2, no: [3] })],
  ["antesDespues", () => { const [a, b] = D.antesDespues(60, 200, 780, 700, {}); G.maraña ? 0 : 0; T.maraña(a[0], a[1] + 80, 260, 200, "ad"); F.protagonista(b[0], b[1] + 60, 100, { animo: "feliz", key: "adp" }); }],
  ["pregunta · exclama · sudor · destello", () => { G.pregunta(200, 450, 160); G.exclama(400, 450, 180); G.sudor(600, 380, 0.3); G.destello(720, 400, 90, 0.5); G.corazon(450, 720, 220); }],
  ["sello · check · cruz", () => { G.sello("HECHO", 450, 400, 1.2, -0.12); G.check(300, 720, 2); G.cruz(620, 720, 2); }],
  ["movimiento · estrella · pajaro", () => { O.moneda(620, 400, 180, { key: "mm" }); G.movimiento(520, 400, 0, 220); G.estrella(200, 700, 60); G.pajaro(500, 700, 2, 0.6); G.pajaro(680, 760, 1.5, 0.2, "pj2"); }],
  ["vaso (con nivel) · agua", () => { const sup = O.vaso(260, 520, 520, { nivel: 0.6, solo: "atras", key: "vs" }); T.pinta([{ P: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], c: true, color: C.hielo, relleno: "plano", papel: true, w: 4 }], { x: 260, y: sup.y + 10, s: 120, key: "cub" }); O.vaso(260, 520, 520, { nivel: 0.6, solo: "delante", key: "vs" }); O.agua(520, 560, 860, 800, { key: "ag" }); }],
  ["calendario", () => { O.calendario(300, 500, 380, { mes: "marzo", dia: "12", cruz: 1 }); O.calendario(680, 520, 300, { dia: "1", mes: "lunes", protagonista: true, key: "c2" }); }],
  ["engranaje · tecla", () => { O.engranaje(260, 360, 330, { key: "e1" }); O.engranaje(470, 560, 230, { dientes: 7, vel: -0.15 * 9 / 7, fase: 0.2, protagonista: true, key: "e2" }); O.tecla(670, 760, 300, { texto: "intro", protagonista: true }); }],
  ["teclado", () => O.teclado(450, 500, 800, { destaca: 38, pulsa: 0.5 })],
  ["destornillador · martillo · llave · tornillo", () => { O.destornillador(300, 330, 460, { rot: -0.3 }); O.martillo(620, 560, 420, { rot: 0.4 }); O.llave(240, 700, 280); O.tornillo(560, 820, 140); O.tornillo(660, 830, 140, { key: "t2" }); }],
  ["estanteria (recta y torcida)", () => { O.estanteria(230, 920, 640, { ancho: 0.55 }); O.estanteria(690, 920, 640, { ancho: 0.55, inclina: 0.12, suelta: 2, protagonista: true, libros: false, key: "e2" }); }],
  ["persona (lleva algo en la mano)", () => { F.persona(190, 930, 640, { pose: F.POSES.señala, ropa: C.azul, lleva: (x, y, a) => O.destornillador(x + Math.cos(a) * 70, y + Math.sin(a) * 70, 220, { rot: a, key: "dm" }) }); F.persona(700, 930, 640, { pose: F.POSES.quieto, pelo: "largo", ropa: C.lila, gira: -1, key: "pp2", lleva: (x, y) => O.taza(x, y - 30, 130, { key: "tm", humo: false }) }); }],
  ["muchos (rejilla barata)", () => { D.muchos(D.rejilla(90, 200, 20, 365, 36), "moneda", { r: 12, destaca: 364, key: "mm" }); D.muchos(D.rejilla(120, 900 - 160, 16, 48, 42), "persona", { r: 14, apaga: [0, 1, 2, 3, 4, 5, 6], k: 44.5, key: "mp" }); }],
  ["polígono grande (trapecio)", () => T.pinta([{ P: [[-0.3, -0.5], [0.3, -0.5], [0.45, 0.5], [-0.45, 0.5]], c: true, color: C.salvia, relleno: "los dos", papel: true, trama: true }], { x: 450, y: 500, s: 700, key: "trap" })],
  ["avion (vuelo) · hormiga", () => { G.vuelo((u) => [450 + 260 * Math.sin(TAU * u), 420 + 120 * Math.sin(2 * TAU * u)], 0.42, {}); T.grafito([[100, 760], [800, 760]], { key: "hl" }); G.hormiga(450, 760, 2.2); }],
];
function fondo(rej) {
  const g = S.g; g.save(); g.fillStyle = C.papel; g.fillRect(0, 0, 900, 1000);
  if (rej === "puntos") { g.fillStyle = "rgba(110,100,86,0.3)"; for (let y = 27; y < 1000; y += 54) for (let x = 27; x < 900; x += 54) g.fillRect(x - 2, y - 2, 4, 4); }
  if (rej === "rayas") { g.strokeStyle = "rgba(90,130,190,0.35)"; g.lineWidth = 2; for (let y = 120; y < 1000; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(900, y); g.stroke(); } g.strokeStyle = "rgba(214,96,96,0.4)"; g.beginPath(); g.moveTo(92, 0); g.lineTo(92, 1000); g.stroke(); }
  if (rej === "cuadros") { g.strokeStyle = "rgba(90,130,190,0.22)"; g.lineWidth = 2; for (let y = 0; y < 1000; y += 45) { g.beginPath(); g.moveTo(0, y); g.lineTo(900, y); g.stroke(); } for (let x = 0; x < 900; x += 45) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1000); g.stroke(); } }
  for (let x = 40; x < 900; x += 62) { g.fillStyle = "rgba(40,32,26,0.85)"; g.beginPath(); g.ellipse(x, 56, 9, 11, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(80,78,76,0.9)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 2, 58); g.bezierCurveTo(x + 10, -4, x - 22, -24, x - 18, -64); g.stroke(); }
  g.restore();
}
const filas = Math.ceil(piezas.length / COLS), hoja = document.getElementById("hoja");
hoja.width = COLS * CW; hoja.height = 90 + filas * CH;
const g = hoja.getContext("2d");
g.fillStyle = "#3a2f27"; g.fillRect(0, 0, hoja.width, hoja.height);
S.g = g; S.t = 3; S.B = 5;
rotuloEn(g, "cuaderno: las piezas del kit (motor/src)", 24, 62, 48, { col: C.papel, peso: 0.09 });
piezas.forEach(([nombre, f], i) => {
  const x = (i % COLS) * CW, y = 90 + Math.floor(i / COLS) * CH;
  g.save(); g.beginPath(); g.rect(x + 4, y + 4, CW - 8, CH - 8); g.clip();
  g.fillStyle = C.papel; g.fillRect(x, y, CW, CH);
  g.translate(x, y); g.scale(K, K);
  try { f(); } catch (e) { window.ERRORES.push(nombre + ": " + e.message); }
  g.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "rgba(42,36,32,0.88)"; g.fillRect(x + 4, y + CH - 44, CW - 8, 40); g.restore();
  rotuloEn(g, nombre, x + 14, y + CH - 14, 26, { col: C.papel, peso: 0.09, jit: 0.4 });
});
void W;
window.LISTO = true;
