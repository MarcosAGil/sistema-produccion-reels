// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md), y la música de
// fondo. Los momentos salen de los planos (lo que exportan) y de la voz.
import { v } from "#voz";
import { caidas } from "./video/planos/01-camino.js";
import { llegaNuevo, Tlineas, destello } from "./video/planos/02-conversaciones.js";
import { momentos as m3, llegadas } from "./video/planos/03-cuenta.js";
import { momentos as m4 } from "./video/planos/04-aprender.js";
import { momentos as m5 } from "./video/planos/05-libro.js";
import { momentos as m6 } from "./video/planos/06-pizzas.js";
import { momentos as m7, LLEGADAS } from "./video/planos/07-final.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f1 = v.frase(1), f2 = v.frase(2), f3 = v.frase(3), f6 = v.frase(6), f7 = v.frase(7);

// 01 camino: corremos detrás de tres; llueven puntos; la meta, lejísimos; la bola resbala hacia atrás
pon("aire", 0, { ancla: "empieza", db: -13, vel: 0.7, que: "corremos detrás del equipo" });
caidas.forEach((c, q) => { if (q % 2 === 0) pon("golpe", c + 0.07, { db: -15 + (q % 4 ? 1 : 0), vel: 1.05 + 0.04 * q, que: q ? "" : "llueven puntos sobre el equipo" }); });
pon("aire", f1.t("tarde") - 0.35, { ancla: "empieza", db: -14, vel: 0.6, que: "la cámara sube y ve la meta" });
pon("clic", f1.t("tarde") + 0.05, { db: -14, que: "aparece la meta" });
pon("desliza", f1.t("lo") - 0.05, { ancla: "empieza", db: -13, vel: 0.75, que: "la bola resbala hacia atrás" });
// 02 conversaciones: la cámara baja; cae el nuevo; un pasito; salen quince líneas coral
pon("aire", f2.inicio + 0.1, { ancla: "empieza", db: -16, vel: 0.6, que: "la cámara baja hasta la bola" });
pon("golpe", llegaNuevo, { db: -11, que: "cae el nuevo" });
pon("toque", f2.t("trabajo") + 0.1, { db: -16, vel: 0.9, que: "la bola avanza un pasito" });
pon("aire", Tlineas, { ancla: "empieza", db: -12, vel: 1.3, que: "salen las líneas coral del nuevo" });
pon("cristal", destello, { db: -13, que: "la bola se enciende" });
// 03 cuenta: cada línea, cada persona que llega, la cifra que corre, la fila que crece y la curva que se dispara
pon("clic", m3.Tdos + 0.3, { db: -15, vel: 0.95, que: "las dos personas" });
pon("clic", m3.Tconv + 0.1, { db: -13, que: "la primera conversación" });
llegadas.forEach((t, q) => { if (q < 3 || q % 2 === 1) pon("toque", t + 0.35, { db: -16, vel: 0.95 + 0.05 * q, que: q ? "" : "llega una persona" }); });
pon("clic", m3.Ttres2 + 0.1, { db: -14, vel: 1.05, que: "el triángulo" });
pon("clic", m3.Tdiez + 0.05, { db: -14, vel: 1.1, que: "la estrella de cinco" });
for (let q = 0; q < 4; q++) pon("tic", m3.Tson + q * ((m3.T45 + 0.3 - m3.Tson) / 4), { db: -16 + (q % 2), vel: 0.9 + 0.05 * q, que: q ? "" : "la cifra corre de 10 a 45" });
pon("cristal", m3.T45 + 0.15, { db: -12, que: "las 45 se encienden" });
pon("aire", m3.Tequipo - 0.05, { ancla: "empieza", db: -15, vel: 0.7, que: "bajan a la fila" });
for (let t = m3.Tcrece + 0.2, q = 0; t < m3.Tpero - 0.05; t += 0.13, q++) pon("tic", t, { db: -17 + (q % 2), vel: 0.9 + 0.03 * (q % 5), lp: 6000, que: q ? "" : "llegan personas de una en una" });
pon("sube", m3.Tconvs - 0.1, { ancla: "empieza", db: -11, que: "la curva se dispara" });
pon("clic", m3.Tdisp + 0.15, { db: -13, vel: 0.9, que: "1.225" });
// 04 aprender: avanzan; cae el hueco; uno frena y vuelve; la línea que los une; se llena
pon("desliza", f6.inicio + 0.05, { ancla: "empieza", db: -18, vel: 0.6, que: "los dos avanzan" });
pon("hueco", m4.llegaN, { db: -13, vel: 1.1, que: "cae el nuevo, hueco" });
pon("clic", m4.parada, { db: -14, vel: 0.9, que: "uno se para" });
pon("aire", m4.parada + 0.05, { ancla: "empieza", db: -16, vel: 0.7, que: "vuelve hasta el nuevo" });
pon("clic", m4.une + 0.05, { db: -15, vel: 1.1, que: "la línea los une" });
pon("sube", m4.Tense, { ancla: "empieza", db: -15, vel: 0.8, que: "el nuevo se llena" });
// 05 libro: se abre, pasan hojas, 1975, sube el jefe y se enreda su proyecto
pon("papel", m5.Tley + 0.05, { db: -12, que: "el libro se abre" });
for (let q = 1; q <= 3; q++) pon("papel", m5.Tley + ((m5.T1975 + 0.2 - m5.Tley) * (q - 0.5)) / 3, { db: -16, vel: 1.2 + 0.08 * q, lp: 7000, que: q > 1 ? "" : "pasan hojas" });
pon("clic", m5.T1975 + 0.05, { db: -13, que: "1975" });
pon("sube", f7.t("un") - 0.1, { ancla: "empieza", db: -13, que: "sube el jefe" });
pon("aire", m5.Tjefe + 0.1, { ancla: "empieza", db: -15, vel: 0.55, que: "se enreda su proyecto" });
pon("aprieta", m5.Tibm, { db: -15, que: "el ovillo se aprieta" });
// 06 pizzas: las líneas de la mesa; se cortan las pizzas; las porciones salen
pon("clic", m6.Tequipo + 0.05, { db: -15, que: "las líneas de la mesa" });
for (let q = 0; q < 4; q++) pon("tic", m6.Tcomer + q * ((m6.Tdos + 0.25 - m6.Tcomer) / 4), { db: -16, vel: 1 + 0.05 * q, lp: 6000, que: q ? "" : "se cortan las pizzas" });
pon("aire", m6.Tpizzas - 0.05, { ancla: "empieza", db: -13, vel: 1.15, que: "las porciones salen" });
// 07 final: la bola empuja; se parte en tres; corren; llegan; la cámara vuelve; llueven puntos otra vez
pon("empujon", m7.Tantes, { db: -11, vel: 0.9, que: "la bola empuja y no avanza" });
pon("enganche", m7.Tpeq + 0.05, { db: -13, que: "se parte en tres equipos" });
pon("aire", LLEGADAS[0] - 0.95, { ancla: "empieza", db: -12, vel: 0.65, que: "corren hacia la meta" });
LLEGADAS.forEach((t, q) => pon("clic", t, { db: -13 - q, vel: 1 + 0.1 * q, que: q ? "" : "llegan a la meta" }));
pon("aire", m7.Tamigo, { ancla: "empieza", db: -15, vel: 0.55, que: "la cámara vuelve detrás de un equipo nuevo" });
m7.lluvia.forEach((t, q) => { if (q % 2 === 0) pon("golpe", t + 0.08, { db: -14 + (q ? 1 : 0), vel: 1.05 + 0.05 * q, que: q ? "" : "llueven puntos otra vez" }); });

export default e;

// pasos sigilosos mientras el problema crece; en la meta, un brillo
export const musica = [
  { tipo: "intriga", desde: 0, hasta: v.frase(9).inicio },
  { tipo: "brillo", desde: LLEGADAS[2] - 0.05 },
];
export const nivelMusica = -16;
