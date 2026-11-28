// interfaz.js: pantallas, flechas, procesos y gráficas hechos de tubo. Ingredientes para enseñar software, datos y
// pasos sin salir del neón: una pantalla es un marco de tubo, una línea de texto es un tubo corto, una barra se llena
// por niveles (cada nivel, un tubo que se enciende), una flecha corre a saltos.
//
//   pantalla(g, x, y, an, al, o)        marco de móvil (si es alta) o de monitor con su pie (si es ancha). Devuelve el
//                                       hueco de dentro { x, y, an, al } para poner lo que haga falta.
//   lineas(g, x, y, an, n, o)           n líneas de «texto» (tubos cortos de largo con semilla) que se encienden de una en una
//   boton(g, x, y, an, al, 'TEXTO', o)  un botón: marco y rótulo; pulsado: se llena de luz
//   cursor(g, x, y, al, t, o)           el cursor que parpadea
//   barra(g, x, y, an, p, o)            barra de progreso por niveles (p de 0 a 1)
//   grafica(g, x, y, an, al, valores, o)  columnas de niveles que se encienden de abajo arriba
//   flecha(g, puntos, o)                un tubo con punta; con o.t y persigue: true, la luz corre hacia la punta
//   nodo(g, x, y, r, 'TEXTO', o)        un paso de un proceso: un círculo con su rótulo dentro o debajo
//   marca(g, x, y, tam, 'si' | 'no', o) un visto bueno o una cruz
import { LOOK, GAS, azar, limita } from './base.js';
import { tubo } from './tubo.js';
import { T, largo } from './trazos.js';
import { rotulo, tamQueCabe } from './letras.js';
import { encendido as luzDe } from './luz.js';

const fino = (o, k = 0.65) => ({ ...o, grosor: (o.grosor ?? LOOK.tubo) * k });
const enc = (o, i = 0) => (o.encendido ?? 1) * (o.t != null && o.t0 != null ? luzDe(o.t, o.t0 + i * (o.cada ?? 0.12), o.t1 ?? Infinity, i) : 1);

export function pantalla(g, x, y, an, al, o = {}) {
  const col = o.color || GAS.azul, movil = al > an;
  if (movil) {
    const r = an * 0.14;
    tubo(g, T.rect(x, y, an, al, r), { ...o, color: col });
    tubo(g, T.linea(x + an * 0.4, y + an * 0.09, x + an * 0.6, y + an * 0.09), fino({ ...o, color: col }, 0.5));
    return { x: x + an * 0.09, y: y + an * 0.2, an: an * 0.82, al: al - an * 0.32 };
  }
  tubo(g, T.rect(x, y, an, al, 14), { ...o, color: col });
  tubo(g, [T.poli([[x + an * 0.38, y + al + 70], [x + an * 0.45, y + al + 6], [x + an * 0.55, y + al + 6], [x + an * 0.62, y + al + 70]], 8)[0]], fino({ ...o, color: col }, 0.7));
  tubo(g, T.linea(x + an * 0.3, y + al + 74, x + an * 0.7, y + al + 74), fino({ ...o, color: col }, 0.7));
  return { x: x + an * 0.07, y: y + al * 0.1, an: an * 0.86, al: al * 0.8 };
}

/** Líneas de texto de interfaz. o: { color, semilla, alto (separación: 46), t, t0, cada (una línea cada tanto) } */
export function lineas(g, x, y, an, n, o = {}) {
  const r = azar(o.semilla ?? 3), sep = o.alto ?? 46;
  for (let i = 0; i < n; i++) {
    const l = an * (0.35 + 0.6 * r()), yy = y + i * sep, e = enc(o, i);
    if (o.t != null && o.t0 != null && o.t < o.t0 + i * (o.cada ?? 0.12)) { tubo(g, T.linea(x, yy, x + l, yy), fino({ ...o, color: o.color || GAS.blanco, encendido: 0 }, 0.6)); continue; }
    tubo(g, T.linea(x, yy, x + l, yy), fino({ ...o, color: o.color || GAS.blanco, encendido: e }, 0.6));
  }
}
export function boton(g, x, y, an, al, texto, o = {}) {
  const col = o.color || GAS.verde;
  if (o.pulsado) { g.save(); g.fillStyle = `rgba(${col === GAS.verde ? '92,255,138' : '255,255,255'},0.18)`; g.beginPath(); g.roundRect(x, y, an, al, al / 2); g.fill(); g.restore(); }
  tubo(g, T.rect(x, y, an, al, al / 2), { ...o, color: col });
  if (texto) rotulo(g, texto, x + an / 2, y + al / 2, { ...o, color: col, tam: Math.min(al * 0.42, tamQueCabe(texto, an * 0.75)) });
}
export function cursor(g, x, y, al, t, o = {}) {
  const on = Math.floor(t * 2.2) % 2 === 0;
  tubo(g, T.linea(x, y - al / 2, x, y + al / 2), { ...o, color: o.color || GAS.blanco, encendido: on ? 1 : 0.0, apoyos: false });
}
/** Barra por niveles: n tubos cortos dentro de un marco; se encienden hasta p. o: { n (10), color, colorMarco } */
export function barra(g, x, y, an, p, o = {}) {
  const n = o.n ?? 10, al = o.al ?? 70, col = o.color || GAS.verde, hueco = an / n;
  tubo(g, T.rect(x, y, an, al, 16), fino({ ...o, color: o.colorMarco || GAS.blanco }, 0.7));
  for (let i = 0; i < n; i++) {
    const xx = x + hueco * (i + 0.5), on = (i + 1) / n <= limita(p) + 1e-6;
    tubo(g, T.linea(xx, y + al * 0.28, xx, y + al * 0.72), fino({ ...o, color: col, encendido: on ? (o.encendido ?? 1) : 0, electrodos: false }, 0.75));
  }
}
/** Gráfica de columnas por niveles. valores de 0 a 1 (el alto); o: { p (0 a 1: cuánto se ha encendido), colores
 *  [por columna], niveles (8), resalta (índice que va en ámbar), etiquetas ['ENE', ...] } */
export function grafica(g, x, y, an, al, valores, o = {}) {
  const n = valores.length, hueco = an / n, nv = o.niveles ?? 8, p = o.p ?? 1, sep = al / nv;
  valores.forEach((v, i) => {
    const cx = x + hueco * (i + 0.5), col = o.resalta === i ? GAS.ambar : (o.colores ? o.colores[i % o.colores.length] : o.color || GAS.cian);
    const hasta = Math.round(v * nv * limita(p * n - i * 0.6));
    for (let k = 0; k < nv; k++) {
      const yy = y + al - (k + 0.5) * sep, on = k < hasta;
      if (!on && !o.apagados) continue;
      tubo(g, T.linea(cx - hueco * 0.3, yy, cx + hueco * 0.3, yy), fino({ ...o, color: col, encendido: on ? (o.encendido ?? 1) : 0, apoyos: false }, 0.8));
    }
    if (o.etiquetas) rotulo(g, o.etiquetas[i], cx, y + al + 50, { ...o, tam: Math.min(48, hueco * 0.3), color: GAS.blanco });
  });
  tubo(g, T.linea(x - 10, y + al + 8, x + an + 10, y + al + 8), fino({ ...o, color: GAS.blanco }, 0.6));
}
/** Flecha de tubo por los puntos (se doblan las esquinas). o: { curva (true: los puntos se suavizan), punta (px),
 *  persigue (true o sus opciones: la luz corre hacia la punta), t, u, color } */
export function flecha(g, pts, o = {}) {
  const tr = o.curva ? T.curva(pts)[0] : T.poli(pts, 20)[0], col = o.color || GAS.ambar, p = o.punta ?? 46;
  const per = o.persigue ? { vel: 10, n: 3, ...(o.persigue === true ? {} : o.persigue) } : null;
  tubo(g, [tr], { ...o, color: col, persigue: per });
  const u = o.u ?? 1;
  if (u < 0.98) return;
  const fin = tr[tr.length - 1], m = largo(tr), atras = tr.reduce((best, q, i) => (m.ac[i] < m.total - p * 0.6 ? q : best), tr[0]);
  const a = Math.atan2(fin[1] - atras[1], fin[0] - atras[0]);
  const ala = (s) => [fin[0] - Math.cos(a + s) * p, fin[1] - Math.sin(a + s) * p];
  tubo(g, [T.poli([ala(0.5), fin, ala(-0.5)], 6)[0]], { ...o, color: col, u: 1 });
}
/** Un paso de un proceso. o: { color, debajo (el rótulo debajo en vez de dentro), tam } */
export function nodo(g, x, y, r, texto, o = {}) {
  const col = o.color || GAS.cian;
  tubo(g, T.circulo(x, y, r, 90), { ...o, color: col });
  if (!texto) return;
  if (o.debajo) rotulo(g, texto, x, y + r + (o.tam ?? 56) * 0.9, { ...o, color: o.colorTexto || GAS.blanco, tam: o.tam ?? 56 });
  else rotulo(g, texto, x, y, { ...o, color: o.colorTexto || col, tam: Math.min(o.tam ?? r * 0.8, tamQueCabe(texto, r * 1.45)) });
}
export function marca(g, x, y, tam, cual = 'si', o = {}) {
  const s = tam / 2;
  if (cual === 'si') tubo(g, [T.poli([[x - s * 0.8, y], [x - s * 0.25, y + s * 0.6], [x + s * 0.9, y - s * 0.7]], 10)[0]], { ...o, color: o.color || GAS.verde });
  else { tubo(g, T.linea(x - s * 0.7, y - s * 0.7, x + s * 0.7, y + s * 0.7), { ...o, color: o.color || GAS.rojo }); tubo(g, T.linea(x + s * 0.7, y - s * 0.7, x - s * 0.7, y + s * 0.7), { ...o, color: o.color || GAS.rojo }); }
}
