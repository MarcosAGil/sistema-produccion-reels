// Los planos del vídeo. Esta es la plantilla del look «estudio»: UN plano mínimo que enseña cómo se usa el kit, sin
// ningún tema. Bórralo y escribe los tuyos (mira estilos/estudio/GUIA.md: el lenguaje, las piezas y cómo se dibuja
// algo nuevo).
//
// Un plano es una función build({ makeStage }) que devuelve { scene, camera, update(t) }:
//   - en build va lo pesado (el estudio, los objetos, las texturas); en update(t) solo se mueve.
//   - t son los segundos dentro del plano. Todo sale de t: nada se guarda de un fotograma al siguiente.
//   - update devuelve, todo opcional: dof (enfoque()), bloom (0,22), exposure (1), vineta (0,32) y dibuja(g, cam),
//     que pinta encima, en el lienzo de 1080 × 1920, las etiquetas, cotas, cifras y titulares (etiquetas.js).
import * as THREE from 'three';
import { range, smooth } from './anim.js';
import { camara, enfoque, pon, rutaOrbita } from './camaras.js';
import { acento, etiqueta } from './etiquetas.js';
import { mat } from './materiales.js';
import { placa, torno } from './formas.js';
import { sombras } from './estudio.js';

// La voz (la sirve la carpeta cuando hay voz/tiempos.json): v.t('palabra'), v.frase(n).corte, v.duracion.
// Aquí se carga sin romper si todavía no hay voz; en tus planos, mejor: import { v } from '/escena/voz.js';
const v = await import('/escena/voz.js').then((m) => m.v).catch(() => null);
const DUR = v && v.duracion ? v.duracion : 6;
// cuándo aparece la etiqueta: en la primera palabra de la frase 2 (o a los 1,2 s si no hay)
const T_ETIQUETA = v && v.frases.length > 1 ? v.frase(2).inicio : 1.2;

export const CAPTIONS = [];   // los subtítulos los pone la carpeta (estilos/estudio/subtitulos.mjs)
export const FADES = [];      // [empieza a oscurecer, negro, sigue negro, vuelve]: casi nunca

function muestra({ makeStage }) {
  // 1. El estudio: paleta y tamaño de lo que se enseña (tam, en unidades: 1 = 10 cm). El acento, el de la paleta.
  const scene = makeStage({ paleta: 'grafito', tam: 2 });
  acento(scene.userData.paleta.acento);

  // 2. Lo que se enseña, hecho con las formas base y los materiales: aquí, una pieza sin tema (una base redondeada
  //    satinada y una esfera de metal). En tu vídeo: tu objeto, un maniquí (figuras.js), columnas (datos.js)...
  const pieza = new THREE.Group();
  pieza.add(placa({ w: 1.6, l: 1.6, r: 0.35 }, 0.5, mat.mate(0x3b6fd6, 0.5), { bisel: 0.08 }));
  const bola = torno([[0, 0], [0.42, 0.42], [0, 0.84]], mat.aluminio(), { n: 48 });   // un perfil que gira
  bola.position.y = 0.5; pieza.add(bola);
  scene.add(sombras(pieza));

  // 3. La cámara de producto: gira despacio alrededor y se acerca un poco. Nunca tiembla ni deriva sola.
  const c = camara(30);
  return {
    scene, camera: c,
    update(t) {
      pieza.rotation.y = -0.4 + 0.5 * smooth(range(t, 0, DUR));            // la mesa gira
      const cc = rutaOrbita(t, [
        [0, { ang: 0.7, elev: 0.32, dist: 9, mira: [0, 0.6, 0] }],
        [DUR, { ang: 0.35, elev: 0.4, dist: 7.6, mira: [0, 0.6, 0] }],
      ]);
      pon(c, cc);
      return {
        dof: enfoque(cc, [0, 0.6, 0], 0.0008),
        // 4. Encima: una etiqueta pegada a la pieza (ancla en el mundo), que entra con u de 0 a 1
        dibuja: (g, cam) => etiqueta(g, cam, { ancla: [0.3, 1.1, 0.25], x: 640, y: 560, n: '01', titulo: 'Una pieza', nota: 'su nota corta', u: range(t, T_ETIQUETA, T_ETIQUETA + 0.8) }),
      };
    },
  };
}

// Los planos y sus segundos: start y end del vídeo. Con voz, cada plano empieza en el corte de su frase
// (v.frase(n).corte) y el último acaba en v.duracion.
export const SHOTS = [{ start: 0, end: DUR + 1, build: muestra }];
export const DURATION = DUR;
