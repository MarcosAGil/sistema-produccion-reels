// Los efectos del vaso y los océanos. Cada uno va en lo que la imagen hace, en su fotograma: el chorro de la jarra y la
// jarra que se va (aire, sube), lo que aparece o se marca (clic), la lupa de cristal que se pone delante (toque), los
// vasos que se posan en el mar (cristal, uno cada poco, alternando el tono), la cámara que se aleja o entra (aire), la
// columna que sube (sube) y la cifra que corre (tic). Nada en un corte.
// Los segundos salen de la voz igual que en video/escena/src/shots.js (las mismas palabras): si cambia la voz, cambian
// los dos.
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f1 = v.frase(1), f2 = v.frase(2), f3 = v.frase(3);
const T = {
  agua: f1.t("agua"), moleculas: f1.t("moleculas"), que: f1.t("que"), vasos: f1.t("vasos"), oceanos: f1.t("oceanos"),
  y: f2.inicio, poco: f2.t("poco"), mas: f2.t("mas"), mil: f2.t("mil"), veces: f2.t("veces"),
  pequena: f3.t("pequena"), molecula: f3.t("molecula"),
};

// ------------------------------------------------ 01 · la isla: la jarra llena el vaso; en «océanos», el mar de vasos
pon("aire", 0, { ancla: "empieza", db: -15, vel: 0.5, que: "el chorro de la jarra llena el vaso" });
pon("sube", 1.2, { ancla: "empieza", db: -14, vel: 1.1, que: "la jarra se va arriba a la derecha" });
pon("clic", T.agua + 0.03, { db: -14, que: "«250 ml»" });
pon("toque", T.moleculas - 0.02, { db: -12, que: "la lupa se pone delante del vaso" });
pon("aire", T.que - 0.05, { ancla: "empieza", db: -17, vel: 1.1, que: "la lupa y «250 ml» se van" });
{ // los vasos que salen y se posan en el mar, del más cercano al más lejano (de «vasos» a «océanos»)
  const a = T.vasos, b = T.oceanos - 0.2, n = 4;
  for (let i = 0; i < n; i++) pon("cristal", a + ((b - a) * i) / (n - 1), { db: -16 - (i % 2), vel: [1.0, 1.12, 0.94, 1.06][i], que: i ? "" : "los vasos se posan en el mar" });
}
pon("aire", T.oceanos - 0.12, { ancla: "empieza", db: -11, vel: 0.55, que: "la cámara se aleja hasta ver el mar entero" });
pon("clic", T.oceanos + 0.32, { db: -14, que: "«1.338 millones de km³»" });

// ------------------------------------------------ 02 · la pirámide de vasos y la columna de moléculas
pon("clic", T.y + 0.17, { db: -15, que: "«vasos en los océanos»" });
pon("clic", T.poco + 0.02, { db: -14, vel: 1.1, que: "«moléculas en un vaso»" });
pon("sube", T.mas - 0.05, { ancla: "empieza", db: -11, vel: 0.8, que: "la columna sube y se sale por arriba" });
{ // la cifra corre hasta ×1.000: un tic cada cuarto, y se marca al llegar
  const a = T.mas, b = T.mil + 0.15;
  [0.25, 0.5, 0.75].forEach((k, i) => pon("tic", a + (b - a) * k, { db: -16, vel: [1.0, 1.06, 1.12][i], que: i ? "" : "corre la cifra" }));
  pon("clic", b, { db: -12, vel: 1.05, que: "«×1.000» se para" });
}
pon("aire", T.veces + 0.1, { ancla: "empieza", db: -18, vel: 0.5, que: "la cámara se sigue alejando" });

// ------------------------------------------------ 03 · dentro del vaso: la lupa y la molécula
pon("toque", T.pequena - 0.02, { db: -12, que: "la lupa se pone delante del vaso" });
pon("aire", T.pequena + 0.35, { ancla: "empieza", db: -13, vel: 0.7, que: "la cámara entra en la lupa" });
pon("clic", T.molecula + 0.12, { db: -13, que: "el «?» de la molécula" });

export default e;

// La música: un punteo alegre mientras se cuenta el dato, unas campanitas en «mil» y pasos de intriga en la pregunta.
export const musica = [
  { tipo: "jugueton", desde: 0, hasta: f3.inicio, tono: "mayor" },
  { tipo: "brillo", desde: T.mil },
  { tipo: "intriga", desde: f3.inicio, hasta: v.duracion },
];
