// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
// Los momentos salen de la voz (v.t) y de lo que dice video/escena/src/shots.js (los mismos segundos que su T y lo que
// tarda cada movimiento, dicho al lado). Si cambias un plano, cambia aquí su sonido.
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const T = {
  contestara: v.t("contestara"), para: v.t("para"), al: v.t("Al"), jefe: v.t("jefe"), nunca: v.t("nunca"),
  escrito: v.t("escrito"), hasta: v.t("Hasta"), a: v.frase(3).t("a"), madrugada: v.t("madrugada"),
};
// las teclas que se hunden solas cambian 14 veces por segundo (pulsadas): un tic sordo cada dos cambios
const tecleo = (a, b, db) => { let k = 0; for (let t = a + 0.04; t < b - 0.12; t += 2 / 14, k++) pon("tic", t, { db: db - (k % 3), vel: 0.9 + 0.12 * (k % 3), lp: 6000, que: "una tecla se hunde sola" }); };

// ---- 01 · el teclado que escribe solo (el gancho): la cámara se lanza (golpe: llega en 0,2 s) y las teclas bajan
pon("empujon", 0.2, { db: -10, que: "la cámara se lanza hacia el teclado" });
tecleo(0, T.contestara, -15);
// ---- 02 · los sobres salen de la pantalla (uno cada 0,11 s, tardan 0,5 s): un aire en los que más se ven
[0, 2, 4].forEach((i, k) => pon("aire", T.contestara + i * 0.11 + 0.35, { db: -13 - k, vel: 1.1 + 0.1 * k, que: "un sobre pasa junto a la cámara" }));
// ---- 03 · se echa hacia atrás: la cámara se abre despacio
pon("aire", T.para + 0.2, { ancla: "empieza", db: -17, vel: 0.55, que: "la cámara se abre" });
// ---- 04 · la hoja del calendario se va (frena en 0,6 s)
pon("papel", T.al + 0.2, { db: -11, que: "se arranca la hoja del mes" });
// ---- 05 · el jefe: la cámara empuja
pon("aire", T.jefe + 0.08, { ancla: "empieza", db: -17, vel: 0.8, que: "la cámara se acerca al jefe" });
// ---- 06 · la palmada en el hombro (la mano baja a los 0,15 s)
pon("golpe", T.nunca + 0.15, { db: -15, vel: 1.25, que: "la mano del jefe en su hombro" });
// ---- 07 · los ojos se le van a la pantalla (de 0,35 a 0,95 s) y cae la gota
pon("desliza", T.escrito + 0.4, { ancla: "empieza", db: -18, vel: 1.2, que: "los ojos se van a la pantalla" });
// ---- 08 · Enviados: la lista corre y se para en la fila roja (frena en 0,9 s)
[0.12, 0.3, 0.52].forEach((d, k) => pon("tic", T.hasta + d, { db: -16 - k, vel: 1.1, que: "corre la lista" }));
pon("clic", T.hasta + 0.85, { db: -10, que: "la lista se para en la fila roja" });
// ---- 09 · la oficina a oscuras a las tres: el golpe de cámara (0,2 s) y el teclado que sigue solo
pon("golpe-hondo", T.a + 0.18, { db: -9, que: "la cámara se lanza al reloj de las tres" });
tecleo(T.a + 0.2, T.madrugada, -16);
// ---- 10 · su cara: el susto y la cámara que tiembla
pon("golpe-hondo", T.madrugada + 0.2, { db: -8, vel: 0.85, lp: 1400, que: "el susto: la fila roja en sus ojos" });
pon("aire", T.madrugada + 0.3, { ancla: "empieza", db: -16, vel: 0.5, que: "la cámara se acerca temblando" });

export default e;

// La música: pasos sigilosos todo el vídeo y un colchón de cuerda en el giro («Hasta que vio...»)
export const musica = [
  { tipo: "intriga", desde: 0, hasta: v.duracion },
  { tipo: "cuerdas", desde: T.hasta, dura: v.duracion - T.hasta, tono: "menor", nivel: 0.8 },
];
