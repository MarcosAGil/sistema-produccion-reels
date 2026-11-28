// Los planos del vídeo. Cada plano es { nombre, start, end, dibuja(lt, T, t), tr, foco } (mira main.js).
// dibuja pinta el fotograma con K.cuadro(cámara, mundo, encima). Todo sale del segundo t: nada se guarda de un
// fotograma al siguiente.
//
// ESTE ES UN PLANO DE PARTIDA NEUTRO: no es de ningún tema. Enseña cómo se usa el kit 1.2.0: una base que llena el
// formato, una pieza que se monta por capas, otra que se traza como un plano técnico y encaja, la cámara que va de un
// encuadre a otro, el acento que recorre un camino, una persona y un rótulo. Los subtítulos van ARRIBA (y 310 a 470):
// el dibujo vive de y 520 a y 1430. Para un vídeo se BORRA y se escriben sus planos con los segundos de la voz:
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).inicio, v.duracion
// Aquí, sin voz, los segundos van escritos a mano en V.
import * as K from './kit.js';

// K.ponAcento(K.ACENTOS.naranja);   // un acento por vídeo (cobalto si no se dice nada)

export const DURATION = 6;
const V = { base: 0.0, capas: 0.3, traza: 1.4, foco: 2.4, camino: 3.0, rotulo: 3.4, abre: 4.4 };

function plano(lt, T, t) {
  // 1. la cámara por encuadres: la escena entera, se acerca a lo que importa (anclada arriba: crece hacia abajo) y se abre
  const c = K.encuadres(t, [[0.4, 540, 960, 1.0], [V.foco, ...K.fijo(540, 540, 1.25)], [V.abre, 540, 960, 1.0]]);
  K.cuadro(c, () => {
    // 2. el origen del mundo y su escala: el grupo llena de y 520 a y 1430
    K.ponIso({ ox: 540, oy: 1060, u: 1.5 });
    // 3. la base (peana, habitacion, mesa, suelo o sombra): no la misma en todos los planos del vídeo
    const z = K.base('habitacion', -230, -200, -20, 420, 380, { alto: 200, ventana: [220, 70, 110, 90], sube: K.encaja(t, V.base) });
    // 4. una pieza que se monta por capas (cada capa cae con su rebote, de abajo arriba)
    K.sombra(-170, -140, z, 160, 140);
    for (let i = 0; i < 4; i++) {
      const dz = K.porCapas(t, V.capas, i, 0.18, 150);
      if (!isFinite(dz)) break;
      const pinta = () => K.caja(-170, -140, z + i * 34 + dz, 160, 140, 30, { r: 10 });
      if (i === 3) K.foco(pinta, K.avance(t, V.foco, 0.3)); else pinta();
    }
    // 5. otra que se traza (sus aristas) y luego encaja
    const k = K.limita((t - V.traza) / 0.5);
    if (k > 0 && k < 1) K.trazaCaja(40, -40, z, 110, 110, 90, k);
    else if (k >= 1) { K.sombra(40, -40, z, 110, 110); K.caja(40, -40, z + (1 - K.encaja(t, V.traza + 0.5)) * 40, 110, 110, 90, { r: 12, tapa: K.PAL.suelo }); }
    // 6. el acento recorre un camino por el suelo
    K.recorreAcento([[-180, 40, z], [100, 40, z], [100, 150, z]], K.avance(t, V.camino, 0.9));
    // 7. una persona a escala (170 de alto)
    K.sombra(135, -135, z, 30, 30, { redonda: true });
    K.persona(150, -120, z, { alto: 170, rumbo: 220, pose: t > V.camino ? 'señala' : 'quieta', t, mira: [-90, -70, z + 130] });
  }, () => {
    // 8. encima, a tamaño de pantalla: un rótulo con su línea (nunca por encima de y 520)
    K.etiqueta('una pieza', [-90, -70, -20 + 14 + 136], 80, 620, t, V.rotulo, { tam: 46 });
  });
}

export const SHOTS = [
  { nombre: 'plano', start: 0, end: DURATION + 1, dibuja: plano },
];
