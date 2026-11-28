#!/usr/bin/env node
// muestras.mjs: dibuja la hoja con cada pieza del estilo gráfica y su nombre (estilos/grafica/muestras.jpg).
//   node estilos/grafica/muestras.mjs
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as k from "#kit";
import * as gr from "#estilos/grafica/kit/index.js";
import * as sub from "./subtitulos.mjs";
import "../../motor/lib/subtitulos.mjs"; // registra la letra de la casa (para los nombres)

const L = 1080, T = 360, C = 3;
const frente = (x = 0, y = 0, zoom = 1, o = {}) => gr.vista({ x, y, zoom, ...o });
const linea = gr.curva([[-400, 200], [-250, 150], [-100, 170], [50, 60], [200, -10], [400, -220]]);
const fondo = (g, cam, o) => gr.hoja(g, cam, o);

const muestras = [
  ["hoja · ejes · curva + trazo · punta · cifra", (g) => {
    const cam = frente(0, 0); fondo(g, cam);
    gr.ejes(g, cam, { x: -400, y: 260, ancho: 800, alto: 500 }, 1, { esc: gr.escala({ x: -400, y: 260, ancho: 800, alto: 500 }, { max: 100 }), marcas: [{ v: 50, texto: "50" }, { v: 100, texto: "100" }], abajo: ["ene", "mar", "may", "jul", "sep"] });
    const p = gr.trazo(g, cam, linea, 0.85, { ancho: 10 }); gr.punta(g, cam, p.x, p.y, { late: 0.5 });
    gr.cifra(g, cam, -380, -330, 1250, { tam: 170, alinea: "left" });
  }],
  ["vista({ inclina: 0,95 }): la cámara rasante", (g) => {
    const cam = frente(0, 40, 1.1, { inclina: 0.95, gira: -0.25 }); fondo(g, cam);
    gr.ejes(g, cam, { x: -400, y: 260, ancho: 800, alto: 500 }, 1);
    const p = gr.trazo(g, cam, linea, 1, { ancho: 10 }); gr.punta(g, cam, p.x, p.y);
    gr.dePie(g, cam, 400, -220, () => gr.cifra(g, gr.vista(), 0, -110, 70, { tam: 150, sufijo: " %" }));
  }],
  ["cifra(...) · cuenta(t, t0, t1, a, b)", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.5 });
    gr.cifra(g, cam, 0, -230, 70, { tam: 260, sufijo: " %", color: "rojo" });
    gr.cifra(g, cam, 0, 40, 1250, { tam: 150, sufijo: " €" });
    gr.cifra(g, cam, 0, 250, 35, { tam: 150, prefijo: "+", sufijo: " %", color: "verde" });
  }],
  ["barra(...) · cota(...)", (g) => {
    const cam = frente(); fondo(g, cam);
    gr.ejes(g, cam, { x: -380, y: 300, ancho: 760, alto: 600 }, 1);
    [[-240, 560, "tinta", 0.4], [0, 300, "tinta", 0.4], [240, 405, "verde", 0]].forEach(([x, h, c, cl]) => gr.barra(g, cam, x, 300, 150, h, 1, { color: c, claro: cl }));
    gr.cota(g, cam, [345, 0], [345, -105], 1, { texto: "+35 %", color: "verde", tam: 50, lado: 1.8 });
  }],
  ["ranking(g, cam, t, x, y, filas)", (g) => {
    const cam = frente(0, 60); fondo(g, cam);
    gr.ranking(g, cam, 9, -400, -200, [
      { valor: 40, texto: "Gastos extra", t: 0, color: "rojo" },
      { valor: 20, texto: "Tarda en llegar", t: 0 }, { valor: 19, texto: "No se fía de la tarjeta", t: 0 }, { valor: 18, texto: "Crear una cuenta", t: 0 },
    ], { ancho: 620 });
  }],
  ["unidades(n, columnas, paso, x, y) · carrito(...)", (g) => {
    const cam = frente(0, 0, 0.9); fondo(g, cam);
    gr.unidades(10, 5, 190, 0, 0, 240).forEach(([x, y], i) => gr.enHoja(g, cam, x, y, () => gr.carrito(g, 170, { lleno: 1, color: i < 7 ? "rojo" : "tinta", marca: i < 7 ? null : "si" })));
  }],
  ["escalaX · marcasX · rango(...) con su media", (g) => {
    const cam = frente(); fondo(g, cam);
    const ex = gr.escalaX(-420, 420, 0, 100);
    gr.trazo(g, cam, gr.curva([[-420, 100], [420, 100]]), 1, { ancho: 4 });
    gr.marcasX(g, cam, ex, 100, [0, 25, 50, 75, 100]);
    gr.rango(g, cam, ex, 100, 55, 84, 1, { media: 70.22, uMedia: 1 });
    gr.texto(g, cam, ex.xv(70.22), -70, "media 70,2 %", { tam: 44, peso: 700, color: "rojo", alinea: "center" });
  }],
  ["carrito · ojo · tarjetaCredito · camion", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.5 });
    gr.enHoja(g, cam, -230, -210, () => gr.carrito(g, 300, { lleno: 1 }));
    gr.enHoja(g, cam, 230, -200, () => gr.ojo(g, 260));
    gr.enHoja(g, cam, -230, 230, () => gr.tarjetaCredito(g, 300));
    gr.enHoja(g, cam, 230, 230, () => gr.camion(g, 320));
  }],
  ["reloj · persona({ mas }) · paquete · estudio", (g) => {
    const cam = frente(); fondo(g, cam, { rejilla: 0.5 });
    gr.enHoja(g, cam, -230, -210, () => gr.reloj(g, 260, { aguja: 0.13 }));
    gr.enHoja(g, cam, 230, -210, () => gr.persona(g, 260, { mas: true }));
    gr.enHoja(g, cam, -230, 230, () => gr.paquete(g, 260));
    gr.enHoja(g, cam, 230, 230, () => gr.estudio(g, 240));
  }],
  ["tarjeta(...) · casilla(...) · boton(...)", (g) => {
    const cam = frente(); fondo(g, cam);
    gr.tarjeta(g, cam, -300, -420, 600, 840);
    for (let i = 0; i < 6; i++) gr.enHoja(g, cam, -260, -330 + i * 104, () => gr.casilla(g, 520, 64, { escrito: i < 3 ? 1 : 0 }));
    gr.enHoja(g, cam, 0, 340, () => gr.boton(g, 520, 110, "Pagar"));
  }],
  ["ticket(...) · arco(...) · flecha(...) · discontinua(...)", (g) => {
    const cam = frente(); fondo(g, cam);
    gr.enHoja(g, cam, -230, -330, () => gr.ticket(g, { n: 3, lineas: [{ texto: "Envío", color: "rojo" }, { texto: "Gastos", color: "rojo" }] }));
    gr.arco(g, cam, 240, -150, 150, 0.7, { ancho: 30 }); gr.cifra(g, cam, 240, -150, 70, { tam: 90, sufijo: " %" });
    gr.flecha(g, cam, [80, 250], [400, 120], 1, { color: "verde" });
    gr.discontinua(g, cam, [-400, 380], [400, 380], 1);
  }],
  ["usar(\"noche\"): el mismo kit en negro", (g) => {
    gr.usar("noche");
    const cam = frente(0, 0); fondo(g, cam);
    gr.ejes(g, cam, { x: -400, y: 260, ancho: 800, alto: 500 }, 1);
    const p = gr.trazo(g, cam, linea, 1, { ancho: 10, color: "verde" }); gr.punta(g, cam, p.x, p.y, { color: "verde" });
    gr.cifra(g, cam, -380, -300, 35, { tam: 200, alinea: "left", prefijo: "+", sufijo: " %", color: "verde" });
    gr.vineta(g);
    gr.usar("papel");
  }],
  ["subtitulos.mjs: la palabra clave subrayada", (g) => {
    const cam = frente(); fondo(g, cam);
    const ws = "siete se quedan sin pagar".split(" ").map((texto, i) => ({ texto, inicio: i * 0.3, fin: i * 0.3 + 0.28, frase: 1, clave: i === 0 }));
    const b = sub.bloques(ws, 3)[0];
    g.save(); g.translate(0, 300); sub.dibujar(g, 1.0, b); g.restore();
    gr.cifra(g, cam, 0, 60, 7, { tam: 300, color: "rojo" }); gr.texto(g, cam, 0, 250, "de cada 10", { tam: 60, peso: 700, alinea: "center" });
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
muestras.forEach(([nombre, dibuja], i) => {
  // un lienzo nuevo para cada muestra (reusar uno hacía que una muestra saliera con el dibujo de la siguiente)
  const tile = createCanvas(L, 1920), gt = tile.getContext("2d");
  dibuja(gt);
  const x = 6 + (i % C) * (T + 6), y = 6 + Math.floor(i / C) * (T + 34);
  gh.drawImage(tile, 0, 420, L, L, x, y, T, T);
  gh.fillStyle = "#111"; gh.font = "700 15px Figtree"; gh.textBaseline = "top"; gh.fillText(nombre, x + 2, y + T + 6);
});
const salida = fileURLToPath(new URL("./muestras.jpg", import.meta.url));
mkdirSync(fileURLToPath(new URL(".", import.meta.url)), { recursive: true });
writeFileSync(salida, hoja.toBuffer("image/jpeg", 88));
console.log(salida);
