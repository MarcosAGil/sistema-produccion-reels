#!/usr/bin/env node
// muestras.mjs: dibuja la hoja con cada pieza del look papel y su nombre (estilos/papel/muestras.jpg).
//   node estilos/papel/muestras.mjs
// Si añades una pieza al kit, añade aquí su muestra.
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as gr from "#estilos/papel/kit/index.js";
import * as sub from "./subtitulos.mjs";
import "../../motor/lib/subtitulos.mjs"; // registra la letra de la casa (para los nombres)

const L = 1080, T = 360, C = 3;
const frente = (x = 0, y = 0, zoom = 1, o = {}) => gr.vista({ x, y, zoom, ...o });
const fondo = (g, cam, o) => gr.hoja(g, cam, o);
const linea = gr.curva([[-400, 200], [-250, 150], [-100, 170], [50, 60], [200, -10], [400, -220]]);
const rasante = (y = 0, zoom = 1.25, o = {}) => gr.vista({ x: 0, y, zoom, inclina: 1.0, gira: -0.18, ...o });

const muestras = [
  ["hoja · curva + trazo · punta · cifra · hilo", (g) => {
    const cam = frente(); fondo(g, cam);
    gr.hilo([{ p: [-470, -500], t: 0 }, { p: [-470, 100], t: 1 }, { p: [-330, 330], t: 2 }]).dibuja(g, cam, 1.6);
    gr.ejes(g, cam, { x: -360, y: 260, ancho: 760, alto: 480 }, 1, { abajo: ["ene", "mar", "may", "jul", "sep"] });
    const p = gr.trazo(g, cam, linea, 0.85, { ancho: 12, color: "azul" }); gr.punta(g, cam, p.x, p.y, { late: 0.5, color: "azul" });
    gr.cifra(g, cam, -330, -320, 1250, { tam: 170, alinea: "left" });
  }],
  ["dePie(...) con la cámara rasante: recortables", (g) => {
    const cam = rasante(60); fondo(g, cam);
    gr.trazo(g, cam, gr.curva([[-420, 420], [0, 360], [420, 420]]), 1, { ancho: 6, color: "tinta" });
    gr.dePie(g, cam, -250, 120, (g) => gr.arbol(g, 330), { sombra: 230, caja: [260, 340] });
    gr.dePie(g, cam, 230, -40, (g) => gr.casa(g, 320), { sombra: 330, caja: [380, 380] });
    gr.dePie(g, cam, 10, 300, (g) => gr.persona(g, 360, { pose: "saluda", ropa: "rojo", t: 0.3 }), { sombra: 200, caja: [300, 400] });
  }],
  ["dePie({ sube }): se levanta del papel", (g) => {
    const cam = rasante(0, 1.1, { gira: 0 }); fondo(g, cam);
    [0.25, 0.5, 0.75, 1].forEach((u, i) => gr.dePie(g, cam, -330 + i * 220, 80, (g) => gr.bloque(g, 150, 200, { color: ["rojo", "ambar", "verde", "azul"][i] }), { sube: u, sombra: 180, caja: [220, 280] }));
    gr.texto(g, cam, 0, 300, "0,25 · 0,5 · 0,75 · 1", { tam: 44, peso: 700, alinea: "center", color: "gris" });
  }],
  ["persona({ pose }): quieta · saluda · senala · celebra", (g) => {
    const cam = frente(0, 0, 1); fondo(g, cam, { rejilla: 0.6 });
    [["quieta", "azul", 0, "corto"], ["saluda", "rojo", 1, "largo"], ["senala", "verde", 2, "mono"], ["celebra", "ambar", 3, "rizo"]].forEach(([pose, ropa, piel, peinado], i) =>
      gr.dePie(g, cam, -360 + i * 240, 230, (g) => gr.persona(g, 380, { pose, ropa, piel, peinado, pelo: i === 1 ? 2 : i === 3 ? 0 : 1, t: 0.4 }), { sombra: 170, caja: [320, 420] }));
  }],
  ["persona: piensa · lleva · hombros · camina · mano", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.dePie(g, cam, -360, 230, (g) => gr.persona(g, 380, { pose: "piensa", ropa: "rosa", gesto: "serio", piel: 2 }), { sombra: 170, caja: [320, 420] });
    gr.dePie(g, cam, -120, 230, (g) => gr.persona(g, 380, { pose: "lleva", ropa: "cielo", pantalon: "azul", gesto: "sorpresa", peinado: "calvo", piel: 1 }), { sombra: 170, caja: [320, 420] });
    gr.dePie(g, cam, 120, 230, (g) => gr.persona(g, 380, { pose: "hombros", ropa: "verde", gesto: "triste", peinado: "largo", pelo: 1 }), { sombra: 170, caja: [320, 420] });
    gr.dePie(g, cam, 360, 230, (g) => gr.persona(g, 380, { camina: 0.22, ropa: "ambar", mira: -1, piel: 3, mano: (g) => gr.movil(g, 90) }), { sombra: 170, caja: [320, 420] });
  }],
  ["formas: bloque · cilindro · placa · bola · cuna", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.dePie(g, cam, -260, -20, (g) => gr.bloque(g, 240, 200, { color: "azul" }), { sombra: 260, caja: [340, 320] });
    gr.dePie(g, cam, 60, -20, (g) => gr.cilindro(g, 150, 220, { color: "cielo" }), { sombra: 180, caja: [200, 300] });
    gr.dePie(g, cam, 300, -20, (g) => gr.placa(g, 170, 230, { color: "rosa" }), { sombra: 190, caja: [220, 280] });
    gr.dePie(g, cam, -160, 340, (g) => gr.bola(g, 95, { color: "rojo" }), { sombra: 200, caja: [220, 220] });
    gr.dePie(g, cam, 200, 340, (g) => gr.cuna(g, 240, 180, { color: "verde" }), { sombra: 240, caja: [280, 220] });
  }],
  ["algo nuevo con las formas: nevera · vaso · edificio", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.dePie(g, cam, -260, 330, (g) => gr.bloque(g, 210, 460, { color: "tarjeta", cara: (g, x, y, w, h) => { gr.pluma(g, 10); gr.linea(g, [[x, y + h * 0.36], [x + w, y + h * 0.36]]); gr.pluma(g, 14, "gris"); gr.linea(g, [[x + w - 34, y + 40], [x + w - 34, y + 110]]); gr.linea(g, [[x + w - 34, y + h * 0.36 + 40], [x + w - 34, y + h * 0.36 + 150]]); } }), { sombra: 260, caja: [300, 560] });
    gr.dePie(g, cam, 30, 330, (g) => { g.globalAlpha = 0.85; gr.cilindro(g, 140, 210, { color: "cielo", cara: (g, x, y, w, h) => { g.fillStyle = gr.color("azul", 0.35); g.fillRect(x, y + h * 0.4, w, h); } }); }, { sombra: 170, caja: [200, 300] });
    gr.dePie(g, cam, 290, 330, (g) => gr.bloque(g, 200, 520, { color: "ambar", cara: (g, x, y, w, h) => { for (let f = 0; f < 6; f++) for (let c = 0; c < 3; c++) { g.fillStyle = (f + c) % 4 ? gr.paleta.cielo : "#fff6c8"; g.fillRect(x + 22 + c * 58, y + 26 + f * 80, 40, 52); } } }), { sombra: 260, caja: [290, 620] });
  }],
  ["movil · pantalla · renglones · boton · casilla", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.dePie(g, cam, -250, 300, (g) => gr.movil(g, 460, { dentro: (g, w, h) => { g.fillStyle = gr.paleta.azul; g.fillRect(0, 0, w, 90); gr.renglones(g, 22, 120, w - 44, 5); gr.boton(g, 22, h - 110, w - 44, 76, "Pedir", { relleno: "verde" }); } }), { sombra: 230, caja: [260, 500] });
    gr.dePie(g, cam, 170, 200, (g) => gr.pantalla(g, 460, { dentro: (g, w, h) => { gr.casilla(g, 30, 50, w - 60, 54, { escrito: 1 }); gr.casilla(g, 30, 150, w - 60, 54, { escrito: 0.5 }); gr.interruptor(g, 30, 225, 80, 1); gr.puntero(g, w * 0.6, h * 0.55, 60, { clic: 0.4 }); } }), { sombra: 330, caja: [500, 400] });
  }],
  ["ventana({ oscura }) · codigo · ventana con su barra", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.dePie(g, cam, -40, 40, (g) => gr.ventana(g, 640, 360, { oscura: true, dentro: (g, w, h) => gr.codigo(g, 28, 26, ["$ git push", { texto: "subiendo 12 archivos", color: "#9aa0a8" }, { texto: "hecho", color: "verde" }], { u: 0.9, tam: 30 }) }), { sombra: 420, caja: [680, 400] });
    gr.dePie(g, cam, 160, 420, (g) => gr.ventana(g, 520, 300, { titulo: "Pedido", barra: "rosa", dentro: (g, w, h) => { gr.renglones(g, 30, 30, w - 60, 4); } }), { sombra: 380, caja: [560, 340] });
  }],
  ["documento · caja({ abierta }) · casa({ luz }) · arbol", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.dePie(g, cam, -260, -10, (g) => gr.documento(g, 300, { sello: "rojo" }), { sombra: 220, caja: [260, 340] });
    gr.dePie(g, cam, 200, -30, (g) => gr.caja(g, 260, { abierta: 0.8 }), { sombra: 300, caja: [420, 420] });
    gr.dePie(g, cam, -200, 400, (g) => gr.casa(g, 280, { luz: 1, tejado: "azul" }), { sombra: 300, caja: [340, 380] });
    gr.dePie(g, cam, 230, 400, (g) => gr.arbol(g, 320, { color: "verde" }), { sombra: 230, caja: [260, 340] });
  }],
  ["moneda · monedas(n) · reloj · bombilla", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.dePie(g, cam, -280, -40, (g) => gr.moneda(g, 220), { sombra: 210, caja: [260, 240] });
    gr.dePie(g, cam, 200, -40, (g) => gr.monedas(g, 7, 200), { sombra: 230, caja: [260, 280] });
    gr.dePie(g, cam, -230, 380, (g) => gr.reloj(g, 240, { aguja: 0.37 }), { sombra: 220, caja: [270, 260] });
    gr.dePie(g, cam, 220, 380, (g) => gr.bombilla(g, 300), { sombra: 180, caja: [380, 380] });
  }],
  ["cifra · cuenta · etiqueta · cinta", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.cifra(g, cam, 0, -260, 70, { tam: 260, sufijo: " %", color: "rojo" });
    gr.cifra(g, cam, 0, 20, 1250, { tam: 150, sufijo: " €" });
    gr.etiqueta(g, cam, -200, 260, "antes", { tam: 50 });
    gr.etiqueta(g, cam, 200, 270, "después", { tam: 50, color: "verde", giro: 0.04 });
  }],
  ["bocadillo · insignia · flechaCurva · tacha", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.6 });
    gr.dePie(g, cam, -250, 330, (g) => gr.persona(g, 340, { pose: "senala", ropa: "azul" }), { sombra: 170, caja: [320, 380] });
    gr.bocadillo(g, cam, -170, -70, "¿y esto cuánto cuesta?", { tam: 42, ancho: 420 });
    [1, 2, 3].forEach((n, i) => gr.insignia(g, cam, 80 + i * 130, 80, n, { tam: 90, color: ["azul", "ambar", "verde"][i] }));
    gr.flechaCurva(g, cam, [100, 160], [360, 330], 1, { color: "rojo", curva: -0.35 });
    gr.texto(g, cam, 60, 390, "gratis", { tam: 70, peso: 800, familia: "titulo" }); gr.tacha(g, cam, [50, 390], [290, 390], 1);
  }],
  ["barra · cota · ejes", (g) => {
    const cam = frente(); fondo(g, cam);
    gr.ejes(g, cam, { x: -380, y: 300, ancho: 760, alto: 600 }, 1);
    [[-240, 560, "tinta", 0.4], [0, 300, "tinta", 0.4], [240, 405, "verde", 0]].forEach(([x, h, c, cl]) => gr.barra(g, cam, x, 300, 150, h, 1, { color: c, claro: cl }));
    gr.cota(g, cam, [345, 0], [345, -105], 1, { texto: "+35 %", color: "verde", tam: 50, lado: 1.8 });
  }],
  ["ranking(...) · tarta(...)", (g) => {
    const cam = frente(0, 0); fondo(g, cam);
    gr.ranking(g, cam, 9, -400, -330, [{ valor: 40, texto: "Primero", t: 0, color: "rojo" }, { valor: 22, texto: "Segundo", t: 0 }, { valor: 14, texto: "Tercero", t: 0 }], { ancho: 520, paso: 150 });
    gr.tarta(g, cam, 0, 300, 200, [{ valor: 55, color: "azul" }, { valor: 25, color: "ambar" }, { valor: 20, color: "rosa" }], 1, { separa: 1, sale: 1 });
  }],
  ["unidades(n, columnas, paso, x, y) con personas", (g) => {
    const cam = rasante(40, 1.05, { inclina: 0.75, gira: 0 }); fondo(g, cam);
    gr.unidades(10, 5, 170, 0, 60, 300).forEach(([x, y], i) => gr.dePie(g, cam, x, y + 120, (g) => gr.persona(g, 240, { ropa: i < 7 ? "rojo" : "suave", gesto: i < 7 ? "feliz" : "serio", piel: i % 4, peinado: ["corto", "largo", "mono", "rizo", "calvo"][i % 5], pelo: i % 3 }), { sombra: 120, caja: [200, 260], margen: 7, canto: 5 }));
  }],
  ["usar(\"kraft\"): papel de estraza", (g) => {
    gr.usar("kraft");
    const cam = rasante(60, 1.2, { inclina: 0.8, gira: 0.12 }); fondo(g, cam);
    gr.dePie(g, cam, -200, 200, (g) => gr.caja(g, 240), { sombra: 270, caja: [340, 300] });
    gr.dePie(g, cam, 170, 260, (g) => gr.persona(g, 360, { pose: "lleva", ropa: "verde", piel: 1 }), { sombra: 180, caja: [300, 400] });
    gr.etiqueta(g, cam, 0, -170, "a mano", { tam: 60 });
    gr.vineta(g);
    gr.usar("papel");
  }],
  ["usar(\"noche\"): el mismo kit en negro", (g) => {
    gr.usar("noche");
    const cam = frente(); fondo(g, cam);
    gr.ejes(g, cam, { x: -400, y: 260, ancho: 800, alto: 500 }, 1);
    const p = gr.trazo(g, cam, linea, 1, { ancho: 10, color: "verde" }); gr.punta(g, cam, p.x, p.y, { color: "verde" });
    gr.cifra(g, cam, -380, -300, 35, { tam: 200, alinea: "left", prefijo: "+", sufijo: " %", color: "verde" });
    gr.dePie(g, cam, 280, 120, (g) => gr.bombilla(g, 220), { sombra: 150, caja: [300, 300] });
    gr.vineta(g);
    gr.usar("papel");
  }],
  ["subtitulos.mjs: la palabra clave subrayada", (g) => {
    const cam = frente(); fondo(g, cam);
    const ws = "el agua se convierte en hielo".split(" ").map((texto, i) => ({ texto, inicio: i * 0.3, fin: i * 0.3 + 0.28, frase: 1, clave: i === 5 }));
    const b = sub.bloques(ws, 3)[0];
    g.save(); g.translate(0, 300); sub.dibujar(g, 2.4, b); g.restore();
    gr.dePie(g, cam, 0, 300, (g) => gr.bloque(g, 260, 240, { color: "cielo" }), { sombra: 300, caja: [360, 340] });
  }],
  ["veloArriba · foco · vineta", (g) => {
    const cam = frente(0, 0, 1.6, { inclina: 0.5 }); fondo(g, cam);
    gr.foco(g, 540, 700, 400, 0.35, "rojo");
    gr.cifra(g, cam, 0, -150, 70, { tam: 260, sufijo: " %", color: "rojo" });
    gr.veloArriba(g, 1); gr.vineta(g, 1.5);
  }],
];

const filas = Math.ceil(muestras.length / C), hoja = createCanvas(C * T + (C + 1) * 6, filas * (T + 34) + 6), gh = hoja.getContext("2d");
gh.fillStyle = "#ffffff"; gh.fillRect(0, 0, hoja.width, hoja.height);
const solo = process.argv[2] ? Number(process.argv[2]) : null;
muestras.forEach(([nombre, dibuja], i) => {
  // un lienzo nuevo para cada muestra (reusar uno hacía que una muestra saliera con el dibujo de la siguiente)
  const tile = createCanvas(L, 1920), gt = tile.getContext("2d");
  dibuja(gt);
  if (solo === i) writeFileSync(fileURLToPath(new URL(`./pruebas/muestra-${i}.jpg`, import.meta.url)), tile.toBuffer("image/jpeg", 85));
  const x = 6 + (i % C) * (T + 6), y = 6 + Math.floor(i / C) * (T + 34);
  gh.drawImage(tile, 0, 420, L, L, x, y, T, T);
  gh.fillStyle = "#111"; gh.font = "700 15px Figtree"; gh.textBaseline = "top"; gh.fillText(nombre, x + 2, y + T + 6);
});
const salida = fileURLToPath(new URL("./muestras.jpg", import.meta.url));
writeFileSync(salida, hoja.toBuffer("image/jpeg", 88));
console.log(salida);
