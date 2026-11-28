// La cámara de la pizarra: siempre de frente, sin inclinarse ni girar (una pizarra se mira de frente). Se acerca a lo
// que se escribe, se aleja para enseñar el conjunto y se desliza a lo largo de la pizarra como el que sigue una
// explicación. Se mueve suave (curvas de entrada y salida), nunca rebota.
// Una cámara es una función (u, lt) -> { x, y, z }: mira al punto (x, y) del mundo con zoom z.
// u va de 0 a 1 a lo largo del plano; lt es el segundo dentro del plano.
//
//   quieta(x, y, z)                      fija, con una deriva de 1 px casi invisible
//   acerca([x, y], z0, z1)               se acerca a un punto (aleja: z1 < z0)
//   paneo([x0, y0], [x1, y1], z)         de un sitio de la pizarra a otro
//   recorre([[u, { x, y, z }], ...])     por varias claves (u de 0 a 1), sin tirones
//   sigue(fn, z)                         sigue un punto que se mueve: fn(lt) -> [x, y] (la punta de la tiza, alguien)
//   empujon(cam, lt0, cuanto)            un golpe de zoom corto en un momento (cuando la voz remata)
//   empuja([ax, ay], [sx, sy], z0, z1, o)   se acerca sin frenar con un punto del mundo quieto en la pantalla (el ancla);
//                                        o.desliza: el ancla viaja de lado esos px (empuje y travelling a la vez)
//   viaja(A, B)                          de una cámara a otra sin frenar al final
// Por defecto (sin cámara): un acercamiento lento al centro, de 1 a 1,04.
import { W, H, clamp, lerp, EZ } from "./base.js";

const deriva = (c, lt) => ({ x: c.x + 1.2 * Math.sin(lt * 0.7 + 1.1), y: c.y + 1.0 * Math.sin(lt * 0.5 + 0.3), z: c.z ?? 1 });

export const quieta = (x = W / 2, y = H / 2, z = 1) => (u, lt) => deriva({ x, y, z }, lt);
export const acerca = ([x, y], z0 = 1, z1 = 1.2) => (u, lt) => deriva({ x, y, z: lerp(z0, z1, EZ.io(u)) }, lt);
export const aleja = ([x, y], z0 = 1.3, z1 = 1) => acerca([x, y], z0, z1);
export const paneo = ([x0, y0], [x1, y1], z = 1.1) => (u, lt) => { const k = EZ.io(u); return deriva({ x: lerp(x0, x1, k), y: lerp(y0, y1, k), z }, lt); };
export function recorre(claves) {
  return (u, lt) => {
    let a = claves[0], b = claves[claves.length - 1];
    for (let i = 0; i < claves.length - 1; i++) if (u >= claves[i][0] && u <= claves[i + 1][0]) { a = claves[i]; b = claves[i + 1]; break; }
    const k = b[0] === a[0] ? 1 : EZ.io(clamp((u - a[0]) / (b[0] - a[0]))), A = a[1], B = b[1];
    return deriva({ x: lerp(A.x ?? W / 2, B.x ?? W / 2, k), y: lerp(A.y ?? H / 2, B.y ?? H / 2, k), z: lerp(A.z ?? 1, B.z ?? 1, k) }, lt);
  };
}
// sigue un punto con retraso (como un operador): fn(lt) da [x, y]; la cámara va 0,35 s por detrás
export const sigue = (fn, z = 1.15) => (u, lt) => { const [x, y] = fn(Math.max(0, lt - 0.35)); return deriva({ x, y, z }, lt); };
export const empujon = (cam, lt0, cuanto = 0.05, dura = 0.45) => (u, lt) => { const c = cam(u, lt), k = clamp((lt - lt0) / dura); return { ...c, z: c.z + (lt >= lt0 ? cuanto * Math.sin(Math.PI * k) : 0) }; };
export const porDefecto = acerca([W / 2, H / 2], 1, 1.04);
// la matriz [a, b, c, d, e, f] de una cámara
export const matriz = (c) => { const z = c.z ?? 1; return [z, 0, 0, z, W / 2 - z * c.x, H / 2 - z * c.y]; };

// ---------- la cámara que no se para (para que el plano nunca esté quieto más de 1,5 s) ----------
// acerca, paneo y recorre frenan al final (EZ.io): el último medio segundo de un plano largo se queda quieto. Estas
// dos arrancan suave y llegan SIN frenar, como el que sigue la explicación hasta el corte.
const sinFrenar = (u) => { const a = 0.25, v = 1 / (1 - a / 2); u = clamp(u); return u < a ? (v * u * u) / (2 * a) : v * (u - a / 2); };
/** empuje anclado: se acerca de z0 a z1 dejando el punto (ax, ay) del mundo quieto en (sx, sy) de la pantalla. Con el
 *  ancla en la base del dibujo (sy ≈ 1150), lo de abajo no baja nunca a la franja de los subtítulos y lo de arriba
 *  crece hacia arriba. Es el «empujón de cámara» largo del look. */
export const empuja = ([ax, ay], [sx, sy], z0 = 1, z1 = 1.25, o = {}) => (u, lt) => {
  // o.desliza (px de pantalla): el ancla viaja de lado durante el plano (de sx - desliza / 2 a sx + desliza / 2)
  const k = sinFrenar(u), z = lerp(z0, z1, k), px = sx + (o.desliza ?? 0) * (k - 0.5);
  return deriva({ x: ax - (px - W / 2) / z, y: ay - (sy - H / 2) / z, z }, lt);
};
/** viaje: de la cámara A ({ x, y, z }) a la B sin frenar al final (un paneo con zoom). */
export const viaja = (A, B) => (u, lt) => { const k = sinFrenar(u); return deriva({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z ?? 1, B.z ?? 1, k) }, lt); };
