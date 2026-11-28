// Las cámaras de producto. Una cámara es { pos, mira, fov, giro }; se calcula desde t y se aplica con pon(cámara, c).
// La cámara solo se mueve cuando la voz lo pide: entra a ver la pieza que se nombra, se aleja para ver el conjunto,
// gira para enseñar lo de detrás o baja con lo que cae. Nunca deriva sola ni tiembla.
import * as THREE from 'three';
import { curva, lerp, mixV, smooth } from './anim.js';

// centro: a qué altura de la pantalla cae el punto que mira la cámara. 800 (no 960): lo que se enseña queda encima de
// los subtítulos, que van abajo (de y 1228 a 1408)
export function camara(fov = 30, { centro = 800 } = {}) {
  const c = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.02, 400);
  if (centro !== 960) c.setViewOffset(1080, 1920, 0, 960 - centro, 1080, 1920);
  return c;
}

// aplica { pos, mira, fov, giro } a una cámara de three.js
export function pon(cam, c) {
  cam.position.set(...c.pos);
  const r = c.giro || 0;
  cam.up.set(Math.sin(r), Math.cos(r), 0);
  cam.lookAt(...c.mira);
  // el plano cercano y el lejano, a la escala de lo que se mira: con un maniquí a 50 de distancia y el cercano a 0,02,
  // la profundidad pierde precisión y el desenfoque mancha el suelo
  const d = Math.hypot(c.pos[0] - c.mira[0], c.pos[1] - c.mira[1], c.pos[2] - c.mira[2]);
  const near = Math.max(0.02, d * 0.02), far = Math.max(400, d * 40);
  if ((c.fov && cam.fov !== c.fov) || cam.near !== near || cam.far !== far) { if (c.fov) cam.fov = c.fov; cam.near = near; cam.far = far; cam.updateProjectionMatrix(); }
  cam.updateMatrixWorld();
  return cam;
}

// un punto alrededor de mira: ang (radianes, 0 = de frente, en +z), elev (radianes, hacia arriba) y dist
export function orbita({ ang = 0, elev = 0.25, dist = 8, mira = [0, 0, 0], fov = 30, giro = 0 }) {
  const ce = Math.cos(elev);
  return { pos: [mira[0] + Math.sin(ang) * ce * dist, mira[1] + Math.sin(elev) * dist, mira[2] + Math.cos(ang) * ce * dist], mira, fov, giro };
}

// la mesa giratoria: el producto gira despacio delante de una cámara quieta (vueltas por segundo, desde un ángulo)
export const giratoria = (t, { desde = -0.6, vel = 0.12 } = {}) => desde + t * vel * Math.PI * 2;

// dos cámaras mezcladas (u de 0 a 1, ya suavizado): para pasar de un encuadre a otro sin corte
export function mezcla(A, B, u) {
  return { pos: mixV(A.pos, B.pos, u), mira: mixV(A.mira, B.mira, u), fov: lerp(A.fov || 30, B.fov || 30, u), giro: lerp(A.giro || 0, B.giro || 0, u) };
}

// una cámara que pasa por varias claves sin pararse en medio: ruta(t, [[t0, orbita({...})], [t1, {pos, mira}], ...])
export function ruta(t, claves) {
  const a = (k) => claves.map(([tt, c]) => [tt, k(c)]);
  return {
    pos: curva(t, a((c) => c.pos)), mira: curva(t, a((c) => c.mira)),
    fov: curva(t, a((c) => c.fov || 30)), giro: curva(t, a((c) => c.giro || 0)),
  };
}

// el encuadre de una ruta en órbita (ángulos, no posiciones): gira alrededor sin acercarse por dentro al cruzar
export function rutaOrbita(t, claves) {
  const a = (k) => claves.map(([tt, c]) => [tt, k(c)]);
  return orbita({
    ang: curva(t, a((c) => c.ang ?? 0)), elev: curva(t, a((c) => c.elev ?? 0.25)), dist: curva(t, a((c) => c.dist ?? 8)),
    mira: curva(t, a((c) => c.mira || [0, 0, 0])), fov: curva(t, a((c) => c.fov || 30)), giro: curva(t, a((c) => c.giro || 0)),
  });
}

// el macro: muy cerca de un punto, con poco campo (devuelve también el desenfoque para el update)
export function macro(punto, { ang = 0.4, elev = 0.3, dist = 1.2, fov = 24 } = {}) {
  const c = orbita({ ang, elev, dist, mira: punto, fov });
  return { ...c, dof: { focus: dist, aperture: 0.004, maxblur: 0.01 } };
}

// el desenfoque de una cámara enfocada en un punto (poco: es un producto, no una miniatura)
export function enfoque(c, punto, apertura = 0.0012) {
  const d = Math.hypot(c.pos[0] - punto[0], c.pos[1] - punto[1], c.pos[2] - punto[2]);
  return { focus: d, aperture: apertura, maxblur: 0.008 };
}

// un empujón de cámara (al chocar o al encajar): un retroceso corto que se calma, sin temblar
export function empujon(c, t, t0, fuerza = 0.15) {
  if (t < t0) return c;
  const u = t - t0, k = Math.exp(-u * 7) * Math.sin(Math.min(u * 18, Math.PI)) * fuerza;
  const d = c.pos.map((p, i) => p - c.mira[i]), L = Math.hypot(...d);
  return { ...c, pos: c.pos.map((p, i) => p + (d[i] / L) * k * L * 0.1) };
}

export const suaveCam = smooth;
