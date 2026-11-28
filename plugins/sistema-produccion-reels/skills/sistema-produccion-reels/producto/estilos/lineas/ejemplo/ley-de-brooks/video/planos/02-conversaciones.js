// «Porque cada persona nueva no suma trabajo: suma conversaciones.»
// La misma carretera y la misma bola, sin corte: la cámara baja desde arriba hasta verla de cerca, de lado.
// - «persona nueva»: cae un punto más sobre la bola.
// - «no suma trabajo»: la bola avanza un pasito de nada.
// - «suma conversaciones»: del nuevo salen quince líneas coral, una a cada uno, y la bola entera se enciende; luego se
//   queda quieta para el corte.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { v } from "#voz";
import { ALTA, ATASCO, CORAL, T, cae, carretera, equipo, nodo } from "../mundo.js";

export const desde = "porque";
export const entrada = "sigue";

const { suave: su, tramo: tr, entra } = k;
const f2 = v.frase(2), Tnueva = f2.t("nueva"), Ttrab = f2.t("trabajo"), Tconv = f2.t("conversaciones");
export const llegaNuevo = Tnueva + 0.12, Tlineas = Tconv - 0.05;
const centro = (t) => [ATASCO[0], ATASCO[1], ATASCO[2] - 0.7 * su(tr(t, Ttrab - 0.05, Ttrab + 0.45))];
const CERCA = { pos: [ATASCO[0] + 6, ATASCO[1] + 2.4, ATASCO[2] + 6.6], mira: [ATASCO[0] - 0.2, ATASCO[1] - 0.4, ATASCO[2] - 0.6] };
const baja = (t) => su(tr(t, f2.inicio - 0.02, Tnueva + 0.1));
const lio = (t) => 0.4 * (1 - su(tr(t, Tconv + 0.4, v.frase(3).inicio - 0.5)));
export const destello = Tlineas + 0.35;
// el temblor frena y la bola llega quieta al corte
const Tq = v.frase(3).inicio;

export function dibuja(g, t) {
  const tq = l.frena(t, Tq - 0.9, Tq - 0.3), L = lio(t);
  l.fondo(g, { luz: { y: 700, al: 0.06 }, acento: 0.1 + 0.5 * k.pulso(t, destello, 0.25) });
  const u = baja(t), cam = k.mira(k.mezV(ALTA.pos, CERCA.pos, u), k.mezV(ALTA.mira, CERCA.mira, u)), C = centro(t);
  carretera(g, cam, tq);
  const n = t < llegaNuevo - 0.45 ? 15 : 16, fuego = k.pulso(t, destello, 0.22);
  equipo(g, cam, n, (i) => (i < 15 ? nodo(C, i, tq, 1, L) : cae(nodo(C, i, tq, 1, L), tr(t, llegaNuevo - 0.45, llegaNuevo))), (a, b) => {
    if (b < 3) return { u: 1, al: 0.85 - 0.3 * su(tr(t, Tlineas - 0.5, Tlineas)) * (1 - su(tr(t, destello + 0.2, destello + 0.8))) };
    if (b < 15) { const baja = su(tr(t, Tlineas - 0.5, Tlineas)) * (1 - su(tr(t, destello + 0.2, destello + 0.8))); return { u: 1, color: l.mezRgb(T.linea, CORAL, 0.22), al: (0.55 - 0.3 * baja) + 0.4 * fuego, brillo: 0.8 + 1.5 * fuego }; }
    return { u: entra(tr(t, Tlineas + a * 0.012, Tlineas + a * 0.012 + 0.28)), color: CORAL, al: 1, ancho: 3, brillo: 1.6 + fuego };
  }, { color: (i) => (i === 15 ? "255,255,255" : T.linea) });
  const uc = tr(t, llegaNuevo - 0.45, llegaNuevo);
  if (uc > 0 && uc < 0.82) { const A = k.proyecta(cam, cae(nodo(C, 15, tq, 1, L), Math.max(0, uc - 0.25))), B = k.proyecta(cam, cae(nodo(C, 15, tq, 1, L), uc)); if (A && B) l.linea(g, A.x, A.y, B.x, B.y, 1, { ancho: 3, brillo: 1.5 }); }
  const P = k.proyecta(cam, nodo(C, 15, tq, 1, L));
  if (P) { l.onda(g, P.x, P.y, tr(t, llegaNuevo, llegaNuevo + 0.7), 300, { color: T.linea, al: 0.9 }); l.chispas(g, P.x, P.y, tr(t, llegaNuevo, llegaNuevo + 0.5), { R: 180, n: 10, semilla: 4 }); l.onda(g, P.x, P.y, tr(t, Tlineas + 0.2, Tlineas + 0.9), 520, { color: CORAL }); }
}
