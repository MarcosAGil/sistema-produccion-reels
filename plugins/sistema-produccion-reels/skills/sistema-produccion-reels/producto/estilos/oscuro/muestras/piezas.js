// Las muestras de la hoja de ingredientes (muestras.mjs): un plano de un segundo por muestra, con el mismo contrato
// que src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código. La cámara no se mueve.
// Si añades una pieza al kit, añade aquí su muestra (y mírala en grande con --solo <nombre>).
import * as K from "/motor/src/kit.js";

const { C } = K;
const P = [];
const pieza = (nombre, texto, dibujo, goteo = false) => P.push({ nombre, texto, dibujo, goteo });
const rejilla = (fn, n = 6) => Array.from({ length: n }, (_, i) => fn(i, 300 + (i % 2) * 424, 330 + Math.floor(i / 2) * 470));

/* ---------- figuras ---------- */
pieza("gestos tranquilos", "cabeza({ gesto })", () => K.escena(K.pared(),
  ...rejilla((i, x, y) => K.cabeza({ x, y, s: 0.78, gesto: ["neutral", "explica", "contento", "seguro", "piensa", "sorpresa"][i], pelo: ["raya", "largo", "calvo", "rizado", "mono", "media"][i], forma: ["larga", "suave", "redonda", "larga", "suave", "redonda"][i] }))));
pieza("gestos que inquietan", "asustado, terror, siniestro…", () => K.escena(K.pared({ relleno: C.oscuro }),
  ...rejilla((i, x, y) => K.cabeza({ x, y, s: 0.78, gesto: ["cansado", "enfadado", "asustado", "terror", "siniestro", "sonrisa_triste"][i], demacrado: true, barba: i % 2 === 0, sudor: i === 2 ? 2 : 0, lagrimas: i === 5, lunar: true }))), true);
pieza("busto", "persona({ pelo, gafas, corbata })", () => K.escena(K.rincon(),
  K.persona({ x: 300, y: 560, s: 0.95, gesto: "explica", pelo: "largo", forma: "suave", cuello: "redondo", camisa: C.claro }),
  K.persona({ x: 740, y: 820, s: 0.95, gesto: "seguro", pelo: "calvo", forma: "redonda", gafas: true, corbata: true, chaqueta: C.medio, bigote: true })));
pieza("cuerpo: poses", "cuerpo({ pose })", () => K.escena(K.rincon({ y: 1180 }),
  K.cuerpo({ x: 260, suelo: 760, s: 0.42, pose: "explica", gesto: "explica", pelo: "mono", forma: "suave", falda: true, camisa: C.claro }),
  K.cuerpo({ x: 760, suelo: 760, s: 0.42, pose: "senala", gesto: "seguro", pelo: "raya" }),
  K.cuerpo({ x: 260, suelo: 1430, s: 0.42, pose: "celebra", gesto: "contento", pelo: "rizado", camisa: C.tela }),
  K.cuerpo({ x: 760, suelo: 1430, s: 0.42, pose: "duda", gesto: "piensa", pelo: "calvo", forma: "redonda", camisa: C.palido, pantalon: C.medio })));
pieza("cuerpo entero", "cuerpo({ x, suelo, s, pose })", () => K.escena(K.rincon({ y: 1180 }), K.foco(512, -40, 1300, 700, 0.18),
  K.cuerpo({ x: 512, suelo: 1360, s: 0.66, pose: "camina", gesto: "neutral", pelo: "largo", forma: "suave", camisa: C.claro, pantalon: C.oscuro })));
pieza("manos", "mano({ dorso, dedos, manga })", () => K.escena(K.pared(),
  K.mano({ x: 300, y: 560, s: 1.4, rot: 10, dorso: true, espejo: true, manga: C.palido }),
  K.mano({ x: 730, y: 560, s: 1.4, rot: -10, manga: C.medio }),
  K.mano({ x: 512, y: 1150, s: 1.3, rot: 60, dedos: [0, 1, 1, 1], manga: C.claro })));

/* ---------- cosas ---------- */
pieza("cosas de casa", "taza, vaso, relojPared, bombilla", () => K.escena(K.pared(), K.mesa({ y: 1020 }),
  K.relojPared({ x: 290, y: 330, r: 140, hora: 10, min: 10, segundos: 40, acento: true }), K.bombilla({ x: 730, y: 380, s: 1.2, encendida: true }),
  K.taza({ x: 300, y: 920, s: 1.3, vapor: 0.4 }), K.vaso({ x: 720, y: 1020, s: 1.3, nivel: 0.55 })));
pieza("ventana y puerta", "ventana(), puerta()", () => K.escena(K.rincon({ y: 1250 }),
  K.ventana({ x: 90, y: 200, w: 380, h: 520, abierta: 0.5 }), K.puerta({ x: 580, y: 480, w: 330, h: 770, abierta: 0.35 })));
pieza("caja", "caja({ abierta, etiqueta, acento })", () => K.escena(K.pared(), K.suelo(1100),
  K.caja({ x: 330, y: 760, s: 0.9, acento: true }), K.caja({ x: 640, y: 1330, s: 1.15, abierta: 1, etiqueta: false })));
pieza("dinero", "moneda, monedas, billete", () => K.escena(K.pared(),
  K.billete({ x: 512, y: 340, s: 1.6, rot: -6 }), K.monedas({ x: 330, y: 1100, s: 1.2, n: 7 }),
  K.moneda({ x: 720, y: 880, s: 1.3, canto: 0.2, acento: true, signo: K.texto("1", 0, 34, { tam: 96, color: C.acento, borde: C.tinta }) })));
pieza("casa y árbol", "casa({ luz }), arbol()", () => K.escena(K.exterior({ lejos: "colinas", calle: false, horizonte: 1150 }),
  K.arbol({ x: 250, y: 1220, s: 0.85 }), K.casa({ x: 620, y: 1240, s: 1.0, luz: "acento" })));
pieza("engranajes", "engranaje({ r, gira, acento })", () => K.escena(K.pared({ relleno: C.oscuro }),
  K.engranaje({ x: 380, y: 640, r: 230, dientes: 12, gira: 8 }), K.engranaje({ x: 700, y: 980, r: 160, dientes: 9, gira: -12, acento: true })));

/* ---------- pantallas e interfaz ---------- */
pieza("monitor y app", "monitor({ pantalla }) + ventanaApp", () => K.escena(K.pared({ relleno: C.oscuro }), K.luzPantalla(512, 600, 520, 420, 0.25),
  K.monitor({ x: 50, y: 260, w: 924, h: 620, fondo: C.claro, pantalla: (x, y, w, h) =>
    K.ventanaApp(x + 50, y + 40, w - 100, h - 80, { dentro: (ax, ay, aw, ah) => K.renglones(ax + 40, ay + 40, aw - 80, 6, { marcada: 2 }) + K.boton(ax + aw - 270, ay + ah - 100, 220, 70, { acento: true }) }) + K.cursor(x + w - 170, y + h - 120) }),
  K.mesa({ y: 1050 })));
pieza("móvil y aviso", "movil({ pantalla }), aviso, lista", () => K.escena(K.pared({ relleno: C.oscuro }), K.resplandor(512, 760, 420, 0.35),
  K.movil({ x: 512, y: 780, s: 1.6, pantalla: (x, y, w, h) => K.lista(x, y + 160, w, h - 160, { alto: 80, marcada: 2 }) + K.aviso(x + 14, y + 60, w - 28, 1, { acento: true }) })));
pieza("portátil y consola", "portatil(), consola()", () => K.escena(K.pared(), K.mesa({ y: 1000 }),
  K.portatil({ x: 140, y: 560, w: 744, pantalla: (x, y, w, h) => K.consola(x, y, w, h, { n: 7, marcada: 5, t: 0 }) })));
pieza("botones y progreso", "boton, progreso, cursor", () => K.escena(K.pared(),
  K.boton(212, 300, 600, 140, { acento: true, texto: K.texto("Comprar", 512, 394, { tam: 64, color: C.blanco }) }),
  K.boton(212, 540, 600, 140, { pulsado: 1, texto: K.texto("Cancelar", 512, 642, { tam: 64 }) }),
  K.progreso(150, 860, 724, 90, 0.68, { acento: true }), K.progreso(150, 1010, 724, 90, 0.3),
  K.cursor(600, 620, { s: 1.6, pulsa: 0.5 })));

/* ---------- rótulos y marcas ---------- */
pieza("cifra", "cifra(texto, x, y, { acento, sub })", () => K.escena(K.pared({ relleno: C.oscuro }), K.vineta(),
  K.cifra("3.200", 512, 640, { tam: 250, sub: "al año" }), K.cifra("40 %", 512, 1180, { tam: 230, acento: true })));
pieza("rótulos y etiquetas", "rotulo, etiqueta, texto", () => K.escena(K.pared(),
  K.rotulo("Antes", 300, 300, { rot: -4 }), K.rotulo("Después", 700, 420, { acento: true, rot: 3 }),
  K.taza({ x: 560, y: 1060, s: 1.4 }), K.etiqueta("Caliente", 300, 760, 520, 960, { tam: 52 }),
  K.texto("Texto suelto", 512, 1400, { tam: 70, color: C.blanco, borde: C.tinta })));
pieza("flechas y marcas", "flecha, rodea, tacha, tick, cruz", () => K.escena(K.papel(),
  K.flecha(170, 330, 820, 330, { curva: 0.3 }), K.flecha(180, 560, 520, 720, { curva: -0.4, acento: true, punta: "llena" }),
  K.texto("Lo importante", 512, 960, { tam: 64 }), K.rodea(512, 940, 300, 90),
  K.tick(320, 1230, { s: 1.2 }), K.cruz(700, 1230, { s: 1.1 }), K.subraya(220, 800, 1080)));
pieza("gráfica", "barras(x, y, w, h, valores, { marcada })", () => K.escena(K.pared({ relleno: C.oscuro }),
  K.barras(140, 1200, 744, 760, [3, 5, 4, 9], { marcada: 3, cifras: true, rotulos: ["ene", "feb", "mar", "abr"] })));
pieza("pasos", "pasos(puntos, { hecho, activo, dentro })", () => K.escena(K.pared(),
  K.pasos([[260, 360], [760, 560], [300, 900], [740, 1200]], { r: 110, hecho: 2.5, activo: 2,
    dentro: (i, x, y) => K.texto(String(i + 1), x, y + 38, { tam: 110, color: i === 2 ? C.acento : C.tinta }) })));
pieza("lupa", "lupa(x, y, r, { dentro, zoom })", () => {
  const dentro = K.renglones(120, 400, 780, 9, { hueco: 70, alto: 22, marcada: 4 });
  return K.escena(K.papel(), dentro, K.lupa(560, 690, 230, { dentro: K.rect(60, 120, 904, 1300, { relleno: C.palido, grosor: 0 }) + dentro, zoom: 1.8, fondo: C.palido }));
});

/* ---------- fondos y luz ---------- */
pieza("rincón y foco", "rincon(), foco(), sombra()", () => K.escena(K.rincon({ noche: true }), K.foco(512, -40, 1250, 640, 0.3), K.sombra(512, 1250, 220), K.caja({ x: 512, y: 1240, s: 0.8 })));
pieza("exterior", "exterior({ lejos: 'ciudad' })", () => K.escena(K.exterior({ horizonte: 1000 })));
pieza("exterior de noche", "exterior({ noche: true })", () => K.escena(K.exterior({ horizonte: 1000, noche: true, semilla: "b" }), K.vineta(0.6)), true);
pieza("trazo que se dibuja", "{ dibuja: 0..1 } en trazo, flecha…", () => K.escena(K.pared(),
  K.caja({ x: 512, y: 700, s: 1 }),
  K.trazo(K.redondoD(220, 900, 584, 300, 40), { relleno: C.palido, grosor: 4.4, dibuja: 0.6 }),
  K.flecha(200, 1380, 820, 1380, { dibuja: 0.7, acento: true })));
pieza("goteo y gotas", "goteo: true, gota()", () =>
  K.escena(K.pared(), K.gota(380, 700, 3), K.gota(640, 900, 2.2), K.gota(512, 1150, 1.4)), true);

const D = 1;
export const SHOTS = P.map((p, i) => ({ start: i * D, end: (i + 1) * D, nombre: p.nombre, texto: p.texto, dibujo: p.dibujo,
  camara: K.acerca([512, 768], 1, 1), goteo: p.goteo }));
export const DURATION = P.length * D;
