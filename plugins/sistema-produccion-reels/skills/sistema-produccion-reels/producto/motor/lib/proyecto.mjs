// Abre un proyecto para dibujarlo: su guion, su voz (cuándo se dice cada palabra) y sus planos.
//
// Un plano es un archivo de video/planos/ que exporta:
//   desde     cuándo empieza: una palabra ("sodio", "sol#2": 0,22 s antes de ella), un número de segundos o una función
//             que lo calcula (v.corte("sodio"), v.frase(4).corte).
//             El primero empieza en 0. Cada plano dura hasta que empieza el siguiente.
//   entrada   cómo se entra en él desde el anterior: "corte" (lo normal: otro sitio), "sigue" (el mismo sitio y la
//             misma cámara: no se ve ningún cambio) o "fundido" (un fundido de 0,3 s).
//   dibuja(g, t)   dibuja el fotograma del segundo t del vídeo (no del plano) en el lienzo g, de 1080 × 1920.
// Los planos se ordenan por cuándo empiezan, no por su nombre.
//
// En monigotes y explicativo-3d no hay video/planos/: los planos salen de video/escena/ (mira escena.mjs).
//
// Una apertura es otra versión de un plano del hook, en video/aperturas/, con el mismo número que el plano al que
// sustituye (aperturas/01-tunel.js en lugar de planos/01-fiesta.js). abrir(dir, { apertura: "01-tunel" }) la usa.
import { existsSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { fallo, leerJson } from "./comun.mjs";
import { abrirEscena, hayEscena } from "./escena.mjs";
import { CORTE, llenar, v } from "./voz-actual.js";

export const ADELANTO = CORTE; // la imagen nueva llega 0,22 s antes que su palabra: un corte justo en ella se siente tarde

export async function abrir(dir, { apertura = null } = {}) {
  const guion = leerJson(join(dir, "guion.json"));
  if (guion.variante) {
    const ruta = join(dir,'video',...(hayEscena(dir) ? ['escena'] : []),'variante.json');
    if (!existsSync(ruta)) fallo('Faltan los datos locales de la variante del proyecto.');
    const ficha = leerJson(ruta);
    if (ficha.id !== guion.variante || ficha.estilo !== guion.estilo || ficha.version !== guion.versionVariante || ficha.esquema !== 1)
      fallo('La variante local no coincide con el guion.');
    guion.tratamiento = ficha;
  }
  const ft = join(dir, "voz", "tiempos.json");
  if (!existsSync(ft)) fallo(`Este proyecto aún no tiene voz: node motor/voz.mjs ${dir}`);
  const tiempos = leerJson(ft);
  llenar(tiempos);
  if (hayEscena(dir)) {
    // monigotes, explicativo-3d: los planos son los de su escena (mira escena.mjs)
    const escena = await abrirEscena(dir, { apertura });
    const planos = escena.planos.filter((p) => p.desde < v.duracion);
    planos[0].desde = 0;
    planos.forEach((p, i) => (p.hasta = i + 1 < planos.length ? planos[i + 1].desde : v.duracion));
    return { dir, guion, v, planos, duracion: v.duracion, escena };
  }
  const carpeta = join(dir, "video", "planos");
  if (!existsSync(carpeta)) fallo(`Este proyecto aún no tiene planos: crea ${carpeta} con un archivo por plano.`);
  let archivos = readdirSync(carpeta).filter((f) => /\.m?js$/.test(f)).sort().map((f) => join(carpeta, f));
  if (apertura) {
    const otra = [".js", ".mjs"].map((x) => join(dir, "video", "aperturas", apertura + x)).find((r) => existsSync(r));
    if (!otra) fallo(`No hay ninguna apertura «${apertura}» en ${join(dir, "video", "aperturas")}.`);
    const num = apertura.match(/^(\d+)-/)?.[1];
    if (!num) fallo(`La apertura «${apertura}» tiene que empezar por el número del plano al que sustituye (01-...).`);
    archivos = archivos.filter((a) => !basename(a).startsWith(num + "-")).concat(otra);
  }
  const planos = [];
  for (const ruta of archivos) {
    const f = basename(ruta);
    let m;
    try { m = await import(pathToFileURL(ruta).href); }
    catch (e) { fallo(`El plano ${f} no se puede cargar:\n${e.stack || e}`); }
    if (typeof m.dibuja !== "function") fallo(`El plano ${f} no exporta dibuja(g, t).`);
    let desde;
    try { desde = cuando(m.desde ?? 0); }
    catch (e) { fallo(`El plano ${f}: ${e.message}`); }
    const entrada = m.entrada || "corte";
    if (!["corte", "sigue", "fundido"].includes(entrada)) fallo(`El plano ${f}: entrada «${entrada}» no existe (corte, sigue o fundido).`);
    planos.push({ id: f.replace(/\.m?js$/, ""), desde, entrada, dibuja: m.dibuja, desdeDicho: m.desde });
  }
  if (!planos.length) fallo(`No hay ningún plano en ${carpeta}.`);
  planos.sort((a, b) => a.desde - b.desde);
  planos[0].desde = 0;
  for (let i = 1; i < planos.length; i++) if (planos[i].desde - planos[i - 1].desde < 0.2)
    fallo(`Los planos ${planos[i - 1].id} y ${planos[i].id} empiezan casi a la vez (${planos[i - 1].desde.toFixed(2)} y ${planos[i].desde.toFixed(2)} s).`);
  planos.forEach((p, i) => (p.hasta = i + 1 < planos.length ? planos[i + 1].desde : v.duracion));
  return { dir, guion, v, planos, duracion: v.duracion };
}

// Una palabra, un número o una función → segundos del vídeo.
function cuando(d) {
  if (typeof d === "number") return d;
  if (typeof d === "function") return d(v);
  if (typeof d === "string") return Math.max(0, v.t(d) - ADELANTO);
  throw new Error(`desde tiene que ser una palabra, un número o una función (es ${typeof d}).`);
}
