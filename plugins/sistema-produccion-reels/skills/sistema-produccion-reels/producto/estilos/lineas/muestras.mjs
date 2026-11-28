#!/usr/bin/env node
// muestras.mjs: dibuja una lámina con cada pieza del estilo líneas y su nombre (estilos/lineas/muestras.jpg), para ver
// qué hay a mano.   node estilos/lineas/muestras.mjs
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { writeFileSync } from "node:fs";

const AQUI = dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "..", "..", "letra", "Figtree-Bold.ttf"), "Figtree"); // la letra de los nombres
const L = 1080, T = 360, C = 4, t = 1.3;
const cam = k.mira([10, 12, 30], [0, -4, 0]);
const muestras = [
  ["fondo(g) · rejilla(g, V)", (g) => { l.fondo(g, { luz: { y: 540 } }); const V = { x: 540, y: 540, zoom: 1 }; l.rejilla(g, V, { al: 0.5, r: 3.5 }); }],
  ["trazo(g, pts, u, { cabeza })", (g) => { l.fondo(g, { luz: { y: 540 } }); const p = l.suavizar([[140, 760], [330, 380], [560, 640], [760, 300], [950, 500]]); l.trazo(g, p, 0.72, { cabeza: 12, ancho: 3 }); }],
  ["linea · flecha · discontinua", (g) => { l.fondo(g, { luz: { y: 540 } }); l.linea(g, 160, 300, 920, 300); l.flecha(g, l.suavizar([[160, 560], [540, 440], [920, 560]]), 1, { color: l.TINTA.acento }); l.linea(g, 160, 800, 920, 800, 1, { discontinua: [18, 14], color: l.TINTA.tenue }); }],
  ["circulo · arco · elipse · poligono · rect", (g) => { l.fondo(g, { luz: { y: 540 } }); l.circulo(g, 280, 330, 150, 0.8, { cabeza: 9 }); l.elipse(g, 760, 330, 200, 70, -0.3); l.poligono(g, 280, 760, 160, 6); l.rect(g, 620, 620, 280, 280, 1, { color: l.TINTA.frio }); }],
  ["punto(g, x, y, r, { aplasta, hueco })", (g) => { l.fondo(g, { luz: { y: 540 } }); l.punto(g, 260, 540, 60); l.punto(g, 540, 560, 60, { aplasta: 0.7 }); l.punto(g, 820, 540, 60, { hueco: 1 }); }],
  ["onda(g, x, y, u, R) · chispas(...)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.punto(g, 300, 540, 30); l.onda(g, 300, 540, 0.35, 260); l.onda(g, 300, 540, 0.7, 260); l.punto(g, 780, 540, 30, { color: l.TINTA.acento }); l.chispas(g, 780, 540, 0.4, { color: l.TINTA.acento, R: 280 }); }],
  ["escalones(...) + salto(a, b, u)", (g) => { l.fondo(g, { luz: { y: 540 } }); const cimas = l.escalones(g, 150, 900, 5, 780, 640); const s = l.salto(cimas[2], cimas[3], 0.5, 150); l.punto(g, s.x, s.y - 26, 26, { aplasta: s.aplasta }); }],
  ["orbita(g, x, y, rx, ry, ang)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.punto(g, 540, 540, 48); l.orbita(g, 540, 540, 330, 110, 0.8, 1, { giro: -0.25 }); l.orbita(g, 540, 540, 200, 200, 3.5, 1, { satelite: 6 }); }],
  ["red(g, nodos, u) · pares · enCirculo", (g) => { l.fondo(g, { luz: { y: 540 } }); l.red(g, l.enCirculo(10, 540, 560, 360), 0.93, { radio: 16 }); }],
  ["grafica(g, x, y, w, h, fn, u)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.grafica(g, 160, 880, 760, 700, (s) => s, 1, { color: l.TINTA.tenue, ancho: 2 }); l.grafica(g, 160, 880, 760, 700, (s) => s * s * s, 0.85, { color: l.TINTA.acento, ejes: false }); }],
  ["reloj · meta · engranaje", (g) => { l.fondo(g, { luz: { y: 540 } }); l.reloj(g, 260, 360, 150, 3.5); l.meta(g, 760, 520, 300, t); l.engranaje(g, 300, 860, 150, 9, 0.3, 1, { color: l.TINTA.tenue }); }],
  ["porciones(g, x, y, r, n, u, { fuera })", (g) => { l.fondo(g, { luz: { y: 540 } }); l.porciones(g, 300, 540, 200, 8, 1); l.porciones(g, 790, 540, 200, 8, 1, { fuera: { 1: 40, 5: 60 }, color: l.TINTA.oro }); }],
  ["libro(g, x, y, w, hoja) · balanza(...)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.libro(g, 300, 520, 400, 0.4); l.balanza(g, 790, 840, 360, -0.6); }],
  ["engranaje · marca(bien / mal)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.engranaje(g, 300, 380, 190, 10, 0.2); l.marca(g, 330, 840, 110, "bien"); l.marca(g, 760, 840, 110, "mal"); l.engranaje(g, 760, 400, 140, 8, 0.6, 1, { color: l.TINTA.tenue }); }],
  ["cinta(g, pts, t, vel) · nudo(g, x, y, r, lio, t)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.cinta(g, [[120, 250], [960, 250]], t); l.nudo(g, 540, 620, 260, 1, t, 1, { color: l.TINTA.linea }); }],
  ["rotulo(g, s, x, y) · cifra(g, n, x, y)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.cifra(g, 1225, 540, 460, { tam: 230 }); l.rotulo(g, "el nombre de lo que se señala", 540, 660, { tam: 54, color: l.TINTA.tenue }); }],
  // las personas
  ["persona (busto) · un grupo", (g) => { l.fondo(g, { luz: { y: 540 } }); l.persona(g, 280, 760, 300); l.persona(g, 540, 760, 230, 1, { color: l.TINTA.tenue }); l.persona(g, 800, 760, 260, 1, { color: l.TINTA.frio }); }],
  ["cuerpo: pie · anda · senala", (g) => { l.fondo(g, { luz: { y: 540 } }); l.cuerpo(g, 200, 880, 640); l.cuerpo(g, 540, 880, 640, 1, { pose: "anda", fase: 0.9 }); l.cuerpo(g, 820, 880, 640, 1, { pose: "senala", mira: 1, color: l.TINTA.frio }); }],
  ["cuerpo: sienta · celebra · piensa", (g) => { l.fondo(g, { luz: { y: 540 } }); const c0 = l.caja(g, 110, 720, 170, 160, 60); l.cuerpo(g, 175, 880, 620, 1, { pose: "sienta" }); l.cuerpo(g, 560, 880, 640, 1, { pose: "celebra", color: l.TINTA.oro }); l.cuerpo(g, 860, 880, 640, 1, { pose: "piensa", mira: -1 }); }],
  // los objetos
  ["forma(g, pts, u, { redondeo, velo }) · rectR", (g) => { l.fondo(g, { luz: { y: 540 } }); l.forma(g, [[160, 300], [520, 220], [600, 520], [240, 600]], 1, { redondeo: 30, velo: 0.08 }); l.rectR(g, 600, 640, 320, 240, 40, 0.8, { velo: 0.06, color: l.TINTA.frio, cabeza: 8 }); l.forma(g, [[150, 900], [380, 700], [520, 900]], 1, { cerrada: false, redondeo: 40, color: l.TINTA.acento }); }],
  ["caja(g, x, y, w, h, fondo, u, { ocultas })", (g) => { l.fondo(g, { luz: { y: 540 } }); l.caja(g, 150, 420, 420, 360, 260, 1, { ocultas: true }); l.caja(g, 700, 640, 200, 260, 110, 1, { color: l.TINTA.oro, velo: 0.08 }); }],
  ["movil(g, x, y, alto, u, { encendida }) + renglones", (g) => { l.fondo(g, { luz: { y: 540 } }); const P = l.movil(g, 330, 540, 820, 1, { encendida: 1 }); l.renglones(g, P.x + 30, P.y + 150, P.w - 60, 7, 1, { paso: 46, marca: 2 }); const Q = l.movil(g, 790, 560, 600, 0.7); }],
  ["ventana(g, x, y, w, h) · renglones { codigo } · cursor", (g) => { l.fondo(g, { luz: { y: 540 } }); const V = l.ventana(g, 110, 210, 860, 640); l.renglones(g, V.x + 10, V.y + 20, V.w - 200, 9, 1, { codigo: true, paso: 52, marca: 4, semilla: 3 }); l.cursor(g, 720, 660, 90, { clic: 0.4 }); }],
  ["casa(g, x, y, w) · moneda(g, x, y, r, { gira })", (g) => { l.fondo(g, { luz: { y: 540 } }); l.casa(g, 330, 760, 400); l.moneda(g, 800, 380, 140); l.moneda(g, 800, 760, 120, 1, { gira: 0.35 }); }],
  // las cifras y los procesos
  ["barras(g, x, y, w, h, valores, u, { destaca })", (g) => { l.fondo(g, { luz: { y: 540 } }); const cimas = l.barras(g, 160, 860, 760, 600, [3, 5, 4, 9, 6], 1, { destaca: 3 }); l.cifra(g, 9, cimas[3][0], cimas[3][1] - 70, { tam: 90, color: l.TINTA.acento }); }],
  ["pasos(g, nodos, u, { viaja, hechos })", (g) => { l.fondo(g, { luz: { y: 540 } }); l.pasos(g, [[180, 300], [540, 300], [900, 300], [900, 640], [540, 820]], 1, { viaja: 0.55, hechos: 2 }); }],
  ["etiqueta(g, s, x, y, tx, ty) · cota(...)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.rectR(g, 300, 380, 300, 420, 30, 1, { velo: 0.05 }); l.etiqueta(g, "la tapa", 520, 400, 700, 280); l.etiqueta(g, "la base", 330, 760, 260, 920, 1, { color: l.TINTA.acento, lado: -1 }); l.cota(g, 300, 860, 600, 860, "30 cm", 1, { aparte: -30 }); }],
  ["3D: caja3d(g, cam, centro, medidas)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.suelo(g, cam, { paso: 3, medida: 45, al: 1, cerca: 20, lejos: 90 }); l.caja3d(g, cam, [-5, 0, 0], [7, 9, 7], 1, { ref: 34, giro: 0.4 }); l.caja3d(g, cam, [6, 0, 2], [5, 4, 5], 1, { ref: 34, color: l.TINTA.oro }); }],
  // cómo se hace algo nuevo (no está en el kit: se construye en el plano)
  ["algo nuevo: taza = forma + arco + trazo", (g) => { l.fondo(g, { luz: { y: 540 } }); l.forma(g, [[330, 380], [690, 380], [660, 800], [360, 800]], 1, { redondeo: 26, velo: 0.06 }); l.arco(g, 700, 560, 95, -1.4, 1.4, 1, { ancho: 3 }); l.linea(g, 250, 830, 780, 830, 1, { color: l.TINTA.tenue }); for (let i = 0; i < 3; i++) l.trazo(g, l.suavizar([[440 + i * 70, 340], [470 + i * 70, 280], [430 + i * 70, 220], [460 + i * 70, 160]]), 1, { ancho: 1.8, al: 0.6, color: l.TINTA.oro }); }],
  ["algo nuevo: silla = caja + lineas", (g) => { l.fondo(g, { luz: { y: 540 } }); l.linea(g, 360, 600, 360, 900); l.linea(g, 660, 600, 660, 900); l.linea(g, 420, 570, 420, 830, 1, { al: 0.5 }); l.linea(g, 720, 570, 720, 830, 1, { al: 0.5 }); l.caja(g, 340, 560, 340, 40, 110); l.forma(g, [[340, 560], [340, 220], [680, 220], [680, 560]], 1, { cerrada: false, redondeo: 30, ancho: 3 }); l.cuerpo(g, 820, 900, 560, 1, { pose: "senala", mira: -1, color: l.TINTA.frio }); }],
  ["3D: suelo · punto3d · linea3d · aro3d", (g) => { l.fondo(g, { luz: { y: 540 } }); l.suelo(g, cam, { paso: 3, medida: 45, al: 1, cerca: 20, lejos: 90 }); const A = [-6, 4, 0], B = [6, 6, -4], C2 = [0, 9, 6]; for (const [p, q] of [[A, B], [B, C2], [C2, A]]) l.linea3d(g, cam, p, q, 1, { ref: 36 }); [A, B, C2].forEach((p) => l.punto3d(g, cam, p, 0.55)); l.aro3d(g, cam, [0, 0.02, 0], 9, 1, { color: l.TINTA.acento, ref: 36 }); }],
  // la profundidad y el acabado
  ["fondo { foco } · piso · reflejo · esfera · motas", (g) => { l.fondo(g, { luz: { y: 540 }, foco: { x: 700, y: 420, r: 620, al: 0.2, color: l.TINTA.oro } }); const V = { x: 540, y: 960, zoom: 1 }; l.piso(g, V, 640, 1, { alto: 500, hondo: 420 }); l.reflejo(g, 560, 640, 520, { al: 0.22, color: l.TINTA.oro }); l.esfera(g, 560, 520, 110, { color: l.TINTA.oro, anillo: 1 }); l.esfera(g, 250, 590, 46); l.motas(g, 2, { n: 5, al: 0.12, semilla: 9 }); }],
  ["grupo(g, { x, y, giro, sesgo, escala, al }, fn)", (g) => { l.fondo(g, { luz: { y: 540 } }); const mueble = (gg) => { l.rectR(gg, -120, -420, 240, 420, 8, 1, { velo: 0.06 }); for (const yy of [-300, -170]) l.linea(gg, -120, yy, 120, yy); }; l.grupo(g, { x: 260, y: 860 }, mueble); l.grupo(g, { x: 560, y: 860, sesgo: 0.18 }, mueble); l.grupo(g, { x: 860, y: 860, giro: 0.25, escala: 0.8, al: 0.4 }, mueble); }],
  ["velo(g, pts) · ola(x0, x1, y, t) · vaso(g, x, y, w, h)", (g) => { l.fondo(g, { luz: { y: 540 } }); l.vaso(g, 300, 900, 320, 560, 1, { nivel: 0.65, t, ola: 0.5 }); const o = l.ola(560, 1000, 520, t, { amp: 14, quietos: false }); l.velo(g, [...o, [1000, 940], [560, 940]], { al: 0.12, color: l.TINTA.frio, degradado: [520, 940] }); l.trazo(g, o, 1, { color: l.TINTA.frio }); }],
  ["tecla · teclado { pulsa, luz } · escrito + parpadeo", (g) => { l.fondo(g, { luz: { y: 540 } }); l.escrito(g, "npm run hola", 120, 220, 9, { tam: 60, mono: true, cursor: l.parpadeo(0.2) }); l.teclado(g, 110, 380, 860, 1, { pulsa: { 14: 1 }, luz: { 14: 1 } }); l.tecla(g, 760, 860, 260, 120, 1, { signo: "intro", tam: 42, luz: 0.6 }); }],
  ["engranaje { velo, radios } · engrana(A, n, ang)", (g) => { l.fondo(g, { luz: { y: 540 } }); const A = { x: 400, y: 600, r: 230, n: 18, giro: 0.3 }; const B = l.engrana(A, 9, -0.6), C2 = l.engrana(A, 7, 2.3); l.engranaje(g, A.x, A.y, A.r, A.n, A.giro, 1, { radios: 5, ancho: 3 }); l.engranaje(g, B.x, B.y, B.r, B.n, B.giro, 1, { color: l.TINTA.frio }); l.engranaje(g, C2.x, C2.y, C2.r, C2.n, C2.giro, 1, { color: l.TINTA.tenue }); }],
  ["cuerpo: teclea · golpea · salto · colores", (g) => { l.fondo(g, { luz: { y: 540 } }); l.cuerpo(g, 210, 900, 600, 1, { pose: "teclea", fase: 1 }); l.cuerpo(g, 540, 900, 600, 1, { pose: "golpea", fase: 1.2, colores: { brazos: l.TINTA.acento } }); l.cuerpo(g, 860, 900, 600, 1, { pose: "celebra", salto: 0.8, colores: { cabeza: l.TINTA.oro } }); l.linea(g, 60, 900, 1020, 900, 1, { color: l.TINTA.tenue }); }],
  ["marcha(t, a, b, { sube, baja }): arranca, va y frena", (g) => { l.fondo(g, { luz: { y: 540 } }); l.grafica(g, 140, 860, 800, 600, (s) => l.marcha(s * 3, 0.2, 2.8, { sube: 0.6, baja: 0.7 }) / l.marcha(9, 0.2, 2.8, { sube: 0.6, baja: 0.7 }), 1, { color: l.TINTA.frio }); l.rotulo(g, "giro = vel × marcha(t, ...)", 540, 200, { tam: 44, color: l.TINTA.tenue }); }],
  ["subtítulos del estilo (clave subrayada)", (g) => { l.fondo(g, { luz: { y: 540 } }); g.font = '400 64px "Poppins Linea"'; g.fillStyle = "rgb(238,234,226)"; g.textAlign = "center"; g.fillText("ya son cuarenta", 540, 470); g.fillStyle = "rgb(150,150,156)"; g.fillText("con diez personas,", 540, 390); g.lineCap = "round"; g.strokeStyle = "rgb(255,98,66)"; g.lineWidth = 4; g.beginPath(); g.moveTo(735, 512); g.lineTo(885, 512); g.stroke(); }],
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
const ruta = join(AQUI, "muestras.jpg");
writeFileSync(ruta, hoja.toBuffer("image/jpeg", 88));
console.log(ruta);
