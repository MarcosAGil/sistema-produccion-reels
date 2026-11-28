// De agujero a piscina (el arranque, 10 s). Un solo sitio, el jardín cortado como una tarta; la cámara no para.
//   01-excavar  «Si cavas un agujero en tu jardín y lo llenas con la manguera, tienes una piscina.»
//               la tierra sale volando del agujero, la manguera lo llena de agua de barro
//   02-empapa   «Pero la mitad de la tierra son huecos, y se bebe el agua como una esponja.»
//               (sigue) la cámara se acerca al corte: la tierra se oscurece desde el agua y el nivel baja
import { v as voz } from '/escena/voz.js';
import { mundo, HUECO, SOL } from './mundo.js';
import { cam, place, rutaCam, range, smooth, lerp, pulso } from './anim.js';

export const DURATION = voz.duracion;
export const CAPTIONS = [];
export const FADES = [];

const F1 = voz.frase(1), F2 = voz.frase(2);
export const T = {
  agujero: F1.t('agujero'), jardin: F1.t('jardín'), llenas: F1.t('llenas'), manguera: F1.t('manguera'), piscina: F1.t('piscina'),
  corte: (F1.fin + F2.inicio) / 2,
  pero: F2.inicio, tierra: F2.t('tierra'), huecos: F2.t('huecos'), bebe: F2.t('bebe'), agua: F2.t('agua'), esponja: F2.t('esponja'), fin2: F2.fin,
};
const LLENO = -0.16, VACIO = -1.42;   // se queda solo el fondo hondo: asoma el fondo de la parte de atrás

// lo que pasa en el jardín en cada segundo (los dos planos lo comparten)
export function estado(t) {
  const cava = [-0.9, T.jardin + 0.45];                   // de cavar: ya va por la mitad en el fotograma 0
  const cavado = lerp(0.42, 1, smooth(range(t, 0, cava[1])) * 0.85 + range(t, 0, cava[1]) * 0.15);
  const llena = smooth(range(t, T.llenas + 0.12, T.piscina + 0.1));
  const baja = smooth(range(t, T.huecos + 0.25, T.esponja + 0.45));
  const nivel = t < T.huecos ? lerp(HUECO.fondoDelante, LLENO, llena) : lerp(LLENO, VACIO, baja);
  const tarde = smooth(range(t, T.pero, DURATION));        // el sol se mueve: pasan las horas
  return {
    t, cavado, montonK: cavado, cavarDe: [cava[0], cava[1] - 0.75], nivel,
    chorroOp: range(t, T.llenas - 0.05, T.llenas + 0.1) * (1 - range(t, T.piscina + 0.25, T.piscina + 0.4)),
    humedo: [lerp(0.04, 0.55, smooth(range(t, T.huecos - 0.15, T.bebe))) + lerp(0, 1.5, smooth(range(t, T.bebe, T.esponja + 0.6))), range(t, T.huecos - 0.25, T.huecos)],
    flechasOp: range(t, T.huecos, T.huecos + 0.25) * (1 - range(t, T.esponja + 0.55, T.esponja + 0.85)),
    sol: [SOL[0] + 0.55 * tarde, SOL[1] - 0.14 * tarde, SOL[2] - 0.05 * tarde],
  };
}

// los encuadres que se repiten
export const ENC = {
  tarta: { pos: [0.75, 0.32, 3.3], mira: [0.3, -0.62, -2.6] },         // pegados al corte, delante del agujero que se cava
  general: { pos: [1.1, 2.4, 17.5], mira: [0.0, 0.55, -6] },             // la casa, el césped y el corte
  manguera: { pos: [-2.2, 2.9, 2.6], mira: [-0.7, -1.0, -3.0] },       // la boquilla y el chorro
  piscina: { pos: [0.85, 2.6, 16.6], mira: [0.0, 0.5, -6] },
  corte: { pos: [-1.5, -0.8, 5.2], mira: [-1.8, -1.2, 0] },             // pegados al corte: el agua y la tierra de su izquierda
  baja: { pos: [0.25, 0.45, 7.6], mira: [0.0, -1.0, -2.2] },          // de frente al corte: el nivel baja contra las capas
};
// la cámara del plano 01 (también la usa la apertura, para acabar igual)
export function camExcavar(t, inicio = ENC.tarta) {
  return rutaCam(t, [
    [0, inicio],
    [T.jardin + 0.25, ENC.general],
    [T.manguera + 0.15, ENC.manguera],
    [T.piscina + 0.2, ENC.piscina],
    [T.corte + 0.6, { pos: [0.7, 2.65, 17.2], mira: [0, 0.45, -6] }],
  ]);
}
function camEmpapa(t) {
  return rutaCam(t, [
    [T.corte - 0.6, ENC.piscina],
    [T.corte + 0.6, { pos: [0.7, 2.65, 17.2], mira: [0, 0.45, -6] }],
    [T.huecos - 0.1, ENC.corte],
    [T.bebe - 0.05, { pos: [-1.0, -0.55, 6.6], mira: [-1.2, -1.05, 0] }],
    [T.agua + 0.1, ENC.baja],
    [DURATION, { pos: [1.5, 1.35, 9.4], mira: [-0.1, -0.95, -2.8] }],
  ]);
}
export const ponCam = (c, e, t) => { const p = pulso(t, 0.8); place(c, e.pos.map((x, i) => x + p[i]), e.mira); };

function excavar({ makeStage }) {
  const J = mundo(makeStage), c = cam(38);
  return { scene: J.scene, camera: c, update(lt, t) {
    J.pon(estado(t));
    ponCam(c, camExcavar(t), t);
    return { sombraEn: [0, 0, -5] };
  } };
}
function empapa({ makeStage }) {
  const J = mundo(makeStage), c = cam(38);
  return { scene: J.scene, camera: c, update(lt, t) {
    J.pon(estado(t));
    ponCam(c, t < T.corte + 0.6 ? camExcavar(t) : camEmpapa(t), t);
    return { sombraEn: [0, 0, -5] };
  } };
}

export const SHOTS = [
  { start: 0, end: T.corte, build: excavar, tr: 'sigue' },
  { start: T.corte, end: DURATION, build: empapa },
];
