// Los efectos de la piscina en el jardín. Cada uno va en lo que la imagen hace, en el fotograma en que lo hace: la
// cámara que se aleja o se acerca (un aire; más grave si el viaje es largo), los terrones que caen al montón (tierra),
// el agua que sube (sube) y se para en el borde (clic), las flechas que salen (clic), el agua que se va dentro de la
// tierra (al revés, como algo que se absorbe) y la tierra empapada (aprieta). No hay cortes: es un solo plano.
// Los segundos salen de la voz (v.t, v.frase) igual que en video/escena/src/shots.js: si cambia la voz, cambian los dos.
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f1 = v.frase(1), f2 = v.frase(2);
const T = {
  jardin: f1.t("jardín"), llenas: f1.t("llenas"), manguera: f1.t("manguera"), piscina: f1.t("piscina"),
  corte: (f1.fin + f2.inicio) / 2, huecos: f2.t("huecos"), bebe: f2.t("bebe"), agua: f2.t("agua"), esponja: f2.t("esponja"),
};

// ------------------------------------------------ 1 · se cava (la cámara sale disparada del corte)
pon("aire", 0, { ancla: "empieza", db: -9, vel: 0.65, que: "la cámara sale del corte hacia atrás y arriba" });
{ // los terrones caen al montón mientras se cava (hasta poco después de «jardín»)
  const fin = T.jardin + 0.3, paso = 0.32;
  for (let t = 0.12, i = 0; t < fin; t += paso, i++)
    pon("tierra", t, { db: i % 2 ? -17 : -14, vel: [1.0, 1.12, 0.92, 1.06][i % 4], que: i ? "" : "los terrones caen al montón" });
}
// ------------------------------------------------ 1 · se llena con la manguera
pon("aire", T.llenas - 0.25, { ancla: "empieza", db: -13, vel: 0.7, que: "la cámara baja hasta la boquilla" });
pon("sube", T.llenas + 0.12, { ancla: "empieza", db: -12, vel: 0.6, que: "el agua sube en el agujero" });
pon("aire", T.manguera + 0.3, { ancla: "empieza", db: -14, vel: 0.6, que: "la cámara se aleja para ver la piscina" });
pon("clic", T.piscina + 0.1, { db: -13, que: "el agua se para en el borde: la piscina" });

// ------------------------------------------------ 2 · la tierra se la bebe
pon("aire", T.corte + 0.6, { ancla: "empieza", db: -14, vel: 0.55, que: "la cámara se pega al corte, al lado del agua" });
pon("clic", T.huecos + 0.05, { db: -13, que: "salen las flechas del agua a la tierra" });
pon("sube", T.huecos + 0.3, { ancla: "empieza", db: -13, vel: 0.5, reves: true, que: "el agua se mete en la tierra y el nivel baja" });
pon("aire", T.bebe - 0.05, { ancla: "empieza", db: -15, vel: 0.6, que: "la cámara se pone de frente al corte" });
pon("aprieta", T.esponja + 0.05, { db: -13, vel: 0.9, que: "la tierra empapada, como una esponja" });
pon("aire", T.esponja + 0.45, { ancla: "empieza", db: -17, vel: 0.5, que: "la cámara sube despacio sobre el agujero medio vacío" });

export default e;
