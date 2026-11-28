// camara.js: la cámara del look. Lente ancha y cerca de lo que importa (como en los juegos de entonces), siempre
// derivando un poco: nunca del todo quieta.
import * as THREE from 'three';
import { lerp, suave, ruido } from './anim.js';
import { RW, RH } from './materiales.js';

// cam(fov): 52 lo normal (ancha, cerca); 38 para un objeto solo; 65 para un sitio entero
export function cam(fov = 52) { const c = new THREE.PerspectiveCamera(fov, RW / RH, 0.08, 120); return c; }
// place(c, posición, mira, giro): pone la cámara en un sitio mirando a un punto (giro: inclinación en radianes)
export function place(c, pos, mira, giro = 0) {
  c.position.set(...pos); c.up.set(0, 1, 0); c.lookAt(...mira);
  if (giro) c.rotateZ(giro);
  return c;
}
// Un encuadre: { pos, mira }. mezcla(A, B, k) pasa de uno a otro sin corte (k de 0 a 1, ya con su curva)
export const mezcla = (A, B, k) => ({ pos: A.pos.map((x, i) => lerp(x, B.pos[i], k)), mira: A.mira.map((x, i) => lerp(x, B.mira[i], k)) });
// orbita(centro, ángulo, distancia, altura): un encuadre girando alrededor de algo (ángulo 0 = de frente, desde +z)
export const orbita = (centro, ang, dist, alto) => ({ pos: [centro[0] + Math.sin(ang) * dist, centro[1] + alto, centro[2] + Math.cos(ang) * dist], mira: [...centro] });
// deriva(c, A, B, t, t0, t1, { temblor }): la cámara del look. Va de A a B entre t0 y t1 con curva suave y además
// flota un poco (de 0 a 1; 1 = unos 3 cm), como una cámara que nadie sujeta del todo. La usan casi todos los planos.
export function deriva(c, A, B, t, t0, t1, o = {}) {
  const v = mezcla(A, B, suave(t0, t1, t)), a = (o.temblor ?? 1) * 0.03;
  const d = [ruido(t * 0.7, 1) * a, ruido(t * 0.6, 2) * a * 0.6, ruido(t * 0.5, 3) * a];
  return place(c, v.pos.map((x, i) => x + d[i]), v.mira, o.giro ?? 0);
}
// sacude(t, t0, fuerza, dura): cuánto mover la cámara por un golpe (devuelve [dx, dy, dz]; súmalo a pos)
export function sacude(t, t0, fuerza = 0.06, dura = 0.4) {
  if (t < t0 || t > t0 + dura) return [0, 0, 0];
  const k = 1 - (t - t0) / dura, f = fuerza * k * k;
  return [ruido(t * 40, 7) * f, ruido(t * 40, 8) * f, 0];
}
// distanciaPara(alto, fov, llena, ancho): a qué distancia poner la cámara para que algo de «alto» metros llene esa parte
// de la altura de la pantalla (0,5 = media). Con ancho (metros), tiene en cuenta también que el cuadro es VERTICAL: a lo
// ancho cabe poco (un 56 % de lo que cabe a lo alto) y casi siempre es el ancho el que manda. Mejor: encuadra().
export const distanciaPara = (alto, fov = 52, llena = 0.5, ancho = 0) => {
  const tv = Math.tan((fov * Math.PI) / 360), th = tv * (RW / RH);
  return Math.max(alto / llena / 2 / tv, ancho / 0.82 / 2 / th);
};

// encuadra(cosas, { desde, fov, alto, ancho, y }): el encuadre { pos, mira } que pone algo en la zona buena del look:
// que llene `alto` de la altura de la pantalla (0,42 por defecto) o `ancho` de lo ancho (0,8), lo que llegue antes, con
// su centro a la altura `y` de la pantalla (0 arriba, 1 abajo; 0,40 por defecto = el centro de la zona entre y 300 y
// 1230, por encima del subtítulo). Para eso apunta la cámara POR DEBAJO de la cosa, que así sube en el cuadro.
//   cosas: un objeto, una lista de objetos, o una caja { min: [x, y, z], max: [x, y, z] } en metros
//   desde: la dirección desde la que se mira ([0.3, 0.45, 1] por defecto: de frente, un poco desde arriba y un lado).
//          [0, 0.15, 1] a la altura de los ojos; [0.2, 1.4, 1] cenital inclinada (un diorama); [1, 0.4, 0.3] de lado.
//   cerca: 1 (por defecto); 1,25 la deja un 25 % más lejos (para el principio de un acercamiento).
// Devuelve { pos, mira, distancia }. Úsalo con deriva(): const A = encuadra(x, { cerca: 1.2 }), B = encuadra(x).
// Lo que se mueve y cambia de tamaño (algo que crece, una persona que levanta los brazos): encuádralo en su tamaño
// MAYOR, o se saldrá por arriba.
const _V = new THREE.Vector3(), _B = new THREE.Box3();
export function encuadra(cosas, o = {}) {
  const fov = o.fov ?? 52, tv = Math.tan((fov * Math.PI) / 360), th = tv * (RW / RH);
  const llA = o.alto ?? 0.42, llW = o.ancho ?? 0.8, yc = o.y ?? 0.4;
  _B.makeEmpty();
  if (cosas && cosas.min && !cosas.isObject3D) _B.set(new THREE.Vector3(...cosas.min), new THREE.Vector3(...cosas.max));
  else for (const x of [].concat(cosas)) { x.updateWorldMatrix(true, true); _B.expandByObject(x); }
  const C = _B.getCenter(new THREE.Vector3());
  const dir = new THREE.Vector3(...(o.desde ?? [0.3, 0.45, 1])).normalize();
  const f = dir.clone().negate(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f);
  let d = 0.05;
  for (let i = 0; i < 8; i++) {
    _V.set(i & 1 ? _B.max.x : _B.min.x, i & 2 ? _B.max.y : _B.min.y, i & 4 ? _B.max.z : _B.min.z).sub(C);
    const x = Math.abs(_V.dot(r)), y = Math.abs(_V.dot(u)), z = _V.dot(dir);
    d = Math.max(d, x / (th * llW) + z, y / (tv * llA) + z);
  }
  d *= o.cerca ?? 1;
  const ndc = 1 - 2 * yc, M = C.clone().addScaledVector(u, -ndc * d * tv);
  const P = M.clone().addScaledVector(dir, d);
  return { pos: P.toArray(), mira: M.toArray(), distancia: d };
}
// sigue(encuadre, desde, ahora, k): el mismo encuadre llevado con algo que se mueve. desde: dónde estaba la cosa cuando
// hiciste el encuadre; ahora: dónde está (un Vector3 o [x, y, z]); k (0 a 1): cuánto la sigue (0,85 = un poco por
// detrás, más natural). Para una moneda que rueda, alguien que anda, un coche:
//   const A = encuadra(moneda); deriva(c, sigue(A, p0, moneda.position, 0.9), sigue(B, p0, moneda.position, 0.9), lt, 0, 3)
export function sigue(E, desde, ahora, k = 1) {
  const a = desde.isVector3 ? desde.toArray() : desde, b = ahora.isVector3 ? ahora.toArray() : ahora, dd = b.map((x, i) => (x - a[i]) * k);
  return { pos: E.pos.map((x, i) => x + dd[i]), mira: E.mira.map((x, i) => x + dd[i]) };
}
