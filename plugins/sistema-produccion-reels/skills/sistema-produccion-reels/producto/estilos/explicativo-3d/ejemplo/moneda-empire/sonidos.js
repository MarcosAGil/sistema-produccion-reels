// Los efectos de la moneda del Empire State. Cada uno va en lo que la imagen hace, en el fotograma en que lo hace y lo
// que dura: la cámara que cae o sube (un aire; largo y grave si el viaje es largo), lo que se para en seco (un empujón),
// lo que aparece o se marca (un clic), la velocidad que corre (un tic cada cuarto), la moneda que toca algo (un toque y
// su metal), la hoja (papel) y el boli que se clava (madera que se rompe, un golpe y las astillas). Nada en un corte.
// Los segundos salen de la voz (v.t, v.frase) igual que en video/escena/src/shots.js: si cambia la voz, cambian los dos.
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const f = (n) => v.frase(n);

// ------------------------------------------------ 01 · el despegue (hasta «cabeza»)
pon("sube", 0, { ancla: "empieza", db: -10, que: "la cámara sale disparada de la acera a lo alto" });
pon("toque", f(1).t("alto") + 0.1, { db: -15, vel: 1.1, que: "la moneda rueda por la cornisa" });
pon("aire", f(1).t("Empire"), { ancla: "empieza", db: -10, vel: 0.55, que: "deja la cornisa y la cámara cae con ella" });
pon("aire", f(1).t("da") - 0.1, { ancla: "empieza", db: -14, vel: 0.9, que: "se pone encima, mirando a su cabeza" });
pon("empujon", f(2).palabras[0].inicio - 0.05, { db: -9, que: "la moneda frena en seco: el tiempo casi se para" });

// ------------------------------------------------ 02 · casi parada; «380»: la cámara sube a la cima
pon("aire", f(2).palabras[0].inicio + 0.6, { ancla: "empieza", db: -17, vel: 0.5, que: "la cámara gira alrededor, despacio" });
pon("sube", f(2).t("son") + 0.1, { ancla: "empieza", db: -10, que: "sale disparada fachada arriba" });
pon("clic", f(2).t("380") + 0.06, { db: -13, que: "aparece «380 m»" });
pon("aire", f(2).t("metros") + 0.25, { ancla: "empieza", db: -14, vel: 0.6, que: "llega arriba y mira abajo" });

// ------------------------------------------------ 03 · sin aire: otra moneda cae del borde
pon("aire", f(3).t("aire") - 0.1, { db: -12, vel: 0.6, reves: true, que: "el cielo se apaga" });
pon("toque", f(3).t("llegaria") - 0.12, { db: -16, vel: 1.1, que: "la moneda rueda por la cornisa" });
pon("aire", f(3).t("llegaria"), { ancla: "empieza", db: -10, vel: 0.5, que: "cae, y la cámara con ella" });
{ // la velocidad corre hasta 300 en «300»: un tic cada cuarto
  const a = f(3).t("llegaria") + 0.1, b = f(3).t("300");
  [0.25, 0.5, 0.75, 1].forEach((k, i) => pon("tic", a + (b - a) * k, { db: -16, vel: [1.0, 1.06, 1.12, 1.2][i], que: i ? "" : "sube la velocidad" }));
}
pon("aire", f(3).t("kilometros"), { ancla: "empieza", db: -13, vel: 0.7, que: "sigue cayendo hacia su cabeza" });
pon("empujon", f(3).t("hora") + 0.05, { db: -11, que: "frena a un palmo de su cabeza (antes del negro)" });

// ------------------------------------------------ 04 · el aire, de cerca
pon("sube", f(4).t("aire") - 0.08, { ancla: "empieza", db: -13, que: "llegan las líneas del aire y la tambalean" });
pon("desliza", f(5).t("plana") - 0.2, { ancla: "empieza", db: -17, vel: 0.9, que: "la cámara se pone a su altura" });
pon("clic", f(5).t("plana") + 0.08, { db: -14, que: "«1,5 mm»: casi no tiene grosor" });
pon("clic", f(5).t("ligera") + 0.05, { db: -14, vel: 0.9, que: "«2,5 g» y la flecha roja del peso" });
pon("sube", f(5).t("aire"), { ancla: "empieza", db: -12, que: "crece la flecha azul del aire" });
pon("aire", f(5).t("frena"), { db: -15, vel: 0.5, que: "el aire se calma" });

// ------------------------------------------------ 05 · como una hoja
pon("aire", f(6).t("15"), { db: -13, vel: 1.0, que: "la moneda pasa la raya de 15 m" });
pon("clic", f(6).t("15") + 0.04, { db: -15, que: "el rótulo se queda en 40 km/h" });
pon("aire", f(6).t("acelera"), { ancla: "empieza", db: -16, vel: 0.55, que: "la cámara cae con ella" });
pon("aire", f(6).t("baja"), { ancla: "empieza", db: -15, vel: 0.5, que: "empieza a balancearse" });
pon("aire", f(6).t("vueltas") + 0.5, { ancla: "empieza", db: -17, vel: 0.5 });
pon("papel", f(6).t("hoja") - 0.15, { db: -15, vel: 1.1, que: "entra la hoja" });
pon("clic", f(6).t("40") - 0.02, { db: -14, que: "«40 km/h» se marca" });
pon("aire", f(6).t("hora") - 0.6, { ancla: "empieza", db: -17, vel: 0.5, que: "bajan juntas" });

// ------------------------------------------------ 06 · el capirotazo
pon("aire", f(7).palabras[0].inicio + 0.18, { ancla: "empieza", db: -18, vel: 0.6, que: "la moneda baja hacia su frente" });
pon("toque", f(7).t("da"), { db: -9, vel: 1.1, que: "le rebota en la frente" });
pon("metal", f(7).t("da") + 0.02, { db: -15, vel: 1.2 });
pon("desliza", f(7).t("capirotazo") - 0.2, { ancla: "empieza", db: -18, que: "se lleva la mano a la frente" });
pon("metal", f(7).t("capirotazo") + 0.25, { db: -17, vel: 1.1, que: "la moneda cae a la acera" });

// ------------------------------------------------ 07 · el boli
pon("aire", f(8).palabras[0].inicio + 0.1, { ancla: "empieza", db: -18, vel: 0.5, que: "el viento en la cornisa" });
pon("desliza", f(8).t("boli") + 0.02, { ancla: "empieza", db: -15, vel: 1.1, que: "el boli rueda hasta el filo" });
pon("toque", f(8).t("boli") + 0.35, { db: -14, que: "se vuelca de punta" });
pon("aire", f(8).t("boli") + 0.36, { ancla: "empieza", db: -10, vel: 0.5, que: "cae recto, y la cámara con él" });
{ // la velocidad corre hasta 320 en «300»
  const a = f(8).t("boli") + 0.4, b = f(8).t("300");
  [0.25, 0.5, 0.75, 1].forEach((k, i) => pon("tic", a + (b - a) * k, { db: -16, vel: [1.0, 1.06, 1.12, 1.2][i], que: i ? "" : "sube la velocidad" }));
}
pon("aire", f(8).t("flecha") - 0.25, { db: -12, vel: 1.1, que: "entra la flecha" });
pon("aire", f(8).t("300") + 0.2, { db: -13, vel: 0.9, que: "la flecha se queda atrás" });
pon("madera-rota", f(8).t("hora") - 0.14, { db: -7, que: "la punta se clava en el banco" });
pon("golpe", f(8).t("hora") - 0.14, { db: -10, vel: 0.9 });
pon("tierra", f(8).t("hora"), { db: -18, lp: 3000, que: "las astillas y el polvo, a cámara lenta" });

// ------------------------------------------------ 08 · el remate
pon("desliza", f(9).palabras[0].inicio + 0.2, { ancla: "empieza", db: -18, que: "levanta la moneda" });
pon("metal", f(9).t("moneda") + 0.1, { db: -19, vel: 1.2, que: "la enseña" });
pon("aire", f(9).t("boli") - 0.2, { ancla: "empieza", db: -12, vel: 0.9, que: "la cámara se gira al banco" });
pon("aire", f(9).t("podria") - 0.15, { ancla: "empieza", db: -15, vel: 0.7, que: "se abre: él, asustado, mira el boli" });

// ------------------------------------------------ 09 · el cierre
pon("sube", f(10).t("amigo") - 0.3, { ancla: "empieza", db: -11, que: "la cámara sube por la fachada" });
pon("aire", f(10).t("cree") - 0.1, { ancla: "empieza", db: -14, vel: 0.6, que: "llega arriba y se asoma" });
pon("clic", f(10).t("cree") + 0.7, { db: -15, que: "se para junto a la moneda" });

export default e;
