// La cámara del cuaderno: siempre sobre la misma página. Se acerca a lo que se dibuja y se aleja para enseñar el
// conjunto; no corta para cambiar de sitio, se desliza (y si hace falta una página nueva, la pasa: mira main.js).
// Una cámara es una función (u, lt) -> { x, y, z, r }: mira al punto (x, y) de la página con zoom z y giro r.
// u va de 0 a 1 a lo largo del plano; lt es el segundo dentro del plano. La cámara se mueve suave (no va «a dos»).
//
//   quieta(x, y, z)                    con un vaivén de mano casi invisible
//   acerca([x, y], z0, z1)             se acerca a un punto (aleja: z1 < z0)
//   paneo([x0, y0], [x1, y1], z)       de un sitio de la página a otro
//   recorre([[u, { x, y, z, r }], ...])  por varias claves (u de 0 a 1), sin tirones
//   empujon(cam, lt0, cuanto)          un empujón de zoom en un momento (lt0: segundo dentro del plano)
// Por defecto (sin cámara): un acercamiento lento al centro, de 1 a 1,05.
import { W, H, clamp, lerp, EZ } from "./base.js";

const mano = (lt, a = 3) => [a * (0.6 * Math.sin(lt * 0.9 + 1.3) + 0.4 * Math.sin(lt * 1.7)), a * (0.6 * Math.sin(lt * 0.7 + 0.4) + 0.4 * Math.sin(lt * 1.3 + 2))];
const conMano = (c, lt) => { const [dx, dy] = mano(lt); return { x: c.x + dx, y: c.y + dy, z: c.z ?? 1, r: (c.r ?? 0) + 0.0015 * Math.sin(lt * 0.8) }; };

export const quieta = (x = W / 2, y = H / 2, z = 1) => (u, lt) => conMano({ x, y, z }, lt);
export const acerca = ([x, y], z0 = 1, z1 = 1.25) => (u, lt) => conMano({ x, y, z: lerp(z0, z1, EZ.io(u)) }, lt);
export const aleja = ([x, y], z0 = 1.3, z1 = 1) => acerca([x, y], z0, z1);
export const paneo = ([x0, y0], [x1, y1], z = 1.1) => (u, lt) => { const k = EZ.io(u); return conMano({ x: lerp(x0, x1, k), y: lerp(y0, y1, k), z }, lt); };
export function recorre(claves) {
  return (u, lt) => {
    let a = claves[0], b = claves[claves.length - 1];
    for (let i = 0; i < claves.length - 1; i++) if (u >= claves[i][0] && u <= claves[i + 1][0]) { a = claves[i]; b = claves[i + 1]; break; }
    const k = b[0] === a[0] ? 1 : EZ.io(clamp((u - a[0]) / (b[0] - a[0])));
    const A = a[1], B = b[1];
    return conMano({ x: lerp(A.x ?? W / 2, B.x ?? W / 2, k), y: lerp(A.y ?? H / 2, B.y ?? H / 2, k), z: lerp(A.z ?? 1, B.z ?? 1, k), r: lerp(A.r ?? 0, B.r ?? 0, k) }, lt);
  };
}
export const empujon = (cam, lt0, cuanto = 0.06, dura = 0.5) => (u, lt) => { const c = cam(u, lt), k = clamp((lt - lt0) / dura); return { ...c, z: c.z + (lt >= lt0 ? cuanto * Math.sin(Math.PI * k) : 0) }; };
export const porDefecto = acerca([W / 2, H / 2], 1, 1.05);
// pone la cámara en el lienzo g
export function ponCamara(g, c) {
  const cr = Math.cos(c.r ?? 0), sr = Math.sin(c.r ?? 0), z = c.z ?? 1;
  g.setTransform(z * cr, z * sr, -z * sr, z * cr, W / 2 - z * (cr * c.x - sr * c.y), H / 2 - z * (sr * c.x + cr * c.y));
}
