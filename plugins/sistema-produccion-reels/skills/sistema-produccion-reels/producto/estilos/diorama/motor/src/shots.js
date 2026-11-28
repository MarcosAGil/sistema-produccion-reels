// Los planos de ESTE vídeo. Es la plantilla neutra del look diorama: se reescribe entera para cada tema.
// Enseña, en un solo plano, cómo se usa el kit: el cielo y el sol, un bloque de mundo cortado como una tarta, una
// persona que anda, una cosa hecha con las formas base y cortada para ver su interior, una etiqueta con la palabra
// clave y una cámara que rodea el bloque sin pararse. Las reglas están en estilos/diorama/GUIA.md; lo que el kit sabe
// dibujar, en estilos/diorama/muestras.jpg.
import { v as voz } from '/escena/voz.js';                        // «voz»: «v» se usa para otras cosas
import { range, smooth } from './anim.js';
import { cam, ponCam, rutaCam, encuadre } from './camara.js';
import { CAPAS, mat } from './materiales.js';
import { diorama } from './bloque.js';
import { arbol } from './naturaleza.js';
import { cajaR, cil, grupo, en } from './formas.js';
import { cortar } from './corte.js';
import { alguien, anda, camina } from './personas.js';
import { etiqueta } from './texto.js';
import { anillo } from './flechas.js';

export const DURATION = voz.duracion;                             // el vídeo dura lo que la voz
export const CAPTIONS = [];                                       // los subtítulos los pone la carpeta
export const FADES = [];                                          // fundidos a negro: [empieza, negro, sigue negro, vuelve]

// Los segundos salen de la voz: si cambia, los planos la siguen solos. En un vídeo de verdad: F1.t('palabra').
const F1 = voz.frase(1);
const CORTA = F1.inicio + (F1.fin - F1.inicio) * 0.3;            // cuando se corta la cosa
const NOMBRA = F1.inicio + (F1.fin - F1.inicio) * 0.5;           // cuando sale su etiqueta

function plano({ makeStage }) {
  // 1. El cielo y el sol (cielo: 'dia', 'tarde' o 'nublado'); sombra: medio ancho del bloque más 2 m.
  const scene = makeStage({ cielo: 'dia', sombra: 9 });

  // 2. El bloque de mundo: 10 × 7 m de césped, cortado por delante (z = 0) y por los lados, con las capas del suelo.
  //    En un vídeo: el sitio del tema (un jardín, una calle, una habitación, un trozo de mar...). Mira escenarios.js.
  const B = diorama({ ancho: 10, fondo: 7, alto: 2.6, capas: CAPAS.suelo, superficie: 'cesped' });
  scene.add(B.grupo);
  scene.add(arbol({ x: -3.4, z: -5.6, alto: 4, copa: 1.2, seed: 3, hojasN: 1400 }));

  // 3. Lo que importa: una cosa hecha con las formas base, a su tamaño real (aquí, un bloque de muestra de 1,4 m) y
  //    cortada por delante para ver lo de dentro. En un vídeo: el objeto del tema (una máquina, un depósito, un mueble).
  const cosa = grupo(
    en(cajaR(1.4, 1.2, 1.2, 0.12, mat.plastico(0xf2b84b, 0.45)), 0, 0.6, 0),
    en(cil(0.32, 0.32, 0.9, mat.metal(0x8a929c, 0.3)), 0, 0.6, 0),
  );
  cosa.position.set(1.6, 0, -3.2); scene.add(cosa);
  const corte = cortar(cosa, { punto: [0, 0, -3.2], normal: [0, 0, 1], relleno: 0xf4ead8 });

  // 4. Una persona que cruza el bloque andando (mira a donde va; la pose sale de t).
  const p = alguien(3, { ropa: 0x2f6fd6 });
  scene.add(p.root);
  const camino = [[-3.8, -1.6], [-1.6, -2.0], [-0.2, -2.6]];

  // 5. La etiqueta con la palabra clave de la frase, colgada sobre la cosa, y un anillo que la resalta.
  const et = etiqueta({ en: [1.6, 1.25, -3.2], alto: 0.9 }); scene.add(et);
  const an = anillo({ en: [1.6, 0.03, -3.2], radio: 1.25 }); scene.add(an);

  const c = cam(32);
  const general = encuadre(B, { ang: 36, elev: 27, encima: 4 });                       // encima: lo más alto (el árbol)
  const cerca = encuadre([[-1, -2.6, 0], [4.4, -2.6, 0], [-3.4, 4.2, -5.6], [4.4, 1.6, -4.4]], { ang: 22, elev: 19 });   // con lo alto del árbol: fuera de los subtítulos
  return {
    scene, camera: c,
    update(lt, t) {
      corte.set(smooth(range(t, CORTA - 0.3, CORTA + 0.5)));
      const u = range(t, 0, voz.duracion * 0.8);
      camina(p, camino, u); p.pose(anda(t));
      const f = voz.frases.find((x) => t < x.fin) || voz.frases[voz.frases.length - 1];
      et.set(String(f.clave || f.texto.split(' ')[0]).toUpperCase(), smooth(range(t, NOMBRA - 0.2, NOMBRA + 0.4)));
      an.set(t, smooth(range(t, NOMBRA, NOMBRA + 0.5)));
      // la cámara: del bloque entero (primer fotograma) a uno más cerrado sobre la cosa, sin parar. encuadre() calcula
      // la distancia y el punto que se mira para que lo que le pasas quepa debajo de los subtítulos.
      const e = rutaCam(t, [[0, general], [voz.duracion, cerca]]);
      ponCam(c, e, t);
      et.mira(c);                                                   // después de la cámara
      return { sombraEn: [0, 0, -3.5] };
    },
  };
}

export const SHOTS = [
  { start: 0, end: DURATION, build: plano },                       // tr: 'sigue' haría que el siguiente entre sin corte
];
