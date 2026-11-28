// rotulos.js: lo que se lee y lo que señala en el look cosmos. La firma de la fuente: píldoras redondeadas de colores
// vivos con letra blanca (Poppins 700), que saltan desde el lado del que cuelgan, y UNA etiqueta héroe con su círculo
// amarillo en el remate. Flechas y medidas son trazos de luz redondos, discontinuos si miden.
//   texto      texto suelto con la sombra del look       pildora    la etiqueta de color
//   heroe      la etiqueta grande del remate             cifra      un número grande que brilla (cuenta: que cuenta)
//   flecha     curva de luz con punta redonda            medida     línea discontinua con topes y su etiqueta
//   corchete   el corchete de la fuente                  nodo       un paso numerado (procesos)
//   barras     barras que crecen                         anillo     un anillo de progreso con su cifra
//   bocadillo  lo que dice una persona                   orbita     una elipse discontinua con algo que da vueltas
import { LOOK, P, rgba, tono, mezcla, limita, curva, salta, largo } from './base.js';
import { cuerpo, trazoLuz, halo } from './luz.js';

const OSCURO = { [LOOK.verde]: '#0d2a1e', [LOOK.amarillo]: '#2a1250', [LOOK.cian]: '#082a33', [LOOK.crema]: '#2a1250' };
/** El color de la letra sobre un fondo de la paleta (oscura en los claros, como la fuente en su píldora verde). */
export const letraSobre = (fondo) => OSCURO[fondo] || '#ffffff';

/** Texto suelto: Poppins blanca con la sombra violeta de la fuente (0 2px 14px). o: { tam (56), peso (700), color,
 *  alinea, p (0 a 1: aparece subiendo), max } Devuelve su ancho. */
export function texto(g, str, x, y, o = {}) {
  const { tam = 56, peso = 700, color = LOOK.tinta, alinea = 'center', p = 1 } = o;
  if (p <= 0 || !str) return 0;
  g.save();
  g.font = `${peso} ${tam}px "${LOOK.letra}", sans-serif`; g.textAlign = alinea; g.textBaseline = 'middle';
  g.globalAlpha *= limita(p * 1.6);
  g.shadowColor = LOOK.sombraTexto; g.shadowBlur = 14; g.shadowOffsetY = 2;
  g.fillStyle = color; g.fillText(str, x, y + (1 - limita(p)) * tam * 0.4, o.max);
  const w = g.measureText(str).width;
  g.restore();
  return w;
}

/** Una píldora: fondo de color, letra blanca (u oscura en los claros), esquinas de casi media altura. (x, y): el punto
 *  del que cuelga; alinea: 'izq' (crece hacia la derecha desde x), 'der' (hacia la izquierda) o 'centro'.
 *  o: { color (azul), tam (44), p (0 a 1: salta desde el punto del que cuelga), icono: (g, cx, cy, s) => {} delante } */
export function pildora(g, str, x, y, o = {}) {
  const { color = LOOK.azul, tam = 44, alinea = 'izq', p = 1 } = o;
  if (p <= 0.001) return 0;
  g.save();
  g.font = `700 ${tam}px "${LOOK.letra}", sans-serif`;
  const icn = o.icono ? tam * 1.05 : 0, w = g.measureText(str).width + tam * 1.3 + icn, h = tam * 1.62;
  const x0 = alinea === 'der' ? x - w : alinea === 'centro' ? x - w / 2 : x, ox = alinea === 'der' ? x : alinea === 'centro' ? x : x;
  g.translate(ox, y); g.scale(p, p); g.translate(-ox, -y);
  g.shadowColor = rgba(color, 0.55); g.shadowBlur = tam * 0.7;
  g.fillStyle = color; g.fill(P.rect(x0, y - h / 2, w, h, h * 0.36));
  g.shadowBlur = 0;
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill(P.rect(x0 + h * 0.25, y - h * 0.38, w - h * 0.5, h * 0.16, h * 0.08));
  if (o.icono) o.icono(g, x0 + tam * 0.65 + icn * 0.4, y, tam);
  g.fillStyle = letraSobre(color); g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(str, x0 + tam * 0.65 + icn, y + tam * 0.04);
  g.restore();
  return w;
}

/** La etiqueta héroe del remate: píldora rosa grande, girada -3°, con un círculo amarillo y su signo. Salta desde 0 y
 *  -8°. o: { p (salta(t, t0, 0,32)), tam (60), color (rosa), signo ('✓', '!', '?', '×' o un número) } */
export function heroe(g, str, x, y, o = {}) {
  const { tam = 60, color = LOOK.rosa, p = 1 } = o;
  if (p <= 0.001) return;
  g.save(); g.translate(x, y); g.rotate((-8 + 5 * limita(p)) * Math.PI / 180); g.scale(p, p);
  g.font = `700 ${tam}px "${LOOK.letra}", sans-serif`;
  const d = tam * 1.25, w = g.measureText(str).width + tam * 1.4 + d, h = tam * 1.9;
  g.shadowColor = rgba(color, 0.7); g.shadowBlur = tam;
  g.fillStyle = color; g.fill(P.rect(-w / 2, -h / 2, w, h, h * 0.3));
  g.shadowBlur = 0;
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill(P.rect(-w / 2 + h * 0.25, -h * 0.4, w - h * 0.5, h * 0.14, h * 0.07));
  const cx = -w / 2 + tam * 0.6 + d / 2;
  g.fillStyle = LOOK.amarillo; g.fill(P.circulo(cx, 0, d / 2));
  g.fillStyle = '#2a1250'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const signo = o.signo ?? '✓';
  if (signo === '✓') { g.strokeStyle = '#2a1250'; g.lineWidth = d * 0.13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - d * 0.22, 0); g.lineTo(cx - d * 0.05, d * 0.17); g.lineTo(cx + d * 0.24, -d * 0.18); g.stroke(); }
  else { g.font = `700 ${d * 0.62}px "${LOOK.letra}", sans-serif`; g.fillText(signo, cx, d * 0.04); }
  g.font = `700 ${tam}px "${LOOK.letra}", sans-serif`; g.fillStyle = '#ffffff'; g.textAlign = 'left';
  g.fillText(str, cx + d / 2 + tam * 0.35, tam * 0.04);
  g.restore();
}

/** Lo que vale un número que cuenta de desde a hasta entre t0 y t0 + d (frena al final). */
export const cuenta = (t, t0, d, desde, hasta) => desde + (hasta - desde) * curva.sale((t - t0) / d);
/** Un número con puntos de miles a la española (12.500; 3,5). */
export const numero = (v, dec = 0) => v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
/** Una cifra grande: Poppins 700 blanca con resplandor de su color y un halo detrás. o: { tam (190), color (amarillo),
 *  unidad (texto pequeño detrás: '€', 'km', '%'), p (salta), antes (texto pequeño delante) } */
export function cifra(g, str, x, y, o = {}) {
  const { tam = 190, color = LOOK.amarillo, p = 1 } = o;
  if (p <= 0.001) return;
  g.save(); g.translate(x, y); g.scale(p, p);
  halo(g, 0, 0, tam * 1.6, color, 0.45);
  g.font = `700 ${tam}px "${LOOK.letra}", sans-serif`; g.textBaseline = 'middle';
  const w = g.measureText(str).width;
  g.font = `700 ${tam * 0.42}px "${LOOK.letra}", sans-serif`;
  const wu = o.unidad ? g.measureText(o.unidad).width + tam * 0.1 : 0, wa = o.antes ? g.measureText(o.antes).width + tam * 0.1 : 0;
  let cx = -(w + wu + wa) / 2;
  g.textAlign = 'left'; g.shadowColor = rgba(color, 0.9); g.shadowBlur = tam * 0.25; g.fillStyle = color;
  if (o.antes) { g.fillText(o.antes, cx, -tam * 0.12); cx += wa; }
  g.font = `700 ${tam}px "${LOOK.letra}", sans-serif`; g.fillStyle = '#ffffff'; g.fillText(str, cx, tam * 0.04);
  g.shadowBlur = 0; g.fillText(str, cx, tam * 0.04);
  if (o.unidad) { g.font = `700 ${tam * 0.42}px "${LOOK.letra}", sans-serif`; g.fillStyle = color; g.fillText(o.unidad, cx + w + tam * 0.1, -tam * 0.12); }
  g.restore();
}

/** Una flecha de luz: trazo redondo y grueso que se dibuja por los puntos (curva suave) y una punta redonda al final.
 *  o: { u (0 a 1), grosor (14), brillo (24), punta (true), discontinuo } */
export function flecha(g, pts, color = LOOK.verde, o = {}) {
  const u = o.u ?? 1, gr = o.grosor || 14;
  if (u <= 0) return;
  const L = largo(pts) * 1.08;
  trazoLuz(g, P.curva(pts), color, { grosor: gr, brillo: o.brillo ?? 24, u: Math.min(1, u * 1.04), largo: L, discontinuo: o.discontinuo });
  if (o.punta !== false && u > 0.85) {
    const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]], an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = gr * 2.4 * curva.rebote((u - 0.85) / 0.15, 2);
    g.save(); g.translate(b[0], b[1]); g.rotate(an);
    g.shadowColor = rgba(color, 0.9); g.shadowBlur = 18; g.fillStyle = color;
    g.fill(P.blando([[s * 0.55, 0], [-s * 0.6, -s * 0.62], [-s * 0.6, s * 0.62]], s * 0.18));
    g.restore();
  }
}

/** Una medida: línea discontinua (6 12, como la de la fuente) entre dos puntos, con topes y su píldora en medio.
 *  o: { color (violeta), u, texto, tam, p (la píldora) } */
export function medida(g, x1, y1, x2, y2, o = {}) {
  const color = o.color || LOOK.violeta, u = o.u ?? 1;
  if (u <= 0) return;
  const xm = x1 + (x2 - x1) * u, ym = y1 + (y2 - y1) * u;
  trazoLuz(g, P.poligono([[x1, y1], [xm, ym]], false), color, { grosor: 6, brillo: 10, discontinuo: [10, 18] });
  const an = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, t = 22;
  for (const [x, y] of [[x1, y1], ...(u >= 1 ? [[x2, y2]] : [])]) trazoLuz(g, P.poligono([[x - Math.cos(an) * t, y - Math.sin(an) * t], [x + Math.cos(an) * t, y + Math.sin(an) * t]], false), color, { grosor: 7, brillo: 10 });
  if (o.texto) pildora(g, o.texto, (x1 + x2) / 2, (y1 + y2) / 2, { color, tam: o.tam || 40, alinea: 'centro', p: o.p ?? 1 });
}

/** El corchete de la fuente: un tramo vertical con sus dos patas, trazo de luz. lado: -1 (abre a la derecha) o 1. */
export function corchete(g, x, y0, y1, color = LOOK.verde, o = {}) {
  const pata = (o.pata || 22) * (o.lado === 1 ? -1 : 1);
  trazoLuz(g, P.poligono([[x + pata, y0], [x, y0], [x, y1], [x + pata, y1]], false), color, { grosor: o.grosor || 9, brillo: 16, alfa: o.alfa ?? 1 });
}

/** Un paso numerado: un círculo con el material, su número y un halo. o: { p (salta), activo (0 a 1: se enciende) } */
export function nodo(g, x, y, r, n, color = LOOK.violeta, o = {}) {
  const p = o.p ?? 1, act = o.activo ?? 1;
  if (p <= 0.001) return;
  g.save(); g.translate(x, y); g.scale(p, p);
  const c = mezcla(LOOK.lila, color, act);
  cuerpo(g, P.circulo(0, 0, r), c, { tam: r * 2, noche: 0.45, luz: 0.1, halo: 0.6 * act, caja: [-r, -r, 2 * r, 2 * r] });
  g.font = `700 ${r * 0.95}px "${LOOK.letra}", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = letraSobre(color === c ? color : '#000000');
  g.fillText(String(n), 0, r * 0.05);
  g.restore();
}

/** Barras que crecen desde una base, cada una de un vivo, redondeadas, con su valor encima.
 *  valores: [{ v, color?, texto? }] o números. (x, y): la esquina de abajo a la izquierda. o: { max, p: (i) => 0..1,
 *  etiquetas: [..] debajo, tam (40) } */
export function barras(g, x, y, an, al, valores, o = {}) {
  const vs = valores.map((v) => (typeof v === 'number' ? { v } : v)), n = vs.length, max = o.max || Math.max(...vs.map((v) => v.v));
  const hueco = an / n, w = hueco * 0.62, tam = o.tam || 40;
  vs.forEach((b, i) => {
    const p = o.p ? o.p(i) : 1, h = Math.max(0, al * (b.v / max) * p), bx = x + hueco * i + (hueco - w) / 2, col = b.color || [LOOK.azul, LOOK.rosa, LOOK.verde, LOOK.amarillo, LOOK.violeta, LOOK.naranja][i % 6];
    if (h > 2) cuerpo(g, P.rect(bx, y - h, w, h, w * 0.22), col, { tam: w, noche: 0.4, luz: 0.12, halo: 0.25, caja: [bx, y - h, w, h] });
    if (p > 0.6 && (b.texto ?? null) !== '') texto(g, b.texto ?? String(b.v), bx + w / 2, y - h - tam * 0.8, { tam, p: (p - 0.6) / 0.4 });
    if (o.etiquetas && o.etiquetas[i]) texto(g, o.etiquetas[i], bx + w / 2, y + tam * 0.9, { tam: tam * 0.85, peso: 700, color: LOOK.apagado });
  });
}

/** Un anillo de progreso con brillo: carril oscuro, arco vivo que se llena (p de 0 a 1) y su texto en medio. */
export function anillo(g, x, y, r, p, color = LOOK.verde, o = {}) {
  const gr = o.grosor || r * 0.2;
  g.save(); g.lineCap = 'round';
  g.strokeStyle = rgba(LOOK.noche, 0.95); g.lineWidth = gr; g.stroke(P.circulo(x, y, r));
  if (p > 0.001) trazoLuz(g, P.arco(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * limita(p)), color, { grosor: gr, brillo: 26 });
  g.restore();
  if (o.texto) texto(g, o.texto, x, y, { tam: o.tam || r * 0.55 });
}

/** Un bocadillo (lo que dice o piensa alguien): nube lila clara con letra oscura y su rabito hacia (hx, hy).
 *  o: { tam (44), p (salta), piensa (true: burbujitas en lugar de rabito) } */
export function bocadillo(g, str, x, y, hx, hy, o = {}) {
  const { tam = 44, p = 1 } = o;
  if (p <= 0.001) return;
  g.save(); g.translate(hx, hy); g.scale(p, p); g.translate(-hx, -hy);
  g.font = `700 ${tam}px "${LOOK.letra}", sans-serif`;
  const w = g.measureText(str).width + tam * 1.4, h = tam * 2;
  const color = '#efeaff';
  g.shadowColor = rgba(LOOK.violeta, 0.6); g.shadowBlur = 30; g.fillStyle = color;
  if (o.piensa) { g.fill(P.circulo(hx, hy, tam * 0.16)); g.fill(P.circulo(hx + (x - hx) * 0.35, hy + (y - hy) * 0.35, tam * 0.25)); }
  else g.fill(P.blando([[x - tam * 0.4, y + h * 0.3], [hx, hy], [x + tam * 0.5, y + h * 0.3]], 6));
  g.fill(P.rect(x - w / 2, y - h / 2, w, h, h * 0.45));
  g.shadowBlur = 0; g.fillStyle = '#2a1250'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, x, y + tam * 0.04);
  g.restore();
}

/** Una órbita: elipse discontinua de luz con un cuerpo pequeño que da vueltas (ciclos, cosas que se repiten).
 *  o: { vel (vueltas por segundo, 0,25), r (el del cuerpo, 18), color, giro (radianes de la elipse) } Devuelve dónde está. */
export function orbita(g, x, y, rx, ry, t, o = {}) {
  const color = o.color || LOOK.violeta, a = t * Math.PI * 2 * (o.vel ?? 0.25) + (o.fase || 0);
  g.save(); g.translate(x, y); g.rotate(o.giro || 0);
  trazoLuz(g, P.elipse(0, 0, rx, ry), color, { grosor: 4, brillo: 8, discontinuo: [6, 14], alfa: 0.8 });
  const px = Math.cos(a) * rx, py = Math.sin(a) * ry;
  g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 20; g.fill(P.circulo(px, py, o.r || 18));
  g.restore();
  const c = Math.cos(o.giro || 0), s = Math.sin(o.giro || 0);
  return [x + px * c - py * s, y + px * s + py * c];
}
