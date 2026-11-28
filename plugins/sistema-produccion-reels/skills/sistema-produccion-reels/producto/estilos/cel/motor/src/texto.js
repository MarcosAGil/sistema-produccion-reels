// texto.js: la letra del look. Rótulos de dibujo animado (letra gorda redondeada, color plano descuadrado, contorno
// de tinta y sombra de tinta), etiquetas de papel pegadas con cinta y escritas a lápiz rojo, y bocadillos.
// Las letras también hierven: cada dibujo se mueven y giran un poco, cada una por su cuenta.
//
//   rotulo(str, x, y, o)      o: tam (px, 96), color (relleno, PAL.amarillo), tinta, sombra (true), alinea
//                              ('center' | 'left' | 'right'), giro (rad), max (ancho máximo: se encoge), t y t0 (las letras
//                              saltan una a una desde t0), hervor (1: normal; 0: quietas). Devuelve { w, h }.
//   etiqueta(str, x, y, o)    una etiqueta de papel con cinta, a lápiz rojo (o: tam 40, giro, color, cinta, t, t0)
//   bocadillo(str, x, y, o)   un globo de diálogo (o: tam 46, hacia [x, y] la punta, ancho, t, t0)
//   medida(str, tam, peso)    el ancho de un texto en la letra del look
import { S, LOOK, PAL, hs, salta, limita, curva } from './base.js';
import { pinta, trazo, camino } from './tinta.js';
import { P, mueve } from './formas.js';

const fuente = (tam, peso = 900, letra = LOOK.letra) => `${peso} ${tam}px "${letra}", sans-serif`;
export function medida(str, tam, peso = 900, letra = LOOK.letra) { const g = S.g; g.save(); g.font = fuente(tam, peso, letra); const w = g.measureText(str).width; g.restore(); return w; }

/** Un rótulo de título de dibujo animado. Varias líneas con \n. */
export function rotulo(str, x, y, o = {}) {
  const g = S.g, lineas = String(str).split('\n');
  let tam = o.tam ?? 96;
  const peso = o.peso ?? 900, alinea = o.alinea || 'center';
  g.save(); g.font = fuente(tam, peso);
  const anchoMax = Math.max(...lineas.map((l) => g.measureText(l).width));
  if (o.max && anchoMax > o.max) { tam *= o.max / anchoMax; g.font = fuente(tam, peso); }
  const color = o.color ?? PAL.amarillo, tinta = o.tinta ?? PAL.tinta, hv = o.hervor ?? 1, sem = o.semilla ?? 11;
  const alto = tam * 1.05, des = [-tam * 0.035, tam * 0.03], caida = [tam * 0.045, tam * 0.06];
  g.translate(x, y); g.rotate(o.giro || 0);
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2;
  const letras = [];
  let n = 0;
  lineas.forEach((l, li) => {
    const wl = g.measureText(l).width, x0 = alinea === 'center' ? -wl / 2 : alinea === 'right' ? -wl : 0, yl = (li - (lineas.length - 1) / 2) * alto;
    let xx = x0;
    for (const ch of l) {
      const w = g.measureText(ch).width;
      if (ch !== ' ') {
        const p = o.t0 != null ? salta(o.t ?? S.tq, o.t0 + n * (o.paso ?? 0.045), 0.32) : 1;
        if (p > 0) letras.push({ ch, x: xx + w / 2, y: yl, p, dx: (hs(sem, n, S.h) - 0.5) * tam * 0.035 * hv, dy: (hs(sem, n, S.h, 2) - 0.5) * tam * 0.035 * hv, r: (hs(sem, n, S.h, 3) - 0.5) * 0.07 * hv });
        n++;
      }
      xx += w;
    }
  });
  const capa = (fn) => { for (const L of letras) { g.save(); g.translate(L.x + L.dx, L.y + L.dy); g.rotate(L.r); g.scale(L.p, L.p); g.textAlign = 'center'; fn(L); g.restore(); } };
  if (o.sombra !== false) capa((L) => { g.fillStyle = tinta; g.strokeStyle = tinta; g.lineWidth = tam * 0.08; g.strokeText(L.ch, caida[0], caida[1]); g.fillText(L.ch, caida[0], caida[1]); });
  if (color) capa((L) => { g.fillStyle = color; g.fillText(L.ch, des[0], des[1]); });
  if (tinta) capa((L) => { g.strokeStyle = tinta; g.lineWidth = tam * 0.07; g.strokeText(L.ch, 0, 0); });
  g.restore();
  return { w: anchoMax * (tam / (o.tam ?? 96)), h: alto * lineas.length, tam };
}

/** Una etiqueta de papel pegada con un trozo de cinta y escrita a lápiz rojo («Sc. 05», «nº 3», «antes»). */
export function etiqueta(str, x, y, o = {}) {
  const g = S.g, tam = o.tam ?? 40, p = o.t0 != null ? salta(o.t ?? S.tq, o.t0, 0.3) : 1;
  if (p <= 0) return;
  const w = medida(str, tam, 800) + tam * 1.1, h = tam * 1.55, giro = o.giro ?? -0.04;
  g.save(); g.translate(x, y); g.rotate(giro); g.scale(p, p);
  // la sombrita del papel y el papel (sin contorno de tinta: es papel de verdad pegado encima)
  g.save(); g.globalAlpha = 0.18; pinta(P.rect(-w / 2 + 5, -h / 2 + 7, w, h, 4), { relleno: PAL.tinta, tinta: null, desfase: 0, semilla: 3 }); g.restore();
  pinta(P.rect(-w / 2, -h / 2, w, h, 4), { relleno: o.papel || PAL.blanco, tinta: o.tinta ? PAL.tinta : null, grosor: 4, desfase: 0, semilla: 4 });
  g.save(); g.fillStyle = o.color || PAL.lapiz; g.font = fuente(tam, 800); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(str, (hs(S.h, 5) - 0.5) * 2, (hs(S.h, 6) - 0.5) * 2 + tam * 0.04); g.restore();
  if (o.cinta !== false) {
    g.save(); g.rotate(0.5); g.globalAlpha = 0.55; g.fillStyle = '#efe3bf';
    g.fillRect(-w / 2 - tam * 0.1, -h * 0.95 - tam * 0.1, tam * 1.4, tam * 0.55); g.restore();
  }
  g.restore();
  return { w, h };
}

/** Un globo de diálogo: blanco papel con contorno de tinta y una punta hacia quien habla. */
export function bocadillo(str, x, y, o = {}) {
  const g = S.g, tam = o.tam ?? 46, p = o.t0 != null ? salta(o.t ?? S.tq, o.t0, 0.32) : 1;
  if (p <= 0) return;
  const lineas = String(str).split('\n'), w = Math.max(...lineas.map((l) => medida(l, tam, 800))) + tam * 1.4, h = lineas.length * tam * 1.2 + tam * 1.0;
  const [hx, hy] = o.hacia || [x - w * 0.3, y + h];
  g.save(); g.translate(x, y); g.scale(p, p); g.translate(-x, -y);
  const cuerpo = P.elipse(x, y, w * 0.62, h * 0.7);
  const ang = Math.atan2(hy - y, hx - x), base = 0.22;
  const pico = [[x + Math.cos(ang - base) * w * 0.5, y + Math.sin(ang - base) * h * 0.55], [hx, hy, 1], [x + Math.cos(ang + base) * w * 0.5, y + Math.sin(ang + base) * h * 0.55]];
  pinta(P.poligono(pico), { relleno: PAL.blanco, tinta: PAL.tinta, grosor: 5, desfase: 0, cortes: 1 });
  pinta(cuerpo, { relleno: PAL.blanco, tinta: PAL.tinta, grosor: 6, desfase: [-4, 3] });
  g.save(); g.beginPath(); camino(g, pico.map((q) => [q[0], q[1]])); g.fillStyle = PAL.blanco; g.globalAlpha = 1;
  // tapa la tinta donde la punta entra en el globo
  g.beginPath(); g.ellipse(x + Math.cos(ang) * w * 0.47, y + Math.sin(ang) * h * 0.52, tam * 0.5, tam * 0.35, ang, 0, Math.PI * 2); g.fill(); g.restore();
  g.save(); g.fillStyle = PAL.tinta; g.font = fuente(tam, 800); g.textAlign = 'center'; g.textBaseline = 'middle';
  lineas.forEach((l, i) => g.fillText(l, x, y + (i - (lineas.length - 1) / 2) * tam * 1.2));
  g.restore(); g.restore();
}
