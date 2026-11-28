// El montaje: los planos de partida del despiece. Son de un móvil y una pila (sin datos: solo formas), para ver cómo
// se usan las piezas. En cada vídeo se reescriben: el producto, los planos y sus segundos (los de la voz).
// Un plano es una función build({ makeStage }) que devuelve { scene, camera, update(t) }. update recibe el segundo
// dentro del plano (y el del vídeo) y devuelve { dof, bloom, exposure, vineta, dibuja(g, cam) }; dibuja pinta encima
// las etiquetas, cotas y cifras (etiquetas.js). Todo sale de t.
import * as THREE from 'three';
import { easeInOut, easeOut, range, smooth, lerp, kf } from './anim.js';
import { camara, pon, orbita, rutaOrbita, enfoque } from './camaras.js';
import { columna, cota, etiqueta, acento } from './etiquetas.js';
import { corte } from './cortes.js';
import { movil, pila } from './productos.js';
import { brillo } from './efectos.js';

export const DURATION = 13.0;
// Los subtítulos los pone la carpeta (estilos/despiece/subtitulos.mjs): aquí no van.
export const CAPTIONS = [];
// [empieza a oscurecer, negro, sigue negro, vuelve]: un fundido a negro (pocas veces; lo normal es cortar)
export const FADES = [];

// ============ PLANO 1: el móvil cerrado en el estudio, se abre capa a capa y cada capa recibe su etiqueta ============
function despiezaMovil({ makeStage }) {
  const scene = makeStage({ paleta: 'grafito', tam: 1.6 });
  acento(scene.userData.paleta.acento);
  const z = movil(); scene.add(z.grupo);
  z.grupo.rotation.y = -0.3;
  const c = camara(30);
  const TA = 1.0, TE = 2.6; // empieza a abrirse; ya abierto
  return {
    scene, camera: c,
    update(t) {
      z.abrir(range(t, TA, TE), { escalon: 0.08, orden: 'inverso' });
      z.grupo.rotation.y = -0.3 + 0.12 * smooth(range(t, 0, 6)); // la mesa gira despacio todo el plano
      const cc = rutaOrbita(t, [
        [0, { ang: 0.0, elev: 0.62, dist: 5.0, mira: [0.05, 0.05, 0] }],
        [TE, { ang: -0.05, elev: 0.5, dist: 5.6, mira: [0.1, 0.5, 0] }],
        [6, { ang: -0.1, elev: 0.46, dist: 5.4, mira: [0.15, 0.5, 0] }],
      ]);
      pon(c, cc);
      const nombres = { cristal: 'Cristal', pantalla: 'Pantalla', marco: 'Marco', placa: 'Placa base', bateria: 'Batería', trasera: 'Trasera' };
      return {
        dof: enfoque(cc, [0, 0.4, 0], 0.0008), bloom: 0.25,
        dibuja: (g, cam) => columna(g, cam, Object.entries(z.anclas).map(([k, [p, q]], i) => ({
          ancla: z.punto(p, q), titulo: nombres[k], u: range(t, TE - 0.2 + i * 0.16, TE + 0.5 + i * 0.16),
        })), { x: 690, arriba: 380, abajo: 1180, hueco: 110 }),
      };
    },
  };
}

// ============ PLANO 2: el mismo móvil abierto; la cámara entra a la batería y las demás capas se vuelven fantasma ============
function resaltaBateria({ makeStage }) {
  const scene = makeStage({ paleta: 'grafito', tam: 1.6 });
  acento(scene.userData.paleta.acento);
  const z = movil(); scene.add(z.grupo);
  z.abrir(1); z.grupo.rotation.y = -0.5;
  const c = camara(30);
  return {
    scene, camera: c,
    update(t) {
      z.grupo.rotation.y = -0.5 + 0.1 * smooth(range(t, 0, 3.5));
      z.resaltar(['dentro'], smooth(range(t, 0.3, 1.1)));
      const bat = z.punto('dentro', [0.035, 0.03, 0.25]);
      const cc = rutaOrbita(t, [[0, { ang: -0.1, elev: 0.46, dist: 5.4, mira: [0.15, 0.5, 0] }], [1.6, { ang: 0.25, elev: 0.55, dist: 2.6, mira: bat.toArray() }], [3.5, { ang: 0.32, elev: 0.52, dist: 2.45, mira: bat.toArray() }]]);
      pon(c, cc);
      return {
        dof: enfoque(cc, bat.toArray(), 0.0012), bloom: 0.22,
        dibuja: (g, cam) => {
          etiqueta(g, cam, { ancla: z.punto(...z.anclas.bateria), x: 640, y: 700, n: '05', titulo: 'Batería', nota: 'de iones de litio', u: range(t, 1.5, 2.3) });
        },
      };
    },
  };
}

// ============ PLANO 3: una pila de pie que se parte en dos: sus capas, de fuera adentro, con su etiqueta ============
function cortaPila({ makeStage }) {
  const scene = makeStage({ paleta: 'noche', tam: 0.8 });
  acento(scene.userData.paleta.acento);
  const z = pila(); scene.add(z.grupo);
  const k = corte(z.grupo, { quita: [0, 0, 1] });
  const luz = brillo(0x8fc8ff); scene.add(luz);
  const c = camara(28);
  return {
    scene, camera: c,
    update(t) {
      k.pon(lerp(0.2, 0, easeOut(range(t, 0.15, 0.9))));
      z.grupo.rotation.y = 0.5 + 0.25 * smooth(range(t, 0, 3.5));
      luz.pon([0, 0.52, 0], 0.4, 0.6 * (1 - range(t, 0.9, 1.6)));
      const cc = orbita({ ang: 0.35, elev: kf(t, [[0, 0.32], [3.5, 0.22]]), dist: kf(t, [[0, 1.5], [3.5, 1.25]]), mira: [0, 0.25, 0], fov: 30 });
      pon(c, cc);
      const capas = [['funda', [0.069, 0.42, 0], 'Funda'], ['catodo', [0.05, 0.34, 0], 'Cátodo'], ['separador', [0.0325, 0.26, 0], 'Separador'], ['anodo', [0.018, 0.18, 0], 'Ánodo']];
      return {
        dof: enfoque(cc, [0, 0.25, 0], 0.001), bloom: 0.3,
        dibuja: (g, cam) => columna(g, cam, capas.map(([p, q, tt], i) => ({ ancla: z.punto(p, q), titulo: tt, u: range(t, 1.0 + i * 0.2, 1.7 + i * 0.2) })), { x: 680, arriba: 420, hueco: 120 }),
      };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 6.0, build: despiezaMovil },
  { start: 6.0, end: 9.5, build: resaltaBateria },
  { start: 9.5, end: DURATION + 1, build: cortaPila },
];
