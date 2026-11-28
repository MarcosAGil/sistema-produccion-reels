// «Entre dos personas hay una conversación. Entre tres, tres. Entre cinco, diez. Con diez personas, ya son 45. El
// equipo crece de uno en uno, pero las conversaciones se disparan.»
// Otro sitio: la cuenta, de frente. Se entra con un corte en «Entre». Un solo plano: las personas que se unen por la
// cabeza se convierten en la gráfica delante de la cámara, sin corte.
// - «dos personas»: dos personas de línea, grandes; en «conversación» una línea une sus cabezas y sale «1».
// - «tres»: llega la tercera desde arriba; en el segundo «tres» se dibujan sus dos líneas: triángulo, «3».
// - «cinco»: llegan dos más; en «diez» se dibujan sus siete líneas: la estrella de cinco, «10». La cámara se aleja con
//   cada una.
// - «Con diez personas»: llegan cinco más hasta un anillo de diez; en «son 45» se dibujan las 35 que faltan y la cifra
//   corre de 10 a 45. Todas se encienden en coral.
// - «El equipo crece»: las diez se convierten en puntos y bajan a una fila sobre el eje; siguen llegando puntos de uno
//   en uno hasta 50: la línea gris de las personas, casi plana.
// - «pero las conversaciones se disparan»: la curva coral sale del origen y se dispara hacia arriba (a la misma escala:
//   50 personas, 1.225 conversaciones); la cámara sube con ella y la cifra corre hasta 1.225.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { v } from "#voz";
import { CORAL, T } from "../mundo.js";

export const desde = "entre";

const { suave: su, tramo: tr, entra, pulso } = k;
const f3 = v.frase(3), f4 = v.frase(4), f5 = v.frase(5);
const Tconv = f3.t("conversacion"), Ttres = f3.t("tres"), Ttres2 = f3.t("tres", 2), Tcinco = f3.t("cinco"), Tdiez = f3.t("diez");
const Tdiez2 = f4.t("diez"), Tson = f4.t("son"), T45 = f4.t("45");
const Tequipo = f5.t("equipo"), Tcrece = f5.t("crece"), Tuno2 = f5.t("uno", 2), Tpero = f5.t("pero"), Tconvs = f5.t("conversaciones"), Tdisp = f5.t("disparan");

// ---------------------------------------------------------------- las personas en el anillo
const CX = 540, CY = 1090, ALTO = 210, CABEZA = ALTO * 0.59;
const ANG = [126, 54, -90, -18, 198, -54, 18, 90, 162, 234].map((a) => (a * Math.PI) / 180);
// el radio del anillo según cuántas hay: 2 → una al lado de otra, 3, 5 y 10
const radio = k.claves([[f3.inicio, 250], [Ttres - 0.1, 250], [Ttres + 0.35, 270], [Tcinco - 0.1, 270], [Tcinco + 0.4, 320], [Tdiez2 - 0.1, 320], [Tdiez2 + 0.5, 420]]);
// cuándo llega cada una
const LLEGA = [-9, -9, Ttres - 0.05, Tcinco - 0.05, Tcinco + 0.08, ...[0, 1, 2, 3, 4].map((q) => Tdiez2 - 0.05 + q * 0.09)];
// las dos primeras se terminan de dibujar en «dos»
const Tdos = f3.t("dos"), dibujo = (t) => 0.3 + 0.7 * entra(tr(t, f3.inicio - 0.04, Tdos + 0.3));
// dos personas al lado (las dos primeras, a la misma altura) → el anillo
const dosAlLado = (t) => 1 - su(tr(t, Ttres - 0.1, Ttres + 0.35));
function cabeza(i, t) {
  const r = radio(t), a = ANG[i];
  let x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r;
  if (i < 2) { const d = dosAlLado(t); x = k.mez(x, CX + (i ? 210 : -210), d); y = k.mez(y, CY, d); }
  const u = entra(tr(t, LLEGA[i], LLEGA[i] + 0.4));
  return [x + Math.cos(a) * 700 * (1 - u), y + Math.sin(a) * 700 * (1 - u) - 300 * (1 - u)];
}
// cuándo se dibuja cada línea: la 0-1 en «conversación»; las de la 2 en el segundo «tres»; las de la 3 y la 4 en «diez»;
// las 35 que faltan, de «son» a «45»
const PARES = l.pares(10);
const DIBUJA = PARES.map(([a, b], i) => (b === 1 ? Tconv - 0.05 : b === 2 ? Ttres2 - 0.05 + a * 0.08 : b <= 4 ? Tdiez - 0.12 + (i - 3) * 0.05 : Tson - 0.05 + (i - 10) * 0.014));
const cuantas = (t) => DIBUJA.filter((d) => t >= d + 0.15).length;
// la cifra: 1, 3, 10, y de 10 a 45
const cuenta = (t) => (t < Tson ? [0, 1, 1, 3, 3, 3, 3, 10, 10, 10, 10][Math.min(10, cuantas(t))] ?? 10 : Math.round(10 + 35 * su(tr(t, Tson, T45 + 0.3))));

// ---------------------------------------------------------------- la gráfica
const OX = 150, OY = 1420, PX = 15.6, PY = 0.816; // 50 personas a lo ancho; 1.225 conversaciones = 1.000 px
const aFila = (t) => su(tr(t, Tequipo - 0.05, Tcrece + 0.2));
const personas = (t) => 10 + 40 * tr(t, Tcrece + 0.1, Tpero);             // de uno en uno, hasta 50
const curva = (t) => su(tr(t, Tconvs - 0.1, Tdisp + 0.15)) * 0.8 + 0.2 * tr(t, Tconvs - 0.1, Tdisp + 0.15) ;
const conv = (n) => (n * (n - 1)) / 2;

// ---------------------------------------------------------------- la cámara
// mientras crece la fila, la cámara va pegada a su punta; en «conversaciones» se aleja y sube con la curva
const vx = k.claves([[f3.inicio, 540], [Tequipo, 540], [Tcrece + 0.1, 330], [Tpero, 760], [Tconvs + 0.1, 700], [Tdisp + 0.2, 560]]);
const vy = k.claves([[f3.inicio, 1090], [Ttres - 0.1, 1090], [Tcinco - 0.1, 1060], [Tequipo - 0.05, 1060], [Tcrece + 0.1, 1330], [Tpero, 1360], [Tconvs + 0.1, 1240], [Tdisp + 0.2, 930]]);
const vz = k.claves([[f3.inicio, 1.62], [Ttres - 0.1, 1.52], [Ttres + 0.4, 1.24], [Tcinco - 0.1, 1.2], [Tcinco + 0.5, 0.99], [Tdiez2 - 0.1, 0.96], [Tdiez2 + 0.6, 0.84], [T45 + 0.4, 0.82], [Tequipo, 0.82], [Tcrece + 0.1, 1.55], [Tpero, 1.55], [Tconvs + 0.1, 1.15], [Tdisp + 0.2, 0.95]]);
const vista = (t) => ({ x: vx(t), y: vy(t), zoom: vz(t) });

export function dibuja(g, t) {
  const destello = pulso(t, T45 + 0.15, 0.25), dispara = pulso(t, Tdisp + 0.1, 0.3);
  l.fondo(g, { luz: { y: 1000, al: 0.07 }, acento: 0.35 * destello + 0.3 * dispara });
  const V = vista(t), F = aFila(t);
  g.save();
  l.vista(g, V);
  l.rejilla(g, V, { paso: 80, al: 0.12 });
  // las líneas entre cabezas (se van al bajar a la fila)
  if (F < 1) PARES.forEach(([a, b], i) => {
    const u = entra(tr(t, DIBUJA[i], DIBUJA[i] + 0.3));
    if (u <= 0) return;
    const A = cabeza(a, t), B = cabeza(b, t), nueva = 1 - tr(t, DIBUJA[i] + 0.3, DIBUJA[i] + 1.2);
    const al = Math.pow(1 - F, 3);
    l.linea(g, A[0], A[1], B[0], B[1], u, { ancho: 2.4, color: l.mezRgb(T.linea, CORAL, Math.max(nueva, destello)), al: al * (0.85 + 0.15 * nueva), brillo: 1 + destello });
    // por cada conversación va y viene un mensaje
    if (u >= 1 && al > 0.05) { const s0 = (t * 0.55 + i * 0.37) % 1, q = 1 - Math.abs(2 * s0 - 1); l.punto(g, A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, 5, { al: al * tr(t, DIBUJA[i] + 0.3, DIBUJA[i] + 0.6), color: CORAL, halo: 0.6 }); }
  });
  // las personas: de persona a punto, y del anillo a la fila del eje
  for (let i = 0; i < 10; i++) {
    if (t < LLEGA[i]) continue;
    const H = cabeza(i, t), resp = 6 * Math.sin(t * 2.2 + i * 1.3) * (1 - F), fila = [OX + PX * (i + 1), OY - PY * (i + 1)], P = k.mezV([...H, 0], [...fila, 0], F);
    const al = tr(t, LLEGA[i], LLEGA[i] + 0.2);
    if (F < 0.6) l.persona(g, P[0], P[1] + CABEZA * (1 - F), ALTO * (1 - 0.5 * F), i < 2 ? dibujo(t) : 1, { al: al * (1 - F / 0.6) });
    if (F > 0) l.punto(g, P[0], P[1], k.mez(ALTO * 0.17, 10, F), { al: Math.min(1, F * 2) });
  }
  // la gráfica: los ejes, la fila de personas (gris, casi plana) y la curva de las conversaciones (coral)
  if (F > 0) {
    const ejes = su(tr(t, Tequipo, Tcrece + 0.3));
    l.trazo(g, [[OX, OY - 1060], [OX, OY], [OX + 820, OY]], ejes, { ancho: 1.6, color: T.tenue, brillo: 0.3 });
    const n = personas(t);
    for (let q = 11; q <= Math.floor(n); q++) {
      const tq = Tcrece + 0.1 + ((q - 10) / 40) * (Tpero - Tcrece - 0.1);
      l.punto(g, OX + PX * q, OY - PY * q - 40 * (1 - entra(tr(t, tq - 0.12, tq + 0.05))), 10, { al: tr(t, tq - 0.12, tq) });
      l.onda(g, OX + PX * q, OY - PY * q, tr(t, tq, tq + 0.4), 60, { al: 0.5 });
    }
    if (n > 10) l.trazo(g, [[OX, OY], [OX + PX * n, OY - PY * n]], 1, { ancho: 2, color: T.tenue, brillo: 0.4 });
    const c = curva(t);
    if (c > 0) {
      const pts = [];
      for (let q = 0; q <= 100; q++) { const m = (q / 100) * 50; pts.push([OX + PX * m, OY - PY * conv(Math.max(1, m))]); }
      const p = l.trazo(g, pts, c, { ancho: 3.6, color: CORAL, cabeza: 12, brillo: 1.3 + dispara });
      if (c >= 1) l.punto(g, OX + PX * 50, OY - PY * conv(50), 12, { color: CORAL });
      if (p && c > 0.98) l.onda(g, OX + PX * 50, OY - PY * conv(50), tr(t, Tdisp + 0.15, Tdisp + 0.85), 240, { color: CORAL });
    }
  }
  g.restore();
  // la cifra, quieta en pantalla: las conversaciones que hay
  const alC = su(tr(t, Tconv, Tconv + 0.25)) * (1 - su(tr(t, Tequipo - 0.1, Tequipo + 0.25)));
  l.cifra(g, cuenta(t), 540, 600, { tam: 170, al: alC, color: t > Tson ? l.mezRgb(T.linea, CORAL, 0.5 + 0.5 * destello) : T.linea });
  // en la gráfica: cuántas personas (blanco) y cuántas conversaciones (coral), una debajo de otra
  const alP = su(tr(t, Tcrece - 0.1, Tcrece + 0.2)), c = curva(t), alD = su(tr(t, Tconvs - 0.15, Tconvs + 0.15));
  if (alP > 0) { l.cifra(g, Math.floor(personas(t)), 340, 640, { tam: 150, al: alP }); l.rotulo(g, "personas", 340, 745, { tam: 46, al: alP * 0.85 }); }
  if (alD > 0) { l.cifra(g, Math.round(conv(Math.max(10, 50 * c))), 340, 880, { tam: 150, al: alD, color: CORAL }); l.rotulo(g, "conversaciones", 340, 985, { tam: 46, color: CORAL, al: alD * 0.9 }); }
}

// Para el sonido
export const momentos = { Tdos, Tconv, Ttres, Ttres2, Tcinco, Tdiez, Tdiez2, Tson, T45, Tequipo, Tcrece, Tpero, Tconvs, Tdisp };
export const llegadas = LLEGA.slice(2);
