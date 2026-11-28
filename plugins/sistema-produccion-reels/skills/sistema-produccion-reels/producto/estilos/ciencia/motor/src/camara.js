// camara.js: la cámara, el fotograma y las transiciones. La cámara es { x, y, z, r }: el punto del mundo que queda en
// el centro de la pantalla, el zoom y el giro. Todo plano empuja o deriva un poco; los movimientos grandes van con la voz.
import { W, H, el, g, f2, uid, lerp, limita } from './formas.js';
import { curva, reboteSale, suave } from './tiempo.js';
import { fondo } from './paleta.js';

export const cam = (x, y, z = 1, r = 0) => ({ x, y, z, r });
/** Una cámara que va de a = [x, y, zoom(, giro)] a b durante el plano (lt de 0 a T), suave. */
export function deriva(lt, T, a, b, e = curva.seno) {
  const k = e(T > 0 ? lt / T : 1);
  return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: a[2] * Math.pow(b[2] / a[2], k), r: lerp(a[3] || 0, b[3] || 0, k) };
}
/** De una cámara a otra con k de 0 a 1 (el zoom, en escala de multiplicar). */
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** Una sacudida que empieza en t0 (algo pesado que cae, un golpe, una cifra que asusta). */
export const sacude = (c, t, t0, amt = 14) => t < t0 ? c : Object.assign({}, c, { x: c.x + amt * Math.sin((t - t0) * 71) * Math.exp(-(t - t0) * 7), y: c.y + amt * Math.cos((t - t0) * 53) * Math.exp(-(t - t0) * 7) });
const camTf = (c) => `translate(${f2(W / 2)} ${f2(H / 2)}) rotate(${f2(c.r || 0)}) scale(${f2(c.z)}) translate(${f2(-c.x)} ${f2(-c.y)})`;
/** Dónde cae en la pantalla un punto del mundo con la cámara c (para poner al lado algo que sigue a una cosa). */
export const aPantalla = (c, x, y) => { const a = -(c.r || 0) * Math.PI / 180, dx = (x - c.x) * c.z, dy = (y - c.y) * c.z; return [W / 2 + dx * Math.cos(a) + dy * Math.sin(a), H / 2 - dx * Math.sin(a) + dy * Math.cos(a)]; };
/** El fotograma entero: el fondo, el mundo visto con la cámara c y lo de encima (en la pantalla, sin cámara). */
export function cuadro(c, mundo, encima, fondoF) {
  return fondo(fondoF) + g(mundo, { transform: camTf(c) }) + g(encima, {});
}

// tr del plano de ANTES: sin tr o 'cut', corte; 'sigue', sin cambio; las demás las dibuja la escena (las usa main.js).
export const TRANSICIONES = { zoom: 0.4, deslizar: 0.42, lateral: 0.4, iris: 0.45, latigo: 0.3, salto: 0.3 };
export function transicion(tipo, antes, despues, k, focoP) {
  const e = curva.suave(k), fc = focoP || [W / 2, H / 2];
  switch (tipo) {
    case 'deslizar': return g(antes, { transform: `translate(0 ${f2(-H * e)})` }) + g(despues, { transform: `translate(0 ${f2(H * (1 - e))})` });
    case 'lateral': return g(antes, { transform: `translate(${f2(-W * e)} 0)` }) + g(despues, { transform: `translate(${f2(W * (1 - e))} 0)` });
    case 'latigo': {
      const id = uid('b'), b = 60 * Math.sin(Math.PI * k);
      return el('filter', { id, x: -0.2, y: -0.2, width: 1.4, height: 1.4 }, el('feGaussianBlur', { stdDeviation: `${f2(b)} 0` }))
        + g([g(antes, { transform: `translate(${f2(-W * e)} 0)` }), g(despues, { transform: `translate(${f2(W * (1 - e))} 0)` })], { filter: `url(#${id})` });
    }
    case 'zoom': {
      const s1 = 1 + 3.5 * curva.entra(k), s2 = 1.3 - 0.3 * curva.sale(k);
      const z = (s, inner, op) => g(inner, { transform: `translate(${f2(fc[0])} ${f2(fc[1])}) scale(${f2(s)}) translate(${f2(-fc[0])} ${f2(-fc[1])})`, opacity: f2(op) });
      return z(s2, despues, 1) + (k < 0.6 ? z(s1, antes, 1 - suave(k / 0.6)) : '');
    }
    case 'iris': { const id = uid('c'), r = Math.hypot(W, H) * curva.entra(k); return antes + el('clipPath', { id }, el('circle', { cx: fc[0], cy: fc[1], r })) + g(despues, { 'clip-path': `url(#${id})` }); }
    case 'salto': { const s = 0.6 + 0.4 * reboteSale(k, 1.6); return antes + g(despues, { transform: `translate(${f2(W / 2)} ${f2(H / 2)}) scale(${f2(s)}) translate(${f2(-W / 2)} ${f2(-H / 2)})`, opacity: f2(limita(k * 2.5)) }); }
    default: return despues;
  }
}
