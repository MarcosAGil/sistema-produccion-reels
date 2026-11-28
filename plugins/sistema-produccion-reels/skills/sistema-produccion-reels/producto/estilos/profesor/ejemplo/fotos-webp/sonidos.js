// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
// Los momentos salen de la voz (v.t) y de lo que dice video/escena/src/shots.js (T, CORTE, FIN_ESCRIBE y lo que tarda
// cada pieza en piezas.js: un título cae en 0,26 s, un sello en 0,28, una cifra corre en 0,6-0,9). Si cambias un plano,
// cambia aquí su sonido.
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f = (n) => v.frase(n);
const T = {
  tres: v.t("tres"), segundos: v.t("segundos"), en: f(2).inicio, movil: f(2).t("móvil"), pct53: f(2).t("53 %"), visitas: f(2).t("visitas"),
  paso: f(3).inicio, uno: f(3).t("uno"), pesan: f(4).inicio, p25: f(4).t("25"), p34: f(4).t("34 %"), menos: f(4).t("menos"), misma: f(4).t("misma"),
};
const CORTE = T.paso - 0.04, FIN_ESCRIBE = T.uno + 1.4;

// ---- 01 · la tienda que no carga
pon("aire", 0, { ancla: "empieza", db: -15, vel: 0.7, que: "la tienda empieza a cargar" });
// la foto se enfoca a saltos (shots.js: de 0,25 a 2,8 s, en catorce escalones; los que más se ven)
[0.45, 0.85, 1.25, 1.95, 2.55].forEach((t, k) => pon("tic", t, { db: -17 - (k % 2), vel: 0.95 + 0.05 * (k % 3), lp: 6000, que: k ? undefined : "la foto baja a trozos" }));
pon("golpe", T.tres + 0.26, { db: -10, que: "cae «3 SEGUNDOS»" });
pon("clic", T.segundos + 0.12, { db: -13, que: "el aro rojo al reloj" });
pon("aire", T.en, { ancla: "empieza", db: -15, vel: 1.1, que: "la página se aparta y entran las visitas" });
[0, 0.18, 0.36, 0.54].forEach((d, k) => pon("tic", T.en + 0.1 + d, { db: -17, vel: 1.05 + 0.05 * k, lp: 7000, que: k ? undefined : "las filas de visitas" }));
pon("clic", T.movil + 0.05, { db: -15, vel: 1.15, que: "el móvil junto a la dirección" });
[0, 0.15, 0.3, 0.45].forEach((d, k) => pon("tic", T.pct53 + d, { db: -15, vel: 1 + 0.06 * k, que: k ? undefined : "53 se ponen rojas y corre «53 %»" }));
pon("aire", T.pct53 + 0.75, { ancla: "empieza", db: -13, vel: 1.2, que: "las visitas se van por la izquierda" });
pon("aire", T.pct53 + 1.2, { ancla: "empieza", db: -15, vel: 1.35 });
pon("golpe", T.visitas + 0.28, { db: -9, que: "el sello «SE VAN»" });
// la cortina de puntos: crece desde el centro antes del cambio y se encoge después
pon("aire", CORTE - 0.32, { ancla: "empieza", db: -11, vel: 0.75, que: "la cortina de puntos" });

// ---- 02 · paso uno
pon("golpe", CORTE + 0.12 + 0.26, { db: -11, que: "cae «PASA A WEBP»" });
pon("papel", CORTE + 0.5, { db: -16, que: "llega la carpeta de fotos" });
pon("clic", T.uno + 0.15, { db: -12, que: "la insignia #1" });
// el terminal escribe 34 letras en 1,4 s desde «uno»: un tic sordo cada pocas letras
for (let k = 0; k < 10; k++) pon("tic", T.uno + 0.05 + k * 0.14, { db: -19 + (k % 2), vel: 1.1 + 0.08 * (k % 3), lp: 5000, que: k ? undefined : "el terminal escribe" });
pon("clic", FIN_ESCRIBE + 0.1, { db: -11, vel: 1.1, que: "sale foto.webp" });
pon("papel", T.pesan + 0.18, { db: -15, que: "llega «lo que pesa la misma foto»" });
[0, 0.2, 0.4].forEach((d, k) => pon("tic", T.p25 + d, { db: -15, vel: 1 + 0.06 * k, que: k ? undefined : "WebP se encoge a −25 %" }));
[0, 0.2, 0.4].forEach((d, k) => pon("tic", T.p34 + d, { db: -15, vel: 1.1 + 0.06 * k, que: k ? undefined : "y a −34 %" }));
pon("clic", T.menos + 0.1, { db: -13, que: "el aro rojo a −34 %" });
pon("golpe", T.misma + 0.28, { db: -8, que: "el sello «MISMA CALIDAD»" });

export default e;

// La música de fondo: un punteo tranquilo de clase, por debajo de la voz
export const musica = [{ tipo: "jugueton", desde: 0, hasta: v.duracion, tono: "mayor", nivel: 0.8 }];
