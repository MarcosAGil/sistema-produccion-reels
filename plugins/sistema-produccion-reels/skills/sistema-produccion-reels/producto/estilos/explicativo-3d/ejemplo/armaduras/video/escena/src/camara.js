// La cámara: cámara lenta, golpes de cámara en un impacto, órbitas, seguir algo y mezclar dos encuadres sin corte.
import * as THREE from 'three';
import { clamp, lerp, smooth, easeInOut, shake } from './anim.js';

// Cámara lenta: convierte el tiempo del plano (t) en el tiempo de lo que pasa (la física de la escena).
// tramos: [[t0, t1, velocidad], ...] (velocidad 1 = normal, 0.1 = diez veces más lento), con rampas suaves de 'rampa' s.
// Ej.: const ts = camaraLenta(t, [[1.2, 3.0, 0.08]]);  // del segundo 1,2 al 3 va 12 veces más lento
// Devuelve el tiempo de la escena, que crece siempre (nada vuelve atrás) y no salta.
export function camaraLenta(t, tramos, rampa = 0.25) {
  const vel = (x) => {
    let v = 1;
    for (const [a, b, s] of tramos) {
      const k = smooth(clamp((x - a + rampa) / rampa)) * (1 - smooth(clamp((x - b) / rampa)));
      v = lerp(v, s, k);
    }
    return v;
  };
  // integra la velocidad (con 1/240 s de paso: exacto de sobra y depende solo de t)
  const paso = 1 / 240; let ts = 0, x = 0;
  while (x + paso <= t) { ts += vel(x + paso / 2) * paso; x += paso; }
  return ts + vel(x) * (t - x);
}

// El golpe de cámara de un impacto: una sacudida que empieza fuerte en tImpacto y se apaga en 'dura' s, y un
// empujoncito hacia delante. Devuelve [dx, dy, dz] para sumar a la posición de la cámara y 'flash' (0-1) para
// subir el bloom o la exposición en ese instante.
export function impacto(t, tImpacto, { fuerza = 1, dura = 0.5, seed = 5 } = {}) {
  const it = t - tImpacto;
  if (it < 0) return { d: [0, 0, 0], flash: 0 };
  const k = Math.exp(-it * 6 / dura) * fuerza;
  const s = shake(t * 6, 6 * k, seed);
  return { d: [s[0], s[1], s[2]], flash: Math.exp(-it * 18) * fuerza };
}

// Un punto alrededor de un centro: ángulo (radianes, 0 = delante, en +z), distancia en el suelo y altura.
export function orbita(centro, ang, dist, altura) {
  return [centro[0] + Math.sin(ang) * dist, centro[1] + altura, centro[2] + Math.cos(ang) * dist];
}

// Mezcla dos encuadres ({pos, mira}) sin corte; k de 0 a 1 (con su curva suave).
export function mezclaCam(A, B, k, curva = easeInOut) {
  const u = curva(clamp(k));
  return { pos: A.pos.map((x, i) => lerp(x, B.pos[i], u)), mira: A.mira.map((x, i) => lerp(x, B.mira[i], u)) };
}

// Una ruta de cámara por claves de tiempo: [[t, {pos, mira}], ...]. Pasa por cada una sin pararse en medio.
export function rutaCam(t, claves) {
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 0; i < claves.length - 1; i++) {
    const [t0, A] = claves[i], [t1, B] = claves[i + 1];
    if (t <= t1) return mezclaCam(A, B, (t - t0) / (t1 - t0));
  }
  return claves[claves.length - 1][1];
}

// La distancia a la que hay que poner la cámara para que algo de 'alto' metros ocupe 'llena' del alto de la pantalla.
export function distanciaPara(alto, fov, llena = 0.5) {
  return (alto / llena) / 2 / Math.tan(THREE.MathUtils.degToRad(fov) / 2);
}

// Comparación de tamaños: pone las cosas en fila sobre el suelo, centradas en x, con 'hueco' metros entre ellas.
// cosas: [{obj, ancho}]. Devuelve el ancho total (para encuadrarlas con distanciaPara).
export function enFila(cosas, hueco = 0.2, z = 0) {
  const total = cosas.reduce((s, c) => s + c.ancho, 0) + hueco * (cosas.length - 1);
  let x = -total / 2;
  for (const c of cosas) { c.obj.position.x = x + c.ancho / 2; c.obj.position.z = z; x += c.ancho + hueco; }
  return total;
}
