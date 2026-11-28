// Los planos de ESTE vídeo (la plantilla neutra del look explicativo-3d: se reescribe entera para cada tema).
// Enseña, en un solo plano, cómo se usa el kit: el escenario y la luz, una persona que actúa, un objeto hecho con las
// formas base, un dato en el mundo, una flecha que une dos cosas y una cámara que se acerca. Las reglas y las piezas
// están en estilos/explicativo-3d/GUIA.md; lo que el kit sabe dibujar, en estilos/explicativo-3d/muestras.jpg.
import * as THREE from 'three';
import { v as voz } from '/escena/voz.js';                       // «voz»: «v» se usa mucho para otras cosas
import { cam, place, range, smooth, lerp, shake } from './anim.js';
import { mezclaCam } from './camara.js';
import { mat } from './materiales.js';
import { cajaRedonda, esfera, grupo, apoyar } from './formas.js';
import { makeHuman } from './personas.js';
import { depie, senalar, mezclaPoses } from './poses.js';
import { suelo } from './escenarios.js';
import { etiqueta } from './texto.js';
import { flechaCurva, peana } from './diagramas.js';

export const DURATION = voz.duracion;                            // el vídeo dura lo que la voz
export const CAPTIONS = [];                                      // los subtítulos los pone la carpeta
export const FADES = [];                                         // fundidos a negro: [empieza, negro, sigue negro, vuelve]

// Los segundos salen de la voz: si cambia, los planos la siguen solos.
const F1 = voz.frase(1);
const GESTO = F1.inicio + (F1.fin - F1.inicio) * 0.35;           // cuando señala (en un vídeo de verdad: F1.t('palabra'))

function plano({ makeStage }) {
  // 1. El escenario: cielo de día, suelo claro, sol suave con sombra. shadowSize: los metros que cubre la sombra.
  //    escala: 'metros' (personas, muebles) o 'mesa' (monedas, una taza: la sombra se ajusta a cosas pequeñas).
  const scene = makeStage({ cielo: 'dia', suelo: suelo('hormigon', 40), shadowSize: 2.5, sunDir: [-3, 6, 4], escala: 'metros' });

  // 2. Una persona: ropa de hoy, en el suelo y mirando a +z. Se gira hacia lo que mira.
  const h = makeHuman('sudadera', { ropa: 0x2f8f6b });
  h.root.position.set(-0.3, 0, -0.55); h.root.rotation.y = 0.55; scene.add(h.root);

  // 3. Lo que importa: un objeto nuevo hecho con formas base y materiales del kit (aquí, una «cosa» de muestra), a su
  //    tamaño real, sobre una peana alta (lo importante, lejos de los subtítulos). En un vídeo de verdad, lo del tema: un objeto del kit o uno nuevo como este.
  const pe = peana({ radio: 0.22, alto: 0.55, borde: 0xd9483b }); pe.position.set(0.2, 0, 0.35); scene.add(pe);
  const cosa = apoyar(grupo(
    cajaRedonda(0.26, 0.26, 0.26, 0.05, mat.plastico(0xf2b84b)),
    esfera(0.06, mat.plastico(0xd9483b), [0, 0.17, 0]),
  ));
  cosa.position.set(0.2, pe.alto, 0.35); scene.add(cosa);

  // 4. Un dato en el mundo, junto a lo que mide: una etiqueta con su medida (aquí, el lado de la cosa). Un dato, no la
  //    frase: el texto de la voz ya lo ponen los subtítulos; dentro del mundo va lo que la imagen no dice sola.
  const et = etiqueta({ alto: 0.07 }); scene.add(et);

  // 5. Una flecha que une a la persona con la cosa y se dibuja cuando la señala.
  //    (empieza en su mano: se pone la postura un momento para saber dónde queda)
  h.setPose(senalar('r', -0.1)); h.root.updateMatrixWorld(true);
  const m0 = h.j.rWr.getWorldPosition(new THREE.Vector3());
  const fl = flechaCurva({ desde: [m0.x + 0.08, m0.y - 0.05, m0.z + 0.05], hasta: [0.1, 0.92, 0.35], alto: 0.12, grosor: 0.012, color: 0x2f6fd6 });
  scene.add(fl);

  const c = cam(34);
  return {
    scene, camera: c,
    update(lt, t) {
      // la persona: de pie, respirando; señala en GESTO y sonríe
      const k = smooth(range(t, GESTO - 0.3, GESTO + 0.2));
      h.setPose(mezclaPoses(depie(t), [senalar('r', -0.1), k]));
      h.setMano('r', k > 0.5 ? 'señala' : 'puño');
      h.setCara({ sonrisa: 0.3 + 0.5 * k, cejas: 0.4 * k, ojos: t % 3.1 < 0.08 ? 0 : 1 });   // parpadea cada 3,1 s
      // el dato: sale cuando la señala, del borde de la cosa hacia arriba y a un lado (lejos de los subtítulos)
      et.set([0.33, pe.alto + 0.2, 0.35], [0.5, pe.alto + 0.55, 0.35], '26 cm', smooth(range(t, GESTO + 0.2, GESTO + 0.5)));
      cosa.rotation.y = t * 0.4;
      fl.set(smooth(range(t, GESTO, GESTO + 0.6)));
      // la cámara: de un plano medio a uno más cerrado sobre lo que importa, sin parar del todo. Persona de 1,8 m entera
      // y de pie: la cámara a unos 4 m (con fov 34 se ven 0,35 × 4 = 1,4 m de ancho en su plano). Lo importante entre
      // y 300 y 1260 del cuadro: por debajo van los subtítulos (y 1320) y lo que tapa Instagram.
      const A = { pos: [0.0, 0.95, 4.4], mira: [-0.02, 0.72, 0] }, B = { pos: [0.08, 0.9, 3.7], mira: [0.04, 0.68, 0.1] };
      const vc = mezclaCam(A, B, range(t, 0, voz.duracion));
      const s = shake(t, 0.5);
      place(c, vc.pos.map((x, i) => x + s[i]), vc.mira);
      return { dof: { focus: c.position.distanceTo(cosa.position), aperture: 0.006, maxblur: 0.008 }, bloom: 0.4, sombraEn: [0, 0, 0] };
    },
  };
}

export const SHOTS = [
  { start: 0, end: DURATION, build: plano },                      // tr: 'sigue' haría que el siguiente entre sin corte
];
