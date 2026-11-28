// La otra apertura: desde el cielo. En el fotograma 0 la cámara está a 21 m, mirando abajo: el agujero en el césped a
// rayas y la tierra que sale volando; baja en picado y se pone delante del corte en «jardín». Desde ahí, igual que el
// plano 01 (acaba exactamente donde él).
import { mundo } from '../escena/src/mundo.js';
import { estado, camExcavar, ponCam } from '../escena/src/shots.js';
import { cam } from '../escena/src/anim.js';

export default (SHOTS) => { SHOTS[0].build = cielo; };

function cielo({ makeStage }) {
  const J = mundo(makeStage), c = cam(38);
  const ALTO = { pos: [0.6, 21, -1.5], mira: [0.2, -0.4, -7.5] };
  return { scene: J.scene, camera: c, update(lt, t) {
    J.pon(estado(t));
    ponCam(c, camExcavar(t, ALTO), t);
    return { sombraEn: [0, 0, -5] };
  } };
}
