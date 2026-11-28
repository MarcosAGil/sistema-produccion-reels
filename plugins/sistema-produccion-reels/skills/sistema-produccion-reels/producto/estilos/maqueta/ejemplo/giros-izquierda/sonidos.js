// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
// Los momentos salen de la voz (v.t) y de lo que dice video/escena/src/shots.js: si cambias un plano, cambia aquí su
// sonido. Lo que no sale de una palabra está calculado de los planos y dicho al lado.
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f = (n) => v.frase(n);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// el segundo en que una curva easeInOut de a a b llega a la fracción u (para las flechas de la ruta del programa)
const cuando = (a, b, u) => { let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (easeInOut(m) < u) lo = m; else hi = m; } return a + (b - a) * lo; };

// ---- 01 · el cruce (el gancho): la furgoneta sube, tacha la izquierda y da la vuelta por la derecha
pon("aire", 0, { ancla: "empieza", db: -13, vel: 0.6, que: "la furgoneta sube hacia el cruce" });
pon("aire", 1.45, { db: -17, vel: 1.2, que: "pasa un coche de frente" });
pon("clic", v.t("izquierda") + 0.08, { db: -8, que: "se tacha «Gira a la izquierda»" });
pon("clic", v.t("izquierda") + 0.8, { db: -14, vel: 1.15, que: "sale «Gira a la derecha»" });
// acelera en 2,9 s y gira en 3,55, 3,95 y 4,34 s (shots.js: d01 y trDer.giros); la cámara sube
pon("aire", 2.95, { ancla: "empieza", db: -12, vel: 0.55, que: "acelera y la cámara sube" });
[3.55, 3.95, 4.34].forEach((t, k) => pon("aire", t, { db: -16 - k, vel: 1.3 + 0.1 * k, que: "gira a la derecha" }));
pon("golpe", 5.39, { db: -12, que: "cae la chincheta de la casa (llega01)" });
pon("clic", v.t("larga") - 0.3, { db: -15, que: "las dos rutas, con su nombre" });

// ---- 02 · el barrio: sube, caen las paradas, las rutas, la del programa y baja en picado
pon("aire", f(3).inicio + 0.1, { ancla: "empieza", db: -15, vel: 0.5, que: "la cámara sube sobre el barrio" });
// las chinchetas caen cada vez más deprisa (shots.js: caen, de 6,36 a 10,41 s, más 0,3 hasta el suelo): los tics que
// más se ven, nunca dos en menos de 0,12 s
{
  const a = f(3).inicio + 0.15, b = v.t("paquetes") + 0.2;
  let ultimo = -1, k = 0;
  for (let n = 0; n < 150; n++) {
    const t = a + (b - a) * Math.sqrt(n / 150) + 0.3;
    if (t - ultimo < 0.12) continue;
    pon("tic", t, { db: k % 2 ? -17 : -15, vel: k % 3 === 0 ? 1.1 : 0.95, lp: 6000, que: k ? undefined : "caen las paradas" });
    ultimo = t; k++;
  }
}
pon("clic", v.t("125") - 0.05, { db: -10, que: "la cifra «125 a 175»" });
// las rutas de colores se dibujan cada vez más deprisa (shots.js: maraña, de f(4).inicio + 0,1 a «Tierra» - 1)
{
  const a = f(4).inicio + 0.1, b = v.t("tierra") - 1.0;
  [0, 0.15, 0.3, 0.45, 0.58, 0.7, 0.8, 0.9, 1].forEach((u, k) => pon("aire", a + (b - a) * u, { db: -17 - (k % 2) * 2, vel: 1.2 + 0.08 * (k % 3), que: k ? undefined : "las rutas se amontonan" }));
}
pon("aire", v.t("tierra") - 0.2, { ancla: "empieza", db: -15, vel: 0.5, que: "la maraña llena la ciudad" });
pon("aire", 17.3, { ancla: "empieza", db: -17, vel: 0.5, que: "la cámara gira despacio sobre la maraña" });
pon("aire", v.t("programa") + 0.1, { db: -11, vel: 0.8, reves: true, que: "la maraña se borra" });
// las flechas verdes, cuando la punta pasa por cada giro (fracciones de la ruta del programa, de trProg.giros)
{
  const giros = [0.041, 0.081, 0.092, 0.145, 0.199, 0.21, 0.221, 0.374, 0.386, 0.397, 0.507, 0.518, 0.529, 0.569, 0.665, 0.676, 0.687, 0.855, 0.866, 0.877, 0.959];
  let ultimo = -1, k = 0;
  for (const u of giros) {
    const t = cuando(v.t("programa"), v.t("izquierda", 2) - 0.1, u) + 0.1;
    if (t - ultimo < 0.12) continue;
    pon("clic", t, { db: k % 2 ? -16 : -14, vel: 1.1 + 0.05 * (k % 3), que: k ? undefined : "una flecha verde en cada giro" });
    ultimo = t; k++;
  }
}
pon("clic", v.t("izquierda", 2) + 0.05, { db: -9, que: "se tacha «Gira a la izquierda»" });
pon("empujon", 21.9, { db: -9, que: "la cámara baja en picado a la calle (barrio: 20,3 a 21,95)" });

// ---- 03 · a ras de calle: la que espera y la que sigue
pon("golpe", v.t("parado") - 0.02, { db: -16, vel: 1.1, que: "la furgoneta se para en el cruce" });
pon("clic", v.t("parado") + 0.05, { db: -13, que: "«Esperando»" });
pon("aire", v.t("motor") - 0.1, { ancla: "empieza", db: -16, vel: 0.5, lp: 5000, que: "el humo del tubo de escape" });
// el tráfico de frente pasa sin hueco junto a la cámara
[22.4, 24.3, 25.2, 26.9, 27.9].forEach((t, k) => pon("aire", t, { db: -17 - (k % 2) * 2, vel: 1.15 + 0.1 * (k % 2), que: k ? undefined : "pasa un coche de frente" }));
pon("clic", v.t("derecha") - 0.05, { db: -12, que: "«Gira a la derecha»" });
pon("aire", v.t("sigues") - 0.3, { ancla: "empieza", db: -12, vel: 0.8, que: "la otra gira sin parar y se va" });
pon("clic", v.t("sigues") + 0.02, { db: -13, vel: 1.1, que: "«Sin esperar»" });

// ---- 04 · el país: las rutas y las cifras
pon("aire", f(8).inicio + 0.12, { ancla: "empieza", db: -14, vel: 0.6, que: "las rutas se dibujan por el país" });
pon("clic", f(8).inicio + 0.35, { db: -16, que: "«Según UPS, en un año»" });
pon("aire", 31.2, { db: -17, vel: 0.9, que: "las furgonetas por las carreteras" });
pon("clic", v.t("46") - 0.05, { db: -9, que: "«46 millones de kilómetros»" });
pon("aire", 34.2, { ancla: "empieza", db: -17, vel: 0.5, que: "la cámara se aleja" });
pon("clic", v.t("11") - 0.05, { db: -9, vel: 0.92, que: "«11 millones de litros»" });
pon("aire", 36.6, { ancla: "empieza", db: -17, vel: 0.5 });

// ---- 05 · las piscinas se llenan una detrás de otra (shots.js: t0 = «Más» + 0,15 + k · 0,38)
for (let k = 0; k < 5; k++) pon("sube", f(9).inicio + 0.15 + k * 0.38, { ancla: "empieza", db: k === 4 ? -12 : -14, vel: 0.9 + 0.06 * k, que: k ? undefined : "se llena de combustible" });

// ---- 06 · el remate y el lazo con el principio
pon("aire", f(10).inicio + 0.12, { ancla: "empieza", db: -15, vel: 0.6, que: "la furgoneta coge la ruta azul" });
// gira a la derecha tres veces: en f(10).inicio + 1,14, 1,55 y 1,96 s (shots.js: d06 y trDer.giros)
[1.14, 1.55, 1.96].forEach((d, k) => pon("aire", f(10).inicio + d, { db: -16 - k, vel: 1.3 + 0.1 * k, que: k ? undefined : "gira a la derecha" }));
pon("golpe", v.t("barato") - 0.02, { db: -10, que: "cae la chincheta: entregado" });
pon("clic", v.t("barato") + 0.1, { db: -12, que: "«Entregado»" });
pon("aire", f(11).inicio, { ancla: "empieza", db: -13, vel: 0.55, que: "la cámara baja detrás de la otra furgoneta" });
pon("clic", v.t("atajo") - 0.65, { db: -14, que: "«Gira a la izquierda» otra vez" });
pon("clic", v.t("atajo") + 0.05, { db: -8, que: "se tacha otra vez" });

export default e;

// la música: punteo juguetón en mayor por debajo de todo, con un colchón de cuerda en la espera del cruce
export const musica = [
  { tipo: "jugueton", desde: 0, hasta: f(6).inicio, tono: "mayor" },
  { tipo: "intriga", desde: f(6).inicio, hasta: f(8).inicio },
  { tipo: "jugueton", desde: f(8).inicio, hasta: v.duracion, tono: "mayor", campanas: true },
  { tipo: "brillo", desde: v.t("barato") },
];
export const nivelMusica = -16;
