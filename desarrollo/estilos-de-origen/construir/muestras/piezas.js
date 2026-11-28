// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código.
// Todas usan el mundo del motor (motor/src/mundo.js: el jardín con la casa y el agujero de la piscina), cada una con
// su encuadre y su momento (J.pon). Si añades una pieza al motor, añádele aquí su muestra.
import { mundo, HUECO, MONTON, SOL } from '/motor/src/mundo.js';
import { cam, place } from '/motor/src/anim.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
// e: el momento del jardín (lo que recibe J.pon); v: la cámara
const pieza = (nombre, texto, e, pos, mira, fov = 36) => P.push({ nombre, texto, build: ({ makeStage }) => {
  const J = mundo(makeStage), c = cam(fov);
  return { scene: J.scene, camera: c, update(lt, t) {
    J.pon({ t: (e.t ?? 0.6) + lt * 0.3, ...e });
    place(c, pos, mira);
    return { sombraEn: e.centroSombra || [0, 0, -5] };
  } };
} });

const LLENO = -0.16;
pieza('el jardín cortado', 'mundo(): bloque, casa, briznas', { cavado: 1 }, [1.1, 2.4, 17.5], [0, 0.55, -6]);
pieza('las capas del corte', 'tierra({capas}), CAPAS', { cavado: 0 }, [0.4, -2.2, 4.6], [0.2, -2.6, 0]);
pieza('el césped a rayas', 'briznas({zonas, rayas})', { cavado: 1 }, [-6.8, 0.8, 1.6], [-4.2, -0.2, -8]);
pieza('la casa', 'casa({ancho, fondo, plantas})', { cavado: 0 }, [3.2, 2.3, -3.0], [-0.6, 3.0, -13.5], 40);
pieza('árboles, setos y valla', 'arbol(), arbusto(), valla()', { cavado: 0 }, [-5.5, 1.6, -3.5], [-9.5, 2.6, -12.0], 42);
pieza('se cava: los terrones', 'bloque.set(k), terrones()', { cavado: 0.55, cavarDe: [-1, 2], t: 0.55 }, [5.6, 1.7, 2.6], [1.8, -0.4, -3.6]);
pieza('el montón y la pala', 'monton(), pala()', { cavado: 1 }, [MONTON.x + 2.6, 1.5, MONTON.z + 4.4], [MONTON.x - 0.2, 0.4, MONTON.z]);
pieza('la manguera y el chorro', 'manguera(puntos), chorro()', { cavado: 1, nivel: -1.55, chorroOp: 1, t: 0.8 }, [-2.2, 2.9, 2.6], [-0.7, -1.0, -3.0]);
pieza('el agua', 'agua(hueco): superficie y corte', { cavado: 1, nivel: LLENO }, [0.85, 2.6, 16.6], [0, 0.5, -6]);
pieza('la tierra se moja', "uHumedo (tierra mojada), flechas()", { cavado: 1, nivel: -0.5, humedo: [0.9, 1], flechasOp: 1, t: 0.9 }, [-1.2, -0.55, 6.4], [-1.3, -1.05, 0]);
pieza('el agujero medio vacío', 'agua: el fondo inclinado asoma', { cavado: 1, nivel: -1.42, humedo: [1.8, 1] }, [0.3, 0.75, 8.6], [0, -1.0, -2.4]);
pieza('desde arriba', 'una apertura en picado', { cavado: 0.5, cavarDe: [-1, 2], t: 0.5 }, [0.6, 21, -1.5], [0.2, -0.4, -7.5], 38);

export const SHOTS = P.map((p, i) => ({ start: i, end: i + 1, build: p.build, nombre: p.nombre, texto: p.texto }));
export const DURATION = SHOTS.length;
