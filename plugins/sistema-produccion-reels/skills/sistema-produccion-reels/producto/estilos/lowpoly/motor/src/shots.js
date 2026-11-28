// shots.js: los planos de ESTE vídeo. Es lo único que se reescribe en cada vídeo (lee estilos/lowpoly/GUIA.md).
// Esta plantilla trae un solo plano de muestra, sin tema: un sitio, una persona, una cosa, una etiqueta y la cámara
// que deriva. Bórralo y escribe los tuyos, uno por idea del guion, con las piezas del kit:
//   luz.js (mundo, LUCES)  escenarios.js  personas.js  objetos.js  figuras.js  efectos.js  texto.js (HUD)  camara.js  anim.js
import * as THREE from 'three';
import { v as voz } from '/escena/voz.js';                 // los tiempos de la voz: voz.frase(1).inicio, voz.t('palabra')
import { peana } from './escenarios.js';
import { persona, depie, saludar, mezclaPose } from './personas.js';
import { caja, pon } from './figuras.js';
import { PALETA } from './materiales.js';
import { cam, deriva } from './camara.js';
import { aparece, tramo } from './anim.js';

export const DURATION = voz.duracion;
export const CAPTIONS = [];              // vacío: los subtítulos los pone la carpeta (estilos/lowpoly/subtitulos.mjs)
// fundidos con trama: [empieza, lleno, sigue lleno, acaba, color]. Ninguno en la plantilla.
export const FADES = [];

// Un plano: build({ mundo }) se llama una vez y devuelve { scene, camera, update }.
function muestra({ mundo }) {
  const scene = mundo({ luz: 'estudio' });                  // la luz y el cielo (tarde, dia, noche, interior, estudio, niebla, neon)
  const base = peana(); scene.add(base);                    // un sitio (o habitacion(), calle(), campo())
  const p = persona({ ropa: PALETA.rojo, peinado: 'corto' }); // una persona de pocos polígonos
  pon(p, scene, [-0.35, base.alto, 0], [0, 0.35, 0]);
  const cosa = pon(caja(0.4, 0.4, 0.4, PALETA.amarillo), scene, [0.45, base.alto, 0.1], [0, -0.4, 0]); // una cosa nueva, con las formas base
  const c = cam(52);
  const T1 = voz.frase(1).inicio;                           // los segundos salen de la voz, nunca a mano
  const palabra = (voz.frase(1).clave || voz.frase(1).texto.split(' ')[0] || '').toUpperCase();
  return {
    scene, camera: c,
    // lt: segundo dentro del plano; t: segundo del vídeo; hud: lo que se dibuja pegado a la pantalla (texto.js)
    update(lt, t, hud) {
      p.pose(mezclaPose(depie(t), saludar(t), tramo(lt, 0.6, 0.9))).cara(lt > 0.6 ? 'sonrie' : 'neutra');
      cosa.scale.setScalar(Math.max(0.001, aparece(t, T1 + 0.3)));                       // aparece con rebote
      cosa.rotation.y = -0.4 + lt * 0.6;
      deriva(c, { pos: [0.9, 1.5, 4.4], mira: [0, 0.95, 0] }, { pos: [0.3, 1.3, 3.6], mira: [0, 0.95, 0] }, lt, 0, 5);
      if (palabra) hud.etiqueta(palabra, [0.45, base.alto + 0.4, 0.1], { dx: 30, dy: -60, k: tramo(lt, 0.8, 1.4), t });
      return { temblor: 1 };                                // temblor, afin, niveles: el grado de «consola vieja»
    },
  };
}

// Los planos, en orden: start y end en segundos de la voz. tr: 'sigue' = el siguiente entra sin corte (mismo sitio).
export const SHOTS = [
  { start: 0, end: DURATION, build: muestra },
];
