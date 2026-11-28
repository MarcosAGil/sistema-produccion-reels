// «(la primera frase)»
// Lo que se ve, de la primera palabra a la última (lo mismo que dice plan.md). Este plano es solo un ejemplo de cómo
// se usa el kit: un fondo con su luz, una cosa grande que llega en la palabra clave y hace algo toda la frase, y la
// viñeta. Se reescribe entero para cada vídeo (GUIA.md, «Cómo se dibuja algo nuevo»).
import * as k from "#kit";
import { v } from "#voz";
import { LUZ_VIDEO } from "../mundo.js";

export const desde = 0; // el primer plano empieza en 0; los demás, en la palabra que trae lo nuevo ("palabra" o "palabra#2")

const f1 = v.frase(1);                 // la primera frase: f1.inicio, f1.fin, f1.t("palabra")
const LLEGA = f1.inicio, FIN = f1.fin; // cambia LLEGA por f1.t("tu-palabra-clave")

export function dibuja(g, t) {
  // 1. el sitio: nunca un color plano. Un fondo con la luz que lo ilumina (o k.habitacion, k.mesa, k.fondo + k.estrellas)
  k.ambiente(g, { luz: [540, 820], tinte: LUZ_VIDEO, fuerza: 0.45 });
  // 2. la cosa principal, grande (media pantalla): llega rápido en su palabra (k.entra) y luego gira toda la frase
  const u = k.entra(k.tramo(t, LLEGA, LLEGA + 0.5)), gira = k.tramo(t, LLEGA, FIN);
  const tam = k.mez(120, 420, u), x = 540, y = 1180;
  k.aura(g, x, y - tam * 0.6, tam * 3.2, LUZ_VIDEO, 0.35 * u);
  k.caja(g, x - tam / 2 - tam * 0.15 * gira, y - tam, tam, tam, tam * (0.6 + 0.3 * gira), "#4d8dff");
  // 3. lo que se nombra y el subtítulo no dice: una cifra o una flecha, quieta al menos medio segundo
  // k.cifra(g, 540, 700, "30 %", { golpe: k.pulso(t, f1.t("palabra"), 0.15) });
  // 4. la viñeta, siempre al final
  k.vineta(g, 0.55);
}
