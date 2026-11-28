// Los esquemas: cifras que se comparan (barras) y procesos que avanzan (pasos con algo que viaja por ellos). En el
// mundo 2D, dibujados hasta u y con las opciones de trazo.
import { TINTA, c } from "./tinta.js";
import { circulo, enCamino, flecha, linea, medir, rect } from "./trazo.js";
import { punto, onda } from "./puntos.js";

const tr = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
const sal = (u) => 1 - Math.pow(1 - u, 3);

// ---------------------------------------------------------------- barras
// Barras de contorno fino que crecen desde la base (x, y: abajo a la izquierda; w × h la caja entera). valores: los
// números (se escalan al mayor, o a o.max). u: cuántas han crecido (una detrás de otra). o.destaca: el índice de la que
// va en acento; o.velo (0,06): el relleno tenue. Devuelve la cima de cada barra [x, y] para poner su cifra encima.
export function barras(g, x, y, w, h, valores, u = 1, o = {}) {
  const n = valores.length, max = o.max || Math.max(...valores), paso = w / n, ancho = paso * (o.grueso ?? 0.62), cimas = [];
  linea(g, x - 10, y, x + w + 10, y, Math.min(1, u * 3), { ...o, color: TINTA.tenue, ancho: 1.6, brillo: 0.3 });
  valores.forEach((v, i) => {
    const s = sal(tr(u * n, i * 0.8, i * 0.8 + 1.4)), bh = (h * v) / max * s, bx = x + paso * i + (paso - ancho) / 2;
    cimas.push([bx + ancho / 2, y - (h * v) / max]);
    if (s <= 0) return;
    const col = o.destaca === i ? TINTA.acento : o.color || TINTA.linea;
    g.save(); g.fillStyle = c(col, (o.velo ?? 0.06) * (o.destaca === i ? 2 : 1)); g.fillRect(bx, y - bh, ancho, bh); g.restore();
    rect(g, bx, y - bh, ancho, bh, 1, { ...o, color: col, ancho: o.destaca === i ? 3 : 2.2 });
  });
  return cimas;
}

// ---------------------------------------------------------------- pasos
// Un proceso: unos sitios (nodos [[x, y], ...]) unidos por flechas, en orden. u: cuántos tramos se han dibujado (cada
// sitio se enciende cuando le llega su flecha). o.viaja (0 a 1, o null): un punto que recorre el proceso entero; al
// pasar por un sitio, lanza su onda. o.radio (22): el de los sitios; o.hechos: cuántos sitios van en el color de
// hecho (o.colorHecho, TINTA.frio). Devuelve dónde va el que viaja ({ x, y }) o null.
export function pasos(g, nodos, u = 1, o = {}) {
  const n = nodos.length, R = o.radio || 22, tramos = n - 1;
  for (let i = 0; i < tramos; i++) {
    const [a, b] = [nodos[i], nodos[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
    const s = tr(u * tramos, i, i + 1);
    if (s > 0) flecha(g, [[a[0] + ux * (R + 12), a[1] + uy * (R + 12)], [b[0] - ux * (R + 14), b[1] - uy * (R + 14)]], s, { tam: 22, ...o, ancho: o.ancho || 2 });
  }
  nodos.forEach((p, i) => {
    const s = i === 0 ? Math.min(1, u * tramos * 2) : tr(u * tramos, i - 0.3, i);
    const hecho = i < (o.hechos || 0), col = hecho ? o.colorHecho || TINTA.frio : o.color;
    circulo(g, p[0], p[1], R, Math.min(1, s * 1.5), { ...o, color: col, ancho: 2.2 });
    if (s >= 1) punto(g, p[0], p[1], R * 0.38, { color: col, halo: 0.6 });
  });
  if (o.viaja == null) return null;
  const P = nodos, acu = medir(P), q = enCamino(P, o.viaja, acu), L = acu[acu.length - 1];
  acu.forEach((a, i) => { const k = (o.viaja * L - a) / 140; if (k > 0 && k < 1) onda(g, P[i][0], P[i][1], k, R * 3.2, { color: o.colorViaja || TINTA.acento }); });
  punto(g, q.x, q.y, o.radioViaja || 13, { color: o.colorViaja || TINTA.acento });
  return q;
}
