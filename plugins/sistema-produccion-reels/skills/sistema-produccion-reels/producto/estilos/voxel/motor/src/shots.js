// La plantilla del look voxel: UN plano mínimo que enseña cómo se usa el kit (sin tema). En un proyecto, este archivo
// se reescribe entero con los planos de su guion y los segundos de su voz (mira estilos/voxel/GUIA.md).
//
// Lo que enseña: un estudio (makeStage con su fondo), una peana (isla), una obra que se construye cubo a cubo dibujada
// con letras (obra.capas), el cubo que cierra con su golpe (obra.golpe + Polvo + sacudida), una figurita (persona),
// un rótulo en pastilla (etiqueta) y la cámara del look (encuadra + vuelta). Con voz, los segundos salen de ella:
//   import { v as voz } from '/escena/voz.js';   const T = { sube: voz.t('sube'), listo: voz.t('listo') };
//   export const DURATION = voz.duracion;
import { Obra } from './bloques.js';
import { isla } from './mundo.js';
import { persona, etiqueta } from './figuras.js';
import { Polvo } from './efectos.js';
import { cam, vuelta, sacudida, ponCam, encuadra } from './camara.js';
import { rebote, range } from './anim.js';

export const DURATION = 6;
export const CAPTIONS = [];   // vacío: los subtítulos los pone la carpeta (estilos/voxel/subtitulos.mjs)
export const FADES = [];      // [empieza, lleno, sigue lleno, acaba]: fundidos a negro

// los segundos de lo que pasa (con voz: voz.t('palabra'))
const T = { empieza: 0.3, acaba: 2.9, golpe: 3.1 };

function plano({ makeStage }) {                         // el plano se llama como la función: 01-plano
  const scene = makeStage({ fondo: 'crema' });           // crema | coral | menta | mostaza | lila | petroleo | noche
  isla(scene, { radio: 7, suelo: 'suelo', costado: 'peana', matas: 4, despejar: (x, z) => Math.abs(x) < 4 && Math.abs(z) < 4 });
  // la obra: cada capa es un dibujo visto desde arriba (la primera fila es la de atrás); cada letra, un tipo de cubo.
  // Paleta corta: cuatro colores y el del suelo.
  const obra = new Obra(scene, { origen: [0, 0, 0] });
  obra.capas([
    ['ppppp', 'pmmmp', 'pmmmp', 'pmmmp', 'ppppp'],
    ['.ccc.', 'c...c', 'c...c', 'c...c', '.ccc.'],
    ['.....', '.aaa.', '.a.a.', '.aaa.', '.....'],
    ['.....', '.....', '..o..', '.....', '.....'],
  ], { p: 'petroleo', m: 'menta', c: 'coral', a: 'mostaza', o: 'crema' }, { T0: T.empieza, T1: T.acaba });
  const ultimo = obra.bloques[obra.bloques.length - 1];
  obra.golpe(ultimo, T.golpe);                           // el que cierra: cae de alto, aplasta y levanta polvo
  obra.listo();
  const polvo = new Polvo(scene);
  const p = persona({ ropa: 'mostaza', pantalon: 'petroleo', peinado: 'corto' });
  p.raiz.position.set(3.2, 0, 2.6); p.raiz.rotation.y = -0.35; scene.add(p.raiz);
  const rotulo = etiqueta('Listo', { alto: 0.8, fondo: 'coral' }); rotulo.sprite.position.set(0, 4.6, 0); scene.add(rotulo.sprite);
  const s0 = rotulo.sprite.scale.clone();
  const c = cam(40);
  // el encuadre sale del CONJUNTO (la obra y la persona), no de la cosa sola: encuadra() lo mete en la franja útil
  obra.mueve(DURATION); const e = encuadra([obra, p.raiz], { fov: 40, az: 0, el: 22, cerca: 0.8 });
  return { scene, camera: c, update(lt, t) {
    obra.mueve(t);
    polvo.mueve(t, T.golpe, [0, 3.2, 0]);
    if (t > T.golpe) p.celebra(t - T.golpe); else p.saluda(t);
    const k = rebote(range(t, T.golpe + 0.05, T.golpe + 0.4), 2.4); rotulo.sprite.visible = k > 0.01;
    rotulo.sprite.scale.copy(s0).multiplyScalar(Math.max(0.01, k));
    const v = vuelta(t, { centro: [e.mira[0], e.mira[1] - 1.5, e.mira[2]], az: [-30, 18], el: [30, 20], dist: [e.dist * 1.15, e.dist], alto: [1.5, 2], dura: 4.2 });
    ponCam(c, v, sacudida(t, T.golpe, { fuerza: 0.12 }));
    return { sombraEn: [0, 2, 0] };
  } };
}

export const SHOTS = [
  { start: 0, end: DURATION, build: plano },
];
