// Los planos del vídeo. Esta es la plantilla del look «caramelo»: UN plano mínimo que enseña cómo se usa el kit, sin
// ningún tema. Bórralo y escribe los tuyos (mira estilos/caramelo/GUIA.md: el lenguaje, las piezas y cómo se dibuja
// algo nuevo; y estilos/caramelo/muestras.jpg: todo lo que el kit sabe dibujar).
//
// Un plano es una función build({ makeStage }) que devuelve { scene, camera, update(t) }:
//   - en build va lo pesado (el estudio, las piezas, las texturas); en update(t) solo se mueve.
//   - t son los segundos dentro del plano. Todo sale de t: nada se guarda de un fotograma al siguiente.
//   - update devuelve, todo opcional: dof (enfoque()), bloom (0,2), exposure (1), vineta (0,2) y dibuja(g, cam), que
//     pinta encima, en el lienzo de 1080 × 1920, las etiquetas y los rótulos (rotulos.js).
import { range } from './anim.js';
import { caida, aplastar, respira } from './anim.js';
import { camara, enfoque, golpe, llega, empuje, pon } from './camara.js';
import { C } from './materiales.js';
import { campo } from './campo.js';
import { letras } from './hinchado.js';
import { gelatina, hacerGelatina } from './formas.js';
import { contacto } from './escenario.js';
import { etiqueta } from './rotulos.js';

// La voz (la sirve la carpeta cuando hay voz/tiempos.json): v.t('palabra'), v.frase(n).inicio, v.duracion.
// Aquí se carga sin romper si todavía no hay voz; en tus planos, mejor: import { v } from '/escena/voz.js';
const v = await import('/escena/voz.js').then((m) => m.v).catch(() => null);
const DUR = v && v.duracion ? v.duracion : 6;
// cuándo cae lo importante: medio segundo después de empezar la frase 1 (en tu vídeo: en su palabra, v.t('palabra'))
const T_CAE = v && v.frases.length ? v.frase(1).inicio + 0.5 : 0.8;

export const CAPTIONS = [];   // los subtítulos los pone la carpeta (estilos/caramelo/subtitulos.mjs)
export const FADES = [];      // [empieza, pastel, sigue, vuelve]: un fundido a pastel, casi nunca

function muestra({ makeStage }) {
  // 1. El estudio: ciclorama rosa lila, caja de luz arriba a la izquierda, contraluz rosa. tam: lo que mide lo que se
  //    enseña (aquí, unas letras de 1,1 de alto encima del campo).
  const scene = makeStage({ tam: 2 });

  // 2. El suelo vivo: el campo de cápsulas crema y lila que ondula (o 'bola'). Es opcional: sin él, el ciclorama solo.
  const f = campo({ ancho: 14, fondo: 8, delante: 13 }); scene.add(f.grupo);   // delante: hasta pasar la cámara (sin borde a la vista)

  // 3. Lo que importa, de gominola: aquí unas letras hinchadas sin tema. En tu vídeo: la palabra o la cifra de la
  //    frase (letras / palabra), o una cosa hecha con las formas blandas (formas.js, objetos.js, figuras.js).
  const L = letras('hola', { alto: 0.9 });
  L.letras.forEach((l) => hacerGelatina(l, 0.9));
  scene.add(L.grupo);
  const sombrasL = L.letras.map(() => { const s = contacto(0.55, 0.38); scene.add(s); return s; });

  const c = camara(26);
  return {
    scene, camera: c,
    update(t) {
      // cada letra cae una tras otra (0,12 s), se aplasta, bota y se queda; el campo se hunde donde cae y abre un anillo
      const golpes = [], hundir = [];
      L.letras.forEach((l, i) => {
        const tToca = T_CAE + i * 0.12, k = caida(t, tToca, { alto: 3.2 });
        l.position.y = f.alto - 0.06 + k.y + 0.015 * respira(t, 1, 1, i);   // apoyadas encima de las cápsulas
        gelatina(l, k.s, [0, 0]);
        sombrasL[i].position.set(l.userData.x, f.alto + 0.01, 0); sombrasL[i].set(k.y);
        golpes.push({ x: l.userData.x, z: 0, t0: tToca, fuerza: 0.16 });
        hundir.push({ x: l.userData.x, z: 0, r: 0.45, prof: 0.14 * range(t, tToca - 0.05, tToca) });
      });
      f.update(t, { golpes, hundir });
      // 4. La cámara: llega con la cola larga (el 80 % del camino en el primer 20 % del tiempo), da un golpe cuando
      //    cae la primera letra y al final se acerca despacísimo. Nunca se queda quieta del todo.
      let cc = llega(t, { ang: -0.5, elev: 0.55, dist: 18, mira: [0, 0.4, 0], fov: 26 }, { ang: -0.12, elev: 0.22, dist: 14, mira: [0, 0.75, 0], fov: 26 }, 0, DUR * 0.6);
      cc = empuje(golpe(cc, t, T_CAE), t, DUR * 0.6);
      pon(c, cc);
      return {
        dof: enfoque(cc, [0, 0.6, 0]),
        // 5. Encima: una etiqueta pegada a lo que nombra (ancla en el mundo), que entra cuando ya ha caído todo
        dibuja: (g, cam) => etiqueta(g, cam, { ancla: [L.ancho / 2, 1.0, 0], x: 700, y: 520, texto: 'una etiqueta', nota: 'su nota corta', u: range(t, T_CAE + 0.9, T_CAE + 1.5) }),
      };
    },
  };
}

// Los planos y sus segundos: start y end del vídeo. Con voz, cada plano empieza en el corte de su frase
// (v.frase(n).inicio) y el último acaba en v.duracion.
export const SHOTS = [{ start: 0, end: DUR + 1, build: muestra }];
export const DURATION = DUR;
