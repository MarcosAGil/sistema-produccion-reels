// camara.js: la cámara del look plumilla. Es la mano del ilustrador moviendo la hoja: empuja despacio hacia lo que
// importa, se desliza de una cosa a otra y frena antes del corte. Nunca se queda quieta del todo.
//
// Un plano dice su cámara con camara: (lt, u) => ({ x, y, z, r }): el punto del dibujo (x, y) que va al centro de la
// pantalla, el zum z (1 = el dibujo de 1080 × 1920 entero) y un giro r en radianes (pequeño: 0.01 a 0.03).
// Las de aquí ya hacen eso; si el plano no dice nada, va respira() sobre el centro.
import { EZ, S, W, H, clamp, lerp } from "./tinta.js";

// por claves: [[segundo, { x, y, z, r }], ...] con entrada y salida suaves entre una y otra
export function claves(lista, f = EZ.va) {
  return (lt) => {
    if (lt <= lista[0][0]) return { r: 0, ...lista[0][1] };
    for (let i = 0; i < lista.length - 1; i++) {
      const [t0, a] = lista[i], [t1, b] = lista[i + 1];
      if (lt <= t1) { const k = f(clamp((lt - t0) / (t1 - t0 || 1e-6))); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z ?? 1, b.z ?? 1, k), r: lerp(a.r ?? 0, b.r ?? 0, k) }; }
    }
    return { r: 0, ...lista[lista.length - 1][1] };
  };
}
// empuja hacia un punto a lo largo del plano (u de 0 a 1), frenando al final
export const acerca = ([x, y], z0 = 1, z1 = 1.12, r = 0) => (lt, u) => { const k = EZ.sale(u); return { x, y, z: lerp(z0, z1, k), r: r * k }; };
// se abre: empieza cerca de un detalle y enseña el conjunto
export const aleja = ([x0, y0], [x1, y1], z0 = 1.5, z1 = 1) => (lt, u) => { const k = EZ.va(u); return { x: lerp(x0, x1, k), y: lerp(y0, y1, k), z: lerp(z0, z1, k), r: 0 }; };
// se desliza de un punto a otro con el mismo zum
export const paneo = ([x0, y0], [x1, y1], z = 1.1) => (lt, u) => { const k = EZ.va(u); return { x: lerp(x0, x1, k), y: lerp(y0, y1, k), z, r: 0 }; };
// el plano casi quieto: un empujón muy lento y un vaivén de nada (lo que va si un plano no dice cámara)
export const respira = ([x, y] = [W / 2, H / 2], z = 1.0) => (lt, u) => ({ x: x + Math.sin(lt * 0.9) * 6, y: y + Math.cos(lt * 0.7) * 5, z: z + 0.05 * EZ.sale(u), r: Math.sin(lt * 0.6) * 0.004 });
// un golpe: entra de cerca y de un salto se coloca (para la palabra fuerte)
export const golpe = ([x, y], z0 = 1.25, z1 = 1.05, d = 0.35) => (lt) => { const k = EZ.rebote(clamp(lt / d)); return { x, y, z: lerp(z0, z1, k), r: lerp(-0.02, 0, k) }; };

// pone la cámara en el lienzo: el punto (x, y) del dibujo al centro, con su zum y su giro
export function aplica(cam) {
  const z = cam.z ?? 1, r = cam.r ?? 0, c = Math.cos(r) * z, s = Math.sin(r) * z;
  S.g.setTransform(c, s, -s, c, W / 2 - (c * cam.x - s * cam.y), H / 2 - (s * cam.x + c * cam.y));
}
// un temblor de cámara (choque, golpe, algo que cae): suma esto a x e y durante d segundos desde t0
export function temblor(lt, t0, amp = 14, d = 0.4) {
  const k = 1 - clamp((lt - t0) / d); if (lt < t0 || k <= 0) return [0, 0];
  return [amp * k * Math.sin(lt * 71), amp * k * Math.cos(lt * 53)];
}
