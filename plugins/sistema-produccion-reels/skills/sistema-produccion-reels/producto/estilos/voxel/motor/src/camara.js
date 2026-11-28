// La cámara del look: una vuelta lenta alrededor de lo que se construye que baja y se acerca, y se asienta cuando
// cae el último bloque, con una sacudida corta en el golpe (la de la fuente). Todo sale de t.
//   vuelta(t, { centro, az: [-34, 23], el: [29, 11.5], dist: [41, 31.5], dura: 3.75 })  -> { pos, mira }
//   sacudida(t, T, { fuerza })   -> [dx, dy]   (sumar a pos y, por 0,6, a mira)
//   distanciaPara(alto, fov, llena)              la distancia para que algo de 'alto' llene 'llena' del alto de pantalla
//   distanciaAncho(ancho, fov, llena)            lo mismo por el ancho (lo que manda en vertical con algo ancho)
//   encuadra(cosas, { fov, az, el, ... })        -> { pos, mira, dist }: la cámara que mete un CONJUNTO entero (varias
//                                                obras, personas, flechas) en la franja útil, bajo el subtítulo
//   ponCam(c, { pos, mira }, [dx, dy])
import * as THREE from 'three';
import { lerp, easeInOut, smooth, clamp } from './anim.js';
export { cam, place, rutaCam, mezclaCam, orbita, pulso } from './anim.js';

const D2R = Math.PI / 180;
const eio = (x) => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };

// La vuelta de la fuente: azimut de az[0] a az[1] grados (0 = de frente, desde +z), elevación de el[0] a el[1],
// distancia de dist[0] a dist[1], el punto que se mira sube de alto[0] a alto[1] (sobre centro). desde: cuándo empieza.
export function vuelta(t, { centro = [0, 0, 0], az = [-34, 23], el = [29, 11.5], dist = [41, 31.5], alto = [2, 4.3], dura = 3.75, desde = 0, subeEn = null } = {}) {
  const u = (t - desde) / dura, p = eio(u);
  const a = lerp(az[0], az[1], p) * D2R, e = lerp(el[0], el[1], eio(u * 1.056)) * D2R, d = lerp(dist[0], dist[1], p);
  const ty = centro[1] + lerp(alto[0], alto[1], smooth((t - desde) / (subeEn ?? dura * 0.72)));
  return {
    pos: [centro[0] + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), centro[2] + d * Math.cos(e) * Math.cos(a)],
    mira: [centro[0], ty, centro[2]],
  };
}
// la sacudida del golpe: fuerte en T y apagada en una décima larga
export function sacudida(t, T, { fuerza = 0.2, apaga = 13 } = {}) {
  const a = t - T; if (a < 0) return [0, 0];
  const k = Math.exp(-a * apaga) * fuerza;
  return [k * Math.sin(a * 71), k * Math.cos(a * 83)];
}
export function distanciaPara(alto, fov, llena = 0.5) {
  return (alto / llena) / 2 / Math.tan(THREE.MathUtils.degToRad(fov) / 2);
}
// lo mismo por el ancho (en vertical manda el ancho: una cifra de 3 caracteres son 17 bloques de ancho)
export function distanciaAncho(ancho, fov, llena = 0.85, aspecto = 9 / 16) {
  const h = Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * aspecto);
  return (ancho / llena) / 2 / Math.tan(h);
}
// Lo que ocupa algo, en el mundo: una Obra (su caja()), un Object3D (una persona.raiz, una pantalla.raiz, un sprite),
// una caja { min, max } o un punto [x, y, z].
const B3 = new THREE.Box3();
export function cajaDe(x) {
  if (Array.isArray(x)) return { min: [...x], max: [...x] };
  if (x && typeof x.caja === 'function') { x.grupo?.updateMatrixWorld(true); const c = x.caja(); return { min: c.min, max: c.max }; }
  if (x && x.isObject3D) { x.updateMatrixWorld(true); B3.setFromObject(x); return { min: B3.min.toArray(), max: B3.max.toArray() }; }
  if (x && x.raiz && x.raiz.isObject3D) return cajaDe(x.raiz);
  if (x && x.min && x.max) return x;
  throw new Error('encuadra: no sé qué ocupa esto (una Obra, un Object3D, { min, max } o [x, y, z])');
}
// La cámara que encuadra un conjunto entero en vertical. Mide lo que ocupa todo junto (la cosa, la persona, la flecha,
// la cifra), lo mira desde az (grados, 0 = de frente desde +z) y el (grados sobre el horizonte), y se aleja lo que
// haga falta para que quepa en el ancho seguro (x 120 a 900: llenaAncho 0,72) y en la franja útil de alto (y 540 a
// 1440: llenaAlto 0,44), con el centro del conjunto en el centro de la franja (y 990), no en el de la pantalla.
//   const v = encuadra([obra, persona.raiz], { fov: 40, az: -20, el: 18 });   place(c, v.pos, v.mira)
//   rutaCam(t, [[0, encuadra(A, { az: -25 })], [3, encuadra([A, B], { az: 10, el: 14 })]])
//   vuelta(t, { centro: v.mira, dist: [v.dist * 1.15, v.dist] })
// cerca: < 1 acerca (0,85: lo principal más grande, a riesgo de cortar lo de los lados); franja: [y0, y1] en píxeles.
export function encuadra(cosas, { fov = 40, az = -20, el = 18, llenaAncho = 0.72, llenaAlto = 0.44, franja = [540, 1440], cerca = 1, H = 1920 } = {}) {
  const L = (Array.isArray(cosas) && !(cosas.length === 3 && cosas.every((n) => typeof n === 'number'))) ? cosas : [cosas];
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const x of L) { const c = cajaDe(x); for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], c.min[k]); max[k] = Math.max(max[k], c.max[k]); } }
  const [dx, dy, dz] = [0, 1, 2].map((k) => max[k] - min[k]), centro = [0, 1, 2].map((k) => (min[k] + max[k]) / 2);
  const a = az * D2R, e = el * D2R;
  const ancho = Math.abs(dx * Math.cos(a)) + Math.abs(dz * Math.sin(a));             // lo que se ve de lado a lado
  const hondo = Math.abs(dx * Math.sin(a)) + Math.abs(dz * Math.cos(a));             // lo que va hacia la cámara
  const alto = dy * Math.cos(e) + hondo * Math.sin(e);                                // lo que se ve de arriba abajo
  const dist = (Math.max(distanciaAncho(ancho, fov, llenaAncho), distanciaPara(alto, fov, llenaAlto)) + hondo / 2) * cerca;
  const visto = 2 * dist * Math.tan(fov * D2R / 2), sube = ((franja[0] + franja[1]) / 2 - H / 2) / H * visto;
  const mira = [centro[0], centro[1] + sube / Math.max(0.3, Math.cos(e)), centro[2]];
  return { pos: [mira[0] + dist * Math.cos(e) * Math.sin(a), mira[1] + dist * Math.sin(e), mira[2] + dist * Math.cos(e) * Math.cos(a)], mira, dist, centro };
}
export function ponCam(c, { pos, mira }, [dx, dy] = [0, 0]) {
  c.position.set(pos[0] + dx, pos[1] + dy, pos[2]);
  c.up.set(0, 1, 0);
  c.lookAt(mira[0] + dx * 0.6, mira[1] + dy * 0.6, mira[2]);
  c.updateMatrixWorld();
}
export { easeInOut };
