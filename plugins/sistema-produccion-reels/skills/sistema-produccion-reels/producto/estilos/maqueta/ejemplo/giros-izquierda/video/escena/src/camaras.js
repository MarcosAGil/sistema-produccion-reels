// Las cámaras del estilo. Cada una devuelve una pose { pos: [x, y, z], mira: [x, y, z] }; se mezclan con mezcla() para
// pasar de una a otra sin corte, y se ponen con poner(camara, pose).
//
//   cenital(centro, alto, { giro })             desde arriba, como el mapa del móvil (giro: hacia dónde queda el norte)
//   pajaro(centro, dist, { elev, az })          en diagonal, la maqueta entera
//   persecucion(tr, d, { atras, alto, delante }) detrás del vehículo que va por el trazado, sin tirones en las esquinas
//   encuadra(puntos, { margen })               desde arriba, a la altura justa para que quepan esos puntos [x, z]
//   vuelo(t, [[t, pose], ...])                  de una pose a otra por las palabras, sin pararse en medio
import * as THREE from 'three';
import { curva, lerp, mix } from './anim.js';

export function camara(fov = 32) { return new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.05, 900); }
export function poner(c, { pos, mira, roll = 0, fov }) {
  c.position.set(...pos); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(...mira);
  if (fov) { c.fov = fov; c.updateProjectionMatrix(); }
}
const rad = (g) => g * Math.PI / 180;

export function cenital([x, z], alto, { giro = 0, inclina = 0.02 } = {}) {
  // casi vertical: un poquito inclinada para que los edificios tengan volumen
  const a = rad(giro);
  return { pos: [x + Math.sin(a) * alto * inclina, alto, z + Math.cos(a) * alto * inclina], mira: [x, 0, z] };
}
export function pajaro([x, z], dist, { elev = 48, az = 25, y = 0 } = {}) {
  const e = rad(elev), a = rad(az);
  return { pos: [x + dist * Math.cos(e) * Math.sin(a), y + dist * Math.sin(e), z + dist * Math.cos(e) * Math.cos(a)], mira: [x, y, z] };
}
// detrás del que va por el trazado: la cámara va por el mismo camino, 'atras' unidades antes (así siempre está en la
// calle), a 'alto' sobre el suelo, y mira 'delante' por delante de él. En cada giro sube como un dron ('subeEnGiros') y
// mira al vehículo, para ver la esquina por encima de los tejados; luego vuelve a bajar detrás.
export function persecucion(tr, d, { atras = 2.4, alto = 1.2, delante = 1.6, subeEnGiros = 3.4, lado = 0 } = {}) {
  let k = 0;
  for (const g of tr.giros) k = Math.max(k, 1 - Math.min(1, Math.abs(d - g.d) / 3.2));
  k = k * k * (3 - 2 * k);
  const a = atras * (1 - 0.3 * k), h = alto + subeEnGiros * k;
  const p = tr.en(d), q = tr.en(d + delante);
  let x, z;
  if (d - a >= 0) { const c = tr.en(d - a); x = c.x; z = c.z; } else { const c = tr.en(0); x = c.x - c.dx * (a - d); z = c.z - c.dz * (a - d); }
  if (lado) { x += -p.dz * lado; z += p.dx * lado; }
  const mx = lerp(q.x * 0.6 + p.x * 0.4, p.x, k), mz = lerp(q.z * 0.6 + p.z * 0.4, p.z, k);
  return { pos: [x, h, z], mira: [mx, lerp(alto * 0.15, 0.1, k), mz] };
}
// desde arriba, a la altura justa para que esos puntos [x, z] quepan en la zona útil de la pantalla (por defecto, entre
// el subtítulo y lo que tapa Instagram: y de 500 a 1420, x de 80 a 940); devuelve la pose
export function encuadra(puntos, { fov = 32, margen = 1.12, giro = 0, inclina = 0.12, zona = [80, 500, 940, 1420] } = {}) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of puntos) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  const tv = Math.tan(rad(fov / 2)), th = tv * 1080 / 1920;
  const fx = (zona[2] - zona[0]) / 1080, fz = (zona[3] - zona[1]) / 1920;
  const alto = Math.max((z1 - z0) / 2 / (tv * fz), (x1 - x0) / 2 / (th * fx)) * margen;
  // el centro de la zona, corrido del centro de la pantalla
  const ox = ((zona[0] + zona[2]) / 2 - 540) / 540 * th * alto, oz = ((zona[1] + zona[3]) / 2 - 960) / 960 * tv * alto;
  return cenital([(x0 + x1) / 2 - ox, (z0 + z1) / 2 - oz], alto, { giro, inclina });
}
export const mezcla = (A, B, k) => ({ pos: mix(A.pos, B.pos, k), mira: mix(A.mira, B.mira, k), roll: lerp(A.roll || 0, B.roll || 0, k) });
// por varias poses, en sus segundos, sin pararse en medio
export function vuelo(t, claves) {
  return { pos: curva(t, claves.map(([tt, p]) => [tt, p.pos])), mira: curva(t, claves.map(([tt, p]) => [tt, p.mira])) };
}
