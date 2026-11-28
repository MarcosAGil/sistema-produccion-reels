// Las muestras del look pixel: cada una es una pantalla de 180 x 320 con su nombre arriba, dibujada con el kit de
// motor/src/kit/ en el segundo t. Si añades una pieza al kit, añádele aquí su muestra. Las dibuja ../muestras.mjs.
import * as K from "../motor/src/kit/index.js";

const fondoNoche = (p, t, y = 230) => { K.cielo(p, "noche"); K.estrellas(p, t); K.suelo(p, y, "piedra"); };
const nombre = (p, s) => { K.fija(p); K.panel(p, 4, 4, 172, 22, { sombra: false }); K.linea(p, s, 90, 7, { alinea: "centro" }); };

export const PIEZAS = [
  { nombre: "fondos: noche y ciudad", t: 1.2, dibuja(p, t) {
    K.cielo(p, "noche"); K.estrellas(p, t, { n: 60 }); K.astro(p, 130, 70, 12);
    K.ciudad(p, 230, t, { capa: 0 }); K.ciudad(p, 250, t, { capa: 1, semilla: 4 }); K.suelo(p, 250, "asfalto");
    nombre(p, "cielo · ciudad · asfalto"); } },
  { nombre: "fondos: atardecer y colinas", t: 2, dibuja(p, t) {
    K.cielo(p, "atardecer"); K.astro(p, 90, 150, 18, { rampa: ["#f2701f", "#ffae35", "#fff3a6"], halo: "#ff8a2a", k: 0.5 });
    K.colinas(p, 200, { alto: 50, picos: true, rampa: ["#2b1252", "#432468", "#8a2a5e"] });
    K.colinas(p, 240, { alto: 30, semilla: 7 }); K.suelo(p, 240, "cesped"); K.arbol(p, 40, 250, 70, t); K.arbol(p, 150, 262, 50, t, { rampa: "verde" });
    nombre(p, "atardecer · colinas · árbol"); } },
  { nombre: "fondos: día", t: 3, dibuja(p, t) {
    K.cielo(p, "dia"); K.nubes(p, t, { rampa: ["#c4ecff", "#e8f6ff", "#ffffff"] }); K.suelo(p, 230, "cesped");
    K.casa(p, 60, 232, 70, 46, { luz: false }); K.vehiculo(p, 135, 250, { rampa: "rojo", largo: 64, t, anda: true });
    K.suelo(p, 242, "asfalto", { x0: -10, x1: 200 });
    K.vehiculo(p, 128, 262, { rampa: "azul", largo: 70, t, anda: true, tipo: "coche" });
    nombre(p, "día · casa · vehículos"); } },
  { nombre: "fondos: interior", t: 1, dibuja(p, t) {
    K.pared(p, 230, { y0: 0, ventana: { x: 18, y: 70, w: 44, h: 52, cielo: "atardecer" } });
    K.suelo(p, 230, "madera"); K.planta(p, 150, 232, 40, t);
    const y = K.mesa(p, 100, 270, 110, 40); K.monitor(p, 100, y, 54, (q, x0, y0, w, h) => { K.barras(q, x0 + 6, y0 + h - 5, w - 12, h - 12, [3, 5, 4, 8], { cifras: false }); });
    K.reloj(p, 150, 70, 14, 3.3); K.bombilla(p, 100, 40, 9);
    nombre(p, "interior · mesa · pantalla"); } },
  { nombre: "fondos: datos", t: 1.4, dibuja(p, t) {
    K.rejilla(p, t); K.fija(p);
    K.flecha(p, 30, 250, 150, 120, { t, rampa: "cian" });
    K.cifra(p, 87, 90, 160, { escala: 4, despues: "%", rampa: "cian" });
    nombre(p, "rejilla de datos · flecha"); } },
  { nombre: "personas", t: 0.6, dibuja(p, t) {
    K.pared(p, 260, { y0: 0 }); K.suelo(p, 260, "madera");
    const poses = ["quieto", "anda", "saluda", "senala", "celebra", "piensa"], caras = ["normal", "feliz", "feliz", "seria", "feliz", "triste"];
    K.GENTE.forEach((g, i) => K.persona(p, 32 + (i % 3) * 58, 150 + Math.floor(i / 3) * 110, { ...g, alto: 76, pose: poses[i], cara: caras[i], t: t + i * 0.2 }));
    nombre(p, "personas · GENTE · poses"); } },
  { nombre: "personas 2", t: 1.1, dibuja(p, t) {
    fondoNoche(p, t, 250);
    K.charco(p, 90, 251, 70, "#4ce8d8", 0.35);
    K.persona(p, 50, 250, { ...K.GENTE[3], alto: 120, pose: "lleva", cara: "sorpresa", t, luz: { color: "#4ce8d8", lado: [1, -1] } });
    K.movil(p, 104, 196, 30, (q, x0, y0, w, h) => { K.icono(q, "corazon", x0 + w / 2 - 3, y0 + 5, { color: "#ff5a50" }); K.linea(q, "+3", x0 + w / 2, y0 + 14, { font: "pequena", alinea: "centro" }); });
    K.persona(p, 140, 250, { ...K.GENTE[4], alto: 70, pose: "sentado", cara: "habla", t, dir: -1 });
    K.fija(p); K.bocadillo(p, 150, 150, 138, 168, { icono: "pregunta" });
    nombre(p, "grande · móvil · sentado"); } },
  { nombre: "retrato y diálogo", t: 2.4, dibuja(p, t) {
    fondoNoche(p, t, 200); K.fija(p);
    K.dialogo(p, 6, 120, 168, 60, "¿Sabías que el 70 % se pierde aquí?", t, { nombre: "Ana", retrato: (q, x, y, l) => K.retrato(q, x, y, l, { ...K.GENTE[1], cara: "feliz" }), clave: "70", t0: 0.2 });
    K.marcador(p, 10, 40, "PUNTOS", 1400); K.barra(p, 10, 60, 90, 7, 0.62, { segmentos: 8, antes: 0.8, icono: "corazon", rampa: "rojo" });
    K.barra(p, 10, 74, 90, 7, 0.35, { icono: "bateria", rampa: "verde" });
    nombre(p, "diálogo · marcador · barras"); } },
  { nombre: "formas base", t: 0.5, dibuja(p, t) {
    K.cielo(p, "oficina"); K.suelo(p, 150, "baldosa"); K.suelo(p, 270, "baldosa");
    K.caja(p, 35, 150, 36, 36, 12, { rampa: "azul" }); K.cilindro(p, 90, 150, 14, 40, { rampa: "rojo", liquido: "naranja" }); K.esfera(p, 145, 128, 18, { rampa: "verde" });
    K.paquete(p, 40, 270, 40, 30, 14); K.losa(p, [[80, 270], [80, 230], [110, 210], [130, 230], [130, 270]], { rampa: "morado" });
    K.billete(p, 152, 240, 34, 17); K.moneda(p, 155, 205, 9, t);
    nombre(p, "caja · cilindro · bola · losa"); } },
  { nombre: "letra", t: 1, dibuja(p, t) {
    K.cielo(p, "neon"); K.fija(p);
    K.rotulo(p, "¡SÍ, AÑO!", 90, 50, { escala: 3, rampa: "rosa", brillo: 0.5 });
    K.cifra(p, 12500, 90, 100, { escala: 3, miles: true, despues: "€", rampa: "oro" });
    K.linea(p, "Texto: ¿Qué pasó? ¡Ñu!", 90, 150, { alinea: "centro" });
    K.linea(p, "áéíóú ÁÉÍÓÚ ü ñ « » €", 90, 166, { alinea: "centro", color: "#9bdcff" });
    K.linea(p, "PEQUEÑA: 3 KM · AÑO", 90, 186, { font: "pequena", alinea: "centro", color: "#f6d64a" });
    K.parrafo(p, "Un párrafo que se escribe solo, con su palabra clave.", 14, 204, { max: 150, cuantas: 60, cursor: true, t, clave: "clave" });
    nombre(p, "letra de píxel"); } },
  { nombre: "interfaz", t: 1.5, dibuja(p, t) {
    K.rejilla(p, t, { rampa: ["#0f0a18", "#1c1230", "#2c1a4a", "#8048b8"] }); K.fija(p);
    K.barras(p, 20, 140, 140, 90, [12, 30, 22, 48], { etiquetas: ["ENE", "FEB", "MAR", "ABR"], rampas: ["cian", "cian", "cian", "oro"] });
    K.pasos(p, 14, 170, 4, 2, { t, dibujo: (q, i, cx, cy) => K.icono(q, ["casa", "carro", "reloj", "check"][i], cx - 3, cy - 3, { color: "#4ce8d8" }) });
    K.etiqueta(p, "etiqueta", 120, 224, { apunta: [60, 250], t });
    K.cursor(p, 140, 250, { pulsa: (t * 1.5) % 1 }); K.cursor(p, 160, 255, { mano: true });
    nombre(p, "gráfica · pasos · etiqueta"); } },
  { nombre: "iconos", t: 0.4, dibuja(p, t) {
    K.cielo(p, "noche"); K.fija(p);
    const ns = Object.keys(K.ICONOS), cols = ["#ff5a50", "#ffe066", "#7ee88a", "#58b4ec", "#c684ff", "#ff86e6"];
    ns.forEach((n, i) => { const x = 18 + (i % 5) * 30, y = 50 + Math.floor(i / 5) * 34; K.icono(p, n, x, y, { escala: 2, color: cols[i % cols.length] }); K.linea(p, n.toUpperCase().slice(0, 6), x + 7, y + 17, { font: "mini", alinea: "centro", color: "#8a8ca0" }); });
    nombre(p, "ICONOS (x2)"); } },
  { nombre: "fuego y humo", t: 0.9, dibuja(p, t) {
    fondoNoche(p, t, 270);
    K.charco(p, 45, 160, 40); K.fx(p, "antorcha", t, 45, 150); K.fx(p, "vela", t, 140, 150); K.fx(p, "fogata", t, 90, 270);
    K.fx(p, "humo", t + 0.5, 140, 270);
    nombre(p, "antorcha · vela · fogata · humo"); } },
  { nombre: "explosiones", t: 0.35, dibuja(p, t) {
    fondoNoche(p, t, 280);
    K.fx(p, "explosion", t, 90, 280); K.fx(p, "pum", t * 0.6, 90, 120, { text: "PUM!" });
    nombre(p, "explosión · ¡PUM!"); } },
  { nombre: "chispas y rayo", t: 0.4, dibuja(p, t) {
    K.cielo(p, "neon"); K.suelo(p, 270, "piedra");
    K.fx(p, "rayo", t + 0.2, 60, 270); K.fx(p, "chispazo", t, 135, 180); K.fx(p, "chispas", t * 0.5, 130, 270);
    nombre(p, "rayo · chispazo · chispas"); } },
  { nombre: "agua", t: 0.7, dibuja(p, t) {
    K.cielo(p, "dia"); K.suelo(p, 160, "cesped"); K.suelo(p, 240, "agua", { t });
    K.fx(p, "fuente", t, 90, 160); K.fx(p, "salpica", t, 60, 245); K.fx(p, "ondas", t, 130, 270); K.fx(p, "peces", t, 100, 300);
    nombre(p, "fuente · salpica · ondas"); } },
  { nombre: "luz y tecnología", t: 1.6, dibuja(p, t) {
    K.cielo(p, "datos"); K.suelo(p, 280, "baldosa");
    K.fx(p, "sol", t, 50, 80); K.fx(p, "holograma", t, 120, 160); K.fx(p, "haz", t, 50, 280); K.fx(p, "escudo", t, 130, 280);
    nombre(p, "sol · holograma · haz"); } },
  { nombre: "recoger y celebrar", t: 0.8, dibuja(p, t) {
    fondoNoche(p, t, 260);
    K.fx(p, "moneda-gira", t, 40, 120); K.fx(p, "gema", t, 90, 120); K.fx(p, "estrella", t, 140, 120);
    K.fx(p, "confeti", t, 90, 260); K.fx(p, "nivel", t, 90, 230, { text: "¡NIVEL 2!" });
    nombre(p, "moneda · gema · confeti · nivel"); } },
  { nombre: "estados de una persona", t: 1, dibuja(p, t) {
    fondoNoche(p, t, 260);
    const actor = K.actorDe((q) => K.persona(q, 0, 0, { ...K.GENTE[0], alto: 60, cara: "triste" }), [-40, -70, 40, 2]);
    K.persona(p, 50, 260, { ...K.GENTE[0], alto: 60, cara: "triste" }); K.fx(p, "mareado", t, 50, 260, { actor });
    const a2 = K.actorDe((q) => K.persona(q, 0, 0, { ...K.GENTE[2], alto: 60, pose: "celebra" }), [-40, -70, 40, 2]);
    K.persona(p, 130, 260, { ...K.GENTE[2], alto: 60, pose: "celebra", cara: "feliz", t }); K.fx(p, "enamorado", t, 130, 260, { actor: a2 });
    K.fx(p, "exclamacion", t * 0.6, 50, 160);
    nombre(p, "mareado · enamorado · ¡!"); } },
  { nombre: "clima", t: 2, dibuja(p, t) {
    K.cielo(p, "noche"); K.ciudad(p, 270, t, { capa: 1 }); K.suelo(p, 270, "asfalto"); K.fija(p);
    K.clima(p, "lluvia", t, { suelo: 270 });
    nombre(p, "clima: lluvia"); } },
  { nombre: "clima 2", t: 3, dibuja(p, t) {
    K.cielo(p, "bosque"); K.colinas(p, 270, { alto: 60, semilla: 9 }); K.suelo(p, 270, "cesped"); K.fija(p);
    K.clima(p, "luciernagas", t, { suelo: 270 }); K.clima(p, "rayos-de-luz", t, { suelo: 270 });
    nombre(p, "luciérnagas · rayos de luz"); } },
  { nombre: "cristal y baldas", t: 1.3, dibuja(p, t) {
    K.pared(p, 232, { y0: 0, color: ["#2a2238", "#33293f", "#3d3049"], ventana: { x: 112, y: 46, w: 50, h: 44, cielo: "dia", nubes: true } });
    K.suelo(p, 232, "madera", { fuga: 90 });
    K.estanteria(p, 52, 232, 64, 150, { baldas: 4, semilla: 3 });
    K.vidrio(p, 128, 228, 34, 46, { dentro: (q, x0, y0, x1, y1) => K.monedas(q, (x0 + x1) / 2, y1, 9, 8, { semilla: 2 }) });
    K.vidrio(p, 160, 228, 18, 28, { forma: "vaso", liquido: { nivel: 0.6, t } });
    K.pajaro(p, 140, 104, { t, alto: 11 });
    K.penumbra(p, 236);
    nombre(p, "vidrio · estanteria · monedas"); } },
  { nombre: "oficina: teclas y engranajes", t: 0.9, dibuja(p, t) {
    K.pared(p, 200, { y0: 0, color: ["#15131d", "#1d1a28", "#262233"] });
    const y = K.mesa(p, 90, 290, 176, 60, { rampa: "gris" });
    K.monitor(p, 80, y, 84, (q, x0, y0, w, h) => { K.parrafo(q, "> listo", x0 + 4, y0 + 4, { escala: 2, color: "#7ee88a" }); });
    K.teclado(p, 80, y + 26, 92, { pulsada: "intro", u: (Math.sin(t * 6) + 1) / 2 });
    K.tecla(p, 150, y + 20, 22, 16, t % 1 < 0.3 ? 1 : 0, { letra: "OK" });
    K.engranaje(p, 40, 70, 20, { t, vel: 0.3 }); K.engranaje(p, 70, 52, 12, { t, vel: -0.5, rampa: "oro" });
    K.fija(p); K.cursor(p, 120, 120, { mano: true, escala: 3, pulsa: (t * 1.5) % 1 });
    nombre(p, "teclado · tecla · engranaje · cursor x3"); } },
  { nombre: "torcer piezas", t: 1, dibuja(p, t) {
    K.cielo(p, "atardecer"); K.suelo(p, 230, "baldosa", { fuga: 90 });
    K.estanteria(p, 50, 228, 44, 110, { baldas: 3, sesgo: 10 });
    K.caja(p, 120, 228, 40, 30, 10, { rampa: "naranja", angulo: 0.3 * Math.sin(t * 2) });
    K.paquete(p, 150, 180, 22, 16, 8, { angulo: -0.5, pivote: [150, 180] });
    K.penumbra(p, 234);
    K.fija(p); K.rotulo(p, "1 €  20 €", 90, 60, { escala: 3, rampa: "oro" });
    nombre(p, "sesgo · angulo · €"); } },
  { nombre: "caras con contraste", t: 0.5, dibuja(p, t) {
    K.pared(p, 250, { y0: 0 }); K.suelo(p, 250, "madera");
    const g = [["piel3", "pelo2", "mono"], ["piel3", "pelo3", "corto"], ["piel2", "pelo2", "largo"], ["piel1", "pelo1", "rizado"]];
    g.forEach(([piel, pelo, peinado], i) => K.persona(p, 26 + i * 42, 246, { piel, pelo, peinado, ropa: ["verde", "rojo", "azul", "oro"][i], alto: 96, cara: i % 2 ? "feliz" : "normal", t }));
    nombre(p, "piel oscura: ojos y boca claros"); } },
  { nombre: "transición", t: 0.35, dibuja(p, t) {
    K.cielo(p, "dia"); K.suelo(p, 230, "cesped"); K.casa(p, 90, 232, 80, 50); K.fija(p);
    K.fx(p, "iris-estrella", 0.75, 180, 0, { angle: Math.PI / 2 });
    nombre(p, "transición: iris-estrella"); } },
  { nombre: "transición 2", t: 0.35, dibuja(p, t) {
    K.rejilla(p, t); K.fija(p);
    K.fx(p, "glitch", 0.6, 180, 0, { angle: Math.PI / 2 });
    nombre(p, "transición: glitch"); } },
];
