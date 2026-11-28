// «Dejó que una IA contestara sus correos»: los planos (mira plan.md). Un dibujo nuevo cada segundo, más o menos, con
// su cámara. El rojo es la IA: las teclas que se hunden solas, la fila del correo de las tres y su reflejo en los ojos.
import { v } from "/escena/voz.js";
import * as K from "./boceto.js";
import { teclado, monitor, bandeja, mesa, sobre, taza, relojPared, calendario, silla } from "./objetos.js";
import { pared, oficina, noche } from "./sitios.js";
import { acerca, aleja, golpe, paneo } from "./camara.js";

const { C } = K;
export const DURATION = v.duracion;

// los segundos que mueven algo (sonidos.js usa los mismos)
export const T = {
  contestara: v.t("contestara"), para: v.t("para"), al: v.t("Al"), jefe: v.t("jefe"), nunca: v.t("nunca"),
  escrito: v.t("escrito"), bien: v.t("bien"), hasta: v.t("Hasta"), a: v.frase(3).t("a"), tres: v.t("tres"), madrugada: v.t("madrugada"),
};

// los personajes: siempre la misma cabeza
export const el = (o = {}) => ({ pelo: "raya", lunar: true, ...o });
export const jefe = (o = {}) => ({ pelo: "calvo", forma: "redonda", bigote: true, chaqueta: C.medio, ...o });
const sat = (u) => Math.max(0, Math.min(1, u));
const frena = (u) => 1 - Math.pow(1 - sat(u), 3);

// las teclas que se hunden solas: unas cuantas a la vez, cambiando deprisa (como alguien que escribe muy rápido)
export function pulsadas(t) {
  const paso = Math.floor(t * 14), r = [];
  for (let j = 0; j < 4; j++) r.push(((paso + j * 5) * 37 + j * 11) % 53);   // cuatro teclas de las letras
  return r;
}
// las manos levantadas por encima del teclado, con su sombra en las teclas
function manosArriba(lt, o = {}) {
  const sube = 6 * Math.sin(lt * 5);
  let s = `<ellipse cx="250" cy="1080" rx="140" ry="60" fill="#000" opacity="0.3"/><ellipse cx="780" cy="1060" rx="140" ry="60" fill="#000" opacity="0.3"/>`;
  s += K.mano({ x: 230, y: 600 + sube, s: 1.3, rot: 16, dorso: true, espejo: true, manga: C.palido });
  s += K.mano({ x: 800, y: 585 - sube, s: 1.3, rot: -16, dorso: true, manga: C.palido });
  return s;
}

// 01 · el teclado que escribe solo, con sus manos levantadas por encima
function teclado01(lt, t) {
  return K.escena(pared({ relleno: C.oscuro }), mesa({ y: 520, relleno: C.medio }),
    teclado({ x: 512, y: 1060, w: 1180, rot: -5, pulsadas: pulsadas(t), acento: true }),
    manosArriba(lt));
}
// 02 · la pantalla con la bandeja; los sobres salen de ella hacia la cámara
function sobres(lt) {
  let s = "";
  for (let i = 0; i < 6; i++) {
    const p = (lt - i * 0.11) / 0.5;
    if (p <= 0 || p >= 1.2) continue;
    const q = sat(p), dir = [[-1, -0.6], [1, -0.4], [-0.7, 0.6], [0.9, 0.7], [-1.1, 0], [0.4, -1]][i];
    const x = 512 + dir[0] * 620 * q * q, y = 560 + dir[1] * 700 * q * q, sc = 0.35 + 2.1 * q * q;
    if (q > 0.15) s += K.rayas(x - dir[0] * 160 * sc, y - dir[1] * 160 * sc, 110 * sc, Math.atan2(dir[1], dir[0]) * 180 / Math.PI + 180, 3, 34 * sc, C.blanco);
    s += sobre({ x, y, s: sc, rot: dir[0] * 20 * q });
  }
  return K.escena(pared({ relleno: C.oscuro }),
    monitor({ x: 50, y: 250, w: 924, h: 620, luz: 0.3, pantalla: (x, y, w, h) => bandeja(x, y, w, h, { filas: 6, baja: 2 * frena(lt / 1.0) }) }),
    mesa({ y: 1030 }), teclado({ x: 512, y: 1260, w: 900 }), s);
}
// 03 · echado hacia atrás, tranquilo, mirando al techo; la taza humea
function relajado(lt) {
  const o = el({ x: 512, y: 600, s: 1.2, gesto: "contento", rot: -5, giroCuerpo: -3, mira: [0.1, -0.3] });
  return K.escena(oficina({ reloj: { x: 210, y: 210, r: 95, hora: 11, min: 5 }, ventanaX: 640 }),
    K.torso({ ...o, rot: -3 }), K.cabeza(o),
    mesa({ y: 1260 }), taza({ x: 800, y: 1220, s: 1.3, vapor: 0.2 + lt * 0.25 }));
}
// 04 · el calendario lleno de cruces: la hoja de encima se va
function mes(lt) {
  return K.escena(pared({ relleno: C.fondo }), calendario({ x: 192, y: 380, w: 640, tachados: 30, arranca: Math.min(1, Math.pow(lt / 0.55, 2)) }));
}
// 05 · el jefe, encantado
function jefe05() {
  return K.escena(oficina({ ventanaX: 60 }),
    K.persona(jefe({ x: 540, y: 600, s: 1.3, gesto: "contento", g: { abre: 0.95, boca: "sonrisa", pup: 8 }, mira: [0.2, 0.1] })));
}
// 06 · los dos: la mano del jefe en su hombro y él sonriendo demasiado
function hombro(lt) {
  const pal = lt < 0.6 ? 10 * Math.max(0, Math.sin(lt * 10.5)) : 0;   // dos palmaditas y quieta
  return K.escena(oficina({ sinVentana: true, reloj: { x: 860, y: 200, r: 80, hora: 11, min: 20 } }),
    K.persona(jefe({ x: 300, y: 560, s: 1.0, gesto: "contento", g: { abre: 0.95, boca: "sonrisa", pup: 8 }, mira: [0.6, 0.2] })),
    K.persona(el({ x: 640, y: 760, s: 1.05, gesto: "sonrisa", sudor: 1, mira: [-0.4, 0] })),
    K.mano({ x: 390, y: 1110 + pal, s: 0.9, rot: 98, dorso: true, manga: C.medio, puno: C.blanco }));
}
// 07 · su sonrisa, enorme; los ojos se le van hacia la pantalla
function sonrisa(lt, t) {
  const u = frena((t - T.escrito - 0.35) / 0.6), cae = frena((lt - 0.2) / 0.9);
  return K.escena(pared({ relleno: C.fondo }),
    K.cabeza(el({ x: 512, y: 560, s: 2.5, gesto: "sonrisa", sudor: 1, mira: [1.3 * u, 0.3 * u] })),
    K.gota(860 - 10 * cae, 330 + 260 * cae, 2.2));
}
// 08 · por encima de su hombro: Enviados; la lista corre y se para en una fila roja
function enviados(lt, t) {
  const baja = 3.5 * (1 - frena((t - T.hasta) / 0.9));
  return K.escena(oficina({ ventanaX: 700, ventanaY: 60 }),
    monitor({ x: 110, y: 200, w: 830, h: 600, pantalla: (x, y, w, h) => bandeja(x, y, w, h, { filas: 6, marcada: 2, carpeta: 1, baja, alto: 96 }) }),
    mesa({ y: 1000 }), taza({ x: 830, y: 1060, s: 0.8 }),
    K.nuca({ x: 300, y: 1180, s: 1.2 }));
}
// 09 · la oficina a oscuras: el reloj a las tres, la silla vacía y el teclado que sigue escribiendo
function tres(lt, t) {
  return K.escena(noche(oficina({ noche: true, sinVentana: true }) + mesa({ y: 1000 }), 0.35),
    relojPared({ x: 512, y: 300, r: 170, hora: 3, min: 0 }), `<rect x="-60" y="-60" width="1144" height="700" fill="#000" opacity="0.18"/>`,
    monitor({ x: 230, y: 560, w: 560, h: 360, luz: 0.35, pie: false, pantalla: (x, y, w, h) => bandeja(x, y, w, h, { filas: 5, carpeta: 1, marcada: 0, alto: 70 }) }),
    teclado({ x: 470, y: 1150, w: 760, rot: -4, pulsadas: pulsadas(t), acento: true }),
    silla({ x: 860, y: 1000, s: 0.75, rot: 14 }),
    `<rect x="-60" y="1300" width="1144" height="400" fill="#000" opacity="0.3"/>`);
}
// 10 · su cara, aterrada: la fila roja se le refleja en los ojos, que se encogen
function miedo(lt) {
  const u = frena(lt / 1.2);
  return K.escena(pared({ relleno: C.oscuro }), K.luzPantalla(512, 660, 520, 560, 0.2),
    K.persona(el({ x: 512, y: 640, s: 1.9, gesto: "asustado", sudor: 3, pupila: 1 - 0.4 * u, mira: [0, 0.1], reflejo: C.acento })));
}

export const SHOTS = [
  { start: 0, end: T.contestara, nombre: "teclado", dibujo: teclado01, camara: golpe([512, 860], 1.0, 1.28), goteo: true },
  { start: T.contestara, end: T.para, nombre: "sobres", dibujo: sobres, camara: acerca([512, 620], 1.05, 1.3) },
  { start: T.para, end: T.al, nombre: "relajado", dibujo: relajado, camara: aleja([512, 640], 1.45, 1.12), goteo: true },
  { start: T.al, end: T.jefe, nombre: "mes", dibujo: mes, camara: acerca([512, 760], 1.15, 1.35) },
  { start: T.jefe, end: T.nunca, nombre: "jefe", dibujo: jefe05, camara: acerca([540, 700], 1.1, 1.38), goteo: true },
  { start: T.nunca, end: T.escrito, nombre: "hombro", dibujo: hombro, camara: paneo([470, 805], [530, 812], 1.15) },
  { start: T.escrito, end: T.hasta, nombre: "sonrisa", dibujo: sonrisa, camara: acerca([512, 700], 1.0, 1.2), goteo: true },
  { start: T.hasta, end: T.a, nombre: "enviados", dibujo: enviados, camara: acerca([520, 430], 1.05, 1.45) },
  { start: T.a, end: T.madrugada, nombre: "tres", dibujo: tres, camara: golpe([512, 700], 1.0, 1.25), goteo: true },
  { start: T.madrugada, end: DURATION + 1, nombre: "miedo", dibujo: miedo, camara: acerca([512, 680], 1.0, 1.35, { temblor: 3 }), goteo: true },
];
