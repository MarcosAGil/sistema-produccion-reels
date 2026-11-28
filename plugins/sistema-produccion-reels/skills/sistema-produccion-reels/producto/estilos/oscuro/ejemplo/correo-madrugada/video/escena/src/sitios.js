// sitios.js: los fondos del estilo oscuro. Una pared plana (con azulejos o no), la oficina, el baño, el pasillo y la
// noche. Son lo de detrás: lo que cuenta la voz va delante, grande.
import { C, linea, rect, noche } from "./boceto.js";
import { ventana, lampara, puerta, relojPared } from "./objetos.js";

// una pared plana; azulejos: el lado de cada azulejo (150) y su color de junta (junta)
export function pared(o = {}) {
  let s = `<rect x="-60" y="-60" width="1144" height="1656" fill="${o.relleno || C.fondo}"/>`;
  if (o.azulejos) {
    const t = o.azulejos;
    for (let y = o.ty || 0; y < 1536; y += t) s += linea(-20, y, 1044, y + 3, { grosor: 2, color: o.junta || C.medio, pasa: 0, boceto: false });
    for (let x = o.tx || 0; x < 1024; x += t) s += linea(x, -20, x - 3, 1556, { grosor: 2, color: o.junta || C.medio, pasa: 0, boceto: false });
  }
  return s;
}
// el suelo desde y hacia abajo (una banda más oscura con su línea)
export const suelo = (y, relleno = C.oscuro) => rect(-60, y, 1144, 1660 - y, { relleno, grosor: 4.4 });

// la oficina: la pared, un zócalo, la ventana con persiana y (si se pide) el reloj y el fluorescente.
// noche: todo más oscuro y la ventana negra; reloj: { hora, min } para el reloj de pared; sinVentana
export function oficina(o = {}) {
  let s = pared({ relleno: o.noche ? C.oscuro : C.fondo });
  s += linea(-40, o.zocalo || 300, 1064, (o.zocalo || 300) + 10, { grosor: 3, color: C.oscuro, boceto: false });
  if (!o.sinVentana) s += ventana({ x: o.ventanaX ?? 620, y: o.ventanaY ?? 90, w: 300, h: 360, noche: o.noche, abierta: o.noche ? 0.6 : 0.4 });
  if (o.reloj) s += relojPared({ x: o.reloj.x ?? 220, y: o.reloj.y ?? 240, r: o.reloj.r ?? 90, hora: o.reloj.hora, min: o.reloj.min });
  if (o.lampara) s += lampara({ x: 160, y: -20, w: 700, luz: o.noche ? 0 : 1 });
  return o.noche ? noche(s, 0.25) : s;
}
// el baño: azulejos grandes
export const bano = (o = {}) => pared(Object.assign({ relleno: C.medio, azulejos: 150, junta: C.fondo }, o));
// el pasillo de casa: pared, rodapié y una puerta al fondo (abierta: el hueco oscuro)
export function pasillo(o = {}) {
  return pared({ relleno: C.fondo }) + rect(-40, 1180, 1104, 400, { relleno: C.oscuro, grosor: 4.4 }) + linea(-40, 1180, 1064, 1176, { grosor: 4 }) +
    (o.puerta !== false ? puerta({ x: o.puertaX ?? 330, y: 420, w: 360, h: 760, abierta: o.abierta || 0 }) : "");
}
export { noche };
