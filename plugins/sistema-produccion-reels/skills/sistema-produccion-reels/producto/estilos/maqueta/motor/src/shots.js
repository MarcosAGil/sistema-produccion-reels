// Los planos de ESTE vídeo. Esto es la plantilla: un solo plano mínimo que enseña cómo se usa el kit del look maqueta.
// Se borra y se reescribe con los planos del guion (mira estilos/maqueta/GUIA.md, «Cómo se dibuja algo nuevo»).
//
// Cada plano es una función build({ escenario }) que devuelve { scene, camera, update(lt, t), dibujaUI(g, lt, t, P) }:
//   update recibe el segundo dentro del plano (lt) y el del vídeo (t), coloca todo y la cámara, y puede devolver
//   { tilt: { centro, ancho, fuerza }, ao: { radio, fuerza }, bloom, exposure }.
//   dibujaUI pinta la capa 2D (texto.js); P(x, y, z) da el sitio en pantalla de un punto del mundo.
// Todo sale del tiempo: nada se guarda de un fotograma al siguiente. Los segundos, de la voz (v.t, v.frase).
import { v } from '/escena/voz.js';
import { caja, cilindro, esfera, peana } from './formas.js';
import { trazado, cinta, cabeza } from './caminos.js';
import { camara, poner, retrato, mezcla } from './camara.js';
import { etiqueta, tarjeta, icCheck } from './texto.js';
import { COLOR } from './materiales.js';
import { back, easeInOut, range, smooth } from './anim.js';

export const DURATION = v.duracion;
export const CAPTIONS = [];      // vacío: los subtítulos los pone la carpeta
export const FADES = [];         // [empieza, lleno, sigue lleno, acaba, color]

// los segundos que mueven algo, juntos y sacados de la voz
const F1 = v.frase(1), F2 = v.frases.length > 1 ? v.frase(2) : null;
const T = { entra: F1.inicio, camino: F2 ? F2.inicio : F1.fin * 0.5, fin: DURATION };

// UN PLANO: una peana blanca con tres piezas; la cuarta, la que importa, en acento; un camino que se dibuja de la
// primera a la de acento cuando empieza la segunda frase, y su nombre en una tarjeta. La cámara gira despacio.
function plano({ escenario }) {
  const scene = escenario({ fondo: 'estudio' });             // estudio | azul | noche | dia | tarde | mar
  const base = peana({ ancho: 3.4, fondo: 2.6 }); scene.add(base);
  const y0 = base.userData.alto;                             // lo que va encima de la peana, a esta altura
  const a = caja(0.62, 0.62, 0.62); a.position.set(-1.0, y0, 0.35);
  const b = cilindro(0.3, 1.05); b.position.set(-0.1, y0, -0.55);
  const c = caja(0.5, 0.36, 0.9, { mat: 'hueso' }); c.position.set(0.25, y0, 0.55);
  const d = esfera(0.36, { mat: 'acento' }); d.position.set(1.05, y0, 0.05);
  scene.add(a, b, c, d);
  const tr = trazado([[-1.0, 0.95], [0.9, 0.95], [1.05, 0.62]], { radio: 0.25 });
  const ruta = cinta(tr, { color: COLOR.acento, ancho: 0.09, borde: 0.03, y: y0 + 0.004 }); scene.add(ruta);
  const punta = cabeza(COLOR.acento, 0.22, y0 + 0.004); scene.add(punta);
  const cam = camara(32);
  return {
    scene, camera: cam,
    update(lt, t) {
      // la pieza de acento entra con un bote al empezar la voz
      d.scale.setScalar(Math.max(0.001, back(range(t, T.entra, T.entra + 0.45), 2)));
      const u = easeInOut(range(t, T.camino, T.camino + 1.2)), dist = u * tr.largo;
      ruta.tramo(0, dist); punta.poner(tr, dist, t); punta.visible = u > 0 && u < 1;
      // de lejos y bajo a más cerca y más alto, girando un poco: nunca quieta
      const A = retrato([0, 0.4, 0.1], 2.1, { az: 18, elev: 22 }), B = retrato([0.2, 0.3, 0.2], 1.7, { az: 38, elev: 34 });
      poner(cam, mezcla(A, B, smooth(range(t, 0, T.fin))));
      scene.userData.foco(0, 0, 2.5);                         // la sombra, alrededor de lo que se ve
      return { tilt: { centro: 0.5, ancho: 0.2, fuerza: 5 }, ao: { radio: 0.45 } };
    },
    dibujaUI(g, lt, t, P) {
      const s = P(-1.0, y0 + 0.75, 0.35);
      etiqueta(g, s.x, s.y, 'Una pieza', range(t, T.entra + 0.2, T.entra + 0.6));
      const q = P(1.05, y0 + 0.85, 0.05);
      tarjeta(g, q.x, q.y, { titulo: 'Lo que importa', linea: 'en acento', icono: icCheck }, range(t, T.camino + 1.1, T.camino + 1.5));
    },
  };
}

export const SHOTS = [
  { start: 0, end: DURATION + 1, build: plano },
];
