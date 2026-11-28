// La cámara del diorama: siempre en marcha, de un encuadre a otro por las palabras, con un pulso de mano muy suave.
// Un encuadre es { pos: [x, y, z], mira: [x, y, z] } en metros. El bloque está centrado en x = 0, z = 0 y su superficie
// en y = 0; la cara del corte que se ve mira a +z (la cámara está delante, en z > 0).
import * as THREE from 'three';
import { pasa, easeInOut, clamp, lerp } from './anim.js';

// fov 28-36: un diorama se mira con tele suave (poca deformación, parece una maqueta grande)
export function cam(fov = 32) {
  return new THREE.PerspectiveCamera(fov, 9 / 16, 0.05, 900);
}
export function place(c, pos, mira, giro = 0) {
  c.position.set(...pos);
  c.up.set(Math.sin(giro), Math.cos(giro), 0);
  c.lookAt(...mira);
}
// el pulso de una cámara en mano, muy suave (amp 1 = unos 2 cm a la distancia normal)
export function pulso(t, amp = 1, seed = 0) {
  const f = (a, b, c) => Math.sin(t * a + seed) * 0.5 + Math.sin(t * b + seed * 2.3) * 0.3 + Math.sin(t * c + seed * 4.1) * 0.2;
  return [f(0.9, 2.1, 3.7) * 0.02 * amp, f(1.1, 2.7, 3.1) * 0.015 * amp, f(0.7, 1.9, 4.3) * 0.01 * amp];
}
// mezcla dos encuadres sin corte; k de 0 a 1 con su curva suave
export function mezclaCam(A, B, k, curva = easeInOut) {
  const u = curva(clamp(k));
  return { pos: A.pos.map((x, i) => lerp(x, B.pos[i], u)), mira: A.mira.map((x, i) => lerp(x, B.mira[i], u)) };
}
// una ruta que pasa por cada encuadre sin pararse en medio: [[t, { pos, mira }], ...]
export function rutaCam(t, claves) {
  return { pos: pasa(t, claves.map(([k, e]) => [k, e.pos])), mira: pasa(t, claves.map(([k, e]) => [k, e.mira])) };
}
// un punto alrededor de un centro: ángulo (0 = delante, en +z; positivo = hacia +x), distancia en el suelo y altura
export function orbita(centro, ang, dist, altura) {
  return [centro[0] + Math.sin(ang) * dist, centro[1] + altura, centro[2] + Math.cos(ang) * dist];
}
// El encuadre de diorama: mirar un punto desde un ángulo (grados, 0 = de frente al corte), una elevación (grados sobre
// el horizonte) y una distancia (metros). Lo normal: ang 25-40, elev 22-35. La elevación por debajo de 12 enseña poco
// la superficie; por encima de 55 deja de verse el corte.
export function vista(mira, { ang = 32, elev = 28, dist = 30 } = {}) {
  const a = (ang * Math.PI) / 180, e = (elev * Math.PI) / 180;
  return { pos: [mira[0] + Math.sin(a) * Math.cos(e) * dist, mira[1] + Math.sin(e) * dist, mira[2] + Math.cos(a) * Math.cos(e) * dist], mira: [...mira] };
}
// La distancia para que un bloque de «ancho» metros llene la pantalla a lo ancho («llena» 0,8 = el 80 %), con ese fov.
export function distPara(ancho, fov = 32, llena = 0.8) {
  const vfov = (fov * Math.PI) / 180, hfov = 2 * Math.atan(Math.tan(vfov / 2) * (9 / 16));
  return ancho / llena / 2 / Math.tan(hfov / 2);
}
// Coloca la cámara en un encuadre con su pulso (lo normal en cada update)
export function ponCam(c, e, t, amp = 1) {
  const p = pulso(t, amp);
  place(c, e.pos.map((x, i) => x + p[i]), e.mira);
}
// La distancia para que un bloque de ancho × fondo metros, visto desde «ang» grados, quepa a lo ancho de la pantalla
// vertical ocupando «llena» (0,85 = el 85 %). Es lo normal para el plano general de un diorama.
export function distBloque(ancho, fondo, { ang = 32, fov = 32, llena = 0.86 } = {}) {
  const a = (Math.abs(ang) * Math.PI) / 180;
  return distPara(ancho * Math.cos(a) + fondo * Math.sin(a), fov, llena);
}

// ---------- el encuadre que se calcula: que algo quepa ENTERO en una zona de la pantalla ----------
// encuadre(que, { ang, elev, fov, zona, encima }) → { pos, mira } (como vista(), para ponCam o rutaCam)
//   que: un bloque de diorama() (B: cabe de y = -alto a y = +encima), un Object3D (su caja), o una lista de puntos
//        [[x, y, z], ...] (por ejemplo, las esquinas del bloque y lo más alto que hay encima)
//   zona: dónde tiene que caber, en píxeles de 1080 × 1920. Lo normal, el plano general: { x0: 80, x1: 920, y0: 560,
//         y1: 1400 } (debajo de los subtítulos, fuera de la columna de Instagram). Para acercarse a una cosa y que llene
//         media pantalla: zona { x0: 120, x1: 900, y0: 640, y1: 1360 } con «que» = esa cosa.
//   encima: con un bloque, los metros de lo que hay encima (árboles, personas, una casa): 2 por defecto.
// Resuelve la distancia y el punto que se mira (no hace falta probar «mira» a mano). Es puro cálculo: se puede llamar
// una vez al montar el plano y guardar el resultado.
export function encuadre(que, { ang = 32, elev = 28, fov = 32, zona = { x0: 80, x1: 920, y0: 560, y1: 1400 }, encima = 2 } = {}) {
  let pts;
  if (Array.isArray(que)) pts = que.map((p) => new THREE.Vector3(...p));
  else if (que && que.X0 !== undefined) {
    pts = [];
    for (const x of [que.X0, que.X1]) for (const z of [que.Z0, 0]) for (const y of [-que.alto, encima]) pts.push(new THREE.Vector3(x, y, z));
  } else {
    que.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(que); pts = [];
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new THREE.Vector3(x, y, z));
  }
  const c = new THREE.PerspectiveCamera(fov, 9 / 16, 0.05, 900);
  const W = 1080, H = 1920, cx = (zona.x0 + zona.x1) / 2, cy = (zona.y0 + zona.y1) / 2;
  const centro = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
  let mira = centro.toArray(), dist = 30;
  const R = new THREE.Vector3(), Up = new THREE.Vector3(), q = new THREE.Vector3();
  for (let it = 0; it < 40; it++) {
    const v = vista(mira, { ang, elev, dist });
    c.position.set(...v.pos); c.up.set(0, 1, 0); c.lookAt(...v.mira); c.updateMatrixWorld(true);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { q.copy(p).project(c); const px = (q.x * 0.5 + 0.5) * W, py = (0.5 - q.y * 0.5) * H; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    const s = Math.max((x1 - x0) / (zona.x1 - zona.x0), (y1 - y0) / (zona.y1 - zona.y0));
    const ppm = H / 2 / (dist * Math.tan((fov * Math.PI) / 360));
    const ex = ((x0 + x1) / 2 - cx) / ppm, ey = ((y0 + y1) / 2 - cy) / ppm;
    c.matrixWorld.extractBasis(R, Up, new THREE.Vector3());
    mira = [mira[0] + R.x * ex - Up.x * ey, mira[1] + R.y * ex - Up.y * ey, mira[2] + R.z * ex - Up.z * ey];
    dist *= 1 + (s - 1) * 0.8;
  }
  return vista(mira, { ang, elev, dist });
}
