// texto.js: LA LETRA. En recortable nunca hay texto suelto sobre el dibujo: va escrito sobre un papel (una etiqueta con
// su cinta, una nota, un bocadillo) o recortado él mismo en papel de color (los títulos y las cifras grandes).
// La letra es Nunito (OFL, fonts/OFL-nunito.txt), redonda y gorda, en tinta #2a1d18; cada palabra tiembla medio píxel
// en cada paso, como si estuviera pegada a mano.
import { E, TAU, azar, clamp, rect, elipse, capsula, curva, avance } from './base.js';
import { PAL, recorta, granoEn, tinta } from './papel.js';

export const LETRA = 'Nunito, sans-serif';
export const miles = (n, dec = 0) => { const s = Math.abs(n).toFixed(dec).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-' : '') + s.join(','); };

export function anchoTexto(str, tam, peso = 800) { const ctx = E.ctx; ctx.save(); ctx.font = `${peso} ${tam}px ${LETRA}`; const w = ctx.measureText(str).width; ctx.restore(); return w; }

// escribe(texto, x, y, tam, color, o): una línea de letra, con el temblor de pegado a mano.
//   peso 800 · alinea 'izq' | 'centro' · rot · frac (de 0 a 1: se escribe de izquierda a derecha) · al
export function escribe(str, x, y, tam, color = PAL.tinta, o = {}) {
  const ctx = E.ctx; ctx.save();
  const R = azar('ht', o.clave ?? str, E.B);
  ctx.translate(x + R.n(0.7), y + R.n(0.7)); ctx.rotate((o.rot ?? 0) + R.n(0.006));
  ctx.font = `${o.peso ?? 800} ${tam}px ${LETRA}`; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
  const w = ctx.measureText(str).width, x0 = o.alinea === 'centro' ? -w / 2 : 0, frac = clamp(o.frac ?? 1);
  if (frac <= 0) { ctx.restore(); return w; }
  if (frac < 1) { ctx.beginPath(); ctx.rect(x0 - 4, -tam * 1.2, w * frac + 4, tam * 1.7); ctx.clip(); }
  ctx.globalAlpha = o.al ?? 1; ctx.fillText(str, x0, 0);
  ctx.restore();
  return w;
}

// etiqueta(texto, x, y, tam, o): un papel rasgado con letra encima y un trozo de cinta (centrado en x, y).
// Varias líneas con «\n». o: fondo (papel), color (tinta), rot (-0,03), s (escala: aparece(t0) para que salte),
// frac (se escribe), cinta (false sin cinta), clave, peso, pad (márgenes)
export function etiqueta(str, x, y, tam, o = {}) {
  const ctx = E.ctx, s = o.s ?? 1; if (s <= 0.01) return null;
  const lineas = String(str).split('\n'), alto = tam * 1.18, peso = o.peso ?? 800;
  const w = Math.max(...lineas.map((l) => anchoTexto(l, tam, peso))) + tam * (o.pad ?? 0.95), h = alto * lineas.length + tam * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.03); ctx.scale(s, s);
  const k = o.clave ?? 'tag' + str;
  recorta(rect(-w / 2, -h / 2, w, h, 3), o.fondo ?? PAL.papel, { clave: k, rasgado: 1.6, pat: o.pat });
  if (o.cinta !== false) recorta(rect(-34, -h / 2 - 16, 68, 30, 2), 'rgba(240,230,190,0.75)', { clave: k + 'cinta', sombra: false, grano: 0.3, luz: false });
  lineas.forEach((l, i) => escribe(l, 0, -h / 2 + tam * 0.25 + alto * (i + 0.5) + tam * 0.36, tam, o.color ?? PAL.tinta, { clave: k + 't' + i, frac: o.frac, peso, alinea: 'centro' }));
  ctx.restore();
  return { w: w * s, h: h * s };
}
// una nota adhesiva cuadrada (amarilla por defecto), un poco torcida, con su texto en una a tres líneas
export function nota(str, x, y, lado, o = {}) {
  const ctx = E.ctx, s = o.s ?? 1; if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0.05); ctx.scale(s, s);
  recorta(rect(-lado / 2, -lado / 2, lado, lado, 2), o.fondo ?? PAL.amarillo, { clave: o.clave ?? 'nota' + str, rasgado: 0.8, sb: 8, sy: 6, pat: (bb) => { const g = E.ctx.createLinearGradient(0, bb.y0, 0, bb.y0 + 40); g.addColorStop(0, 'rgba(0,0,0,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); E.ctx.fillStyle = g; E.ctx.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, 40); } });
  const lineas = String(str).split('\n'), tam = o.tam ?? lado / (lineas.length + 2.2);
  lineas.forEach((l, i) => escribe(l, 0, (i - (lineas.length - 1) / 2) * tam * 1.15 + tam * 0.35, tam, o.color ?? PAL.tinta, { alinea: 'centro', clave: 'nt' + l, frac: o.frac }));
  ctx.restore();
}

// ---------------------------------------------------------------- letras recortadas (títulos y cifras grandes)
// Cada letra está recortada de un papel de color, con su grano y su sombra, un poco torcida y saltando de una en una.
// recortadas(texto, x, y, tam, o):  x, y es el centro de la línea de base
//   colores   [lista] se van turnando por letra (o color: uno solo)
//   t0, paso  la primera letra salta en t0 y cada una paso segundos después (sin t0: ya están)
//   fichas    true: cada letra en una ficha de papel claro (como letras de un tablero); la letra va en tinta
//   peso      900 · giro (lo torcidas, 0,08) · clave
const capa = { c: null };
function lienzoCapa() { if (!capa.c) { capa.c = document.createElement('canvas'); capa.c.width = E.ctx.canvas.width; capa.c.height = E.ctx.canvas.height; } return capa.c; }
export function recortadas(str, x, y, tam, o = {}) {
  const ctx = E.ctx, peso = o.peso ?? 900, letras = [...String(str)], clave = o.clave ?? 'rc' + str, R = azar('rc', clave);
  ctx.save(); ctx.font = `${peso} ${tam}px ${LETRA}`;
  const anchos = letras.map((l) => ctx.measureText(l).width), hueco = tam * (o.fichas ? 0.16 : 0.04);
  const total = anchos.reduce((a, b) => a + b, 0) + hueco * (letras.length - 1);
  ctx.restore();
  const cols = o.colores ?? [o.color ?? PAL.amarillo];
  let cx = x - total / 2;
  const sitios = letras.map((l, i) => {
    const s = o.t0 == null ? 1 : curva.rebota(clamp((E.TT - (o.t0 + i * (o.paso ?? 0.06))) / 0.22)) * (E.TT >= o.t0 + i * (o.paso ?? 0.06) ? 1 : 0);
    const r = { l, x: cx + anchos[i] / 2, rot: R.n(o.giro ?? 0.08), dy: R.n(tam * 0.04), s, c: cols[i % cols.length] };
    cx += anchos[i] + hueco; return r;
  });
  if (o.fichas) {
    for (const [i, q] of sitios.entries()) {
      if (q.l === ' ' || q.s <= 0.01) continue;
      ctx.save(); ctx.translate(q.x, y - tam * 0.36 + q.dy); ctx.rotate(q.rot); ctx.scale(q.s, q.s);
      const fw = anchos[i] + tam * 0.24, fh = tam * 1.12;
      recorta(rect(-fw / 2, -fh / 2, fw, fh, 6), q.c, { clave: clave + 'f' + i, rasgado: 1.2, sb: 8 });
      escribe(q.l, 0, tam * 0.36, tam, o.tinta ?? PAL.tinta, { alinea: 'centro', peso, clave: clave + 'l' + i });
      ctx.restore();
    }
    return total;
  }
  // las letras recortadas: se dibujan todas en una capa, se les pone el grano encima y se pegan con una sola sombra
  const L = lienzoCapa(), g = L.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, L.width, L.height);
  const M = ctx.getTransform();
  g.setTransform(M); g.font = `${peso} ${tam}px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  let x0 = 1e9, x1 = -1e9;
  for (const q of sitios) {
    if (q.l === ' ' || q.s <= 0.01) continue;
    g.save(); g.translate(q.x, y - tam * 0.36 + q.dy); g.rotate(q.rot); g.scale(q.s, q.s); g.translate(0, tam * 0.36);
    g.fillStyle = q.c; g.strokeStyle = q.c; g.lineWidth = tam * 0.06; g.strokeText(q.l, 0, 0); g.fillText(q.l, 0, 0);
    g.restore(); x0 = Math.min(x0, q.x - tam); x1 = Math.max(x1, q.x + tam);
  }
  if (x1 > x0) {
    // el grano y la cera, solo sobre las letras
    g.globalCompositeOperation = 'source-atop';
    const prev = E.ctx; E.ctx = g;
    const bb = { x0, y0: y - tam * 1.1, x1, y1: y + tam * 0.4 };
    granoEn(bb, clave, 1.4);
    const gr = g.createLinearGradient(0, bb.y0, 0, bb.y1); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(30,15,5,0.16)'); g.fillStyle = gr; g.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0);
    E.ctx = prev; g.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.shadowColor = 'rgba(35,20,10,0.34)'; ctx.shadowBlur = 12; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 8;
    ctx.drawImage(L, 0, 0); ctx.restore();
  }
  return total;
}
// cifra(valor, x, y, tam, o): un número que cuenta hasta su valor y se pega en letras recortadas.
//   o.t0 y o.d: cuenta de 0 al valor entre t0 y t0 + d (sin t0, quieto) · o.antes / o.despues ('€', ' %', '×')
//   o.dec decimales · o.colores · o.fichas
export function cifra(valor, x, y, tam, o = {}) {
  const k = o.t0 == null ? 1 : curva.sale(avance(o.t0, o.d ?? 1));
  const v = (o.desde ?? 0) + (valor - (o.desde ?? 0)) * k;
  const str = (o.antes ?? '') + miles(v, o.dec ?? 0) + (o.despues ?? '');
  return recortadas(str, x, y, tam, { colores: o.colores ?? [PAL.amarillo], fichas: o.fichas, clave: o.clave ?? 'cifra' + valor, giro: o.giro ?? 0.05, tinta: o.tinta });
}

// ---------------------------------------------------------------- bocadillo
// bocadillo(texto, x, y, tx, ty, o): un globo de papel centrado en (x, y) con su pico hacia (tx, ty) (la boca de quien habla)
export function bocadillo(str, x, y, tx, ty, o = {}) {
  const ctx = E.ctx, s = o.s ?? 1; if (s <= 0.01) return;
  const tam = o.tam ?? 54, lineas = String(str).split('\n');
  const w = Math.max(...lineas.map((l) => anchoTexto(l, tam))) + tam * 1.4, h = lineas.length * tam * 1.2 + tam * 1.1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
  const a = Math.atan2(ty - y, tx - x), bx = x + Math.cos(a) * w * 0.3, by = y + Math.sin(a) * h * 0.3;
  const pico = [[bx - Math.sin(a) * 26, by + Math.cos(a) * 26], [x + (tx - x) * 0.85, y + (ty - y) * 0.85], [bx + Math.sin(a) * 26, by - Math.cos(a) * 26]];
  const forma = elipse(x, y, w / 2, h / 2, 0, 40);
  recorta(pico, o.fondo ?? PAL.papel, { clave: (o.clave ?? 'boc') + 'p', sb: 8 });
  recorta(forma, o.fondo ?? PAL.papel, { clave: o.clave ?? 'boc' + str, rasgado: 1.4 });
  recorta(pico.map(([px, py], i) => i === 1 ? [px, py] : [px * 0.7 + x * 0.3, py * 0.7 + y * 0.3]), o.fondo ?? PAL.papel, { clave: (o.clave ?? 'boc') + 'p2', sombra: false, grano: false, luz: false });
  lineas.forEach((l, i) => escribe(l, x, y + (i - (lineas.length - 1) / 2) * tam * 1.2 + tam * 0.36, tam, o.color ?? PAL.tinta, { alinea: 'centro', clave: 'bt' + l, frac: o.frac }));
  ctx.restore();
}
// un subrayado de cera bajo un texto (de x1 a x2, en y): para marcar la palabra que importa
export function subraya(x1, x2, y, o = {}) {
  const R = azar('sub', o.clave ?? x1); const P = []; for (let i = 0; i <= 8; i++) P.push([x1 + (x2 - x1) * i / 8, y + R.n(4) + Math.sin(i) * 2]);
  tinta(P, { w: o.w ?? 9, color: o.color ?? PAL.rojo, frac: o.frac ?? 1, clave: 'sub' + (o.clave ?? x1), temblor: 1.2, al: 0.85 });
}
