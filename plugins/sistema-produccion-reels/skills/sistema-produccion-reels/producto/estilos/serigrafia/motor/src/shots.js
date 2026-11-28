// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA: UN plano mínimo que enseña cómo se usa el kit (papel,
// tintas por papel, bandas, una pasada de rasqueta, un sello, el rótulo en la palabra clave y la cámara) sobre
// cualquier guion. No es de ningún tema: en cada vídeo se borra y se escriben los planos de su guion (GUIA.md, secciones
// 3 a 5), con los segundos de su voz.
//
//   v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).inicio, v.frase(1).clave, v.duracion   (v es null sin voz)
//   cuando('palabra', 1.2)   el segundo de una palabra, o 1,2 s si no hay voz
//
// Un plano: { nombre, start, end, paleta, camara, dibuja(g, lt, T, t, c), tr } (mira main.js). Todo sale de t; nada se
// guarda de un fotograma al siguiente. Nada se desvanece: lo que aparece, lo imprime una pasada (tira, lineal) o cae
// de golpe (deGolpe + prensa).
import * as K from './kit.js';

const { v, cuando, TI } = K;
const f1 = v ? v.frase(1) : null;
const FIN = v ? v.duracion + 1 : 5;
const CLAVE = (f1 && f1.clave) || 'idea';
const tClave = cuando(CLAVE, 1.4);

export const SHOTS = [
  {
    nombre: 'cartel', start: 0, end: FIN,
    paleta: 'noche',                                    // una paleta de imprenta.js (cada plano puede llevar otra)
    camara: K.acerca([540, 960], 1.0, 1.1),             // la cámara se acerca un 10 % a lo largo del plano
    tr: 'rasqueta',                                     // cómo se pasa al plano siguiente (aquí no hay)
    dibuja(g, lt, T, t) {
      // 1. EL FONDO, impreso desde el fotograma 0 (el primer fotograma ya enseña dónde estamos):
      //    el cielo en bandas (nunca un degradado) y el sol con sus anillos de papel, que salen uno a uno
      K.cielo(g, { hasta: 1180, estrellas: 80, t });
      K.sol(g, 770, 640, 110, { u: K.tira(t, 0.1, 0.8) });
      //    el término lejano en la tinta «lejos», con su cara de luz en «medio»
      K.sierra(g, 1040, TI.lejos, { alto: 260, luz: TI.medio, semilla: 4 });
      //    el suelo, que gana tinta hacia abajo (lo cercano es lo oscuro)
      K.suelo(g, 1180, TI.medio, { a: TI.cerca });

      // 2. LA COSA PRINCIPAL, grande (más de la mitad del ancho), impresa por una rasqueta que baja: es la forma base
      //    de casi todo (una caja, un edificio, un mueble, un paquete); la sombra es una tinta plana
      K.sombra(g, 560, 1180, 640, { sobre: TI.medio });
      K.pasada(g, K.tira(t, 0.25, 0.7), [200, 640, 900, 1190], () => {
        K.caja(g, 540, 1180, 560, 440, { color: TI.acento, cinta: TI.papel });
      }, { color: TI.acento });

      // 3. EL RÓTULO en la palabra clave: un titular de cartel impreso en el cielo, de izquierda a derecha
      K.titular(g, CLAVE, 540, 430, { tam: 170, u: K.tira(t, tClave - 0.15, 0.35), sobre: TI.cielo });

      // 4. ALGO QUE CAE DE GOLPE en el segundo de la palabra clave (un sello, con su golpe de prensa)
      if (K.deGolpe(t, tClave + 0.3)) K.sello(g, 'sí', 820, 900, 92, { escala: K.prensa(t, tClave + 0.3), color: TI.papel });
    },
  },
];
