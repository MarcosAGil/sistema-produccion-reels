// «Y el que llega tiene que aprender: alguien deja de avanzar para enseñarle.»
// Otro sitio: la marcha, de lado. Se entra con un corte en «Y». La cámara va con dos puntos que avanzan, cada uno por
// su carril, dibujando detrás su rastro (lo que ya han hecho).
// - «el que llega»: detrás cae un punto hueco (aún no sabe), con su onda.
// - «tiene que aprender»: el hueco se queda quieto, con un aro que late a su alrededor.
// - «alguien deja de avanzar»: el de abajo se para (su rastro deja de crecer) y vuelve hasta el nuevo; la cámara se
//   para con él. El de arriba sigue y se va por la derecha.
// - «para enseñarle»: una línea azul los une, por ella van mensajes y el hueco se va llenando hasta ser un punto
//   macizo. Se queda quieto para el corte.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { v } from "#voz";
import { AZUL, T } from "../mundo.js";

export const desde = "y";

const { suave: su, tramo: tr, entra } = k;
const f6 = v.frase(6), T0 = f6.inicio - 0.04, Tllega = f6.t("llega"), Taprender = f6.t("aprender"), Talguien = f6.t("alguien");
const Tdeja = f6.t("deja"), Tavanzar = f6.t("avanzar"), Tpara = f6.t("para"), Tense = f6.t("ensenarle"), Tfin = v.frase(7).inicio - 0.04;
const VEL = 260, YA = 1000, YB = 1320, YN = 1160, R = 38;
// el de arriba no para; el de abajo frena en «deja» y vuelve hasta el nuevo
const xA = (t) => 290 + VEL * (t - T0);
const parada = Tavanzar + 0.05;
const xBantes = (t) => 250 + VEL * (t - T0) - VEL * 0.5 * Math.pow(Math.max(0, t - Tdeja), 2) / (parada - Tdeja) * (t < parada ? 1 : 0);
const XBstop = 250 + VEL * (parada - T0) - VEL * 0.5 * (parada - Tdeja);
export const XN = 250; // el nuevo cae detrás de ellos, a la izquierda
const vuelve = (t) => su(tr(t, parada + 0.05, Tpara + 0.1));
const xB = (t) => (t < parada ? xBantes(t) : k.mez(XBstop, XN + 230, vuelve(t)));
const llegaN = Tllega + 0.05, une = Tpara + 0.05, lleno = (t) => su(tr(t, Tense - 0.05, Tfin - 0.35));
// la cámara: con ellos hasta «deja»; luego vuelve con el de abajo y se para entre él y el nuevo
const camX = (t) => k.mez(520, 470, su(tr(t, T0, Tfin)));
const camZ = (t) => k.mez(1.2, 1.38, su(tr(t, T0, Tfin)));

export function dibuja(g, t) {
  l.fondo(g, { luz: { y: 1180, al: 0.07 } });
  const V = { x: camX(t), y: 1160, zoom: camZ(t) };
  g.save();
  l.vista(g, V);
  l.rejilla(g, V, { paso: 80, al: 0.14 });
  // los carriles, finos, y el rastro de cada uno (lo que ya ha hecho)
  for (const y of [YA, YB]) l.linea(g, V.x - 700, y + 34, V.x + 700, y + 34, 1, { ancho: 1.2, color: T.tenue, brillo: 0.2, al: 0.6 });
  const a = xA(t), b = xB(t), bmax = t < parada ? b : XBstop;
  l.trazo(g, [[-400, YA], [a, YA]], 1, { ancho: 3, brillo: 1.2 });
  l.trazo(g, [[-400, YB], [bmax, YB]], 1, { ancho: 3, brillo: 1.2, color: t < parada ? T.linea : l.mezRgb(T.linea, T.tenue, su(tr(t, parada, parada + 0.4))) });
  // los dos que avanzan: ruedan un poco (se aplastan al ritmo del paso)
  const paso = (t2, f) => 1 + 0.06 * Math.sin((t2 - T0) * 14 + f);
  l.punto(g, a, YA - R, R, { aplasta: paso(t, 0) });
  l.punto(g, b, YB - R, R, { aplasta: t < parada ? paso(t, 1.7) : 1 });
  // el nuevo: cae hueco, late mientras no sabe, y se llena mientras le enseñan
  const cae = tr(t, llegaN - 0.35, llegaN);
  if (cae > 0) {
    const yN = YN - R - 700 * Math.pow(1 - cae, 2), L = lleno(t);
    if (t > une) {
      const u = entra(tr(t, une, une + 0.35));
      l.linea(g, b, YB - R, XN, YN - R, u, { ancho: 3.2, color: AZUL, brillo: 1.6 });
      for (let m = 0; m < 3; m++) {
        const s = ((t - une) * 1.4 + m / 3) % 1;
        if (u >= 1 && L < 0.98) l.punto(g, k.mez(b, XN, s), k.mez(YB - R, YN - R, s), 9, { color: AZUL, al: Math.sin(Math.PI * s) });
      }
    }
    l.punto(g, XN, yN, R, { hueco: 1 - L, color: L > 0 ? l.mezRgb(AZUL, T.linea, L) : T.linea });
    l.onda(g, XN, YN - R, tr(t, llegaN, llegaN + 0.7), 260); l.chispas(g, XN, YN - R, tr(t, llegaN, llegaN + 0.45), { R: 170, n: 10, semilla: 7 });
    const late = (1 - L) * tr(t, Taprender - 0.3, Taprender) * (1 - tr(t, une, une + 0.3));
    if (late > 0) l.circulo(g, XN, YN - R, 66 + 10 * Math.sin(t * 9), 1, { ancho: 1.6, discontinua: [6, 8], corre: t * 40, al: late * 0.8 });
  }
  g.restore();
}

export const momentos = { llegaN, parada, une, Tense, Tfin };
