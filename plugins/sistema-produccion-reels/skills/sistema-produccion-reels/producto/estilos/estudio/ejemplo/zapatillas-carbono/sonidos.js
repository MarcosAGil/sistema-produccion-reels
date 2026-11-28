// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
// Los segundos salen de la voz (v.t) y de lo que tarda cada movimiento en video/escena/src/shots.js: si cambia un
// plano, cambia aquí su sonido.
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f = (n) => v.frase(n);
const inicio = (n) => f(n).inicio - 0.05;   // como en shots.js

// plano 1 (hook): la cámara pasa rápido junto a las peanas y frena en la de color; en «prohibidas», el sello; luego
// las otras se hunden en el suelo
const T1 = v.t("prohibidas"), FIN1 = inicio(2);
pon("aire", 0, { ancla: "empieza", db: -13, vel: 1.25, que: "la cámara pasa rápido junto a la fila" });
pon("desliza", T1 - 0.6, { ancla: "empieza", db: -15, vel: 0.8, que: "la cámara frena en la de color" });
pon("golpe", T1 + 0.02, { db: -11, vel: 1.1, que: "cae el sello PROHIBIDA" });
pon("roca", T1 + 0.4, { ancla: "empieza", db: -17, vel: 0.7, lp: 2500, que: "las otras se hunden en el suelo" });

// plano 2: en «esto» se abre en capas; en «placa» sale la placa; en «dos» vuelven las espumas; en «metida» se juntan
const Testo = f(2).t("esto");
pon("aire", f(2).inicio + 0.25, { ancla: "empieza", db: -20, vel: 0.6, que: "la zapatilla gira" });
pon("aire", f(2).t("pero"), { ancla: "empieza", db: -21, vel: 0.55, que: "la cámara sube mientras gira" });
pon("desliza", Testo - 0.1, { ancla: "empieza", db: -13, vel: 0.9, que: "se abre en sus capas" });
pon("clic", Testo + 0.75, { db: -16, que: "las capas se paran" });
pon("clic", f(3).t("placa") + 0.05, { db: -14, vel: 1.1, que: "la etiqueta de la placa" });
pon("clic", f(3).t("dos") + 0.05, { db: -15, que: "vuelven las espumas con sus etiquetas" });
pon("enganche", f(3).t("metida") + 0.45, { db: -13, que: "las espumas se juntan a la placa" });

// plano 3: la prensa del peso, la suela se aplasta y devuelve; las barras; la placa que sale, el muelle y la palanca
pon("aire", inicio(4) + 0.3, { ancla: "empieza", db: -20, vel: 0.7, que: "la cámara de tres cuartos" });
pon("desliza", f(4).t("aplasta") - 0.1, { ancla: "empieza", db: -17, vel: 0.8, que: "baja la flecha del peso" });
pon("aprieta", f(4).t("pisar") + 0.1, { db: -11, que: "la suela se aplasta" });
pon("sube", f(4).t("devuelve"), { ancla: "empieza", db: -12, que: "sube la flecha de la energía" });
pon("tic", f(4).t("devuelve") + 0.3, { db: -17, que: "salen las barras" });
pon("clic", f(4).t("doble") + 0.05, { db: -12, que: "CASI ×2" });
pon("tic", f(4).t("doble") + 0.5, { db: -18, que: "la barra se para" });
{ const a = f(4).t("otras") - 0.1, b = f(5).inicio - 0.25;
  pon("aprieta", a + 0.05, { db: -15, vel: 1.1, que: "pisa otra vez" });
  pon("aprieta", a + (b - a) / 2 + 0.05, { db: -16, vel: 1.15, que: "y otra" }); }
pon("aire", f(4).t("doble") + 1.2, { ancla: "empieza", db: -20, vel: 0.5, que: "la cámara baja y se acerca" });
pon("desliza", f(5).inicio - 0.15, { ancla: "empieza", db: -18, vel: 1.2, reves: true, que: "se van las barras y las flechas" });
pon("desliza", f(5).t("placa"), { ancla: "empieza", db: -14, vel: 1.1, que: "la placa sale de la suela" });
pon("pelota", f(5).t("muelle") + 0.05, { db: -14, vel: 1.2, que: "el muelle bota" });
pon("toque", f(5).t("es") + 0.05, { db: -12, que: "la equis tacha el muelle" });
pon("enganche", f(5).t("palanca") + 0.05, { db: -12, que: "la placa vuelve a su sitio" });
pon("madera", f(5).t("palanca") + 0.4, { db: -15, vel: 0.8, que: "la zapatilla rueda sobre la puntera" });

// plano 4: las dieciocho zapatillas salen de una en una hasta «corredores»; en «4%», la cifra
const T4 = inicio(6), Tcor = f(6).finDe("corredores");
for (let i = 2; i < 18; i += 2) pon("tic", T4 - 0.1 + (i / 17) * (Tcor - T4 - 0.05), { db: -16 - (i % 4), vel: 0.9 + 0.04 * (i % 3), lp: 7000, que: "sale una zapatilla" });
pon("aire", f(6).t("media") - 0.2, { ancla: "empieza", db: -19, vel: 0.6, que: "se oscurecen" });
pon("clic", f(6).t("4%") - 0.05, { db: -11, que: "entra −4%" });
pon("tic", f(6).t("4%") + 0.15, { db: -17, que: "entra «de energía»" });

// plano 5: la zapatilla corre en su sitio (un paso cada 0,78 s desde el corte); el reloj corre hasta «horas»
const T5 = inicio(7), P = 0.78;
for (let k = 1; T5 + k * P < inicio(8) - 0.3; k++) pon("toque", T5 + k * P, { db: -15 - (k % 2) * 2, vel: 0.95 + 0.05 * (k % 3), que: "pisa" });
pon("aire", T5 + 0.3, { ancla: "empieza", db: -18, vel: 0.8, que: "pasa la carretera" });
const Tbaj = f(7).t("bajo"), Thor = f(7).t("horas");
for (let k = 1; k <= 4; k++) pon("tic", Tbaj + ((Thor + 0.5 - Tbaj) * 0.75 * k) / 4, { db: -18, vel: 1.1, que: "corre el reloj" });
pon("clic", Thor + 0.2, { db: -12, que: "el reloj se para en 1:59:40" });

// plano 6: la sección; la cota, la segunda placa que rebota, la raya del límite y la suela que crece
pon("aire", inicio(8) + 0.3, { ancla: "empieza", db: -20, vel: 0.7, que: "la cámara entra al talón" });
pon("clic", f(8).t("40") + 0.3, { db: -12, que: "la cota de 40 mm" });
pon("metal", f(8).t("placa") + 0.02, { db: -12, vel: 1.2, que: "la segunda placa rebota" });
pon("golpe", f(8).t("placa") + 0.15, { db: -13, vel: 1.2, que: "cae el sello MÁX. 1" });
pon("late", f(9).t("carbono") + 0.1, { db: -15, que: "brilla la placa" });
pon("desliza", f(9).t("limite") - 0.1, { ancla: "empieza", db: -15, vel: 1.2, que: "se dibuja la raya del límite" });
pon("sube", f(9).t("levantan") - 0.05, { ancla: "empieza", db: -11, que: "la suela crece" });
pon("golpe", f(9).t("suelo") + 0.02, { db: -10, que: "cae el sello PROHIBIDA" });

// plano 7: la zapatilla entera gira despacio hasta el encuadre del principio
pon("aire", inicio(10) + 0.3, { ancla: "empieza", db: -19, vel: 0.5, que: "gira despacio" });
pon("aire", f(10).t("comprado"), { ancla: "empieza", db: -21, vel: 0.5, que: "la cámara baja al encuadre del principio" });
pon("clic", f(10).t("domingos"), { db: -16, vel: 0.9, que: "se queda quieta" });

export default e;
