// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look bauhaus: UN plano mínimo que enseña cómo se usa
// el kit sobre cualquier guion. No es de ningún tema: en cada vídeo se borra y se escriben los planos de ese vídeo con
// los segundos de su voz, siguiendo GUIA.md (apartados 2, 3 y 5).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).clave, v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr } (mira main.js). Todo sale de t: nada se guarda de un
// fotograma al siguiente. El papel ya está puesto y la prensa (dientes, grano, desregistro) la pone main.js al final.
import * as K from './kit.js';
import { v } from '/escena/voz.js';

export const DURATION = v.duracion;
const f1 = v.frase(1);
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };   // el segundo de su palabra clave
const clave = enClave(f1);
const medio = f1.palabras[Math.floor(f1.palabras.length / 2)].inicio;                          // una palabra a media frase
const f2 = v.frases.length > 1 ? v.frase(2) : null, clave2 = f2 ? enClave(f2) : 99;   // la segunda frase, si la hay
const salta = f2 ? f2.inicio - 0.22 : 99;   // lo nuevo llega 0,22 s antes que su frase
const M = K.M, X = K.X, Y = K.Y;   // el módulo (120 px) y la rejilla: X(0..8) de x 60 a 1020; Y(4..12) de y 480 a 1440

// ============ EL PLANO: un póster que se monta a golpes sobre la rejilla ============
// La cosa principal (aquí, una composición de formas base: en un vídeo, lo que diga la frase, hecho con persona(),
// pantalla(), caja()... o con formas, como explica GUIA.md) llena el escenario de 8 × 8 módulos. Cada pieza llega en un
// golpe, en módulos enteros, sin rebote; lo importante cae justo en la palabra clave.
function poster(g, lt, T, t) {
  // la cámara: casi quieta (un empuje lento del 6 %), un choque cuando cae lo importante y, al empezar la segunda
  // frase, un salto de 0,3 s a otro encuadre del mismo póster (más cerca: lo que se dice ahora)
  const quieta = K.deriva(lt, T, K.cam(540, 960, 1.0), K.cam(540, 990, 1.06));
  const c = K.choque(K.salto(t, salta, quieta, K.cam(X(5.2), Y(8.4), 1.45)), t, clave);
  K.marcas(g, { t, izq: 'forma · color · función', der: '01' });   // las marcas de la hoja: debajo de todo, quietas
  K.conCamara(g, c, (g) => {
    K.rejilla(g, t, { t0: 0 });                                                       // la rejilla se traza desde el centro
    // el campo: piezas de una celda que giran a golpes, en la franja de abajo (deja libre lo principal)
    K.campo(g, t, { c0: 0, f0: 10, c1: 8, f1: 12, semilla: 3, t0: 0.2 });
    // 1. un bloque azul que crece desde su esquina (golpe a los 0,1 s) y, a media frase, se parte en dos: la mitad de
    //    abajo baja un módulo (un cuadrado que se parte, en módulos enteros)
    const parte = M * K.golpe(t, medio, 0.3);
    K.aparece(g, K.golpe(t, 0.1), 'crece', X(5), Y(4), (g) => { K.bloque(g, 5, 4, 3, 1.5, 'azul'); K.forma(g, K.P.rect(X(5), Y(5.5) + parte, 3 * M, 1.5 * M), 'azul'); });
    // 2. una barra negra que se destapa de abajo arriba
    K.aparece(g, K.golpe(t, 0.35), 'abre', X(4), Y(10), (g) => K.forma(g, K.P.rect(X(4), Y(4), M, 6 * M), 'negro'), 0, [X(4), Y(4), M, 6 * M]);
    // 3. un triángulo amarillo que se voltea sobre su base
    K.aparece(g, K.golpe(t, 0.6), 'voltea', X(2), Y(10), (g) => K.forma(g, K.P.triangulo(X(0), Y(7), 4 * M, 3 * M), 'amarillo'));
    // 4. la cosa principal: el círculo rojo cae dos módulos y se clava en la palabra clave
    //    y en la segunda frase se desplaza tres módulos a la derecha, de uno en uno, a golpes
    const dx = M * K.pasos(t, clave2 - 0.3, 3, 0.25);
    K.aparece(g, K.golpe(t, clave - 0.3, 0.3, K.in2), 'cae', X(2), Y(6), (g) => K.forma(g, K.P.circulo(X(2) + dx, Y(6), 2 * M), 'rojo'), 2);
    // 5. una pieza de celda que gira un cuarto de vuelta en cada golpe (pasos enteros, sin rebote), en el hueco
    K.pieza(g, 'cuarto', X(7), Y(9), 'amarillo', K.pasos(t, 1.0, 40));
  });
  // encima, en la pantalla (sin cámara): el rótulo de la palabra clave, que sube de su ranura sobre su regleta de papel
  K.rotulo(g, (t < clave2 ? f1.clave : f2.clave) || '', X(0) + 24, 1400, { p: K.golpe(t, t < clave2 ? clave : clave2, 0.3), fondo: 'papel' });
}

export const SHOTS = [
  { nombre: 'poster', start: 0, end: DURATION + 1, dibuja: poster },
];
