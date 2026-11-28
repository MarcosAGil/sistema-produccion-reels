// «¿Por qué meter más gente en un proyecto que va tarde lo retrasa todavía más?»
// La carretera del proyecto, con la cámara pegada detrás del equipo.
// - Fotograma 0: tres puntos unidos corren por la carretera hacia el horizonte; el suelo y las rayas pasan deprisa.
// - «más gente»: llueven doce puntos sobre ellos; cada uno, al caer, lanza una línea a cada uno de los que ya estaban
//   (coral al nacer). El triángulo se convierte en una bola de líneas que pesa y frena.
// - «tarde»: la cámara sube y se aleja; al fondo se dibuja la meta, lejísimos.
// - «lo retrasa todavía más»: la bola se aprieta, tiembla y resbala hacia atrás. Se queda quieta en el atasco: el
//   plano 02 sigue desde aquí, sin corte.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { v } from "#voz";
import { ALTA, ALTO_BOLA, ATASCO, CORAL, T, cae, carretera, detras, equipo, nodo } from "../mundo.js";

export const desde = 0;

const { suave: su, tramo: tr, entra } = k;
const f1 = v.frase(1), Tmas = f1.t("mas"), Ttarde = f1.t("tarde"), Tlo = f1.t("lo"), Tret = f1.t("retrasa"), Tmas2 = f1.t("mas", 2);
// el equipo: corre desde el fotograma 0, frena al llenarse y resbala hacia atrás en «retrasa»
const avance = k.curva([[0, 14], [Tmas + 0.7, -9], [Ttarde + 0.2, ATASCO[2] - 8]], -20, 0);
const centro = (t) => [0, ALTO_BOLA, avance(Math.min(t, Ttarde + 0.2)) + 8 * su(tr(t, Tlo, Tmas2 + 0.1))];
// cuándo cae cada punto (3 a 14): repartidos entre «más gente» y «proyecto»
export const caidas = Array.from({ length: 12 }, (_, q) => Tmas + 0.12 + q * 0.085);
const llega = (i) => (i < 3 ? -1 : caidas[i - 3]);
const junta = (t) => su(tr(t, Tmas + 0.1, Tmas + 1.1));
const lio = (t) => su(tr(t, Ttarde - 0.4, Tret + 0.3)) * (1 - 0.6 * su(tr(t, Tmas2, f1.fin - 0.1)));
// la cámara: detrás, corriendo; en «tarde» sube y se aleja hasta ver la meta
const sube = (t) => su(tr(t, Ttarde - 0.35, Tmas2 + 0.15));
export const camara = (t) => {
  const D = detras(centro(t)), u = sube(t);
  return k.mira(k.mezV(D.pos, ALTA.pos, u), k.mezV(D.mira, ALTA.mira, u));
};

export function dibuja(g, t) {
  l.fondo(g, { luz: { y: 700, al: 0.06 }, acento: 0.25 * lio(t) });
  const cam = camara(t), C = centro(t), J = junta(t), L = lio(t);
  carretera(g, cam, t, { meta: su(tr(t, Ttarde - 0.1, Ttarde + 0.45)) });
  const n = t < caidas[0] - 0.45 ? 3 : 3 + caidas.filter((c) => t >= c - 0.45).length;
  equipo(g, cam, n, (i) => {
    const p = nodo(C, i, t, J, L);
    return i < 3 ? p : cae(p, tr(t, llega(i) - 0.45, llega(i)));
  }, (a, b) => {
    if (b < 3) return { u: 1, al: 0.85 };
    const t0 = llega(b), u = entra(tr(t, t0, t0 + 0.3)), nuevo = 1 - tr(t, t0 + 0.25, t0 + 0.9);
    return { u, color: l.mezRgb(T.linea, CORAL, Math.max(nuevo, 0.55 * L)), al: 0.55 + 0.35 * nuevo, brillo: 0.8 + nuevo };
  });
  // cada punto que cae lanza su onda al llegar
  for (let i = 3; i < 15; i++) {
    const u = tr(t, llega(i), llega(i) + 0.5), P = u > 0 && u < 1 ? k.proyecta(cam, nodo(C, i, t, J, L)) : null;
    if (P) l.onda(g, P.x, P.y, u, 160 * Math.min(1.5, 14 / P.z), { color: CORAL, al: 0.7 });
  }
}
