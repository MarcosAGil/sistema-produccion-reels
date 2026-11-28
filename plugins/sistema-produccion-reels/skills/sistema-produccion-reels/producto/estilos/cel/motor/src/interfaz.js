// interfaz.js: pantallas e interfaz dibujadas como en un dibujo animado (no capturas): ventanas de papel con su
// tinta, renglones que hierven, botones gordos, una barra que se llena, el puntero y los mensajes.
// Se dibujan dentro de pantalla() o movil() de objetos.js (en su callback) o sueltas, grandes, en el papel.
//
//   ventana(x, y, w, h, o)       una ventana con su barra y tres puntos (o: titulo, color de la barra, oscura, u)
//                                 devuelve el hueco de dentro { x, y, w, h }
//   renglones(x, y, w, n, o)     n líneas de texto falso (o: alto, separa, color, u: cuántas se han escrito)
//   boton(str, x, y, o)          un botón gordo con su texto (o: tam, color, pulsa 0..1)
//   barra(x, y, w, h, k, o)      una barra de progreso que se llena hasta k (o: color)
//   cursor(x, y, o)              el puntero (o: pulsa 0..1, tam)
//   burbuja(str, x, y, o)        un mensaje de chat (o: lado 'izq' | 'der', color, tam, ancho)
//   linea(str, x, y, o)          texto de pantalla en letra de máquina (o: tam, color, letras 0..1, caret)
import { S, PAL, LOOK, TAU, limita, mezcla, salta } from './base.js';
import { pinta, trazo } from './tinta.js';
import { P } from './formas.js';
import { medida } from './texto.js';

export function ventana(x, y, w, h, o = {}) {
  const g = S.g, sem = o.semilla ?? 201, bh = Math.max(44, h * 0.1), oscura = !!o.oscura;
  g.save(); g.globalAlpha = 0.22; pinta(P.rect(x + 10, y + 12, w, h, 16), { relleno: PAL.tinta, tinta: null, desfase: 0, semilla: sem + 9 }); g.restore();
  pinta(P.rect(x, y, w, h, 16), { relleno: oscura ? '#2a2330' : PAL.blanco, semilla: sem, u: o.u ?? 1 });
  g.save(); g.beginPath(); g.roundRect(x, y, w, bh, [16, 16, 0, 0]); g.clip();
  pinta(P.rect(x - 10, y - 10, w + 20, bh + 10, 0), { relleno: o.color || PAL.amarillo, tinta: null, semilla: sem + 1 });
  g.restore();
  trazo([[x + 4, y + bh], [x + w - 4, y + bh]], { grosor: 5, semilla: sem + 2 });
  [PAL.rojo, PAL.blanco, PAL.blanco].forEach((c, i) => pinta(P.circulo(x + bh * 0.5 + i * bh * 0.5, y + bh / 2, bh * 0.15), { relleno: c, grosor: 3.5, desfase: 0, semilla: sem + 3 + i }));
  if (o.titulo) { g.save(); g.fillStyle = PAL.tinta; g.font = `800 ${Math.round(bh * 0.48)}px "${LOOK.letra}"`; g.textBaseline = 'middle'; g.fillText(o.titulo, x + bh * 2.1, y + bh / 2 + 2); g.restore(); }
  return { x: x + 24, y: y + bh + 24, w: w - 48, h: h - bh - 48 };
}

export function renglones(x, y, w, n, o = {}) {
  const alto = o.alto ?? 16, sep = o.separa ?? alto * 2.4, u = o.u ?? 1, sem = o.semilla ?? 211;
  for (let i = 0; i < n; i++) {
    const k = limita(u * n - i);
    if (k <= 0) break;
    const l = w * (i === n - 1 ? 0.55 : 0.75 + 0.25 * ((i * 37) % 10) / 10);
    trazo([[x, y + i * sep], [x + l, y + i * sep]], { grosor: alto, color: o.color || PAL.gris, semilla: sem + i, u: k, ent: 4, sal: 4, min: 0.9, presion: 0.15 });
  }
}

export function boton(str, x, y, o = {}) {
  const g = S.g, tam = o.tam ?? 46, pk = o.pulsa ?? 0, w = medida(str, tam, 900) + tam * 1.6, h = tam * 1.8, sem = o.semilla ?? 221;
  const hund = 8 * pk;
  pinta(P.rect(x - w / 2 + 7, y - h / 2 + 9, w, h, h / 2), { relleno: PAL.tinta, tinta: null, desfase: 0, semilla: sem });
  pinta(P.rect(x - w / 2 + hund * 0.8, y - h / 2 + hund, w, h, h / 2), { relleno: o.color || PAL.rojo, semilla: sem + 1, brillo: true });
  g.save(); g.fillStyle = o.colorTexto || PAL.blanco; g.font = `900 ${tam}px "${LOOK.letra}"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(str, x + hund * 0.8, y + hund + tam * 0.05); g.restore();
  return { w, h };
}

export function barra(x, y, w, h, k, o = {}) {
  const sem = o.semilla ?? 231;
  pinta(P.rect(x, y, w, h, h / 2), { relleno: PAL.blanco, semilla: sem, desfase: 0 });
  if (k > 0.01) pinta(P.rect(x + 6, y + 6, Math.max(h - 12, (w - 12) * limita(k)), h - 12, (h - 12) / 2), { relleno: o.color || PAL.verde, tinta: null, semilla: sem + 1, brillo: true });
  pinta(P.rect(x, y, w, h, h / 2), { relleno: null, semilla: sem });
}

export function cursor(x, y, o = {}) {
  const s = o.tam ?? 70, pk = o.pulsa ?? 0, sem = o.semilla ?? 241;
  if (pk > 0) for (let i = 0; i < 4; i++) { const a = -2.4 + i * 0.5, r0 = s * 0.35, r1 = s * (0.55 + 0.25 * pk); trazo([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], { grosor: 5, semilla: sem + i }); }
  pinta(P.poligono([[x, y], [x, y + s], [x + s * 0.26, y + s * 0.75], [x + s * 0.44, y + s * 1.08], [x + s * 0.56, y + s * 1.02], [x + s * 0.4, y + s * 0.7], [x + s * 0.72, y + s * 0.68]]), { relleno: PAL.blanco, grosor: 5, semilla: sem + 9, desfase: [-3, 3] });
}

export function burbuja(str, x, y, o = {}) {
  const g = S.g, tam = o.tam ?? 40, der = o.lado === 'der', sem = o.semilla ?? 251;
  const w = o.ancho ?? medida(str, tam, 800) + tam * 1.3, h = tam * 2;
  const x0 = der ? x - w : x;
  pinta(P.curva([[x0, y + h * 0.5, 0], [x0 + 20, y], [x0 + w - 20, y], [x0 + w, y + h * 0.5], [x0 + w - 20, y + h], [der ? x0 + w + 16 : x0 + 30, y + h + 8, 1], [x0 + 20, y + h]]), { relleno: o.color || (der ? PAL.amarillo : PAL.blanco), semilla: sem, grosor: 5 });
  g.save(); g.fillStyle = PAL.tinta; g.font = `800 ${tam}px "${LOOK.letra}"`; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.fillText(str, x0 + w / 2, y + h / 2 + 2, w - tam * 0.6); g.restore();
  return { w, h };
}

export function linea(str, x, y, o = {}) {
  const g = S.g, tam = o.tam ?? 38, k = o.letras ?? 1, s = str.slice(0, Math.ceil(str.length * limita(k)));
  g.save(); g.fillStyle = o.color || PAL.blanco; g.font = `500 ${tam}px "${LOOK.mono}", monospace`; g.textBaseline = 'middle';
  g.fillText(s, x, y);
  if (o.caret !== false && (k < 1 || Math.floor(S.tq * 2) % 2 === 0)) { const w = g.measureText(s).width; g.fillRect(x + w + 4, y - tam * 0.5, tam * 0.55, tam); }
  g.restore();
}
