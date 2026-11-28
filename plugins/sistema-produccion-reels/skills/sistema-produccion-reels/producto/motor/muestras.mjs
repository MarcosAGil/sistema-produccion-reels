#!/usr/bin/env node
// muestras.mjs: dibuja una lámina con cada pieza del kit y su nombre (guia/muestras.jpg), para ver qué hay a mano.
import { createCanvas } from "@napi-rs/canvas";
import { join } from "node:path";
import * as k from "#kit";
import { RAIZ } from "./lib/comun.mjs";
import { guardar } from "./lib/hojas.mjs";
import "./lib/subtitulos.mjs"; // registra la letra

const L = 1080, T = 360, C = 3;
const muestras = [
  ["estrella(g, paleta, x, y, rad, gira, brillo)", (g) => { k.fondo(g, k.mira([0, 0, 30], [0, 0, 0])); [["verde", 260, 380], ["amarilla", 640, 300], ["roja", 860, 640], ["azul", 300, 780], ["enana", 700, 800]].forEach(([p, x, y], i) => k.estrella(g, p, x, y, 120 + 20 * (i % 2), i, 0.2)); }],
  ["planeta(...) · tierra(...)", (g) => { k.fondo(g, k.mira([0, 0, 30], [0, 0, 0])); k.planeta(g, 330, 540, 230, 0.4, 1, -0.4); k.tierra(g, 790, 560, 200, 0.2, -1, -0.15); }],
  ["roca(g, x, y, rad, ang, semilla, lx, ly, calor)", (g) => { k.fondo(g, k.mira([0, 0, 30], [0, 0, 0])); for (let i = 0; i < 6; i++) k.roca(g, 200 + (i % 3) * 340, 330 + Math.floor(i / 3) * 420, 130, i, i + 3, 1, -1, i === 5 ? 0.9 : i === 4 ? 0.4 : 0); }],
  ["brillo(g, x, y, tam, color, al)", (g) => { g.fillStyle = "#03050a"; g.fillRect(0, 0, L, L); Object.keys(k.COLORES).forEach((c, i) => k.brillo(g, 160 + (i % 4) * 250, 260 + Math.floor(i / 4) * 330 + 80, 300, c, 1)); }],
  ["fogonazo(g, x, y, u) · u = 0,15 / 0,5", (g) => { g.fillStyle = "#03050a"; g.fillRect(0, 0, L, L); k.fogonazo(g, 300, 540, 0.15, 700); k.fogonazo(g, 780, 540, 0.5, 600); }],
  ["haz(g, x, abajo, arriba, color, al)", (g) => { g.fillStyle = "#06102a"; g.fillRect(0, 0, L, L); ["255,80,70", "255,150,40", "255,220,70", "130,255,100", "100,235,255", "130,150,255"].forEach((c, i) => k.haz(g, 160 + i * 150, 980, 200 + (i % 2) * 260, c, 1, 52, i % 2 === 0)); }],
  ["estallido(g, x, y, u, color, escala)", (g) => { k.fondo(g, k.mira([0, 0, 30], [0, 0, 0])); k.estallido(g, 300, 540, 0.12, "sodio", 0.45); k.estallido(g, 780, 540, 0.7, "fuego", 0.45, 3); }],
  ["anilloDeLlamas(g, cx, cy, rx, ry, t, naranja)", (g) => { g.fillStyle = "#0d0b0a"; g.fillRect(0, 0, L, L); for (const [cx, n] of [[300, 0], [790, 1]]) { k.anilloDeLlamas(g, cx, 640, 200, 64, 1.3, n, false); g.fillStyle = "#1c1a18"; g.beginPath(); g.ellipse(cx, 640, 186, 56, 0, 0, 6.28); g.fill(); k.anilloDeLlamas(g, cx, 640, 200, 64, 1.3, n, true); } }],
  ["superficie(g, horizonte, t)", (g) => { k.fondo(g, k.mira([0, 0, 30], [0, 0, 0])); k.superficie(g, 520, 2.0); }],
  ["fondo · cielo · estrellas (con estela)", (g) => { const c = k.cielo(5, 2600, [0, 0, 0], 520, 30), cam = k.mira([0, 0, 60], [0, 0, 0]), antes = k.mira([1.2, 0, 60], [0, 0, 0]); k.fondo(g, cam); k.estrellas(g, cam, antes, c); }],
  ["galaxia()", (g) => { g.fillStyle = "#03050a"; g.fillRect(0, 0, L, L); g.save(); g.translate(540, 540); g.scale(1, 0.62); g.rotate(-0.35); g.globalCompositeOperation = "lighter"; g.drawImage(k.galaxia(), -560, -560, 1120, 1120); g.restore(); }],
  ["pastilla(...) · etiqueta(...)", (g) => { g.fillStyle = "#101826"; g.fillRect(0, 0, L, L); k.pastilla(g, 540, 380, "5.500", "°C", "255,224,130", 1, 112); k.etiqueta(g, 330, 640, "a 280 años luz"); }],
  ["vidrio · reflejo · metal (en un camino)", (g) => { g.fillStyle = "#0d0b0a"; g.fillRect(0, 0, L, L); k.redondo(g, 380, 330, 320, 560, 46); g.fillStyle = "#d9dde4"; g.fill(); k.redondo(g, 360, 300, 360, 620, 50); k.vidrio(g, 360, 720); k.reflejo(g, 640, 340, 18, 500); g.beginPath(); g.moveTo(350, 300); g.lineTo(350, 240); g.quadraticCurveTo(540, 140, 730, 240); g.lineTo(730, 300); g.closePath(); k.metal(g, 350, 730); }],
  ["causticas · rayos (bajo el agua)", (g) => { const mg = g.createLinearGradient(0, 0, 0, L); mg.addColorStop(0, "#102260"); mg.addColorStop(1, "#5aa6e6"); g.fillStyle = mg; g.fillRect(0, 0, L, L); g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.35; k.girado(g, k.causticas, 540, 540, 1700, 0.2); g.restore(); k.rayos(g, 1, L, 1); }],
  ["estrellaTransparente(..., al) · al = 0,4", (g) => { k.fondo(g, k.mira([0, 0, 30], [0, 0, 0])); k.estrella(g, "azul", 400, 540, 230, 0, 0); k.estrellaTransparente(g, "verde", 680, 540, 230, 1, 0, 0.4); }],
  // ---- temas de todos los días (volumen, escenario, personas, objetos, pantallas, cifras, flechas)
  ["bloque · bola · cilindro · caja (con pinta)", (g) => { k.ambiente(g, { luz: [300, 300], tinte: "255,200,150", fuerza: 0.35, abajo: "#0a0b12" }); k.bloque(g, 90, 600, 260, 200, "#e8b23a"); k.bola(g, 560, 680, 130, "#d9483b", { contraluz: "120,180,255" }); k.cilindro(g, 860, 820, 190, 300, "#3fa66b"); k.caja(g, 150, 220, 300, 230, 200, "#4d8dff"); k.caja(g, 600, 260, 220, 170, 140, "#c9ced6"); }],
  ["ambiente(g, { luz, tinte }) · bokeh · motas · vineta", (g) => { k.ambiente(g, { luz: [540, 420], tinte: "255,150,90", fuerza: 0.5, arriba: "#1a1024" }); k.bokeh(g, 1, 3, ["255,90,170", "90,200,255", "255,200,90"], { n: 18, zona: [0, 0, 1080, 1080] }); k.motas(g, 2, 4, { zona: [0, 0, 1080, 1080] }); k.vineta(g, 0.6); }],
  ["habitacion(g, t, { ventana, lampara })", (g) => { g.save(); g.scale(1, 1080 / 1920); k.habitacion(g, 1, { horizonte: 1150, ventana: { x: 600, y: 420, w: 320, h: 430, luz: "255,224,170" }, lampara: { x: 230, y: 520 } }); g.restore(); }],
  ["mesa(g, y) + objetos con sombraSuelo", (g) => { k.ambiente(g, { luz: [300, 200], tinte: "255,200,150", fuerza: 0.4, arriba: "#141018" }); k.mesa(g, 560, { luz: [380, 700] }); k.taza(g, 330, 860, 200, { vapor: 1.2 }); k.planta(g, 760, 880, 380, { t: 1 }); }],
  ["persona(g, x, y, alto, { pose, cara, mira })", (g) => { k.ambiente(g, { luz: [540, 400], tinte: "120,150,255", fuerza: 0.4 }); k.persona(g, 220, 1000, 760, { pose: "saluda", ropa: k.ROPAS.rojo, piel: k.PIELES[0], pelo: k.PELOS[2], mira: 0.4 }); k.persona(g, 560, 1000, 720, { pose: "piensa", ropa: k.ROPAS.azul, piel: k.PIELES[3], cara: "seria", pelo: k.PELOS[4], mira: 0.2 }); k.persona(g, 880, 1000, 680, { pose: "brazosArriba", ropa: k.ROPAS.amarillo, piel: k.PIELES[1], cara: "sorpresa", pelo_largo: true, pelo: k.PELOS[1], mira: -0.3 }); }],
  ["cabeza(g, x, y, r, { cara }) · las cuatro caras", (g) => { k.ambiente(g, { luz: [540, 300], tinte: "255,190,150", fuerza: 0.4 }); ["sonrie", "seria", "sorpresa", "triste"].forEach((c, i) => k.cabeza(g, 270 + (i % 2) * 540, 290 + Math.floor(i / 2) * 500, 170, { cara: c, piel: k.PIELES[i + 1], pelo: k.PELOS[i], largo: i % 2 === 1 })); }],
  ["lampara(g, x, y, alto, enciende) · cajaCarton", (g) => { k.ambiente(g, { luz: null, arriba: "#0b0c14" }); k.lampara(g, 300, 380, 170, 1, { suelo: 980 }); k.lampara(g, 760, 300, 140, 0.2, { suelo: 980, color: "#a2463a" }); k.cajaCarton(g, 120, 720, 300, 220, 160); k.cajaCarton(g, 600, 760, 260, 180, 130); }],
  ["movil(g, x, y, alto, dibuja) · fondoPantalla", (g) => { k.ambiente(g, { luz: [540, 540], tinte: "90,140,255", fuerza: 0.25, arriba: "#080a14" }); k.movil(g, 540, 560, 900, (c, w, h) => { k.fondoPantalla(c, w, h); k.lineasTexto(c, 40, 160, w - 80, 8, { alto: 22 }); k.boton(c, w / 2, h - 170, w * 0.7, 96, "Pagar"); }, { ang: -0.08 }); }],
  ["portatil(g, x, y, ancho, dibuja) · panel · puntero", (g) => { k.ambiente(g, { luz: [540, 400], tinte: "120,200,255", fuerza: 0.25, arriba: "#0a0d16" }); k.portatil(g, 540, 820, 820, (c, w, h) => { k.fondoPantalla(c, w, h, ["#163a3a", "#081418"]); const d = k.panel(c, 50, 40, w - 100, h - 80, { titulo: "Pedidos", color: "110,230,160" }); k.barraProgreso(c, d.x, d.y + 40, d.w, 34, 0.65); k.lineasTexto(c, d.x, d.y + 130, d.w, 5, { alto: 20, acento: "110,230,160" }); }); k.puntero(g, 690, 560, { clic: 0.4 }); }],
  ["cifra(g, x, y, texto, { unidad, golpe }) · fichaDato", (g) => { k.ambiente(g, { luz: [540, 420], tinte: "255,180,80", fuerza: 0.3, arriba: "#120e08" }); k.cifra(g, 540, 400, k.fmt(1250), { unidad: "€", tam: 250 }); k.cifra(g, 300, 720, "38", { unidad: "%", tam: 170, color: "110,230,160" }); k.fichaDato(g, 560, 640, "Ahorro al mes", "120 €", { w: 440 }); }],
  ["columnas(g, x, y, w, h, valores, u) · anillo · moneda", (g) => { k.ambiente(g, { luz: [540, 500], tinte: "90,140,255", fuerza: 0.25 }); k.columnas(g, 60, 900, 620, 600, [30, 55, 42, 90], 1, { colores: ["#4d8dff", "#4d8dff", "#4d8dff", "#e8b23a"], resalta: 3, valores_texto: ["30", "55", "42", "90"] }); k.anillo(g, 880, 300, 130, 0.72, {}); k.moneda(g, 880, 720, 130, { giro: 0.5 }); }],
  ["camino(..., { pulso }) · flecha(g, pts, u, { curva }) · nodo", (g) => { k.ambiente(g, { luz: [540, 540], tinte: "90,120,255", fuerza: 0.25, arriba: "#070912" }); const pts = [[160, 820], [400, 700], [560, 880], [900, 760]]; k.camino(g, pts, 1, { pulso: 0.6 }); k.flecha(g, [[180, 420], [880, 300]], 1, { curva: 0.35, color: "255,170,80" }); [[160, 820, 1, "1"], [560, 880, 1, "2"], [900, 760, 0.1, "3"]].forEach(([x, y, l, t]) => k.nodo(g, x, y, 72, { luz: l, texto: t })); }],
];
const filas = Math.ceil(muestras.length / C), hoja = createCanvas(C * T + (C + 1) * 6, filas * (T + 34) + 6), gh = hoja.getContext("2d");
gh.fillStyle = "#ffffff"; gh.fillRect(0, 0, hoja.width, hoja.height);
const tile = createCanvas(L, 1920), gt = tile.getContext("2d");
muestras.forEach(([nombre, dibuja], i) => {
  gt.setTransform(1, 0, 0, 1, 0, 0); gt.globalAlpha = 1; gt.globalCompositeOperation = "source-over"; gt.clearRect(0, 0, L, 1920);
  dibuja(gt);
  const x = 6 + (i % C) * (T + 6), y = 6 + Math.floor(i / C) * (T + 34);
  gh.drawImage(tile, 0, 0, L, L, x, y, T, T);
  gh.fillStyle = "#111"; gh.font = "700 15px Figtree"; gh.textBaseline = "top"; gh.fillText(nombre, x + 2, y + T + 6);
});
console.log(guardar(hoja, join(RAIZ, "guia", "muestras.jpg")));
