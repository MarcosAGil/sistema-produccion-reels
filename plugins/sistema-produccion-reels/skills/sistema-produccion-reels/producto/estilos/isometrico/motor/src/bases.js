// bases.js: sobre qué se apoya la escena (1.2.0). La base dice dónde estamos y es lo que más pesa en la pantalla: un
// plano grande de gris claro que asienta el dibujo y llena el formato vertical. Hay cinco, y un vídeo no repite la
// misma en todos sus planos (como mucho un plano de cada tres sobre la peana):
//
//   peana(x, y, z, w, d)               la peana del look: tres placas apiladas (solidos.js). Objeto suelto, de catálogo.
//   habitacion(x, y, z, w, d, op)      un suelo con dos paredes en L: personas, casas, oficinas, «dónde pasa».
//   mesa(x, y, z, w, d, h)             una mesa (objetos.js): lo que se usa con las manos (portátil, papeles, comida).
//   suelo(x, y, z, w, d, op)           una placa fina de baldosas o tablas (objetos.js): una encimera, un andén.
//   sombra(x, y, z, w, d, op)          sin base: solo la sombra de contacto. Lo que flota, lo que se despieza, cifras.
//
// base(tipo, x, y, z, w, d, op) llama a la que digas y devuelve la z de arriba (donde se apoya lo demás).
import { X, PAL, hair, polyPath, rrectPts, elipsePts } from './trazo.js';
import { isoP } from './proyeccion.js';
import { caja, peana } from './solidos.js';
import { caraDe, caraLinea } from './caras.js';
import { mesa, suelo } from './objetos.js';

/**
 * La sombra de contacto: una mancha plana del gris de sombra en el plano z, debajo de lo que se apoya (algo más ancha
 * y corrida hacia delante). Sin degradado ni desenfoque: es un plano más del dibujo, como el suelo.
 *   op.r       radio de las esquinas (w / 2 con w = d: redonda, para un cilindro o una persona)
 *   op.alto    lo que está levantado lo que la proyecta: con la altura se encoge y se aclara (0: apoyado)
 *   op.color   PAL.sombra si no se dice
 */
export function sombra(x, y, z, w, d, op = {}) {
  const c = X(), alto = Math.max(0, op.alto ?? 0), k = 1 / (1 + alto / 260), m = op.margen ?? 10;
  const cx = x + w / 2 + 10, cy = y + d / 2 + 10, ww = (w + 2 * m) * k, dd = (d + 2 * m) * k;
  const r = Math.min(op.r ?? 14, ww / 2, dd / 2);
  const P = op.redonda ? elipsePts(cx, cy, ww / 2, dd / 2, 0, 40) : rrectPts(cx - ww / 2, cy - dd / 2, ww, dd, r, 6);
  polyPath(P.map(([u, v]) => isoP([u, v, z + 0.5])), true);
  c.save(); c.globalAlpha = 0.35 + 0.65 * k; c.fillStyle = op.color ?? PAL.sombra; c.fill(); c.restore();
}

/**
 * Una habitación en L: el suelo (baldosas o tablas) y las dos paredes de atrás, con su zócalo. (x, y, z) es la
 * esquina de atrás del suelo; w a lo largo de x, d a lo largo de y. Devuelve la z del suelo.
 *   op.alto     el alto de las paredes (260 por defecto: una persona de 170 cabe con aire)
 *   op.baldosa  el lado de una baldosa (60); op.tablas: tablas en lugar de baldosas
 *   op.ventana  [u, v, ancho, alto] una ventana en la pared de la derecha (u a lo largo de x, v desde el suelo)
 *   op.cuadro   [u, v, ancho, alto] un cuadro en la pared de la izquierda (u a lo largo de y)
 *   op.sube     de 0 a 1: las paredes crecen desde el suelo (la habitación se monta)
 */
export function habitacion(x, y, z, w, d, op = {}) {
  const e = 14, g = op.grosor ?? 14, alto = (op.alto ?? 260) * (op.sube ?? 1), zs = z + g;
  if (alto > 1) {
    caja(x - e, y - e, z, e, d + e, g + alto, { r: 0, cara: PAL.pared, tapa: PAL.canto });
    caja(x, y - e, z, w, e, g + alto, { r: 0, cara: PAL.pared, tapa: PAL.canto });
    // el zócalo, una línea a 14 del suelo en las dos paredes
    if (alto > 30) {
      const izq = caraDe([x, y, zs], [0, 1, 0], [0, 0, -1]), der = caraDe([x, y, zs], [1, 0, 0], [0, 0, -1]);
      caraLinea(izq, [[0, -16], [d, -16]], PAL.canto); caraLinea(der, [[0, -16], [w, -16]], PAL.canto);
      if (op.ventana && alto >= op.ventana[1] + op.ventana[3]) {
        const [u, v, aw, ah] = op.ventana, f = caraDe([x, y, zs + v + ah], [1, 0, 0], [0, 0, -1]);
        polyPath([[u, 0], [u + aw, 0], [u + aw, ah], [u, ah]].map(([a, b]) => isoP(f(a, b))), true);
        X().fillStyle = PAL.papel; X().fill(); hair(PAL.borde); X().stroke();
        caraLinea(f, [[u + aw / 2, 0], [u + aw / 2, ah]], PAL.borde); caraLinea(f, [[u, ah / 2], [u + aw, ah / 2]], PAL.interior);
      }
      if (op.cuadro && alto >= op.cuadro[1] + op.cuadro[3]) {
        const [u, v, aw, ah] = op.cuadro, f = caraDe([x, y, zs + v + ah], [0, 1, 0], [0, 0, -1]);
        polyPath([[u, 0], [u + aw, 0], [u + aw, ah], [u, ah]].map(([a, b]) => isoP(f(a, b))), true);
        X().fillStyle = PAL.papel; X().fill(); hair(PAL.borde); X().stroke();
      }
    }
  }
  return suelo(x, y, z, w, d, { grosor: g, r: 0, baldosa: op.tablas ? (op.baldosa ?? 44) : (op.baldosa ?? 60), tablas: op.tablas, caen: op.caen });
}

/** La base que digas: 'peana', 'habitacion', 'mesa', 'suelo' o 'sombra' (o 'nada'). Devuelve la z de arriba. */
export function base(tipo, x, y, z, w, d, op = {}) {
  if (tipo === 'peana') return peana(x, y, z, w, d, op);
  if (tipo === 'habitacion') return habitacion(x, y, z, w, d, op);
  if (tipo === 'mesa') { sombra(x, y, z, w, d, { margen: 4 }); return mesa(x, y, z, w, d, op.h ?? 75, op).arriba; }
  if (tipo === 'suelo') return suelo(x, y, z, w, d, op);
  if (tipo === 'sombra') { sombra(x, y, z, w, d, op); return z; }
  return z;
}
