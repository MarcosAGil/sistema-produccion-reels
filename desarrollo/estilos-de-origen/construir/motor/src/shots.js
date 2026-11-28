// Los planos de muestra del motor (sin voz): se cava el agujero, se llena con la manguera y la tierra se bebe el agua.
// En un proyecto, este archivo se reescribe con los segundos de su voz (mira estilos/construir/GUIA.md).
import { mundo, HUECO, SOL } from './mundo.js';
import { cam, place, pasa, rutaCam, range, smooth, lerp, pulso } from './anim.js';

export const DURATION = 8;
export const CAPTIONS = [];
export const FADES = [];

const CAVA = [0, 2.6], LLENA = [2.4, 4.4];
// lo que pasa, por segundos (los dos planos lo comparten: el segundo plano sigue donde acaba el primero)
function estado(t) {
  const cavado = lerp(0.4, 1, smooth(range(t, CAVA[0], CAVA[1])));
  const llena = range(t, LLENA[0] + 0.3, LLENA[1]);
  const baja = range(t, 4.8, 7.6);
  const nivel = t < 4.6 ? lerp(HUECO.fondoDelante, -0.18, smooth(llena)) : lerp(-0.18, -0.95, smooth(baja));
  return {
    t, cavado, montonK: cavado, cavarDe: [CAVA[0] - 0.8, CAVA[1] - 0.6], nivel,
    chorroOp: range(t, LLENA[0], LLENA[0] + 0.15) * (1 - range(t, 4.45, 4.6)),
    humedo: [lerp(0.05, 1.6, smooth(range(t, 4.6, 7.8))), range(t, 4.5, 4.9)],
    flechasOp: range(t, 5.2, 5.6) * (1 - range(t, 7.6, 7.95)),
    sol: [SOL[0] + 0.5 * smooth(range(t, 4.6, 8)), SOL[1] - 0.12 * smooth(range(t, 4.6, 8)), SOL[2]],
  };
}

function excavar({ makeStage }) {
  const J = mundo(makeStage), c = cam(34);
  return { scene: J.scene, camera: c, update(lt, t) {
    J.pon(estado(t));
    const v = rutaCam(t, [
      [0, { pos: [1.2, 0.9, 4.2], mira: [0.2, -0.4, -3] }],
      [2.4, { pos: [3.2, 3.2, 10.5], mira: [0, 0.2, -4] }],
      [4.5, { pos: [2.2, 3.6, 12.5], mira: [0, 0.6, -4.5] }],
    ]);
    const p = pulso(t, 1);
    place(c, v.pos.map((x, i) => x + p[i]), v.mira);
    return { sombraEn: [0, 0, -5] };
  } };
}
function empapa({ makeStage }) {
  const J = mundo(makeStage), c = cam(34);
  return { scene: J.scene, camera: c, update(lt, t) {
    J.pon(estado(t));
    const v = rutaCam(t, [
      [4.5, { pos: [2.2, 3.6, 12.5], mira: [0, 0.6, -4.5] }],
      [6.4, { pos: [0.6, 0.2, 7.2], mira: [0, -1.4, -1] }],
      [8, { pos: [-0.6, 0.6, 9.8], mira: [0, -1.2, -2] }],
    ]);
    const p = pulso(t, 1);
    place(c, v.pos.map((x, i) => x + p[i]), v.mira);
    return { sombraEn: [0, 0, -5] };
  } };
}

export const SHOTS = [
  { start: 0, end: 4.5, build: excavar, tr: 'sigue' },
  { start: 4.5, end: DURATION, build: empapa },
];
