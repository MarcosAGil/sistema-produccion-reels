// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código. La hoja fotografía cada plano a
// los 0,5 s: lo que tiene tiempo entra antes (s0 es el segundo en que empieza el plano). Los textos y las cifras son
// de muestra.
import { piezas, el } from "/motor/src/piezas.js";
import { movil, portatil, casa, moneda, reloj, bombilla, caja, documento, lupa, engranaje, arbol, rueda } from "/motor/src/objetos.js";
import { persona, gente } from "/motor/src/figuras.js";
import { camara } from "/motor/src/anim.js";

const lista = [];
const pieza = (nombre, texto, build, extra = {}) => lista.push({ nombre, texto, build, ...extra });
const quieto = (P, r = {}) => ({ update(lt, t) { P.en(t); return { mueve: [1, 0], ...r }; } });
const GESTO0 = { mira: [] };

pieza("título", 'P.titulo("PASA A *WEBP*")', ({ capa }) => {
  const P = piezas(capa);
  P.titulo("PASA A *WEBP*", { y: 430, entra: 0 });
  P.titulo("3 *SEGUNDOS* + 1", { y: 760, entra: 0, tam: 150 });
  return quieto(P);
});
pieza("cabecera", "etiqueta y dato (update)", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("LA *CABECERA*", { y: 430, entra: 0 });
  return quieto(P, { etiqueta: "// 01 · el problema", dato: { rotulo: "SE VAN", valor: 53, despues: " %" } });
});
pieza("tarjeta y filas", "P.tarjeta() · P.filas()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("TUS *ARCHIVOS*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, pestana: "tienda/", entra: -1 });
  P.filas(c, [["fotos/", 0], ["foto.jpg", 1, "imagen"], ["foto.webp", 1, "imagen"], ["precios.csv", 0]], [], { marca: 2 });
  return quieto(P);
});
pieza("código", "P.codigo()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("EL *ARCHIVO*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, pestana: "ficha.md", entra: -1 });
  P.codigo(c, ["---", "nombre: Ficha", "precio: 89", "---", "# Descripción", "- Una línea"], [-1, -1, -1, -1, -1, s0 + 0.2]);
  return quieto(P);
});
pieza("chat", "P.chat()", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("LA *PREGUNTA*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, pestana: "chat", entra: -1 });
  P.chat(c, [{ de: "tu", texto: "¿Por qué tarda la tienda?" }, { de: "ia", texto: "Las fotos pesan demasiado." }]);
  return quieto(P);
});
pieza("consola", "P.consola()", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("LA *ORDEN*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, entra: -1 });
  P.consola(c, "cwebp foto.jpg -o foto.webp", ["Guardando foto.webp", "ok: hecho"], [-1, -1, -1]);
  return quieto(P);
});
pieza("barras", "P.barras()", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("LO QUE *PESA*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, pestana: "la misma foto", entra: -1 });
  P.barras(c, [{ nombre: "JPEG", valor: 100, unidad: "KB" }, { nombre: "WebP", valor: 66, unidad: "KB" }], { max: 100 });
  return quieto(P);
});
pieza("cifra", "P.cifra()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("LA *CIFRA*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, entra: -1 });
  P.cifra(c, { valor: 53, unidad: "%", rotulo: "de las visitas", a: s0 + 0.1 });
  return quieto(P);
});
pieza("lista", "P.lista()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("LOS *PASOS*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, entra: -1 });
  P.lista(c, ["Fotos en WebP", "Tamaño justo", { texto: "Fotos de 5 MB", no: true }]);
  return quieto(P);
});
pieza("antes y después", "P.dos()", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("ANTES Y *DESPUÉS*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, entra: -1 });
  P.dos(c, { lineas: ["Fotos en JPEG", "Cargan tarde"] }, { lineas: ["Fotos en WebP", "Cargan antes"] });
  return quieto(P);
});
pieza("carpeta", "P.carpeta()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("A LA *CARPETA*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 760, x: 110, ancho: 860, entra: -1 });
  P.carpeta(c, "fotos/", ["foto 1", "foto 2", "foto 3"], [], { texto: "fotos ", valor: 3, a: s0 });
  return quieto(P);
});
pieza("ventana", "P.ventana()", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("TU *TIENDA*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 680, x: 60, ancho: 960, entra: -1 });
  const w = P.ventana(c, { url: "tu-tienda.com", alto: 520 });
  const f = el("div", null, `<div style="display:flex;gap:60px;align-items:flex-end">${casa(300)}${arbol(220)}</div>`, w.pagina);
  f.style.cssText = "position:absolute;left:150px;top:80px";
  w.carga.style.transform = "scaleX(0.4)";
  return quieto(P);
});
pieza("chip", "P.chip()", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("YA *ESTÁ*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, entra: -1 });
  P.filas(c, [["foto.webp", 0, "imagen"]]);
  P.chip(c, "en la tienda", -1, { ok: true });
  return quieto(P);
});
pieza("terminal", "P.terminal()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("ESCRIBE *ESTO*", { y: 430, entra: 0 });
  P.terminal("cwebp -q 80 foto.jpg -o foto.webp", { y: 760, entra: -1, escribe: s0 - 0.3 });
  return quieto(P);
});
pieza("sello e insignia", "P.sello() · P.insignia()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("PASO *UNO*", { y: 430, entra: 0 });
  P.tarjeta({ y: 700, x: 60, ancho: 960, pestana: "fotos/", entra: -1 }).style.height = "300px";
  P.insignia(1, { x: 880, y: 650, a: s0 });
  P.sello("MISMA CALIDAD", { x: 80, y: 1080, a: s0, giro: -5 });
  return quieto(P);
});
pieza("tacha y aro", "P.tacha() · P.aro()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("ESTO *NO*", { y: 430, entra: 0 });
  const c = P.tarjeta({ y: 700, x: 60, ancho: 960, entra: -1 });
  const [a, b] = P.filas(c, [["foto-5MB.jpg", 0, "imagen"], ["foto.webp", 0, "imagen"]]);
  P.tacha(a, s0);
  P.aro(b.querySelector("span"), { a: s0, hueco: 18 });
  return quieto(P);
});

// ---------- los dibujos (objetos.js y figuras.js) ----------
const rejilla = (cosas, cols = 2) => `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:40px 30px;justify-items:center;align-items:end">${cosas.join("")}</div>`;
pieza("objetos 1", "movil · portatil · casa · moneda", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("LOS *OBJETOS*", { y: 330, entra: 0, tam: 150 });
  const d = el("div", null, rejilla([movil(290), casa(400), portatil(470), moneda(280)]), capa);
  d.style.cssText = "position:absolute;left:60px;top:560px;width:960px";
  return quieto(P, { profesor: "fuera" });
});
pieza("objetos 2", "reloj · bombilla · caja · documento", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("MÁS *OBJETOS*", { y: 330, entra: 0, tam: 150 });
  const d = el("div", null, rejilla([reloj(320), bombilla(260), caja(400), documento(290)]), capa);
  d.style.cssText = "position:absolute;left:60px;top:560px;width:960px";
  return quieto(P, { profesor: "fuera" });
});
pieza("objetos 3", "lupa · engranaje · arbol · rueda", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("Y *MÁS*", { y: 330, entra: 0, tam: 150 });
  const d = el("div", null, rejilla([lupa(340), engranaje(320, { giro: 8 }), arbol(300), `<div style="padding:60px">${rueda(160)}</div>`]), capa);
  d.style.cssText = "position:absolute;left:60px;top:560px;width:960px";
  return quieto(P, { profesor: "fuera" });
});
pieza("personas", "persona({ pose, cara, pelo })", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("LAS *PERSONAS*", { y: 330, entra: 0, tam: 150 });
  const ps = [["quieto", "sonrie", "corto", 2], ["contento", "sonrie", "largo", 5], ["duda", "serio", "rizado", 8], ["senala", "sorpresa", "mono", 11], ["lleva", "triste", "calvo", 4]];
  const d = el("div", null, `<div style="display:flex;justify-content:center;gap:4px;align-items:flex-end">${ps.slice(0, 3).map(([pose, cara, pelo, s]) => persona({ ancho: 280, pose, cara, pelo, semilla: s })).join("")}</div>
    <div style="display:flex;justify-content:center;gap:40px;margin-top:40px">${ps.slice(3).map(([pose, cara, pelo, s]) => persona({ ancho: 280, pose, cara, pelo, semilla: s })).join("")}</div>`, capa);
  d.style.cssText = "position:absolute;left:60px;top:540px;width:960px";
  return quieto(P, { profesor: "fuera" });
});
pieza("gente", "gente(n, { semilla })", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("LA *GENTE*", { y: 430, entra: 0 });
  const d = el("div", null, gente(6, { ancho: 210, semilla: 3, poses: ["quieto", "contento", "quieto", "duda"] }), capa);
  d.style.cssText = "position:absolute;left:0;top:760px;width:1080px";
  return quieto(P, { profesor: "esquina" });
});

// ---------- las composiciones: el profesor en otros sitios, planos sin tarjeta ----------
pieza("dibujo grande", "P.dibujo() · camara.hacia", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("POR *DENTRO*", { y: 330, entra: 0, tam: 170 });
  const m = P.dibujo(movil(470, { pantalla: "app" }), { x: 520, y: 1100 });
  P.llamada("el botón", { x: 60, y: 1500 - 120, hacia: P.punto(m, 0.5, 0.86), a: -1 });
  return quieto(P, { profesor: "esquina", mueve: camara.hacia(s0 + 0.5, s0, 0.6, [540, 1300], 1.06) });
});
pieza("flecha y llamada", "P.flecha() · P.llamada()", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("DE AQUÍ *A ALLÍ*", { y: 330, entra: 0, tam: 160 });
  const a = P.dibujo(caja(300), { x: 250, y: 760 }), b = P.dibujo(casa(330), { x: 790, y: 1160 });
  P.flecha({ de: P.punto(a, 0.8, 0.85, [10, 10]), a: P.punto(b, 0.15, 0.2, [-20, -20]), curva: 0.3, color: "#D7372C", grosor: 11 });
  P.llamada("sale", { x: 80, y: 980, hacia: P.punto(a, 0.35, 0.9) });
  return quieto(P, { profesor: "esquina-izq" });
});
pieza("proceso en fila", 'P.proceso(pasos, { dir: "fila" })', ({ capa }) => {
  const P = piezas(capa);
  P.titulo("TRES *PASOS*", { y: 430, entra: 0 });
  P.proceso([{ texto: "Pides", icono: movil(120, { pantalla: "app" }) }, { texto: "Se prepara", icono: caja(150) }, { texto: "Llega", icono: casa(150) }], { y: 760, marca: 2 });
  return quieto(P, { profesor: "abajo-izq" });
});
pieza("proceso en columna", 'P.proceso(pasos, { dir: "columna" })', ({ capa }) => {
  const P = piezas(capa);
  P.titulo("EL *CAMINO*", { y: 330, entra: 0, tam: 170 });
  P.proceso([{ texto: "Una idea", icono: bombilla(110) }, { texto: "Se revisa", icono: lupa(130) }, { texto: "Se paga", icono: moneda(120) }, { texto: "Hecho" }], { y: 560, x: 70, ancho: 900, dir: "columna", marca: 3 });
  return quieto(P, { profesor: "fuera" });
});
pieza("primer plano", 'P.bocadillo() · profesor: "grande"', ({ capa }) => {
  const P = piezas(capa);
  P.bocadillo("Esto *nadie* te lo cuenta", { x: 90, y: 560, ancho: 760, cola: "der", tam: 76 });
  return quieto(P, { profesor: "grande" });
});
pieza("nota y persona", "P.nota() · persona()", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("APÚNTALO", { y: 330, entra: 0, tam: 170 });
  P.dibujo(persona({ ancho: 380, pose: "duda", cara: "serio", semilla: 21 }), { x: 330, y: 1000 });
  P.nota("Mira la letra *pequeña*", { x: 580, y: 700, ancho: 400, giro: 4 });
  P.dibujo(documento(220), { x: 780, y: 1160, giro: -6 });
  return quieto(P, { profesor: "fuera" });
});
pieza("cifra suelta", "P.cifraSuelta()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.cifraSuelta(7, { y: 520, unidad: "de 10", rotulo: "una cifra de muestra", a: s0 - 1 });
  P.dibujo(gente(10, { ancho: 120, semilla: 9, solape: 0.3 }), { x: 540, y: 1180, flota: 0 });
  return quieto(P, { profesor: "esquina" });
});
pieza("foco", "P.foco()", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("EL *DETALLE*", { y: 330, entra: 0, tam: 170 });
  P.dibujo(portatil(820, { pantalla: "grafica" }), { x: 540, y: 1000, flota: 0 });
  P.foco({ x: 760, y: 900, r: 170, a: s0 - 0.4 });
  return quieto(P, { profesor: "esquina-izq" });
});
pieza("profesor a la izquierda", 'profesor: "abajo-izq"', ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("A LA *IZQUIERDA*", { y: 430, entra: 0, tam: 150 });
  P.dibujo(bombilla(300, { encendida: 1 }), { x: 760, y: 1000 });
  return quieto(P, { profesor: "abajo-izq", gestos: { ...GESTO0, senala: [s0], mira: [[s0, -10, -6, 2]] } });
});
pieza("profesor señala", "GESTOS.senala", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("SEÑALA", { y: 430, entra: 0 });
  return quieto(P, { gestos: { ...GESTO0, senala: [s0], cejas: [s0 + 0.3] } });
});
pieza("profesor saluda", "GESTOS.saluda", ({ capa }, s0) => {
  const P = piezas(capa);
  P.titulo("SALUDA", { y: 430, entra: 0 });
  return quieto(P, { gestos: { ...GESTO0, saluda: [s0] } });
});
pieza("cortina", "CORTINAS", ({ capa }) => {
  const P = piezas(capa);
  P.titulo("LA *CORTINA*", { y: 430, entra: 0 });
  P.tarjeta({ y: 700, x: 60, ancho: 960, entra: -1 }).style.height = "400px";
  return quieto(P);
}, { cortina: true });

export const SHOTS = lista.map((p, i) => ({ start: i, end: i + 1, nombre: p.nombre, texto: p.texto, build: (o) => p.build(o, i) }));
export const DURATION = SHOTS.length;
// la cortina, a medio crecer a los 0,5 s de su plano
export const CORTINAS = lista.flatMap((p, i) => (p.cortina ? [i + 0.5 - 0.17] : []));
export const GESTOS = GESTO0;
