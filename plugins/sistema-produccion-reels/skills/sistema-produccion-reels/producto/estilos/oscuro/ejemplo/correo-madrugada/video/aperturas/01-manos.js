// La otra apertura: su cara enorme, iluminada por la pantalla, sonriendo; sus manos suben de golpe desde abajo,
// abiertas, como quien suelta el volante. Lo que hace él, en lugar de lo que hace la máquina (el teclado de 01).
import * as K from "../escena/src/boceto.js";
import { oficina } from "../escena/src/sitios.js";
import { golpe } from "../escena/src/camara.js";

const { C } = K;
const sube = (lt) => 1 - Math.pow(1 - Math.min(1, lt / 0.32), 3);

function manos(lt) {
  const u = sube(lt), y = 1720 - 560 * u;
  return K.escena(oficina({ sinVentana: true, reloj: { x: 840, y: 190, r: 80, hora: 10, min: 0 } }), K.luzPantalla(512, 760, 460, 520, 0.2),
    K.persona({ pelo: "raya", lunar: true, x: 512, y: 560, s: 1.45, gesto: "sonrisa", sudor: 1, mira: [0, -0.2] }),
    u < 0.98 ? K.rayas(250, y + 250, 260, 90, 3, 60, C.blanco) + K.rayas(780, y + 240, 260, 90, 3, 60, C.blanco) : "",
    K.mano({ x: 250, y, s: 1.35, rot: -14, manga: C.palido }), K.mano({ x: 780, y: y - 10, s: 1.35, rot: 14, espejo: true, manga: C.palido }));
}

export default (SHOTS) => {
  SHOTS[0].dibujo = manos;
  SHOTS[0].nombre = "manos";
  SHOTS[0].camara = golpe([512, 820], 1.0, 1.25);
};
