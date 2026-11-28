// Los efectos de pixelfx como ingredientes del look: fuego, humo, chispas, agua, luz, clima, bichos, recogidas,
// avisos de interfaz y transiciones. Cada uno es un archivo de src/pixelfx/fx/<categoría>/ (código MIT de Patch y
// Hugo Duprez); aquí se les da nombre en castellano y se dibujan desde el segundo t, sin estado: cualquier fotograma
// sale solo, como pide la carpeta.
//
//   fx(p, "fuego", t, x, y, { palette, seed, flip, angle, light, escala de tiempo: vel, ...opciones del efecto })
//     t: el segundo DENTRO del efecto (0 = su primer fotograma). Los de una vez no dibujan nada antes de 0 ni después de
//     acabar; los bucles se repiten solos. (x, y): su ancla (los pies, el punto del golpe, la base del fuego).
//   clima(p, "lluvia", t, { semilla }): cubre toda la pantalla (los de clima son de 320 x 180: se apilan).
//   EFECTOS: los nombres, con su archivo, lo que dura y si se repite (FX_INFO).
//   actorDe(p, dibuja, caja): la silueta de una persona tuya, para los efectos que envuelven a alguien (dormido,
//     mareado, ardiendo, escaneado...).
import { resolveOptions, createFrame, painterFor, hex } from "../pixelfx/core/index.js";
import { H, W, recorte } from "./pantalla.js";

import * as fogata from "../pixelfx/fx/fire/campfire.js";
import * as antorcha from "../pixelfx/fx/fire/torch.js";
import * as vela from "../pixelfx/fx/fire/candle.js";
import * as brasero from "../pixelfx/fx/fire/brazier.js";
import * as llamarada from "../pixelfx/fx/fire/flame-pillar.js";
import * as boladefuego from "../pixelfx/fx/fire/fireball.js";
import * as meteorito from "../pixelfx/fx/fire/meteor.js";
import * as explosion from "../pixelfx/fx/explosions/small-explosion.js";
import * as granexplosion from "../pixelfx/fx/explosions/big-explosion.js";
import * as humo from "../pixelfx/fx/explosions/smoke-bomb.js";
import * as pum from "../pixelfx/fx/explosions/cartoon-pow.js";
import * as fuegosArtificiales from "../pixelfx/fx/explosions/firework-burst.js";
import * as cohete from "../pixelfx/fx/explosions/firework-rocket.js";
import * as implosion from "../pixelfx/fx/explosions/implosion.js";
import * as polvo from "../pixelfx/fx/explosions/dirt-explosion.js";
import * as chispas from "../pixelfx/fx/impacts/hit-spark.js";
import * as golpeSeco from "../pixelfx/fx/impacts/blunt-hit.js";
import * as critico from "../pixelfx/fx/impacts/crit-hit.js";
import * as aterriza from "../pixelfx/fx/impacts/heavy-landing.js";
import * as onda from "../pixelfx/fx/impacts/ground-slam.js";
import * as rebote from "../pixelfx/fx/impacts/ricochet.js";
import * as rayo from "../pixelfx/fx/lightning/lightning-strike.js";
import * as chispazo from "../pixelfx/fx/lightning/spark-arc.js";
import * as descarga from "../pixelfx/fx/lightning/zap-hit.js";
import * as nubeTormenta from "../pixelfx/fx/lightning/storm-cloud.js";
import * as bobina from "../pixelfx/fx/lightning/tesla-coil.js";
import * as plasma from "../pixelfx/fx/lightning/plasma-ball.js";
import * as salpica from "../pixelfx/fx/water/splash.js";
import * as fuente from "../pixelfx/fx/water/fountain.js";
import * as gota from "../pixelfx/fx/water/drip.js";
import * as ondas from "../pixelfx/fx/water/ripples.js";
import * as burbujas from "../pixelfx/fx/water/bubbles.js";
import * as cascada from "../pixelfx/fx/water/waterfall.js";
import * as chorro from "../pixelfx/fx/water/water-jet.js";
import * as ola from "../pixelfx/fx/water/wave-crash.js";
import * as remolino from "../pixelfx/fx/water/whirlpool.js";
import * as geiser from "../pixelfx/fx/water/geyser.js";
import * as cristal from "../pixelfx/fx/ice/ice-crystal.js";
import * as escarcha from "../pixelfx/fx/ice/snowflake-burst.js";
import * as hieloRoto from "../pixelfx/fx/ice/ice-shatter.js";
import * as carambanos from "../pixelfx/fx/ice/icicle-fall.js";
import * as sol from "../pixelfx/fx/holy/sunburst.js";
import * as columnaLuz from "../pixelfx/fx/holy/holy-pillar.js";
import * as plumas from "../pixelfx/fx/holy/feather-burst.js";
import * as sanar from "../pixelfx/fx/holy/heal-aoe.js";
import * as holograma from "../pixelfx/fx/scifi/hologram.js";
import * as nucleo from "../pixelfx/fx/scifi/energy-core.js";
import * as laser from "../pixelfx/fx/scifi/laser-grid.js";
import * as teletransporte from "../pixelfx/fx/scifi/teleporter-pad.js";
import * as rayoTractor from "../pixelfx/fx/scifi/tractor-beam.js";
import * as pulso from "../pixelfx/fx/scifi/emp-blast.js";
import * as escaner from "../pixelfx/fx/scifi/scanner.js";
import * as fallo from "../pixelfx/fx/scifi/glitch.js";
import * as escudo from "../pixelfx/fx/scifi/force-field.js";
import * as puf from "../pixelfx/fx/spawn/poof.js";
import * as lluviaMonedas from "../pixelfx/fx/spawn/coin-drop.js";
import * as eclosion from "../pixelfx/fx/spawn/egg-hatch.js";
import * as portal from "../pixelfx/fx/spawn/spawn-portal.js";
import * as monedaGira from "../pixelfx/fx/pickups/coin-spin.js";
import * as gema from "../pixelfx/fx/pickups/gem-spin.js";
import * as recoge from "../pixelfx/fx/pickups/collect-burst.js";
import * as estrella from "../pixelfx/fx/pickups/power-star.js";
import * as cofre from "../pixelfx/fx/pickups/chest-open.js";
import * as corazon from "../pixelfx/fx/pickups/heart-pickup.js";
import * as llave from "../pixelfx/fx/pickups/key-glint.js";
import * as haz from "../pixelfx/fx/pickups/loot-beam.js";
import * as pocion from "../pixelfx/fx/pickups/potion.js";
import * as orbe from "../pixelfx/fx/pickups/xp-orb.js";
import * as confeti from "../pixelfx/fx/ui/confetti.js";
import * as monedas from "../pixelfx/fx/ui/coin-collect.js";
import * as nivel from "../pixelfx/fx/ui/level-up.js";
import * as logro from "../pixelfx/fx/ui/achievement.js";
import * as mision from "../pixelfx/fx/ui/quest-complete.js";
import * as cuentaAtras from "../pixelfx/fx/ui/countdown.js";
import * as numero from "../pixelfx/fx/ui/damage-number.js";
import * as numeroGordo from "../pixelfx/fx/ui/crit-number.js";
import * as combo from "../pixelfx/fx/ui/combo-counter.js";
import * as exclamacion from "../pixelfx/fx/ui/exclamation.js";
import * as barraGolpe from "../pixelfx/fx/ui/health-bar-hit.js";
import * as corazonRoto from "../pixelfx/fx/ui/heart-lost.js";
import * as dormido from "../pixelfx/fx/status/sleep.js";
import * as mareado from "../pixelfx/fx/status/confused.js";
import * as aturdido from "../pixelfx/fx/status/stunned.js";
import * as prisa from "../pixelfx/fx/status/haste.js";
import * as ardiendo from "../pixelfx/fx/status/burning.js";
import * as helado from "../pixelfx/fx/status/frozen.js";
import * as furia from "../pixelfx/fx/status/rage.js";
import * as enamorado from "../pixelfx/fx/status/charmed.js";
import * as lento from "../pixelfx/fx/status/slowed.js";
import * as flor from "../pixelfx/fx/nature/healing-bloom.js";
import * as hojas from "../pixelfx/fx/nature/leaf-storm.js";
import * as tornado from "../pixelfx/fx/nature/tornado.js";
import * as terremoto from "../pixelfx/fx/nature/quake.js";
import * as esporas from "../pixelfx/fx/nature/spore-burst.js";
import * as nubeToxica from "../pixelfx/fx/nature/poison-cloud.js";
import * as roca from "../pixelfx/fx/nature/boulder.js";
import * as pajaro from "../pixelfx/fx/critters/bird.js";
import * as mariposa from "../pixelfx/fx/critters/butterfly.js";
import * as peces from "../pixelfx/fx/critters/fish-school.js";
import * as rana from "../pixelfx/fx/critters/frog.js";
import * as babosa from "../pixelfx/fx/critters/slime.js";
import * as serpiente from "../pixelfx/fx/critters/snake.js";
import * as medusa from "../pixelfx/fx/critters/jellyfish.js";
import * as murcielago from "../pixelfx/fx/critters/bat.js";
import * as fuatuo from "../pixelfx/fx/critters/wisp.js";
import * as lluvia from "../pixelfx/fx/weather/rain.js";
import * as nieve from "../pixelfx/fx/weather/snow.js";
import * as niebla from "../pixelfx/fx/weather/fog.js";
import * as nubesClima from "../pixelfx/fx/weather/clouds.js";
import * as rayosDeLuz from "../pixelfx/fx/weather/god-rays.js";
import * as luciernagas from "../pixelfx/fx/weather/fireflies.js";
import * as estrellasFugaces from "../pixelfx/fx/weather/shooting-stars.js";
import * as aurora from "../pixelfx/fx/weather/aurora.js";
import * as hojasCaen from "../pixelfx/fx/weather/falling-leaves.js";
import * as petalos from "../pixelfx/fx/weather/cherry-blossoms.js";
import * as tormenta from "../pixelfx/fx/weather/storm.js";
import * as ventisca from "../pixelfx/fx/weather/blizzard.js";
import * as persianas from "../pixelfx/fx/transitions/blinds.js";
import * as quemar from "../pixelfx/fx/transitions/burn-away.js";
import * as crt from "../pixelfx/fx/transitions/crt-off.js";
import * as diamante from "../pixelfx/fx/transitions/diamond-wipe.js";
import * as glitch from "../pixelfx/fx/transitions/glitch-wipe.js";
import * as iris from "../pixelfx/fx/transitions/iris.js";
import * as disolver from "../pixelfx/fx/transitions/pixel-dissolve.js";
import * as astillas from "../pixelfx/fx/transitions/shatter-wipe.js";
import * as tajo from "../pixelfx/fx/transitions/slash-wipe.js";
import * as irisEstrella from "../pixelfx/fx/transitions/star-iris.js";
import * as impacto from "../pixelfx/fx/impacts/impact-frame.js";

// los nombres del look (en castellano) y su efecto
export const EFECTOS = {
  // fuego y humo
  fogata, antorcha, vela, brasero, llamarada, "bola-de-fuego": boladefuego, meteorito, humo, ardiendo,
  // explosiones e impactos
  explosion, "gran-explosion": granexplosion, pum, "fuegos-artificiales": fuegosArtificiales, cohete, implosion, polvo,
  chispas, "golpe-seco": golpeSeco, critico, aterriza, onda, rebote, impacto,
  // electricidad
  rayo, chispazo, descarga, "nube-de-tormenta": nubeTormenta, bobina, plasma,
  // agua y hielo
  salpica, fuente, gota, ondas, burbujas, cascada, chorro, ola, remolino, geiser, cristal, escarcha, "hielo-roto": hieloRoto, carambanos, helado,
  // luz
  sol, "columna-de-luz": columnaLuz, plumas, sanar, haz,
  // tecnología
  holograma, nucleo, laser, teletransporte, "rayo-tractor": rayoTractor, pulso, escaner, fallo, escudo,
  // aparecer y recoger
  puf, "lluvia-de-monedas": lluviaMonedas, eclosion, portal, "moneda-gira": monedaGira, gema, recoge, estrella, cofre, corazon, llave, pocion, orbe,
  // avisos de interfaz (sus palabras se cambian con la opción text, en castellano)
  confeti, monedas, nivel, logro, mision, "cuenta-atras": cuentaAtras, numero, "numero-gordo": numeroGordo, combo, exclamacion, "barra-golpe": barraGolpe, "corazon-roto": corazonRoto,
  // estados de una persona
  dormido, mareado, aturdido, prisa, furia, enamorado, lento,
  // naturaleza y bichos
  flor, hojas, tornado, terremoto, esporas, "nube-toxica": nubeToxica, roca, pajaro, mariposa, peces, rana, babosa, serpiente, medusa, murcielago, "fuego-fatuo": fuatuo,
  // clima (pantalla entera: mejor con clima())
  lluvia, nieve, niebla, "nubes-clima": nubesClima, "rayos-de-luz": rayosDeLuz, luciernagas, "estrellas-fugaces": estrellasFugaces, aurora, "hojas-caen": hojasCaen, petalos, tormenta, ventisca,
};
export const TRANSICIONES = { persianas, quemar, crt, diamante, glitch, iris, disolver, astillas, tajo, "iris-estrella": irisEstrella };

/** Lo que dura cada efecto, si se repite y su tamaño (para elegir sin abrir su archivo). */
export const FX_INFO = Object.fromEntries(Object.entries(EFECTOS).map(([k, m]) => [k, { dura: m.meta.duration, bucle: !!m.meta.loop, tam: m.meta.size, desc: m.meta.desc }]));
// avisos en castellano de lo que engaña al elegir
FX_INFO.pajaro.aviso = "vuela batiendo las alas: quieto sobre algo parece un pájaro muerto. Posado: K.pajaro(p, x, y).";
for (const k of ["lluvia", "nieve", "niebla", "nubes-clima", "rayos-de-luz", "luciernagas", "estrellas-fugaces", "aurora", "hojas-caen", "petalos", "tormenta", "ventisca"])
  FX_INFO[k].aviso = "clima de 320 x 180 con capa de fondo propia (bruma, prado o charcos): úsalo con K.clima, que la quita y lo apila.";
FX_INFO.peces.aviso = "un banco que nada en bucle: necesita agua alrededor (no flota en el aire).";

// ---- los efectos simulados se rehacen desde 0 con pasos fijos de 1/120 s: el mismo t da siempre lo mismo
const PASO = 1 / 120;
const vivos = new Map();
function simulado(mod, opts, clave, t) {
  const n = Math.max(0, Math.floor(t / PASO + 1e-6));
  let e = vivos.get(clave);
  if (!e || e.n > n) { e = { impl: mod.create(opts), n: 0 }; vivos.set(clave, e); if (vivos.size > 64) vivos.delete(vivos.keys().next().value); }
  while (e.n < n) { e.impl.update(PASO, opts); e.n++; }
  return e.impl;
}

/**
 * Dibuja el efecto `nombre` (de EFECTOS, o un módulo de pixelfx) en el segundo t de su vida, con el ancla en (x, y).
 * o: las opciones del efecto (palette, seed, text, size...) y { flip, angle, light, vel (velocidad: 2 = el doble de
 * rápido), capa ("back" | "front"), id (si el mismo efecto sale dos veces a la vez con las mismas opciones) }.
 */
export function fx(p, nombre, t, x, y, o = {}) {
  const mod = typeof nombre === "string" ? EFECTOS[nombre] || TRANSICIONES[nombre] : nombre;
  if (!mod) throw new Error(`No hay ningún efecto «${nombre}». Hay: ${Object.keys(EFECTOS).join(", ")}`);
  const meta = mod.meta, D = meta.duration, tt = t * (o.vel ?? 1);
  if (tt < 0 || (!meta.loop && tt >= D)) return false;
  const { vel, capa, id, flip, angle, light, x: _x, y: _y, ...resto } = o;
  if (resto.palette) resto.palette = resto.palette.map((c) => (typeof c === "number" ? "#" + [c & 255, (c >>> 8) & 255, (c >>> 16) & 255].map((v) => v.toString(16).padStart(2, "0")).join("") : c));
  const opts = resolveOptions(meta, resto);
  const local = meta.loop ? tt % D : tt;
  p.place(x, y, !!flip, angle ?? 0);
  p.fade = 1; p.lightK = light ?? 1;
  const impl = mod.create ? simulado(mod, opts, (typeof nombre === "string" ? nombre : meta.name) + JSON.stringify(resto) + (id ?? ""), local) : mod;
  if (capa !== "front" && impl.drawBack) { p.layer = "back"; impl.drawBack(p, local, opts); }
  if (capa !== "back") { p.layer = "front"; impl.draw(p, local, opts); }
  p.place(0, 0); p.lightK = 1; p.layer = "front";
  return true;
}

// los climas que traen su propio suelo o hierba por delante (se ven como una franja de prado en su base)
const CON_SUELO = new Set(["luciernagas", "lluvia", "tormenta", "hojas-caen", "petalos", "ventisca", "nieve", "niebla"]);
/**
 * Un efecto de clima sobre la pantalla (lluvia, nieve, niebla, luciérnagas, rayos de luz...), fijo a la pantalla.
 * Los de pixelfx miden 320 x 180 y traen una capa de fondo (bruma, prado, charcos) que tapa el cielo y lo que haya
 * detrás: por defecto NO se dibuja (fondo: false), y solo quedan las partículas. Se apilan de abajo arriba desde
 * `suelo` (y de pantalla donde está tu suelo, 200 si no se dice) y nada baja de ahí: la base de cada fila, donde algunos
 * pintan su prado o sus salpicaduras, se recorta en las filas de arriba. o: { semilla, suelo, hasta (y de arriba, 0),
 * fondo (true: con su capa de fondo, solo para un plano que sea todo clima), opciones (las del efecto) }.
 */
export function clima(p, nombre, t, o = {}) {
  const ox = p.frame.ox, oy = p.frame.oy, suelo = o.suelo ?? 200, arriba = o.hasta ?? 0, base = CON_SUELO.has(nombre) ? 18 : 0;
  const capa = o.fondo ? undefined : "front";
  for (let k = 0; suelo - k * (180 - base) > arriba; k++) {
    const y = suelo - k * (180 - base), y1 = k === 0 ? suelo : y - base;
    recorte(p, [0, Math.max(arriba, y - 180), W, y1], (q) => fx(q, nombre, t + k * 1.7, ox + 90, oy + y - 10, { seed: (o.semilla ?? 1) + k * 13, capa, ...o.opciones }));
  }
}

/**
 * La silueta de algo tuyo (una persona, un objeto) como «actor» de pixelfx, para los efectos que la envuelven: dormido,
 * mareado, ardiendo, helado, escaner, escudo... dibuja(q): lo dibuja con sus pies en (0, 0); caja: [x0, y0, x1, y1]
 * alrededor de los pies (p. ej. [-30, -80, 30, 2]). Se pasa como opción: fx(p, "dormido", t, x, y, { actor }).
 */
export function actorDe(dibuja, caja) {
  const [x0, y0, x1, y1] = caja.map(Math.round), w = x1 - x0, h = y1 - y0, f = createFrame(w, h, x0, y0);
  dibuja(painterFor(f));
  const data = new Uint8Array(w * h), pixels = new Uint32Array(w * h);
  let top = h;
  for (let i = 0; i < w * h; i++) if (f.color[i] >>> 24 === 255) { data[i] = 1; pixels[i] = f.color[i]; top = Math.min(top, Math.floor(i / w)); }
  return { mask: { w, h, data }, pixels, x: x0, y: y0, w, h, k: 2, head: [0, y0 + top], chest: [0, Math.round((y0 + top) * 0.6)] };
}

/** El color de un efecto como lista de hex (para palette): rampa("oro") de pantalla.js sirve tal cual. */
export const paleta = (lista) => lista.map((c) => (typeof c === "number" ? "#" + [c & 255, (c >>> 8) & 255, (c >>> 16) & 255].map((v) => v.toString(16).padStart(2, "0")).join("") : hex(c) && c));
