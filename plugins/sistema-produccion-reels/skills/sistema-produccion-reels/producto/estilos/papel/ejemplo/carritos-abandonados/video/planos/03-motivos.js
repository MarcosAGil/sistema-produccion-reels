// «Quitando a los que solo miraban, cuatro de cada diez se van por lo mismo: el envío y los gastos extra.»
// El sitio C de la hoja, debajo de los estudios; la cámara llega bajando con el hilo.
// - Fotograma 0: un ojo de cartón con «solo miraban» debajo.
// - «miraban»: una raya roja lo tacha y el ojo se va de lado; entran diez carritos en dos filas.
// - «cuatro»: cuatro se ponen rojos. «mismo»: los otros seis se apagan y los cuatro rojos bajan y se juntan.
// - «envío»: entra el camión rodando. «gastos»: sale el ticket con sus dos líneas en rojo, «Envío +» y «Gastos +».
// En «extra» empieza a crecer la barra del 40 % más abajo (plano 04).
import * as k from "#kit";
import * as gr from "../piezas.js";
import { v } from "#voz";
import { C, dibujaHoja, sitio } from "../mundo.js";

export const desde = (v) => v.frase(3).inicio;
export const entrada = "sigue";

const f3 = v.frase(3);
const T0 = f3.inicio, Tmir = f3.t("miraban"), Tcuatro = f3.t("cuatro"), Tmismo = f3.t("mismo"), Tenvio = f3.t("envío"), Tgastos = f3.t("gastos"), Textra = f3.t("extra");
const OJO = [0, C.y - 330];
// los diez carritos (dos filas de cinco); los rojos, salteados; a dónde van cuando se juntan
const PIES = gr.unidades(10, 5, 170, 0, C.y + 110, 180);
const ROJOS = [1, 3, 5, 8];
const GRUPO = [[-255, C.y + 420], [-85, C.y + 420], [85, C.y + 420], [255, C.y + 420]];
const TAM = 150;
const entraEn = (i) => Tmir + 0.25 + i * 0.045;
const rojoEn = (i) => Tcuatro - 0.05 + ROJOS.indexOf(i) * 0.08;
const CAMION = [-215, C.y + 720], TICKET = [160, C.y + 520];

function dibujaMotivos(g, c, t) {
  // el ojo de «solo miraban»: se tacha y se va
  const apa = k.entra(k.tramo(t, T0 - 0.2, T0 + 0.25)), tacha = k.entra(k.tramo(t, Tmir - 0.05, Tmir + 0.22)), va = k.suave(k.tramo(t, Tmir + 0.15, Tmir + 0.5));
  if (apa > 0 && va < 1) {
    const dx = -420 * va, al = 1 - va;
    gr.dePie(g, c, OJO[0] + dx, OJO[1], () => { g.translate(0, -80); gr.ojo(g, 240, { abre: apa, al }); }, { sombra: 160 * al });
    gr.texto(g, c, OJO[0] + dx, OJO[1] + 60, "solo miraban", { tam: 58, peso: 700, alinea: "center", al, aparece: k.tramo(t, T0, T0 + 0.3) });
    if (tacha > 0) gr.trazo(g, c, gr.curva([[OJO[0] - 250 + dx, OJO[1] - 20], [OJO[0] + 250 + dx, OJO[1] + 80]], { n: 4 }), tacha, { ancho: 12, color: "rojo", al });
  }
  // los diez carritos: entran cayendo; cuatro se ponen rojos y se juntan abajo; los demás se apagan
  const junta = k.suave(k.tramo(t, Tmismo - 0.1, Tmismo + 0.45)), apaga = k.tramo(t, Tmismo - 0.1, Tmismo + 0.3);
  const cosas = PIES.map((p, i) => {
    const j = ROJOS.indexOf(i), q = j >= 0 ? [k.mez(p[0], GRUPO[j][0], junta), k.mez(p[1], GRUPO[j][1], junta)] : p;
    return { i, q, z: gr.P(c, q[0], q[1])?.z ?? 0 };
  }).sort((a, b) => b.z - a.z);
  for (const { i, q } of cosas) {
    const cae = k.entra(k.tramo(t, entraEn(i), entraEn(i) + 0.3));
    if (cae <= 0) continue;
    const rojo = ROJOS.includes(i), u = rojo ? k.suave(k.tramo(t, rojoEn(i), rojoEn(i) + 0.16)) : 0, al = rojo ? 1 : 1 - 0.7 * apaga;
    gr.dePie(g, c, q[0], q[1] - (1 - cae) * 500, () => {
      g.translate(0, -0.44 * TAM);
      gr.carrito(g, TAM, { color: u > 0 ? gr.mezcla("tinta", "rojo", u) : "tinta", lleno: 1, cajas: rojo ? gr.mezcla("ambar", "rojo", 0.5 * u) : "ambar", al });
    }, { sombra: TAM * 0.9 * cae, al });
  }
  // el camión, que entra rodando por la izquierda
  const llega = k.sale(k.tramo(t, Tenvio - 0.2, Tenvio + 0.35));
  if (llega > 0) {
    const x = k.mez(-760, CAMION[0], llega);
    gr.dePie(g, c, x, CAMION[1], () => { g.translate(0, -100); gr.camion(g, 260, { rueda: (x - CAMION[0]) / 120 }); }, { sombra: 240 });
    gr.texto(g, c, CAMION[0], CAMION[1] + 50, "envío", { tam: 44, peso: 700, alinea: "center", color: "rojo", aparece: k.tramo(t, Tenvio + 0.1, Tenvio + 0.4) });
  }
  // el ticket de los gastos: se despliega y se escriben sus dos líneas en rojo
  const sale = k.entra(k.tramo(t, Tgastos - 0.2, Tgastos + 0.2));
  if (sale > 0) {
    gr.dePie(g, c, TICKET[0], TICKET[1] + 440, () => {
      g.translate(0, -440 - (1 - sale) * 60); g.scale(1.35, 1.35);
      gr.ticket(g, { n: 2, lineas: [{ texto: "Envío", color: "rojo" }, { texto: "Gastos", color: "rojo" }], u: k.tramo(t, Tgastos - 0.05, Textra + 0.15), al: sale });
    }, { sombra: 340 * sale });
  }
}
sitio({ nombre: "motivos", y0: C.y - 520, y1: C.y + 900, dibuja: dibujaMotivos });

export function dibuja(g, t) { dibujaHoja(g, t); }

export const momentos = { tacha: Tmir, caen: PIES.map((p, i) => entraEn(i) + 0.3), rojos: ROJOS.map(rojoEn), junta: Tmismo, camion: Tenvio, ticket: Tgastos };
