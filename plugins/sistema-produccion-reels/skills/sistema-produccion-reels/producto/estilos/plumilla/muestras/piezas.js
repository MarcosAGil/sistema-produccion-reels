// piezas.js: un plano de un segundo por cada pieza del kit, para la hoja de muestras (estilos/plumilla/muestras.mjs).
// Si añades una pieza al kit, añádele aquí su muestra. Lo animado se dibuja ya terminado (T grande).
import * as K from "/motor/src/kit.js";

const { C } = K, T = 9;
const P = [];
const pieza = (nombre, texto, dibuja, extra = {}) => P.push({ nombre, texto, start: P.length, end: P.length + 1, tr: "cut", camara: () => ({ x: 540, y: 960, z: 1, r: 0 }), dibuja, ...extra });

pieza("papel", "papel({ rayado }) + rotulo + nota", () => {
  K.papel({ rayado: true });
  K.rotulo("Un rótulo", 540, 760, 110);
  K.nota("una nota a mano, al margen", 540, 960, 70, { alinea: "centro" });
  K.mono("$ texto de pantalla", 230, 1160, 46);
});
pieza("solidos", "cubo, cilindro, esfera, losa", () => {
  K.papel();
  K.cubo(120, 560, 360, 330, 200, C.cielo, { key: "cu" });
  K.cilindro(780, 900, 170, 330, C.rosa, { key: "ci" });
  K.esfera(300, 1350, 190, C.naranja, { key: "es" });
  K.losa(560, 1280, 400, 200, 34, C.verdeC, { key: "lo" });
});
pieza("material", "solido(): luz arriba izq., trama", () => {
  K.papel();
  const cols = [C.amarillo, C.verde, C.rojo, C.turquesa, C.malva, C.terracota];
  cols.forEach((c, i) => K.solido(K.rrect(120 + (i % 2) * 440, 380 + Math.floor(i / 2) * 420, 400, 360, 40), c, { key: "m" + i, hondo: 0.2 + 0.25 * (i % 3) }));
});
pieza("habitacion", "habitacion, ventana, reloj, lampara, planta", () => {
  K.habitacion({ horizonte: 1320 });
  K.ventana(560, 430, 380, 520, { key: "ve" });
  K.reloj(240, 560, 120, { hora: [10, 8] });
  K.lampara(300, 300, 220);
  K.planta(800, 1480, 420, { key: "pl" });
  K.mesa(80, 1180, 520, 360, { key: "me" });
  K.taza(330, 1180, 130, { key: "ta" });
});
pieza("madera", "madera (desde arriba), taza, libro, postit", () => {
  K.madera();
  K.libro(140, 560, 360, 470, C.verde, { key: "li", titulo: "Notas" });
  K.taza(760, 760, 200, { key: "ta2" });
  K.postit(560, 1100, 380, 340, ["comprar pan", "llamar", "enviar"], { key: "po" });
  K.marca(620, 1215, 50, { key: "pm" });
});
pieza("exterior", "exterior, casa, arbol, nube", () => {
  K.exterior({ horizonte: 1250, sol: [820, 420, 110], nubes: [[260, 380, 300], [700, 640, 220]] });
  K.casa(180, 1020, 420, 330, { key: "ca" });
  K.arbol(820, 1460, 560, { key: "ar" });
});
pieza("noche", "noche, terminal, estrella", () => {
  K.noche({ hex: 1400 });
  for (let i = 0; i < 18; i++) { const R = K.azar("st", i); K.estrella(R.r(60, 1020), R.r(250, 600), R.r(6, 14), C.blanco, "s" + i); }
  K.terminal(90, 700, 900, 520, ["$ buscar pedidos", "  128 encontrados", "$ ordenar por fecha", "  listo"], T, 0, { key: "te" });
}, { noche: true });
pieza("personas", "persona: quieto, saluda, senala", () => {
  K.habitacion({ horizonte: 1450, pared: C.cieloC });
  K.persona({ x: 220, y: 1600, s: 860, pose: K.POSES.quieto, gesto: "sonrie", key: "a" });
  K.persona({ x: 540, y: 1640, s: 900, pose: K.POSES.saluda(1.2), ropa: { arriba: C.amarillo, abajo: "#4d5a78" }, peinado: "largo", pelo: "#2e1d14", key: "b" });
  K.persona({ x: 850, y: 1600, s: 840, pose: K.POSES.senala, ropa: { arriba: C.rojo }, piel: "#c98d63", peinado: "rizado", pelo: "#1c120c", gesto: "sorpresa", key: "c" });
});
pieza("poses", "espalda, perfil anda, sentado, jarras", () => {
  K.habitacion({ horizonte: 1450, pared: C.rosaC });
  K.persona({ x: 200, y: 1620, s: 820, vista: "espalda", ropa: { arriba: C.turquesa }, key: "d" });
  K.persona({ x: 500, y: 1640, s: 820, vista: "perfil", pose: K.POSES.anda(0.3), ropa: { arriba: C.naranja }, peinado: "mono", key: "e" });
  K.cubo(700, 1360, 260, 120, 60, C.maderaO, { key: "silla" });
  K.persona({ x: 830, y: 1620, s: 820, pose: K.POSES.sentado, ropa: { arriba: C.verde }, peinado: "calvo", gesto: "duda", key: "f" });
});
pieza("caras", "cabeza: gestos", () => {
  K.papel();
  const gs = ["normal", "sonrie", "sorpresa", "duda", "triste", "serio"], pe = ["corto", "largo", "rizado", "mono", "calvo", "corto"];
  gs.forEach((g, i) => K.cabeza(270 + (i % 2) * 540, 470 + Math.floor(i / 2) * 520, 150, { gesto: g, peinado: pe[i], key: "h" + i, pelo: i % 2 ? "#2e1d14" : C.pelo, piel: i === 2 ? "#c98d63" : C.piel, ropa: { arriba: [C.turquesa, C.amarillo, C.rojo, C.verde, C.malva, C.naranja][i] } }));
});
pieza("manos", "mano: senala, abierta, pulgar", () => {
  K.papel();
  K.mano(560, 560, 520, { gesto: "senala", key: "m1" });
  K.mano(600, 1060, 460, { gesto: "abierta", key: "m2", ang: -0.3 });
  K.mano(600, 1560, 440, { gesto: "pulgar", key: "m3", manga: C.rojo });
});
pieza("cosas", "carton, moneda, pilaMonedas, bombilla", () => {
  K.papel();
  K.carton(110, 560, 420, 330, 220, { key: "ca", texto: "frágil" });
  K.bombilla(800, 650, 300, { key: "bo" });
  K.pilaMonedas(300, 1500, 130, 6, { key: "pi" });
  K.moneda(760, 1330, 150, { key: "mo" });
});
pieza("puerta", "puerta (abre), casa por dentro", () => {
  K.habitacion({ horizonte: 1500, pared: C.verdeC });
  K.puerta(150, 600, 340, 900, { abre: 0, key: "p1" });
  K.puerta(620, 600, 340, 900, { abre: 0.7, key: "p2", color: C.cielo });
});
pieza("monitor", "monitor, app, lineas, boton, cursor", () => {
  K.pared(-500, 1350, C.crema); K.madera(-500, 1350, 1580, 2420, "mesa2");
  K.monitor(80, 480, 920, 640, { key: "mo", contenido: (x, y, w, h) => { const [bx, by, bw] = K.app(x + 20, y + 20, w - 40, h - 40, { titulo: "pedidos", key: "ap" }); K.lineas(bx, by + 20, bw * 0.7, 4, { key: "li" }); K.boton(bx + bw - 260, by + 230, 250, 84, "Enviar", { key: "bt" }); } });
  K.cursor(820, 820, { key: "cu", clic: 0.5 });
});
pieza("movil", "movil, aviso, portatil", () => {
  K.papel({ color: C.crema });
  K.portatil(80, 1100, 600, 380, { key: "po", noche: true, contenido: (x, y, w, h) => { K.mono("> listo", x + 30, y + 80, 40, { color: C.cian }); } });
  K.movil(560, 300, 380, 760, { key: "mv", rot: 0.06, contenido: (x, y, w, h) => { K.lineas(x + 30, y + 360, w - 60, 5, { key: "ml", grosor: 12 }); } });
  K.aviso(80, 420, 560, "Mensaje nuevo", T, 0, { texto: "hace un momento", key: "av" });
});
pieza("etiquetas", "etiqueta, pastilla, bocadillo, postit", () => {
  K.papel();
  K.etiqueta("una etiqueta", 540, 450, { punto: C.verde });
  K.pastilla("Leer", "notas.txt", 140, 620, T, 0);
  K.bocadillo(540, 1000, 700, 220, "¿y esto qué es?", [380, 1250], { key: "bo" });
  K.bocadillo(640, 1450, 600, 200, "lo pienso...", [420, 1680], { piensa: true, key: "bp" });
});
pieza("cifras", "cifra (hueca), cuenta", () => {
  K.papel();
  K.cifra(K.cuenta(T, 0, 1240, 0, 1, { despues: " €" }), 540, 820, 230, { color: C.amarillo });
  K.cifra("87 %", 540, 1300, 280, { color: C.verdeC });
  K.nota("cuenta(t, 0, 1240, t0)", 540, 1500, 60, { alinea: "centro" });
});
pieza("flechas", "flecha, flechaGorda, plan, rodea, tacha, marca", () => {
  K.papel({ rayado: true });
  K.flecha([[120, 520], [380, 360], [620, 520], [880, 400]], { key: "f1" });
  K.flechaGorda(160, 820, 560, -0.3, { key: "fg" });
  K.plan(K.elipse(540, 1120, 330, 120, -0.05, 50), { cerrado: true, key: "pl" });
  K.nota("el plan", 450, 1140, 70);
  K.rodea(300, 1450, 170, 90, { key: "ro" }); K.letras("esto", 300, 1475, 70, { alinea: "centro" });
  K.letras("aquello", 700, 1475, 70, { alinea: "centro" }); K.tacha(580, 1420, 820, 1500, { key: "ta" });
  K.marca(300, 1700, 90, { key: "mk" }); K.marca(700, 1700, 90, { bien: false, key: "mx" });
});
pieza("procesos", "pasos, barras", () => {
  K.papel();
  K.pasos([{ x: 220, y: 450, texto: "pide" }, { x: 220, y: 700, texto: "prepara" }, { x: 220, y: 950, texto: "entrega" }], T, 0);
  K.barras([3, 5, 8, 6], { x: 130, y: 1640, w: 820, h: 480, etiquetas: ["L", "M", "X", "J"], cifras: true });
});
pieza("efectos", "lupa, regla, chispa, velocidad", () => {
  const fondo = () => { K.papel(); K.esfera(330, 700, 150, C.rojo, { key: "fr" }); trazoHoja(); };
  const trazoHoja = () => K.solido(K.elipse(360, 545, 50, 22, -0.5, 18), C.verde, { key: "hj" });
  fondo();
  K.lupa(720, 620, 200, 330, 640, 2.2, fondo);
  K.regla(120, 1080, 960, 1080, { key: "re" });
  K.chispa(330, 1400, 90, 200, { k: 0.5, key: "ch" });
  K.cubo(620, 1350, 260, 200, 90, C.amarillo, { key: "rap" });
  K.velocidad(600, 1460, 300, 160, 0, { key: "ve" });
});

pieza("poses2", "rodilla, agacha, sostieneUna+enMano, ladea", () => {
  K.habitacion({ horizonte: 1450, pared: C.amarilloC });
  K.persona({ x: 230, y: 1600, s: 820, vista: "perfil", pose: K.POSES.rodilla, ropa: { arriba: C.naranja, abajo: "#4f6d8a" }, peinado: "rizado", pelo: "#2e1d12", piel: "#c98e66", key: "r", enMano: { der: (x, y, a) => K.herramienta("destornillador", x, y, 200, a, { key: "hd" }) } });
  K.persona({ x: 560, y: 1640, s: 760, pose: K.POSES.agacha, ropa: { arriba: C.verde }, peinado: "largo", pelo: "#5a3018", key: "q" });
  K.persona({ x: 860, y: 1620, s: 820, pose: K.POSES.sostieneUna, ladea: 0.2, gesto: "duda", ropa: { arriba: C.malva }, peinado: "corto", key: "s", enMano: { der: (x, y, a) => K.herramienta("martillo", x, y, 230, -1.2, { key: "hm" }) } });
});
pieza("poses3", "silla + sentado teclea, cruzados, pulgar, manga corta", () => {
  K.habitacion({ horizonte: 1450, pared: C.cieloC });
  K.silla(110, 1580, 400, { key: "si", cojin: C.rojoC });
  K.persona({ x: 210, y: 1580, s: 820, pose: { ...K.POSES.teclea(0.3), sentado: true }, ropa: { arriba: C.turquesa }, gesto: "sonrie", key: "t" });
  K.persona({ x: 590, y: 1640, s: 800, pose: K.POSES.cruzados, gesto: "serio", ropa: { arriba: C.rojo }, piel: "#a86d4a", peinado: "calvo", key: "u" });
  K.persona({ x: 880, y: 1640, s: 800, pose: K.POSES.pulgar, manga: "corta", ropa: { arriba: C.amarillo }, peinado: "mono", pelo: "#2e1d14", key: "v" });
});
pieza("liquidos", "recipiente (vaso, tarro, botella), dentro", () => {
  K.papel({ color: C.crema });
  K.recipiente(300, 1020, { tipo: "vaso", w: 380, h: 520, nivel: 0.62, liquido: K.AGUA.c, key: "v1", dentro: ({ ys }) => K.cubo(230, ys - 70, 130, 130, 70, "#dcebf2", { key: "ic", sombra: false, tapa: "#f2f8fb", lado: "#b4d2df", hondo: 0.15 }) });
  K.recipiente(800, 1020, { tipo: "botella", w: 300, h: 560, nivel: 0.5, liquido: C.naranjaC, key: "b1" });
  K.recipiente(540, 1660, { tipo: "tarro", w: 520, h: 520, nivel: 0, key: "t1", recorta: true, dentro: () => { for (let i = 0; i < 24; i++) { const R = K.azar("mt", i); K.moneda(540 + R.r(-200, 200), 1600 - Math.floor(i / 6) * 50 + R.n(8), 50, { key: "mt" + i, tumbada: 0.32 }); } } });
});
pieza("agua", "agua, ola, gota, salpica", () => {
  K.exterior({ horizonte: 900, nubes: [[250, 420, 260]], sol: [820, 380, 90], key: "ag" });
  const sup = K.agua({ y: 1040, fondo: 2400, ola: 8, fase: 1, key: "lago", dentro: () => { K.cubo(620, 980, 220, 220, 110, "#dcebf2", { key: "ic2", sombra: false, tapa: "#f2f8fb", lado: "#b4d2df", hondo: 0.15 }); } });
  K.gota(250, 640, 90, { key: "go" });
  K.salpica(300, sup(300), 0.3, { key: "sp" });
  K.gota(860, 650, 50, { key: "go2", estira: 1.35 });
});
pieza("muebles", "estanteria (cajon, inclina), silla", () => {
  K.habitacion({ horizonte: 1450, pared: C.verdeC });
  K.estanteria(90, 1450, 480, 860, 80, { key: "es", cajon: 0.6, sobre: (i, x, y, w) => { if (i === 0) K.libro(x + 30, y - 160, 70, 160, C.rojo, { key: "lb", grueso: 30, sombra: false }); if (i === 1) K.taza(x + w * 0.5, y, 110, { key: "tz", vaho: false }); } });
  K.silla(660, 1500, 560, { key: "si2", color: C.maderaO, cojin: C.cieloC });
});
pieza("herramientas", "herramienta: destornillador, martillo, llave, boligrafo, nivel", () => {
  K.madera();
  K.herramienta("destornillador", 260, 520, 520, 0.05, { key: "h1" });
  K.herramienta("martillo", 220, 800, 560, -0.05, { key: "h2", color: C.verde });
  K.herramienta("llave", 260, 1080, 520, 0.08, { key: "h3" });
  K.herramienta("boligrafo", 260, 1300, 520, -0.04, { key: "h4" });
  K.herramienta("nivel", 540, 1560, 760, 0, { key: "h5", burbuja: 0.6 });
});
pieza("papeles", "foto, calendario (arranca, rejilla)", () => {
  K.madera();
  K.foto(300, 600, 360, 420, { rot: -0.08, n: 1, pie: "verano" });
  K.foto(760, 660, 320, 380, { rot: 0.1, n: 2 });
  K.calendario(90, 1000, 400, 440, { dia: 14, siguiente: 15, mes: "marzo", arranca: 0.35, key: "c1" });
  K.calendario(580, 1000, 420, 460, { rejilla: true, mes: "abril", tachados: 12.5, color: C.turquesa, key: "c2" });
});
pieza("teclado", "teclado (pulsa, teclea), orden", () => {
  K.pared(-500, 1250, C.malvaC); K.madera(-500, 1250, 1580, 2420, "mesa3");
  K.monitor(90, 380, 900, 600, { key: "mo3", noche: true, contenido: (x, y) => K.orden("$ ordena mis fotos", x + 40, y + 120, 54, T, 0, 1) });
  const tecla = K.teclado(110, 1320, 860, 230, { pulsa: { tecla: "intro", k: 1 }, teclea: 0.4, key: "tk" });
  const [ix, iy] = tecla("intro"); K.chispa(ix, iy, 60, 140, { k: 0.45, key: "tch", color: C.terracota });
});
pieza("emociones", "corazon, valoracion, signo", () => {
  K.papel();
  K.corazon(300, 560, 150, { key: "co" });
  K.corazon(560, 470, 80, { key: "co2", color: C.rosa });
  K.valoracion(160, 860, 3.6, { key: "va" });
  K.cabeza(330, 1300, 170, { gesto: "sorpresa", key: "hs" }); K.signo("!", 330, 1000, 1, { key: "s1" });
  K.cabeza(780, 1300, 170, { gesto: "duda", key: "hd2", peinado: "largo", pelo: "#2e1d14" }); K.signo("?", 780, 1000, 1, { key: "s2", color: C.cieloO });
  K.signo("gotas", 520, 1200, 1, { key: "s3" });
});
pieza("monedas", "moneda: giro, canto, reves, tumbada", () => {
  K.papel({ color: C.rosaC });
  [0, 0.9, 1.45, 2.6].forEach((g, i) => K.moneda(170 + i * 250, 620, 110, { giro: g, key: "mg" + i }));
  K.moneda(540, 1100, 230, { tumbada: 0.35, key: "mt" });
  K.nota("giro: 0 · 0,9 · 1,45 · 2,6", 540, 860, 56, { alinea: "centro" });
});
pieza("funde", "funde(A, B, k): A en B sin transparencias", () => {
  K.papel();
  [0, 0.5, 1].forEach((k, i) => K.funde(() => K.gota(540, 520 + i * 480, 120, { key: "fa" + i }), () => K.cubo(450, 420 + i * 480, 190, 190, 100, "#dcebf2", { key: "fb" + i, sombra: false, tapa: "#f2f8fb", lado: "#b4d2df" }), k));
  K.nota("k = 0", 180, 560, 60); K.nota("k = 0,5", 160, 1040, 60); K.nota("k = 1", 180, 1520, 60);
});

export const SHOTS = P;
