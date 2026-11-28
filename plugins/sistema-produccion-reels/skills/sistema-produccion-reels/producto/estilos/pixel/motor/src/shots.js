// Los planos del vídeo. Este archivo se reescribe entero para cada vídeo (mira estilos/pixel/GUIA.md).
//
// Cada plano: { nombre, start, end, tr, dibuja(p, lt, T, t, f) } (mira main.js):
//   start, end  en segundos de la voz. En un vídeo salen de la voz, no se escriben a mano:
//                 import { v } from '/escena/voz.js';
//                 v.t('palabra'), v.frase(2).corte, v.frase(3).t('palabra'), v.duracion
//   dibuja      pinta un fotograma con el painter p y el kit (K). lt: el segundo dentro del plano; T: lo que dura.
//               Todo sale de lt: nada se guarda de un fotograma a otro.
//   tr          cómo se pasa al siguiente: 'corte', 'sigue', 'blanco' o una transición ('iris', 'persianas', 'glitch'...)
//
// La pantalla es de 180 x 320 píxeles del look (x6 = 1080 x 1920). Lo que tapa Instagram: por encima de y 45, por
// debajo de y 240 y a la derecha de x 158 desde y 175. Los subtítulos van en su caja, de y 202 a y 238.
//
// Este plano de muestra solo enseña cómo se usa el kit (cielo, suelo, una persona, luz, una etiqueta y un efecto):
// cámbialo por los planos de tu vídeo.
import * as K from './kit/index.js';

export const DURATION = 4;

export const SHOTS = [
  {
    nombre: 'muestra', start: 0, end: DURATION, tr: 'corte',
    dibuja(p, lt, T) {
      // 1. el mundo: la cámara se mueve por píxeles enteros (aquí, un paneo corto de 6 px)
      const cam = K.ir(lt, 0, T, 0, 6);
      K.camara(p, cam, 0);
      K.cielo(p, 'noche');
      K.estrellas(p, lt);
      K.ciudad(p, 196, lt, { capa: 0, desplaza: cam });
      K.suelo(p, 196, 'piedra');
      // 2. la luz: un charco cálido en el suelo y un efecto de pixelfx que la da (una fogata, en bucle)
      K.charco(p, 120, 197, 50, '#ffae35', 0.45);
      K.fx(p, 'fogata', lt, 120, 196);
      // 3. una persona del kit: entra andando y saluda (las poses cambian a 12 fps)
      const x = K.ir(lt, 0, 1.2, 10, 60, (u) => u);
      const yo = K.persona(p, x, 196, { ...K.GENTE[0], alto: 64, pose: lt < 1.2 ? 'anda' : 'saluda', cara: 'feliz', t: lt, luz: { color: '#ffae35', lado: [1, -1] } });
      // 4. lo fijo a la pantalla: una etiqueta que apunta a la persona y un bocadillo con su bote
      K.fija(p);
      //    (lo que devuelve persona() está en el mundo: se le resta la cámara)
      const [hx, hy] = [yo.cabeza[0] - cam, yo.cabeza[1]];
      K.etiqueta(p, 'una etiqueta', 96, 84, { apunta: [hx, hy - 2], avance: K.tramo(lt, 1.4, 2.2), t: lt });
      K.bocadillo(p, hx + 16, hy - 18, hx + 5, hy - 5, { u: K.tramo(lt, 2.4, 2.7), signo: '!' });
    },
  },
];
