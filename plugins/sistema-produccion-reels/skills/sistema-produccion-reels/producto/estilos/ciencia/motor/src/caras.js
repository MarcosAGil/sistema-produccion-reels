// caras.js: la cara del look, que se pone en cualquier cosa (una nube, un móvil, una moneda, una casa, una cifra).
// Ojos ovalados con su brillo blanco, mofletes rosas y una boca de trazo grueso. El ánimo cambia con la voz.
import { el, en, f2, limita, P } from './formas.js';
import { PAL } from './paleta.js';
import { mancha } from './materiales.js';

export const ANIMOS = ['contenta', 'sonrie', 'o', 'seria', 'preocupada', 'chula', 'susto', 'dormida', 'aprieta', 'guiño'];

/** Ojos y boca centrados en (x, y); s = escala (1 mide unos 100 de ancho). o: { animo: contenta | sonrie | o | seria |
    preocupada | chula | susto | dormida | aprieta | guiño, mira: [dx, dy] (-1..1), parpadeo: 0..1, mofletes: true,
    color (de la tinta), base (el color de debajo, para los párpados), disco (un color: un disco claro detrás de la
    cara, para ponerla sobre algo oscuro, con agujeros o con mucho dibujo: el cubo de un engranaje, una rejilla, una
    foto) } */
export function cara(x, y, s = 1, o = {}) {
  const tinta = o.color || PAL.tinta, animo = o.animo || 'contenta', lk = o.mira || [0, 0], bl = limita(o.parpadeo || 0);
  const ex = 30, ey = 0, er = animo === 'susto' ? 15 : 12, eh0 = (animo === 'susto' ? 21 : 17) * (1 - 0.9 * bl);
  let s2 = o.disco ? mancha(P.circulo(0, 12, 84), o.disco, { k: 14, h: 5 }) : '';
  if (o.disco) o = Object.assign({}, o, { base: o.disco });
  for (const sx of [-1, 1]) {
    const cx = sx * ex + lk[0] * 5, cy = ey + lk[1] * 4, eh = animo === 'guiño' && sx > 0 ? 1.5 : eh0;
    if (animo === 'guiño' && sx > 0) { s2 += el('path', { d: `M${f2(cx - er)} ${f2(cy + 2)}Q${f2(cx)} ${f2(cy - 12)} ${f2(cx + er)} ${f2(cy + 2)}`, stroke: tinta, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }); continue; }
    s2 += el('ellipse', { cx, cy, rx: er, ry: Math.max(1.5, eh), fill: tinta });
    if (eh > 6) s2 += el('circle', { cx: cx + 4 + lk[0] * 2, cy: cy - eh * 0.45, r: er * 0.38, fill: '#fff' });
    if (animo === 'chula' || animo === 'dormida') s2 += el('rect', { x: cx - er - 3, y: cy - eh - 4, width: 2 * er + 6, height: eh + (animo === 'dormida' ? 6 : 2), fill: o.base || '#fff' })
      + el('path', { d: `M${f2(cx - er - 2)} ${f2(cy + (animo === 'dormida' ? 2 : -2))}H${f2(cx + er + 2)}`, stroke: tinta, 'stroke-width': 5, 'stroke-linecap': 'round' });
    if (animo === 'preocupada') s2 += el('path', { d: `M${f2(cx - 13 * sx)} ${f2(cy - 30)}L${f2(cx + 11 * sx)} ${f2(cy - 22)}`, stroke: tinta, 'stroke-width': 6, 'stroke-linecap': 'round' });
    if (animo === 'aprieta') s2 += el('path', { d: `M${f2(cx - 14 * sx)} ${f2(cy - 30)}L${f2(cx + 12 * sx)} ${f2(cy - 20)}`, stroke: tinta, 'stroke-width': 6, 'stroke-linecap': 'round' });
    if (animo === 'susto') s2 += el('path', { d: `M${f2(cx - 12 * sx)} ${f2(cy - 34)}Q${f2(cx)} ${f2(cy - 44)} ${f2(cx + 12 * sx)} ${f2(cy - 36)}`, stroke: tinta, 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' });
  }
  if (o.mofletes !== false) s2 += el('ellipse', { cx: -46, cy: 22, rx: 13, ry: 8, fill: '#ff6fa0', opacity: 0.45 }) + el('ellipse', { cx: 46, cy: 22, rx: 13, ry: 8, fill: '#ff6fa0', opacity: 0.45 });
  const my = 30 + lk[1] * 3, mx = lk[0] * 4;
  const bocas = {
    contenta: `M${mx - 14} ${my - 4}Q${mx} ${my + 14} ${mx + 14} ${my - 4}`,
    sonrie: `M${mx - 10} ${my - 2}Q${mx} ${my + 7} ${mx + 10} ${my - 2}`,
    seria: `M${mx - 9} ${my}H${mx + 9}`,
    preocupada: `M${mx - 12} ${my + 4}Q${mx - 6} ${my - 3} ${mx} ${my + 2}Q${mx + 6} ${my + 7} ${mx + 12} ${my}`,
    chula: `M${mx - 12} ${my}Q${mx + 2} ${my + 8} ${mx + 14} ${my - 6}`,
    dormida: `M${mx - 6} ${my}Q${mx} ${my + 4} ${mx + 6} ${my}`,
    aprieta: `M${mx - 13} ${my + 2}H${mx + 13}`,
    'guiño': `M${mx - 13} ${my - 4}Q${mx} ${my + 12} ${mx + 13} ${my - 4}`,
  };
  if (animo === 'o' || animo === 'susto') s2 += el('ellipse', { cx: mx, cy: my + 4, rx: animo === 'susto' ? 11 : 8, ry: animo === 'susto' ? 14 : 10, fill: tinta });
  else if (animo === 'contenta') s2 += el('path', { d: `M${mx - 15} ${my - 5}Q${mx} ${my + 18} ${mx + 15} ${my - 5}Z`, fill: tinta }) + el('path', { d: `M${mx - 7} ${my + 6}Q${mx} ${my + 1} ${mx + 7} ${my + 6}Q${mx} ${my + 10} ${mx - 7} ${my + 6}Z`, fill: '#ff6f8a' });
  else s2 += el('path', { d: bocas[animo] || bocas.sonrie, stroke: tinta, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' });
  return en(x, y, s, o.rot || 0, s2);
}

/** Cualquier camino convertido en un personaje: el relleno del look y la cara en (cx, cy) a escala s.
    o: lo de mancha (k, h, oscuro, claro) y lo de cara (animo, mira, parpadeo, mofletes). */
export function conCara(d, color, cx, cy, s, o = {}) {
  return mancha(d, color, o) + cara(cx, cy, s, Object.assign({ base: o.disco || color }, o));
}
