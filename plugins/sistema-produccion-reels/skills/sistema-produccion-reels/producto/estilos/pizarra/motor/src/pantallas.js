// Pantallas e interfaz en tiza: un móvil, un portátil, una ventana de programa, el cursor, un botón y una barra de
// progreso. En la pizarra una pantalla no brilla: es un rectángulo de tiza con su contenido escrito dentro. Lo que
// pasa en la pantalla (un mensaje que llega, un botón que se pulsa) se escribe dentro de ella con la tiza azul o con
// el acento, nunca con un degradado.
//
//   movil(x, y, alto, o)            o.pantalla(x, y, w, h): lo que se escribe dentro (con las piezas de siempre)
//   portatil(x, y, ancho, o)        (x, y) es el centro de la pantalla; o.pantalla igual
//   ventana(x, y, w, h, o)          o.titulo, o.lineas (textos o números: un número es una raya de ese largo 0..1),
//                                   o.boton (texto), o.tipo: 'app' | 'consola' (con «>» delante de cada línea)
//   cursor(x, y, s, o)              la flecha del ratón (la punta en x, y); o.clic: 0..1 dibuja las ondas del clic
//   boton("texto", x, y, o)         un botón redondeado con su texto; o.pulsado: rayado de acento
//   progreso(x, y, w, k, o)         una barra que se llena hasta k (0..1) con rayado
import { rect, recta, quebrada, lazo, clamp } from "./base.js";
import { escribe, grosor } from "./tiza.js";
import { rotulo, medida } from "./texto.js";
import { chispa } from "./signos.js";

const pantallaDentro = (o, x, y, w, h) => { if (o.pantalla && (o.p ?? 1) >= 0.6) o.pantalla(x, y, w, h); };

export function movil(x, y, alto = 600, o = {}) {
  const h = alto, w = alto * 0.5, x0 = x - w / 2, y0 = y - h / 2, c = o.col, ww = grosor(alto, 0.012);
  const L = [{ P: rect(x0, y0, w, h, w * 0.14), col: c, w: ww }, { P: recta([x - w * 0.12, y0 + h * 0.045], [x + w * 0.12, y0 + h * 0.045], 0), col: c, w: ww * 1.1 }, { P: rect(x0 + w * 0.07, y0 + h * 0.09, w * 0.86, h * 0.8, 6, 0.02), col: c, w: ww * 0.6, alfa: 0.6 }];
  escribe(L, clamp((o.p ?? 1) / 0.6), { key: o.key ?? "mov" + x });
  pantallaDentro(o, x0 + w * 0.07, y0 + h * 0.09, w * 0.86, h * 0.8);
  return { x: x0 + w * 0.07, y: y0 + h * 0.09, w: w * 0.86, h: h * 0.8 };
}
export function portatil(x, y, ancho = 700, o = {}) {
  const w = ancho, h = ancho * 0.6, x0 = x - w / 2, y0 = y - h / 2, c = o.col, ww = grosor(ancho, 0.01);
  const L = [{ P: rect(x0, y0, w, h, 14), col: c, w: ww }, { P: rect(x0 + w * 0.05, y0 + h * 0.07, w * 0.9, h * 0.84, 4, 0.02), col: c, w: ww * 0.6, alfa: 0.6 },
    { P: quebrada([x0 - w * 0.02, y0 + h], [x0 - w * 0.12, y0 + h + w * 0.08], [x0 + w * 1.12, y0 + h + w * 0.08], [x0 + w * 1.02, y0 + h]), col: c, w: ww },
    { P: recta([x - w * 0.1, y0 + h + w * 0.05], [x + w * 0.1, y0 + h + w * 0.05], 0), col: c, w: ww * 0.8 }];
  escribe(L, clamp((o.p ?? 1) / 0.6), { key: o.key ?? "port" + x });
  pantallaDentro(o, x0 + w * 0.05, y0 + h * 0.07, w * 0.9, h * 0.84);
}
export function ventana(x, y, w, h, o = {}) {
  const c = o.col, ww = grosor(Math.min(w, h), 0.014) + 1, p = o.p ?? 1, a = clamp(p / 0.4), b = clamp((p - 0.4) / 0.6), barra = Math.max(54, h * 0.13);
  const L = [{ P: rect(x, y, w, h, 12), col: c, w: ww }, { P: recta([x, y + barra], [x + w, y + barra], 0.003), col: c, w: ww * 0.8 }, { puntos: [[x + 30, y + barra / 2], [x + 60, y + barra / 2], [x + 90, y + barra / 2]], col: c, r: 7 }];
  escribe(L, a, { key: o.key ?? "ven" + x + y });
  const tam = o.tam ?? Math.min(56, h * 0.11);
  if (o.titulo) rotulo(o.titulo, x + 120, y + barra / 2 + tam * 0.26, tam * 0.7, { p: clamp(b * 3), alfa: 0.85 });
  const lineas = o.lineas || [0.7, 0.5, 0.8], salto = tam * 1.45, n = lineas.length;
  lineas.forEach((l, i) => {
    const k = clamp(b * (n + 1) - i - 0.5), yy = y + barra + tam * 1.2 + i * salto;
    if (yy > y + h - 20) return;
    const pre = o.tipo === "consola" ? "> " : "";
    if (typeof l === "number") escribe([{ P: recta([x + 34, yy - tam * 0.3], [x + 34 + (w - 68) * l, yy - tam * 0.3], 0.004), col: o.colLineas || c, w: ww * 1.6, alfa: 0.75 }], k, { key: "vl" + i + x });
    else rotulo(pre + l, x + 34, yy, tam, { p: k, col: i === n - 1 && o.ultima ? o.ultima : o.colLineas });
  });
  if (o.boton) boton(o.boton, x + w - 40 - medida(o.boton, tam * 0.8) / 2 - 30, y + h - tam * 1.0, { p: clamp(b * (n + 1) - n), tam: tam * 0.8, pulsado: o.pulsado });
}
export function cursor(x, y, s = 90, o = {}) {
  const k = s / 90, c = o.col;
  const P = quebrada([x, y], [x, y + 72 * k], [x + 19 * k, y + 55 * k], [x + 33 * k, y + 86 * k], [x + 45 * k, y + 80 * k], [x + 31 * k, y + 50 * k], [x + 55 * k, y + 50 * k], [x, y]);
  escribe([{ P, col: c, w: o.w ?? 6 }, { relleno: P.slice(0, -1), col: c || "blanca", sep: 9, alfa: 0.6 }], o.p ?? 1, { key: o.key ?? "cur" + x });
  if (o.clic) chispa(x, y, 32 * k, { n: 5, a0: -Math.PI, abre: Math.PI * 0.9, p: o.clic, col: o.colClic || "amarilla", key: "clic" + x });
}
export function boton(texto, x, y, o = {}) {
  const tam = o.tam ?? 50, w = medida(texto, tam) + tam * 1.2, h = tam * 1.5, p = o.p ?? 1;
  const L = [{ P: rect(x - w / 2, y - h / 2, w, h, h * 0.45), col: o.col, w: grosor(tam, 0.08) }];
  if (o.pulsado) L.push({ relleno: [[x - w / 2 + 8, y - h / 2 + 6], [x + w / 2 - 8, y - h / 2 + 6], [x + w / 2 - 8, y + h / 2 - 6], [x - w / 2 + 8, y + h / 2 - 6]], col: o.pulsado === true ? "amarilla" : o.pulsado, sep: 11, alfa: 0.55 });
  escribe(L, clamp(p / 0.5), { key: o.key ?? "bot" + texto });
  rotulo(texto, x, y + tam * 0.36, tam, { align: "center", p: clamp((p - 0.5) / 0.5) });
}
export function progreso(x, y, w, k, o = {}) {
  const h = o.alto ?? 56, p = o.p ?? 1;
  escribe([{ P: rect(x, y, w, h, h / 2), col: o.col, w: 6 }], clamp(p / 0.5), { key: o.key ?? "pro" + x });
  if (p > 0.5 && k > 0) escribe([{ relleno: [[x + 8, y + 8], [x + 8 + (w - 16) * k, y + 8], [x + 8 + (w - 16) * k, y + h - 8], [x + 8, y + h - 8]], col: o.relleno || "amarilla", sep: 10, ang: -1.1 }], clamp((p - 0.5) / 0.5), { key: (o.key ?? "pro") + "r" + Math.round(k * 20) });
}

export const MUESTRAS = [
  ["movil (con lo de dentro)", () => movil(330, 500, 640, { pantalla: (x, y, w, h) => { rotulo("12:30", x + w / 2, y + 110, 70, { align: "center" }); ventana(x + 18, y + 170, w - 36, 220, { lineas: ["HOLA", 0.6], tam: 40, key: "vm" }); } }), ],
  ["portatil · cursor (clic)", () => { portatil(450, 430, 640, { pantalla: (x, y, w, h) => { boton("ENVIAR", x + w / 2, y + h / 2, { tam: 56, pulsado: true }); } }); cursor(530, 470, 110, { clic: 1 }); }],
  ["ventana (app)", () => ventana(70, 230, 760, 560, { titulo: "PEDIDOS", lineas: ["3 NUEVOS", "2 ENVIADOS", 0.6], boton: "VER", tam: 56 })],
  ["ventana (consola) · progreso", () => { ventana(70, 200, 760, 420, { tipo: "consola", titulo: "CONSOLA", lineas: ["INSTALAR", "HECHO"], ultima: "amarilla", tam: 54 }); progreso(110, 720, 680, 0.62); }],
];
void lazo;
