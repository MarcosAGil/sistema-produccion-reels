// La cámara del estilo: todo el vídeo es una hoja enorme (un papel con su rejilla) y la cámara viaja por ella, de dato
// en dato. Se puede poner de frente (como una gráfica de toda la vida) o tumbarse y volar rasante sobre la hoja, con
// perspectiva de verdad: lo lejano sale pequeño, las líneas se juntan hacia el fondo.
//
// Las coordenadas de la hoja son como las de la pantalla: x a la derecha, y hacia abajo, en «píxeles de hoja». Con la
// cámara de frente y zoom 1, un píxel de hoja es un píxel de pantalla.
//
//   const cam = vista({ x: 0, y: 0, zoom: 1 });                       // de frente, (0, 0) en el centro de la pantalla
//   const cam = vista({ x: 0, y: 800, zoom: 0.8, inclina: 0.9 });     // tumbada, mirando hoja arriba hacia (0, 800)
//   const p = P(cam, 120, 300);                                       // dónde sale en pantalla: { x, y, z, s }
//   enHoja(g, cam, 120, 300, () => { ... });                          // dibuja en unidades de hoja, pegado al papel
import { F, proyecta } from "#kit";
import * as k from "#kit";
import { tema } from "./paleta.js";
import { recortable } from "./recorte.js";

const D = F; // con zoom 1, la cámara está a esta distancia de la hoja

const ejes = (f, arriba) => {
  const r = k.uni(k.cruz(f, arriba));
  return { f, r, u: k.cruz(r, f) };
};

// vista({ x, y, zoom, inclina, gira, alza, dx, dy }): una cámara.
//   x, y      el punto de la hoja que queda en el centro de la pantalla (el foco)
//   zoom      1 = un píxel de hoja por píxel de pantalla; 2, el doble de cerca; 0,2, muy lejos
//   inclina   cuánto se tumba (radianes): 0 de frente; 0,6 se ve en perspectiva; 1,1 rasante, casi a ras del papel.
//             Se tumba hacia abajo de la hoja: se ve el foco y, detrás, lo que hay más arriba en la hoja.
//   gira      gira alrededor del foco (radianes): con inclina, rodea lo que mira; de frente, gira la hoja
//   alza      sube la cámara por encima de la hoja sin cambiar lo que mira (para sobrevolar una barra alta)
//   dx, dy    corre el foco en la pantalla (píxeles): dy = 200 lo deja 200 px más abajo del centro
export function vista({ x = 0, y = 0, zoom = 1, inclina = 0, gira = 0, alza = 0, dx = 0, dy = 0 } = {}) {
  const d = D / zoom, foco = [x, -y, 0];
  const s = Math.sin(inclina), c = Math.cos(inclina), sg = Math.sin(gira), cg = Math.cos(gira);
  // hacia dónde está la cámara desde el foco: tumbada hacia «abajo de la hoja» (−y del mundo), y girada alrededor de z
  const off = [d * s * sg, -d * s * cg, d * c + alza];
  const p = k.sum(foco, off), f = k.uni(k.res(foco, p));
  const cam = { p, e: ejes(f, [-sg, cg, 0]), zoom, foco: [x, y] };
  if (dx || dy) {
    // correr el foco en pantalla = mover la cámara en su propio plano
    const z = k.pto(k.res(foco, p), cam.e.f);
    cam.p = k.sum(cam.p, k.sum(k.por(cam.e.r, (-dx * z) / F), k.por(cam.e.u, (dy * z) / F)));
  }
  return cam;
}

// Dónde sale en pantalla el punto (x, y) de la hoja, a una altura z sobre el papel: { x, y, z, s }, con s los píxeles
// de pantalla que mide un píxel de hoja ahí (para el grosor de una línea o el tamaño de una letra). null si queda detrás.
export function P(cam, x, y, z = 0) {
  const q = proyecta(cam, [x, -y, z]);
  if (q) q.s = F / q.z;
  return q;
}

// Al revés: qué punto de la hoja hay detrás del píxel (sx, sy) de la pantalla. null si ese píxel mira al cielo.
export function desproyecta(cam, sx, sy) {
  const dir = k.sum(cam.e.f, k.sum(k.por(cam.e.r, (sx - 540) / F), k.por(cam.e.u, (960 - sy) / F)));
  if (dir[2] >= -1e-6) return null;
  const tt = -cam.p[2] / dir[2];
  return [cam.p[0] + dir[0] * tt, -(cam.p[1] + dir[1] * tt)];
}

// Dibuja algo pegado al papel en (x, y), en unidades de hoja: dentro de dibuja(), (0, 0) es ese punto, x a la derecha
// e y hacia abajo de la hoja, y lo que se dibuje se tumba con la hoja. Para cosas de tamaño normal (un número, un
// carrito, una etiqueta); las líneas largas, con trazos.js, que siguen la perspectiva entera.
// alto: levanta el dibujo del papel (como una tarjeta que flota), en píxeles de hoja.
// Sin cámara (cam = null), dibuja en (x, y) tal cual: para usar las piezas dentro de un dePie o de una tarjeta.
export function enHoja(g, cam, x, y, dibuja, alto = 0) {
  if (!cam) { g.save(); g.translate(x, y); dibuja(g, { x, y, z: F, s: 1 }); g.restore(); return true; }
  const e = 8, a = P(cam, x, y, alto), b = P(cam, x + e, y, alto), c = P(cam, x, y + e, alto);
  if (!a || !b || !c || a.z < 30) return false;
  g.save();
  g.transform((b.x - a.x) / e, (b.y - a.y) / e, (c.x - a.x) / e, (c.y - a.y) / e, a.x, a.y);
  dibuja(g, a);
  g.restore();
  return true;
}

// De pie sobre el papel en (x, y), mirando a la cámara: un recortable de cartón clavado en la hoja. Es la forma normal
// de poner una cosa en este look (una persona, un objeto, una cifra que se tiene que leer aunque la cámara vaya
// rasante). dibuja() en píxeles de hoja, con (0, 0) en el pie: lo que dibuja va hacia arriba (y negativa). Las piezas
// del kit ya tienen el pie en (0, 0). dibuja recibe el lienzo en el que tiene que dibujar: escríbelo siempre (g) =>
// (si se escribe () =>, sale bien pero sin el recorte de cartón):
//   dePie(g, cam, x, y, (g) => gr.persona(g, 340), { sombra: 200, caja: [260, 380] })
// opciones:
//   sombra   el ancho de la sombra que deja en el papel (0, ninguna)
//   sube     de 0 a 1: se levanta del papel como en un libro desplegable (0 tumbado, 1 de pie, con un rebote)
//   ladea    un giro alrededor del pie (radianes): balanceo, empujón, caída
//   recorte  true (lo normal): con margen blanco, canto de cartón y sombra (recorte.js); false: el dibujo tal cual
//   caja     [ancho, alto] que ocupa el dibujo (para el recorte; si se corta algo, se agranda)
//   margen, canto: los del recortable; al: transparencia
export function dePie(g, cam, x, y, dibuja, { sombra = 0, al = 1, sube = 1, ladea = 0, recorte = true, caja = [300, 400], abajo = 20, margen = 10, canto = 7 } = {}) {
  const a = P(cam, x, y);
  if (!a || a.z < 30 || al <= 0.003 || sube <= 0) return false;
  const h = sube >= 1 ? 1 : rebote(sube);
  if (sombra > 0) enHoja(g, cam, x, y, () => {
    const sg = g.createRadialGradient(0, 0, 0, 0, 0, sombra * 0.55);
    sg.addColorStop(0, `rgba(${tema.sombra},${(tema.oscuro ? 0.6 : 0.24) * al * Math.min(1, h)})`); sg.addColorStop(1, `rgba(${tema.sombra},0)`);
    g.save(); g.scale(1, 0.32); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, sombra * 0.55, 0, Math.PI * 2); g.fill(); g.restore();
  });
  g.save(); g.translate(a.x, a.y); g.scale(a.s, a.s * h); if (ladea) g.rotate(ladea); g.globalAlpha *= al;
  if (recorte) recortable(g, (gg) => dibuja(gg, a), { caja, abajo, margen, canto });
  else dibuja(g, a);
  g.restore();
  return true;
}
// Sube como una solapa que gira desde el papel y se pasa un poco antes de quedarse de pie: el gesto de un desplegable.
export const rebote = (u) => {
  const a = k.tramo(u, 0, 0.72), b = k.tramo(u, 0.72, 1);
  return Math.sin(k.suave(a) * Math.PI / 2) * 1.07 - 0.07 * k.suave(b);
};

// Un recorrido de cámara por claves: [[segundo, { x, y, zoom, inclina, gira, alza, dx, dy }], ...]. Entre clave y
// clave va sin tirones ni paradas; en la primera arranca quieta y en la última se para. Lo que no diga una clave se
// queda como en la anterior. El zoom va en escala logarítmica, para que acercarse y alejarse se sientan iguales.
//   const cam = recorrido([[0, { x: 0, y: 0, zoom: 1 }], [v.t("siete"), { y: 600, zoom: 1.6 }]]);   cam(t) → vista
export function recorrido(lista) {
  const ks = lista.slice().sort((a, b) => a[0] - b[0]);
  const nombres = ["x", "y", "zoom", "inclina", "gira", "alza", "dx", "dy"], base = { x: 0, y: 0, zoom: 1, inclina: 0, gira: 0, alza: 0, dx: 0, dy: 0 };
  let ant = base;
  const llenas = ks.map(([t, c]) => { ant = { ...ant, ...c }; return [t, ant]; });
  const f = {};
  for (const n of nombres) f[n] = k.claves(llenas.map(([t, c]) => [t, n === "zoom" ? Math.log(c[n]) : c[n]]));
  const params = (t) => { const o = {}; for (const n of nombres) o[n] = n === "zoom" ? Math.exp(f[n](t)) : f[n](t); return o; };
  const cam = (t) => vista(params(t));
  cam.params = params;
  return cam;
}

// Mezcla dos juegos de parámetros de cámara (para pasar de un recorrido a otro sin corte): mezclaVista(a, b, u).
export function mezclaVista(a, b, u) {
  const o = {};
  for (const n of Object.keys(a)) o[n] = n === "zoom" ? Math.exp(Math.log(a[n]) + (Math.log(b[n] ?? a[n]) - Math.log(a[n])) * u) : a[n] + ((b[n] ?? a[n]) - a[n]) * u;
  return o;
}
