// «Más manos no acaban antes el proyecto: equipos pequeños, sí. Envíaselo a ese amigo que lo arregla todo contratando
// a más gente.»
// La carretera otra vez (la del hook). Se entra con un corte en «Más».
// - «Más manos no acaban antes el proyecto»: la bola grande, atascada en su sitio, tiembla, empuja un poco y vuelve
//   atrás; la meta, lejísimos. La cámara se acerca.
// - «equipos pequeños»: la carretera se abre en tres carriles y la bola se parte en tres equipos de cinco: las líneas
//   entre equipos se apagan y las de dentro se vuelven azules.
// - «sí»: los tres corren y cruzan la meta, que se enciende y ondea. La cámara sube con ellos.
// - «Envíaselo...»: la cámara vuelve volando hacia atrás por la carretera, hasta quedarse detrás de tres puntos que
//   empiezan a correr: el primer fotograma del vídeo. En «a más gente» empiezan a caer puntos otra vez.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { v } from "#voz";
import { ALTA, ALTO_BOLA, ATASCO, AZUL, CARRIL, CORAL, META, T, cae, carretera, detras, equipo, nodo } from "../mundo.js";

export const desde = (v) => v.frase(9).inicio - 0.04; // «Más» (el primer «más» de la voz es el del hook)

const { suave: su, tramo: tr, entra } = k;
const f9 = v.frase(9), f10 = v.frase(10), T0 = f9.inicio - 0.04;
const Tmanos = f9.t("manos"), Tantes = f9.t("antes"), Tequipos = f9.t("equipos"), Tpeq = f9.t("pequenos"), Tsi = f9.t("si");
const Tenv = f10.t("enviaselo"), Tamigo = f10.t("amigo"), Tcontr = f10.t("contratando"), Tmas = f10.t("mas"), FIN = v.duracion;

// ---------------------------------------------------------------- la bola y los tres equipos
const parte = (t) => su(tr(t, Tequipos - 0.1, Tpeq + 0.15));
const empuja = (t) => 0.9 * Math.sin(Math.PI * tr(t, Tmanos, Tantes + 0.2)) * (1 - tr(t, Tantes + 0.2, Tantes + 0.21));
const MINI = Array.from({ length: 5 }, (_, j) => { const a = -Math.PI / 2 + (j / 5) * 6.2832; return [Math.cos(a) * 1.7, Math.sin(a) * 1.3, (j % 2 ? -0.6 : 0.6)]; });
export const LLEGADAS = [0, 1, 2].map((q) => Tsi - 0.25 + q * 0.09 + 0.75);
const corre = (q, t) => su(tr(t, LLEGADAS[q] - 0.95, LLEGADAS[q]));
const centroEquipo = (q, t) => [(q - 1) * CARRIL * parte(t), ALTO_BOLA, ATASCO[2] + (META - 3 - ATASCO[2]) * corre(q, t)];
function pos(i, t) {
  const L = 0.4 * (1 - parte(t)), grande = nodo([0, ALTO_BOLA, ATASCO[2] - empuja(t)], i, t, 1, L);
  const q = i % 3, j = Math.floor(i / 3), C = centroEquipo(q, t), M = MINI[j], p = [C[0] + M[0], C[1] + M[1] + 0.12 * Math.sin(t * 2 + i), C[2] + M[2]];
  return k.mezV(grande, p, parte(t));
}

// ---------------------------------------------------------------- el equipo nuevo del final (el del primer fotograma)
const zNuevo = (t) => 14 - 20 * (t - FIN);
const Cnuevo = (t) => [0, ALTO_BOLA, zNuevo(t)];
const lluvia = Array.from({ length: 5 }, (_, q) => Tmas + 0.05 + q * 0.09);

// ---------------------------------------------------------------- la cámara
const r1 = k.ruta([
  [T0, ALTA],
  [Tequipos - 0.25, { pos: [2.5, 6, 3.5], mira: [0, 2.5, -18] }],
  [Tpeq + 0.3, { pos: [0, 11, 8], mira: [0, 1, -20] }],
  [LLEGADAS[2] + 0.1, { pos: [-1, 9, META + 27], mira: [-1, 7, META - 4] }],
  [Tamigo, { pos: [-1, 9.4, META + 28], mira: [-1, 7, META - 4] }],
]);
const vuelve = (t) => su(tr(t, Tamigo, Tcontr + 0.6));
const camara = (t) => {
  const A = r1(Math.min(t, Tamigo)), D = detras(Cnuevo(t)), u = vuelve(t);
  return k.mira(k.mezV(A.p, D.pos, u), k.mezV(k.sum(A.p, k.por(A.e.f, 20)), D.mira, u));
};

export function dibuja(g, t) {
  const P = parte(t), llega = Math.max(...LLEGADAS.map((x) => k.pulso(t, x + 0.1, 0.25)));
  l.fondo(g, { luz: { y: 700, al: 0.06 }, acento: 0.15 * (1 - P) });
  const cam = camara(t);
  carretera(g, cam, t, { carriles: P > 0 ? 3 : 1, abre: P, llega, ondea: 0.3 + 0.7 * tr(t, LLEGADAS[0], LLEGADAS[0] + 0.3) });
  equipo(g, cam, 15, (i) => pos(i, t), (a, b) => {
    const mismo = a % 3 === b % 3;
    if (mismo) return { u: 1, color: l.mezRgb(l.mezRgb(T.linea, CORAL, 0.22), AZUL, P), al: 0.6 + 0.35 * P, brillo: 0.8 + 0.6 * P + llega, ancho: 2.2 + 0.6 * P };
    const al = 0.55 * Math.pow(1 - P, 2);
    return al > 0.01 ? { u: 1, color: l.mezRgb(T.linea, CORAL, 0.22 + 0.4 * P), al } : null;
  }, { color: () => l.mezRgb(T.linea, AZUL, 0.35 * P) });
  // el equipo nuevo del final, como el del primer fotograma, y la gente que empieza a caerle
  if (t > Tamigo) {
    const Cn = Cnuevo(t);
    equipo(g, cam, 3 + lluvia.filter((x) => t > x).length, (i) => (i < 3 ? nodo(Cn, i, t, 0, 0) : cae(nodo(Cn, i, t, 0, 0), tr(t, lluvia[i - 3], lluvia[i - 3] + 1.6))), (a, b) => (b < 3 ? { u: 1, al: 0.85 } : null));
  }
}

export const momentos = { Tmanos, Tantes, Tequipos, Tpeq, Tsi, Tamigo, Tcontr, Tmas, lluvia };
