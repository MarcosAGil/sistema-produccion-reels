// La cámara de caramelo: un objetivo largo (fov 22 a 32) con poca profundidad de campo (lo de delante y lo de detrás
// se deshacen en pastel), movimientos de cola larga (llega rápido y se posa muy despacio), un golpe corto cuando algo
// cae y un empuje lentísimo al final para que el último segundo respire. Nunca tiembla como cámara al hombro.
// Una cámara es { pos, mira, fov, giro }; se calcula desde t y se aplica con pon(cámara, c).
import * as THREE from 'three';
import { clamp, colaLarga, lerp, mixV } from './anim.js';

// centro: a qué altura del cuadro cae el punto que mira la cámara. 780 (no 960): lo que se enseña queda por encima de
// los subtítulos (y 1228 a 1408)
export function camara(fov = 28, { centro = 780 } = {}) {
  const c = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.05, 400);
  if (centro !== 960) c.setViewOffset(1080, 1920, 0, 960 - centro, 1080, 1920);
  return c;
}

export function pon(cam, c) {
  cam.position.set(...c.pos);
  const r = c.giro || 0;
  cam.up.set(Math.sin(r), Math.cos(r), 0);
  cam.lookAt(...c.mira);
  const d = Math.hypot(c.pos[0] - c.mira[0], c.pos[1] - c.mira[1], c.pos[2] - c.mira[2]);
  const near = Math.max(0.03, d * 0.02), far = Math.max(300, d * 40);
  if ((c.fov && cam.fov !== c.fov) || cam.near !== near || cam.far !== far) { if (c.fov) cam.fov = c.fov; cam.near = near; cam.far = far; cam.updateProjectionMatrix(); }
  cam.updateMatrixWorld();
  return cam;
}

// un punto alrededor de 'mira': ang (radianes, 0 = de frente, en +z), elev (hacia arriba), dist
export function orbita({ ang = 0, elev = 0.2, dist = 9, mira = [0, 1, 0], fov = 28, giro = 0 } = {}) {
  const ce = Math.cos(elev);
  return { pos: [mira[0] + Math.sin(ang) * ce * dist, mira[1] + Math.sin(elev) * dist, mira[2] + Math.cos(ang) * ce * dist], mira, fov, giro };
}
export function mezcla(A, B, u) {
  return { pos: mixV(A.pos, B.pos, u), mira: mixV(A.mira, B.mira, u), fov: lerp(A.fov || 28, B.fov || 28, u), giro: lerp(A.giro || 0, B.giro || 0, u) };
}
// La cámara del look: de A a B entre t0 y t1 con la cola larga (el 80 % en el primer 20 %). Con órbitas ({ang, elev,
// dist, mira}) gira alrededor sin cortar por dentro; con {pos, mira}, va en línea.
export function llega(t, A, B, t0, t1) {
  const u = colaLarga(clamp((t - t0) / (t1 - t0)));
  if (A.ang != null && B.ang != null) return orbita({ ang: lerp(A.ang, B.ang, u), elev: lerp(A.elev ?? 0.2, B.elev ?? 0.2, u), dist: lerp(A.dist ?? 9, B.dist ?? 9, u), mira: mixV(A.mira, B.mira, u), fov: lerp(A.fov ?? 28, B.fov ?? 28, u), giro: lerp(A.giro ?? 0, B.giro ?? 0, u) });
  const a = A.ang != null ? orbita(A) : A, b = B.ang != null ? orbita(B) : B;
  return mezcla(a, b, u);
}
// varias paradas: ruta(t, [[t0, órbita], [t1, órbita], ...]): de cada una a la siguiente con la cola larga
export function ruta(t, claves) {
  if (t <= claves[0][0]) return claves[0][1].ang != null ? orbita(claves[0][1]) : claves[0][1];
  for (let i = 0; i < claves.length - 1; i++) if (t <= claves[i + 1][0]) return llega(t, claves[i][1], claves[i + 1][1], claves[i][0], claves[i + 1][0]);
  const u = claves[claves.length - 1][1]; return u.ang != null ? orbita(u) : u;
}
// El golpe: cuando algo cae (t0), la imagen da un empujón de 3,5 % que se apaga en 6 fotogramas y un temblor de 2
// fotogramas. Devuelve la cámara con el fov apretado y la mira movida (no la posición: no se acerca de verdad).
export function golpe(c, t, t0, fuerza = 1) {
  const u = t - t0; if (u < 0 || u > 0.5) return c;
  const k = 0.035 * fuerza * Math.pow(2, -10 * (u / 0.25));
  const sh = [0.02, -0.015, 0.01, -0.005][Math.floor(u * 30)] || 0;
  return { ...c, fov: (c.fov || 28) * (1 - k), mira: [c.mira[0], c.mira[1] + sh * fuerza, c.mira[2]] };
}
// El empuje del final: desde t0 la cámara se acerca muy despacio (1,2 % del camino por segundo) para que nada se pare.
export function empuje(c, t, t0, vel = 0.012) {
  const u = Math.max(0, t - t0), k = Math.min(0.2, vel * (u < 0.6 ? (u * u) / 1.2 : u - 0.3));
  return { ...c, pos: c.pos.map((p, i) => lerp(p, c.mira[i], k)) };
}
// El desenfoque: enfocado en un punto. apertura 0,0025 = poco campo (lo normal del look); 0,005 = macro; 0 = todo nítido
export function enfoque(c, punto, apertura = 0.0025, maxblur = 0.012) {
  const d = Math.hypot(c.pos[0] - punto[0], c.pos[1] - punto[1], c.pos[2] - punto[2]);
  return { focus: d, aperture: apertura, maxblur };
}
// La distancia a la que poner la cámara para que algo de 'alto' llene 'llena' (0 a 1) del alto del cuadro. Solo mira el
// alto: para palabras, cifras y cosas anchas usa distanciaCabe (en vertical se cortan antes por los lados)
export function distanciaPara(alto, fov = 28, llena = 0.45) {
  return (alto / llena) / 2 / Math.tan(THREE.MathUtils.degToRad(fov) / 2);
}
// La distancia para que algo de 'ancho' × 'alto' quepa. En vertical MANDA EL ANCHO: con fov 26 se ven 0,26 × la
// distancia de ancho y 0,46 × la distancia de alto. llenaAncho: la parte del ancho que ocupa (0,8 deja 108 px por lado,
// fuera de la columna de Instagram); llenaAlto: la del alto. Devuelve la mayor de las dos distancias (la que cabe).
export function distanciaCabe(ancho, alto, fov = 26, { llenaAncho = 0.8, llenaAlto = 0.45 } = {}) {
  const th = Math.tan(THREE.MathUtils.degToRad(fov) / 2), asp = 1080 / 1920;
  return Math.max((ancho / llenaAncho) / 2 / (th * asp), (alto / llenaAlto) / 2 / th);
}
// dónde cae en la pantalla (px de 1080 × 1920) un punto del mundo, para colgarle un rótulo
export function aPantalla(cam, p) {
  const v = new THREE.Vector3(...p).project(cam);
  return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920, v.z < 1];
}
