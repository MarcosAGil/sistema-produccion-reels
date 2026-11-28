// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look neón: UN plano mínimo que enseña cómo se usa el
// kit sobre cualquier guion (fondo, tablero, una cosa hecha de tubo, un rótulo que se enciende en su palabra, la cámara).
// No es de ningún tema: en cada vídeo se borra y se escriben sus planos, con los segundos de su voz (GUIA.md).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).inicio, v.frase(1).clave, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr } (mira main.js). Todo sale de t; nada se guarda de un
// fotograma al siguiente. La luz (halo, pared iluminada, reflejo, lluvia, grano) la pone main.js después de cada plano.
import * as K from './kit.js';
import { v } from '/escena/voz.js';

export const DURATION = v.duracion;
const f1 = v.frase(1);
// el segundo de la palabra clave (o, si no se encuentra tal cual, medio segundo después de que empiece la frase)
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };
export const T = { clave: enClave(f1) - 0.22 };   // la imagen llega 0,22 s antes que su palabra

function plano(g, lt, T0, t) {
  // 1. la cámara: todo plano empuja o deriva un poco (aquí, un 12 % hacia el letrero)
  const c = K.deriva(lt, T0, K.cam(540, 990, 0.94), K.cam(540, 960, 1.06));
  K.conCamara(g, c, (g) => {
    // 2. el sitio: una calle apenas insinuada (pared de ladrillo, suelo mojado en y 1480, lluvia fina)
    K.calle(g, t, { tipo: 'ladrillo', suelo: 1480, ventana: [700, 140, 260, 300] });
    // 3. el letrero: un tablero del color hondo de su tubo
    K.tablero(g, 120, 560, 840, 760, { color: K.GAS.cian });
    // 4. la cosa principal, hecha de tubo y encendida desde el fotograma 0: aquí, una silueta de formas base (un círculo
    //    y una cápsula: una lupa). Cualquier cosa nueva se hace así: unas formas → K.silueta (GUIA.md, apartado 5).
    K.silueta(g, [{ c: [460, 820, 160] }, { c: [460, 820, 112], menos: true }, { s: [575, 935, 720, 1080, 32] }],
      { color: K.GAS.cian, encendido: K.encendido(t, null) });
    // 5. el rótulo: la palabra clave en tubo, que arranca (dos destellos) en su palabra, letra a letra
    const palabra = (f1.clave || 'idea').toUpperCase();
    K.rotulo(g, palabra, 540, 1205, { tam: K.tamQueCabe(palabra, 720, 120), color: K.GAS.rosa, t, t0: T.clave, cada: 0.05 });
  });
}

export const SHOTS = [{ nombre: 'letrero', start: 0, end: DURATION + 1, dibuja: plano }];
