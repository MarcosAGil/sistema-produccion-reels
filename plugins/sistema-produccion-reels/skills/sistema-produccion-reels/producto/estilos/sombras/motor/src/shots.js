// shots.js: los planos de ESTE vídeo. Es la plantilla NEUTRA del look sombras: un solo plano que enseña cómo se usa
// el kit (la pantalla, las capas de profundidad, una figura calada que se pega a la tela, un cartel recortado y la
// cámara). No es de ningún tema: en cada vídeo se borra y se escriben los planos del guion (estilos/sombras/GUIA.md).
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr } (mira main.js). Todo sale del segundo t: nada se
// guarda de un fotograma al siguiente. El azar, con semilla.
import * as K from './kit.js';

// La voz: en un vídeo, los segundos salen de /escena/voz.js (v.t('palabra'), v.frase(2).t('palabra'), v.duracion).
// Sin tiempos todavía, unos de mentira para poder mirar la plantilla.
const v = await import('/escena/voz.js').then((m) => m.v).catch(() => null);
export const DURATION = v ? v.duracion : 5;
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };
const f1 = v ? v.frase(1) : null, f2 = v && v.frases.length > 1 ? v.frase(2) : null;
const T = {
  clave1: f1 ? enClave(f1) : 0.9,          // la palabra fuerte de la frase 1: entra el cartel
  clave2: f2 ? enClave(f2) : 3.2,          // la de la frase 2: la figura cambia de gesto y la cámara da un golpe
};
const CLAVE = (f1 && f1.clave) || 'la clave';

// ============ EL PLANO: la cosa principal, grande, en la tela desde el fotograma 0 ============
function plano(g, lt, T0, t) {
  // 1. la cámara: siempre empuja un poco (de 1 a 1,06); en la palabra fuerte, un zoom de golpe
  const c = K.golpe(K.deriva(lt, T0, K.cam(540, 1000, 1.0), K.cam(560, 980, 1.06)), t, T.clave2);
  // 2. la pantalla: la luz de la lámpara (más clara en el centro, parpadea sola)
  K.pantalla(g, t, { y: 860 });
  // 3. lo de atrás: una capa lejana (prof 0,9: clara y borrosa) y una media (prof 0,45)
  K.capa(g, { prof: 0.9, cam: c }, (k) => K.horizonte(k, 1250, { tipo: 'montes', alto: 360, semilla: 4 }));
  K.capa(g, { prof: 0.45, cam: c }, (k) => K.horizonte(k, 1330, { tipo: 'colinas', alto: 180, semilla: 9 }));
  // 4. lo de delante, pegado a la tela (prof 0: casi negro y nítido): la tira de suelo y la figura.
  //    La figura llega pegándose a la tela (pega: grande y borrosa, y se enfoca en 0,5 s) y tiembla en la mano.
  K.capa(g, { prof: 0, cam: c, despega: K.pega(t, -0.2, 0.5), centro: [470, 1000] }, (k) => {
    K.suelo(k, 1380, { tipo: 'hierba', semilla: 2 });
    K.persona(k, 420, 1385, 720, {
      t, mira: 1, tocado: 'sombrero', ropa: 'abrigo',
      gesto: t < T.clave2 ? 'quieto' : 'senala',          // el gesto cambia en la palabra fuerte
      cabeza: t < T.clave2 ? -0.08 : 0.12,                 // cabeza abajo: duda; arriba: decisión
      tinte: t >= T.clave2 ? 'tocado' : null,              // el único tinte: lo que la voz marca
    });
  });
  // 5. lo de encima: un cartel con la palabra recortada, que se pega a la tela en su palabra. Siempre dentro de la zona
  //    útil (x 60-950, y 510-1440) y nunca en la franja de los subtítulos (y 318-482).
  K.cartel(g, CLAVE, 740, 640, { tam: 66, p: K.avance(t, T.clave1 - 0.2, 0.45), sello: true });
}

export const SHOTS = [
  { nombre: 'plano', start: 0, end: DURATION + 1, dibuja: plano },
];
