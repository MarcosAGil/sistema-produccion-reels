// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
// Los momentos salen de la voz (v.t) y de los segundos que dice video/escena/src/shots.js (T, CONGELA, REBOBINA,
// VUELO): si cambias un plano, cambia aquí su sonido.
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const T = {
  panenka: v.t("panenka"), porque: v.t("porque"), centro: v.t("centro"), antonin: v.t("antonin"),
  checo: v.t("checoslovaquia"), eurocopa: v.t("eurocopa"), anio: v.t("1976"), y: v.frase(3).inicio,
  balon: v.t("balon"), portero: v.t("portero"), tirado: v.t("tirado"),
};
// como en shots.js
const CONGELA = 1.0, REBOBINA = [T.porque + 0.15, T.porque + 0.6], VUELO = [T.porque + 0.75, T.centro + 0.1];

// ---- 01 · desde dentro de la red: el balón viene a la cámara, se clava en la red y todo se congela
pon("aire", 0, { ancla: "empieza", db: -12, vel: 0.7, que: "el portero se tira y el balón viene hacia la cámara" });
pon("empujon", CONGELA, { db: -8, que: "el balón se clava en la red, delante de la cámara" });
pon("clic", CONGELA + 0.06, { db: -12, que: "se congela: se abren los rayos" });
pon("clic", T.panenka - 0.03, { db: -11, vel: 0.92, que: "el círculo naranja en el balón («Panenka»)" });

// ---- 02 · la repetición: rebobina y, a cámara lenta, el picado por el centro
pon("aire", REBOBINA[0], { ancla: "empieza", db: -12, vel: 1.1, reves: true, que: "rebobina hasta el punto de penalti" });
pon("golpe", VUELO[0], { db: -14, vel: 1.3, que: "el toque flojito de Panenka" });
pon("aire", VUELO[0] + 0.15, { ancla: "empieza", db: -15, vel: 0.5, que: "el portero se tira, a cámara lenta" });
pon("clic", T.centro - 0.03, { db: -12, que: "el círculo naranja en el balón («centro»)" });
pon("golpe", VUELO[1], { db: -15, vel: 0.8, lp: 3000, que: "el balón llega a la red" });

// ---- 03 · la celebración (shots.js: llega de «Antonín» a «Checoslovaquia» + 0,2; saltan de - 0,1 a + 0,55)
pon("aire", T.antonin + 0.08, { ancla: "empieza", db: -15, vel: 0.6, que: "Panenka corre hacia la cámara" });
pon("aire", T.checo - 0.05, { db: -14, vel: 1.15, que: "le saltan encima dos compañeros" });
pon("tierra", T.checo + 0.55, { db: -15, que: "los compañeros caen al suelo" });
pon("aire", T.eurocopa, { ancla: "empieza", db: -13, vel: 0.5, que: "la cámara se aleja y empieza el confeti" });
pon("clic", T.anio - 0.15, { db: -15, vel: 1.15, que: "los flashes de la grada" });
pon("clic", T.anio + 0.35, { db: -17, vel: 1.25 });
pon("aire", T.anio + 0.9, { ancla: "empieza", db: -17, vel: 0.6, que: "cae el confeti" });

// ---- 04 · el portero, ya en el suelo (shots.js: el balón cae de T.y - 0,05 a «balón» + 0,05)
pon("aire", T.y + 0.2, { ancla: "empieza", db: -15, vel: 0.8, que: "el balón baja flojito por el centro" });
pon("golpe", T.balon + 0.03, { db: -11, que: "el balón entra en la red" });
pon("aire", T.portero - 0.2, { ancla: "empieza", db: -16, vel: 0.55, que: "la cámara se acerca a la cara del portero" });
pon("clic", T.tirado - 0.03, { db: -10, que: "las rayitas de sorpresa («tirado»)" });

export default e;

// la música: pasos de intriga en el congelado; punteo juguetón en mayor desde la repetición; campanitas en la Eurocopa
export const musica = [
  { tipo: "intriga", desde: 0, hasta: T.porque },
  { tipo: "jugueton", desde: T.porque, hasta: v.duracion, tono: "mayor" },
  { tipo: "brillo", desde: T.eurocopa },
];
export const nivelMusica = -16;
