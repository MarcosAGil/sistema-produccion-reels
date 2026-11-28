// Las cámaras del look. Cada una devuelve una pose { pos: [x, y, z], mira: [x, y, z] }; se mezclan con mezcla() para
// pasar de una a otra sin corte, y se ponen con poner(camara, pose). La cámara de una maqueta es la de alguien que se
// asoma a una mesa: en diagonal desde arriba, girando despacio alrededor, y baja a la altura de las figuritas para un
// detalle. Nunca quieta del todo.
//
//   retrato(centro, radio, { az, elev, fov })   una cosa (o un grupo) entera en la zona útil, desde un ángulo
//   orbita(centro, dist, t, { elev, az0, vel })  girando despacio alrededor (grados por segundo): el plano de maqueta
//   pajaro(centro, dist, { elev, az })          en diagonal, la maqueta entera
//   cenital(centro, alto, { giro })             desde arriba, como un plano
//   encuadra(puntos, { fov, zona })             desde arriba, a la altura justa para que quepan esos puntos [x, z]
//   persecucion(tr, d, { atras, alto })         detrás de algo que va por un trazado (caminos.js)
//   vuelo(t, [[t, pose], ...])                  de una pose a otra por las palabras, sin pararse en medio (OJO: con poses
//                                               muy distintas o muy juntas, la curva se pasa de largo: usa tramos)
//   tramos(t, [[t, pose], ...])                 de pose en pose, cada tramo con su mezcla suave: nunca se pasa de la pose
//                                               (lo seguro para acercarse a algo sin meterse dentro)
//   retratoVarios(cosas, { az, elev })          varias cosas a la vez (objetos o puntos [x, y, z]) enteras en la zona útil,
//                                               desde un ángulo: la figurita y el mueble, el teclado y la pantalla
//   altura de los ojos: la de una figurita (1,6) o un poco más; desde ahí la maqueta parece de verdad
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
export function pajaro([x, z], dist, { elev = 40, az = 25, y = 0 } = {}) {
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

// una cosa entera en la zona útil: el centro [x, y, z] y el radio de la esfera que la envuelve; az y elev, el ángulo
// (az 0 = de frente, desde z positivo; elev 0 = a la altura del centro). zona: el rectángulo de pantalla donde cabe.
export function retrato(centro, radio, { az = 25, elev = 28, fov = 32, margen = 1.1, zona = [80, 500, 940, 1420] } = {}) {
  const tv = Math.tan(rad(fov / 2)), th = tv * 1080 / 1920;
  const fx = (zona[2] - zona[0]) / 1080, fy = (zona[3] - zona[1]) / 1920;
  const d = radio * margen / Math.min(th * fx, tv * fy);
  const e = rad(elev), a = rad(az);
  const dir = [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)];
  // el centro de la zona, corrido del centro de la pantalla: se mueve el punto al que se mira
  const oy = ((zona[1] + zona[3]) / 2 - 960) / 960 * tv * d, ox = ((zona[0] + zona[2]) / 2 - 540) / 540 * th * d;
  const der = [Math.cos(a), 0, -Math.sin(a)], arr = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)];
  const mira = [centro[0] - der[0] * ox + arr[0] * oy, centro[1] - der[1] * ox + arr[1] * oy, centro[2] - der[2] * ox + arr[2] * oy];
  return { pos: [mira[0] + dir[0] * d, mira[1] + dir[1] * d, mira[2] + dir[2] * d], mira };
}
// girando alrededor de un centro [x, y, z]: el plano de presentar una maqueta. vel en grados por segundo (3 a 8)
export function orbita(centro, dist, t, { elev = 30, az0 = 20, vel = 5 } = {}) {
  const e = rad(elev), a = rad(az0 + vel * t);
  return { pos: [centro[0] + dist * Math.cos(e) * Math.sin(a), centro[1] + dist * Math.sin(e), centro[2] + dist * Math.cos(e) * Math.cos(a)], mira: [...centro] };
}

// de pose en pose sin pasarse: entre dos claves seguidas, una mezcla suave (smooth); quieta antes de la primera y
// después de la última (añade una clave más para que siga moviéndose)
export function tramos(t, claves, ease) {
  const f = ease || ((u) => u * u * (3 - 2 * u));
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 0; i < claves.length - 1; i++) {
    const [t0, A] = claves[i], [t1, B] = claves[i + 1];
    if (t <= t1) return mezcla(A, B, f(Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1)))));
  }
  return claves[claves.length - 1][1];
}

// varias cosas enteras en la zona útil desde un ángulo (az, elev como en retrato). cosas: objetos de three.js (se usa
// su caja) o puntos [x, y, z]. Ajusta la distancia y a dónde mira para que el conjunto llene la zona sin salirse.
// Con varias cosas puestas en horizontal (una balanza, dos objetos lado a lado) el ancho de 9:16 manda: gira el az
// para verlas una detrás de otra (en profundidad) y llenarán más.
const _caja = new THREE.Box3(), _v = new THREE.Vector3();
export function retratoVarios(cosas, { az = 25, elev = 22, fov = 32, margen = 1.06, zona = [80, 500, 940, 1420] } = {}) {
  const pts = [];
  for (const c of cosas) {
    if (Array.isArray(c)) { pts.push(c); continue; }
    c.updateMatrixWorld(true); _caja.setFromObject(c);
    if (_caja.isEmpty()) continue;
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? _caja.max.x : _caja.min.x, i & 2 ? _caja.max.y : _caja.min.y, i & 4 ? _caja.max.z : _caja.min.z]);
  }
  if (!pts.length) return retrato([0, 0, 0], 1, { az, elev, fov, zona });
  const tv = Math.tan(rad(fov / 2)), th = tv * 1080 / 1920, e = rad(elev), a = rad(az);
  const dir = [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)];
  const der = [Math.cos(a), 0, -Math.sin(a)], arr = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  let mira = [0, 0, 0]; for (const p of pts) for (let j = 0; j < 3; j++) mira[j] += p[j] / pts.length;
  let r = 0; for (const p of pts) r = Math.max(r, Math.hypot(p[0] - mira[0], p[1] - mira[1], p[2] - mira[2]));
  let d = r / Math.min(th, tv) * 1.2;
  const zx = (zona[0] + zona[2]) / 2, zy = (zona[1] + zona[3]) / 2, zw = zona[2] - zona[0], zh = zona[3] - zona[1];
  for (let it = 0; it < 12; it++) {
    const pos = [mira[0] + dir[0] * d, mira[1] + dir[1] * d, mira[2] + dir[2] * d];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of pts) {
      const rel = [p[0] - pos[0], p[1] - pos[1], p[2] - pos[2]], z = Math.max(0.01, -dot(rel, dir));
      const X = (1 + dot(rel, der) / (z * th)) / 2 * 1080, Y = (1 - dot(rel, arr) / (z * tv)) / 2 * 1920;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const s = Math.max((x1 - x0) / zw, (y1 - y0) / zh) * margen;
    // corre a dónde mira para centrar el conjunto en la zona (a la distancia del centro)
    const mx = ((x0 + x1) / 2 - zx) / 540 * th * d, my = -((y0 + y1) / 2 - zy) / 960 * tv * d;
    for (let j = 0; j < 3; j++) mira[j] += der[j] * mx + arr[j] * my;
    d *= 0.35 + 0.65 * s;
  }
  void _v;
  return { pos: [mira[0] + dir[0] * d, mira[1] + dir[1] * d, mira[2] + dir[2] * d], mira, fov };
}
