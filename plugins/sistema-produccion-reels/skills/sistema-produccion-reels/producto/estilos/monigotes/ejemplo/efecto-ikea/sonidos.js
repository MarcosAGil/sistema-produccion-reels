// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md), y la música de
// fondo. Los momentos salen de la voz, igual que en video/escena/shots.js (allí, palabra('x'); aquí, v.t('x')).
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f = (n) => v.frase(n);
const antes = 0.08; // como en shots.js: cada plano empieza un poco antes que su frase
// una ristra de tics entre a y b (monedas que caen en la pila, una llave que gira)
const tics = (a, b, n, o = {}) => { for (let i = 0; i < n; i++) pon(o.sonido || "tic", a + (b - a) * (n > 1 ? i / (n - 1) : 0), { db: (o.db ?? -16) + (i % 2), vel: (o.vel ?? 1) + (i % 3) * 0.04, lp: o.lp, que: i ? "" : o.que }); };

// los barridos: el plano que se va sale disparado 0,2 s antes de que empiece el siguiente
for (const n of [2, 3, 4, 5, 6, 7, 8]) pon("aire", f(n).inicio - antes - 0.2, { ancla: "empieza", db: -14, vel: 1.1, que: n === 2 ? "barridos entre sitios" : "" });
pon("aire", v.t("pagaba") - antes - 0.2, { ancla: "empieza", db: -14, vel: 1.1 });
pon("aire", v.t("pujo") - antes - 0.2, { ancla: "empieza", db: -14, vel: 1.1 });
pon("aire", f(9).inicio - antes - 0.3, { ancla: "empieza", db: -15, vel: 0.8, que: "el iris se cierra" });

// 1 · tornillo: la llave allen aprieta a golpes; la cámara se aleja; en «montado», lo celebras; en «torcido», se tuerce
for (let k = 0; (k * Math.PI) / 8 < v.t("montado"); k++) pon("tic", 0.05 + (k * Math.PI) / 8, { db: -14 + (k % 2) * 2, vel: 0.85 + (k % 3) * 0.05, lp: 7000, que: k ? "" : "la llave aprieta el tornillo" });
pon("aire", v.t("mueble"), { ancla: "empieza", db: -15, vel: 0.65, que: "la cámara se aleja" });
pon("enganche", v.t("montado") + 0.1, { db: -14, que: "suelta la llave" });
pon("sube", v.t("montado") + 0.12, { db: -14, que: "lo celebras" });
pon("clic", v.t("montado") + 0.2, { db: -16, vel: 1.2, que: "corazones" });
pon("madera", v.t("torcido") + 0.12, { db: -10, que: "la estantería se tuerce" });
pon("toque", v.t("torcido") + 0.3, { db: -16, vel: 1.2, que: "la gota de sudor" });

// 2 · pizarra: la tiza escribe «efecto IKEA»; el medidor salta en «medido»
tics(v.t("ikea") - 0.22, v.t("ikea") + 0.32, 4, { db: -17, vel: 1.25, lp: 6000, que: "la tiza" });
pon("pitido", v.t("medido") + 0.2, { db: -14, que: "el medidor marca lo alto" });
pon("clic", v.t("medido") + 0.05, { db: -15, que: "el «!» de la experta" });

// 3 · dos mesas: la llave gira mientras monta; la cámara pasa a la otra mesa; la caja montada se posa
tics(f(3).inicio + 0.2, v.t("otros") - 0.2, 7, { db: -18, vel: 0.9, lp: 6000, que: "la llave allen" });
pon("aire", v.t("otros"), { ancla: "empieza", db: -15, vel: 0.75, que: "la cámara pasa a la otra mesa" });
pon("cuadro", v.t("dieron") + 0.3, { db: -12, que: "le dan la caja montada" });
pon("madera", f(3).fin - 0.02, { db: -15, vel: 1.2, que: "la tapa de su caja encaja" });

// 4 · subasta: las paletas suben; las monedas caen en las pilas; «+60 %»
pon("sube", v.t("pujar"), { db: -13, que: "suben las paletas" });
pon("aire", f(4).t("ella") + 0.1, { ancla: "empieza", db: -17, vel: 0.6, que: "la cámara se aleja" });
pon("aire", f(4).t("montado") - 0.05, { ancla: "empieza", db: -16, vel: 1.2, que: "ella agita su paleta" });
tics(v.t("ofrecieron"), v.t("60 %") - 0.05, 9, { db: -15, que: "las monedas" });
pon("golpe", v.t("60 %"), { db: -10, que: "«+60 %»" });
pon("clic", v.t("60 %") + 0.02, { db: -13 });
pon("desliza", v.t("60 %") + 0.12, { ancla: "empieza", db: -17, vel: 1.4, que: "la flecha" });

// 5 · dobla: el papel se dobla hasta ser una grulla; la balanza
pon("papel", f(5).inicio + 0.25, { db: -14, vel: 1.2, que: "se dobla el papel" });
pon("papel", (f(5).inicio + v.t("doblo") + 0.35) / 2, { db: -15, vel: 1.35 });
pon("clic", v.t("doblo") + 0.35, { db: -13, que: "la grulla, hecha" });
tics(v.t("pagaba") + 0.15, v.t("mismo"), 4, { db: -15, que: "las monedas del plato izquierdo" });
tics(v.t("mismo") - 0.1, v.t("experto") + 0.1, 4, { db: -15, vel: 0.95 });
pon("metal", v.t("experto") + 0.05, { db: -14, vel: 1.2, que: "la balanza se para casi igual" });
pon("cristal", v.t("experto") + 0.15, { db: -16, vel: 1.3, que: "la medalla del experto" });

// 6 · sin doblar: tu pila; llega el otro; sus tres monedas; la cámara se acerca a ellas
tics(f(6).inicio + 0.15, v.t("doblado"), 5, { db: -16, que: "tu pila" });
pon("aire", f(6).inicio + 0.15, { ancla: "empieza", db: -17, vel: 0.7, que: "entra el otro" });
tics(v.t("ofrecia"), v.t("cinco"), 3, { db: -14, vel: 0.85, que: "sus tres monedas" });
pon("clic", v.t("cinco"), { db: -14, que: "el «!»" });
pon("aire", v.t("menos") - 0.05, { ancla: "empieza", db: -15, vel: 0.85, que: "la cámara se acerca a las tres monedas" });

// 7 · truco: la llave gira; el experto la para; la llave cae; su pila contra la de los que acabaron
tics(f(7).inicio + 0.1, v.t("paro") - 0.25, 4, { db: -18, vel: 0.9, lp: 6000, que: "la llave allen" });
pon("clic", v.t("truco") - 0.05, { db: -14, que: "el «!» del experto" });
pon("enganche", v.t("paro") + 0.05, { db: -13, que: "suelta la llave" });
pon("aire", v.t("pujo") + 0.05, { ancla: "empieza", db: -17, vel: 0.9, que: "crece la pila de los que acabaron" });
tics(v.t("pujo") + 0.12, v.t("mitad") - 0.12, 6, { db: -15, que: "su pila" });
pon("desliza", v.t("mitad") - 0.15, { ancla: "empieza", db: -14, que: "la raya de la mitad" });
pon("toque", v.t("mitad") + 0.25, { db: -16, vel: 1.2, que: "la gota de sudor" });

// 8 · remate: se cae un libro; aprietas el último tornillo; en «acabado», confeti
pon("clic", f(8).t("mueble") + 0.05, { db: -15, que: "el «?»" });
pon("madera", f(8).t("no") + 0.05, { db: -18, vel: 1.3, que: "la estantería se tambalea" });
pon("madera", v.t("bueno") + 0.3, { db: -11, vel: 1.15, que: "se cae un libro" });
tics(f(8).t("vale", 2) - 0.1, v.t("acabado") - 0.12, 5, { db: -16, vel: 0.9, lp: 6000, que: "aprietas el tornillo" });
pon("golpe", v.t("acabado"), { db: -10, que: "acabada" });
pon("sube", v.t("acabado") + 0.05, { db: -13, que: "el confeti" });
pon("clic", v.t("acabado") + 0.15, { db: -15, vel: 1.2, que: "corazones" });

// 9 · amigo: saluda; en «presume», presume; la estantería se tambalea en «estantería»
pon("clic", f(9).inicio + 0.15, { db: -16, que: "el iris se abre" });
pon("aire", v.t("presume") - 0.1, { ancla: "empieza", db: -16, vel: 0.9, que: "cambia de pose" });
pon("madera", v.t("estanteria") + 0.12, { db: -11, que: "la estantería se tuerce más" });
pon("madera", v.t("monto") + 0.3, { db: -15, vel: 1.25, que: "y vuelve a crujir" });

export default e;

// la música: un punteo juguetón en mayor; en «Pero», intriga; en el remate vuelve el punteo, con campanas, y un brillo
// en «acabado»
export const musica = [
  { tipo: "jugueton", desde: 0, hasta: v.t("pero"), tono: "mayor" },
  { tipo: "intriga", desde: v.t("pero"), hasta: f(8).inicio },
  { tipo: "jugueton", desde: f(8).inicio, hasta: v.duracion, tono: "mayor", campanas: true },
  { tipo: "brillo", desde: v.t("acabado") },
];
