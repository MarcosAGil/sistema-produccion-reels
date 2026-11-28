// Los efectos de los carritos abandonados. Cada uno va en lo que la imagen hace, en el fotograma en que lo hace: la
// cámara que vuela por la hoja (un aire), lo que cae en ella (las cajas en los carritos, los estudios, los carritos:
// un tic sordo, un papel, un golpe pequeño), lo que se marca (un clic), las barras que crecen (un deslizar o una
// subida), los números que corren (sus tics) y el botón que se aprieta (un toque). Sin huecos largos y nada en un
// corte. Los momentos salen de los propios planos: si cambian, el sonido los sigue.
import { v } from "#voz";
import { momentos as M1 } from "./video/planos/01-carritos.js";
import { momentos as M2 } from "./video/planos/02-estudios.js";
import { momentos as M3 } from "./video/planos/03-motivos.js";
import { momentos as M4 } from "./video/planos/04-ranking.js";
import { momentos as M5 } from "./video/planos/05-formulario.js";
import { momentos as M6 } from "./video/planos/06-ventas.js";
import { momentos as M7 } from "./video/planos/07-pasos.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f = (n) => v.frase(n);
// de una lista de momentos, los que quedan a más de «hueco» s del anterior (para no amontonar choques)
const espacia = (ts, hueco) => { const out = []; for (const t of ts.slice().sort((a, b) => a - b)) if (!out.length || t - out[out.length - 1] >= hueco) out.push(t); return out; };
// un tic cada cuarto del camino de un número que corre de t0 a t1
const corre = (t0, t1, db = -16, que = "") => [0.25, 0.5, 0.75, 1].forEach((d, j) => pon("tic", t0 + (t1 - t0) * d, { db: j === 3 ? db + 2 : db, vel: [1.1, 1.0, 1.15, 0.95][j], que: j ? "" : que }));

// ---------------------------------------------------------------- 1. los diez carritos
pon("aire", 0, { ancla: "empieza", db: -10, vel: 0.75, que: "la cámara vuela rasante entre los carritos" });
espacia(M1.llenaEn.map((t) => t + 0.22), 0.3).forEach((t, i) => pon("tic", t, { db: -15, lp: 6000, vel: [1.0, 0.9, 1.1][i % 3], que: i ? "" : "caen las cajas dentro" }));
pon("aire", f(1).t("carritos") + 0.3, { db: -12, vel: 0.6, que: "sube y se pone de frente" });
espacia(M1.rojos, 0.16).forEach((t, i) => pon("clic", t + 0.04, { db: -13 - (i % 2), vel: [1.0, 0.92, 1.08][i % 3], que: i ? "" : "se ponen rojos, con su cruz" }));
corre(M1.Tsiete, M1.Tpagar - 0.05, -17, "el 70 % cuenta");
pon("clic", M1.pagados[0] + 0.08, { db: -13, vel: 1.2, que: "los tres pagados, su check" });
pon("clic", M1.pagados[2] + 0.08, { db: -14, vel: 1.3 });
pon("desliza", M1.Tpagar + 0.1, { db: -15, vel: 1.2, que: "se subraya el 70 %" });

// ---------------------------------------------------------------- 2. los 50 estudios (después del corte)
pon("golpe", M2.cae, { db: -11, vel: 1.0, que: "el carrito cae en el 70 %" });
espacia(M2.caen, 0.14).forEach((t, i) => pon("papel", t, { db: -17 - (i % 2), vel: [1.2, 1.05, 1.3, 1.1][i % 4], que: i ? "" : "llueven los estudios" }));
pon("aire", M2.funde + 0.1, { db: -12, vel: 0.75, que: "el montón baja a su rango" });
pon("clic", M2.media - 0.05, { db: -12, que: "la raya de la media" });
pon("aire", f(2).fin - 0.15, { db: -12, vel: 0.6, que: "la cámara baja con el hilo" });

// ---------------------------------------------------------------- 3. por qué se van
pon("desliza", M3.tacha + 0.08, { db: -13, vel: 1.1, que: "se tacha «solo miraban»" });
pon("aire", M3.tacha + 0.32, { db: -14, vel: 1.0, que: "el ojo se va" });
espacia(M3.caen, 0.12).forEach((t, i) => pon("golpe", t, { db: -17, vel: [1.25, 1.1, 1.35][i % 3], que: i ? "" : "caen los diez carritos" }));
espacia(M3.rojos, 0.15).forEach((t, i) => pon("clic", t + 0.04, { db: -13, vel: 1.0 + 0.08 * i, que: i ? "" : "cuatro se ponen rojos" }));
pon("aire", M3.junta + 0.15, { db: -13, vel: 0.8, que: "se juntan los cuatro" });
pon("aire", M3.camion - 0.05, { db: -12, vel: 0.7, que: "entra el camión" });
pon("golpe", M3.camion + 0.33, { db: -15, vel: 0.9, que: "y se para" });
pon("papel", M3.ticket + 0.05, { db: -12, que: "sale el ticket" });

// ---------------------------------------------------------------- 4. el ranking
pon("aire", f(3).t("extra") + 0.45, { db: -12, vel: 0.6, que: "baja al ranking" });
M4.barras.forEach((t, i) => {
  pon("desliza", t + 0.15, { db: i ? -14 : -12, vel: [0.9, 1.05, 1.1, 1.15][i], que: i ? "" : "crece cada barra" });
  pon("tic", t + 0.42, { db: -16, vel: 1.1 });
});

// ---------------------------------------------------------------- 5. el formulario
pon("aire", f(4).t("cuenta") + 0.6, { db: -11, vel: 0.6, que: "vuela al formulario y se tumba" });
espacia(M5.salen.map((t) => t + 0.1), 0.125).forEach((t, i) => pon("tic", t, { db: -16 - (i % 2), vel: [1.15, 1.0, 1.25, 1.05][i % 4], que: i ? "" : "salen las casillas" }));
pon("aire", f(5).t("cuando") + 0.05, { db: -12, vel: 0.55, que: "se aleja hasta verla entera" });
espacia(M5.pliegan.map((t) => t + 0.2), 0.12).forEach((t, i) => pon("papel", t, { db: -16, vel: [1.3, 1.15, 1.4][i % 3], que: i ? "" : "se pliegan once casillas" }));
pon("clic", f(5).t("12") + 0.42, { db: -12, que: "queda el 12, en verde" });

// ---------------------------------------------------------------- 6. el botón, ventas y visitas
pon("aire", f(5).t("12") + 0.9, { db: -15, vel: 0.7, que: "se acerca al botón" });
pon("toque", M5.boton, { db: -10, que: "se aprieta «Pagar»" });
pon("clic", M5.boton + 0.25, { db: -12, vel: 1.15, que: "y se pone verde" });
pon("aire", f(6).t("tienda") + 0.35, { db: -11, vel: 0.6, que: "baja a las barras" });
pon("sube", M6.antes + 0.15, { db: -13, vel: 0.95, que: "crecen las de antes" });
pon("sube", M6.despues - 0.05, { db: -13, vel: 1.0, que: "crece la de ventas de después" });
pon("sube", M6.extra + 0.15, { db: -11, vel: 1.2, que: "y sigue en verde, un 35 % más" });
pon("clic", M6.extra + 0.38, { db: -12, que: "sale «+35 %»" });
pon("sube", M6.mismas + 0.05, { db: -14, vel: 0.95, que: "la de visitas, igual" });
pon("clic", M6.mismas + 0.38, { db: -13, vel: 1.1, que: "el «=»" });

// ---------------------------------------------------------------- 7. los pasos
pon("aire", f(7).inicio + 0.35, { db: -11, vel: 0.6, que: "baja a los pasos" });
M7.salen.forEach((t, i) => pon("clic", t + 0.12, { db: -15 - (i % 2), vel: 0.95 + 0.07 * i, que: i ? "" : "salen los cuatro pasos" }));
pon("clic", M7.visitas + 0.1, { db: -12, vel: 1.2, que: "el ojo, check verde" });
pon("desliza", M7.ultimo + 0.1, { db: -12, vel: 0.85, que: "el anillo rojo y el hilo que se rompe" });
pon("aire", M7.ultimo + 0.2, { db: -14, vel: 0.8, que: "la cámara se acerca" });
pon("golpe", M7.ultimo + 0.55, { db: -10, vel: 0.95, que: "cae el 70 %" });

// ---------------------------------------------------------------- 8. la hoja entera y vuelta al principio
pon("aire", f(8).inicio + 0.6, { db: -11, vel: 0.5, que: "se aleja y se tumba: el informe entero" });
pon("aire", f(8).t("tienda") + 0.5, { db: -14, vel: 0.6 });
pon("aire", f(8).t("mira") - 0.1, { db: -11, vel: 0.55, que: "vuela de vuelta a los carritos" });
pon("clic", f(8).fin - 0.12, { db: -13, que: "se para en el principio" });

export default e;
