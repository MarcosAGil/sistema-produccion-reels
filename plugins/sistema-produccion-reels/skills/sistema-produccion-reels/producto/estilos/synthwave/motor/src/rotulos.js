// rotulos.js: el texto y los signos del look.
//   titular   la letra cromada de los 80: muy negra, en cursiva, con canto brillante, extrusión violeta con borde de
//             neón, rayas de horizonte en la mitad de abajo, bisel y el destello que la barre al caer
//   cifra     un titular hecho número (y cuenta(), que lo hace contar)
//   letrero   la palabra en cursiva de tubo de neón, que se enciende de izquierda a derecha
//   etiqueta  una pastilla de neón con letra de máquina (para nombrar algo, una hora, un dato pequeño)
//   flecha    una flecha de neón con una luz que viaja por ella
//   nodo      un punto de un proceso: un círculo de cristal con su número o su letra
//   barras    barras de alambre en 3D que crecen sobre la rejilla
import { LOOK, P, rgba, mezcla, limita, lerp, curva, recorrido, enRecorrido, degradado } from './base.js';
import { neon, luz, destello, silueta } from './neon.js';
import { caja, proyecta } from './figuras.js';

const tela = () => document.createElement('canvas');
const T1 = tela(), T2 = tela();
const prepara = (c, w, h) => { if (c.width < w || c.height < h) { c.width = Math.max(c.width, Math.ceil(w)); c.height = Math.max(c.height, Math.ceil(h)); } const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.shadowBlur = 0; q.clearRect(0, 0, c.width, c.height); return q; };
const pon = (q, fuente, ls) => { q.font = fuente; q.letterSpacing = ls; q.textAlign = 'center'; q.textBaseline = 'alphabetic'; };

// ============ TITULAR CROMADO ============
/** Un titular cromado centrado en (x, y) (y es su mitad visual). o: { tam (150), p (0 a 1: cae de grande a su sitio y
 *  frena en seco; 1: quieto), brillo (0 a 1: dónde va el destello que lo barre; null: sin destello), color (el neón de la
 *  extrusión: magenta), max (ancho máximo: lo encoge para que quepa), inclina (la cursiva) }. Devuelve su ancho. */
export function titular(g, str, x, y, o = {}) {
  let tam = o.tam ?? 150; const p = o.p ?? 1;
  if (p <= 0 || !str) return 0;
  const fuente = (t) => `800 ${t}px "${LOOK.letra}"`, ls = (t) => `${(t * 0.015).toFixed(1)}px`;
  g.save(); pon(g, fuente(tam), ls(tam));
  let w = g.measureText(str).width;
  if (o.max && w > o.max) { tam *= o.max / w; pon(g, fuente(tam), ls(tam)); w = g.measureText(str).width; }
  const m = g.measureText(str), asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
  const k = curva.expo(p), s = lerp(1.45, 1, k);
  g.globalAlpha *= limita(p * 3);
  g.translate(x, y); g.scale(s, s); g.transform(1, 0, o.inclina ?? LOOK.inclina, 1, 0, 0); g.translate(0, asc / 2);
  const N = 12, dx = tam * 0.0035, dy = tam * 0.011, color = o.color || LOOK.magenta;
  // 1. la extrusión: el borde de neón de atrás y las capas violetas
  g.save(); g.shadowColor = rgba(color, 0.9); g.shadowBlur = tam * 0.16; g.strokeStyle = mezcla(color, '#ffffff', 0.15); g.lineWidth = tam * 0.026; g.lineJoin = 'round';
  g.strokeText(str, N * dx, N * dy); g.restore();
  for (let i = N; i >= 1; i--) { const q = i / N; g.fillStyle = `rgb(${Math.round(lerp(92, 20, q))},${Math.round(lerp(16, 3, q))},${Math.round(lerp(128, 44, q))})`; g.fillText(str, i * dx, i * dy); }
  // 2. el contorno oscuro, el canto y la cara de cromo
  g.lineJoin = 'round'; g.strokeStyle = LOOK.oscuro; g.lineWidth = tam * 0.09; g.strokeText(str, 0, 0);
  g.strokeStyle = degradado(g, 0, -asc - tam * 0.04, 0, desc + tam * 0.04, LOOK.canto); g.lineWidth = tam * 0.046; g.strokeText(str, 0, 0);
  g.fillStyle = degradado(g, 0, -asc, 0, Math.max(desc, 1), LOOK.cromo); g.fillText(str, 0, 0);
  // 3. las rayas del horizonte en la mitad de abajo y el bisel (en una tela aparte, recortadas por la letra)
  const W = w + tam, H = asc + desc + tam, ox = W / 2, oy = asc + tam / 2;
  const q = prepara(T1, W, H); pon(q, fuente(tam), ls(tam));
  q.fillStyle = '#000'; q.fillText(str, ox, oy); q.globalCompositeOperation = 'source-in';
  const hz = oy - asc * 0.5;
  for (let i = 1; i <= 7; i++) { const yy = hz + (oy - hz) * Math.pow(i / 7.4, 1.55); q.fillStyle = `rgba(255,${80 + i * 14},${210 - i * 12},${0.46 - i * 0.035})`; q.fillRect(0, yy, W, Math.max(1.5, tam * 0.012)); }
  q.fillStyle = degradado(q, 0, oy - asc, 0, oy - asc * 0.8, [[0, 'rgba(255,255,255,0.22)'], [1, 'rgba(255,255,255,0)']]); q.fillRect(0, oy - asc, W, asc * 0.2);
  g.drawImage(T1, 0, 0, W, H, -ox, -oy, W, H);
  const b = prepara(T2, W, H); pon(b, fuente(tam), ls(tam));
  b.fillStyle = '#ffffff'; b.fillText(str, ox, oy); b.globalCompositeOperation = 'destination-out'; b.fillText(str, ox + tam * 0.022, oy + tam * 0.032);
  g.globalAlpha *= 0.9; g.drawImage(T2, 0, 0, W, H, -ox, -oy, W, H); g.globalAlpha /= 0.9;
  // 4. el destello que barre (una banda clara recortada por la letra y la estrella de cuatro puntas)
  if (o.brillo != null && o.brillo > 0 && o.brillo < 1) {
    const d = prepara(T2, W, H); pon(d, fuente(tam), ls(tam));
    d.fillStyle = '#fff'; d.fillText(str, ox, oy); d.globalCompositeOperation = 'source-in';
    const bx = lerp(-tam, W + tam, o.brillo);
    d.fillStyle = degradado(d, bx - tam * 0.5, 0, bx + tam * 0.5, 0, [[0, 'rgba(255,250,240,0)'], [0.5, 'rgba(255,250,240,0.75)'], [1, 'rgba(255,250,240,0)']]);
    d.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(T2, 0, 0, W, H, -ox, -oy, W, H); g.restore();
    destello(g, bx - ox, -asc * 0.82, tam * 0.75, Math.sin(Math.PI * o.brillo), 0.2);
  }
  g.restore();
  return w * s;
}

/** Un número cromado grande (una cifra): un titular de 240 px por defecto. */
export const cifra = (g, str, x, y, o = {}) => titular(g, str, x, y, { tam: 240, ...o });
/** El número que cuenta de «desde» a «hasta» entre t0 y t0 + d, escrito a la española (1.250, 3,5). o: { decimales,
 *  antes, despues } (lo que va pegado: '€', ' %'). */
export function cuenta(t, t0, d, desde, hasta, o = {}) {
  const v = lerp(desde, hasta, curva.sale((t - t0) / d)), dec = o.decimales ?? 0;
  const n = v.toFixed(dec).split('.'), ent = n[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (o.antes || '') + ent + (dec ? ',' + n[1] : '') + (o.despues || '');
}

// ============ LETRERO DE NEÓN ============
/** Una palabra en cursiva de tubo de neón, centrada en (x, y). o: { tam (150), u (0 a 1: lo encendido, de izquierda a
 *  derecha, con una chispa en la punta), color, inclina (rad: el letrero un poco torcido, -0,06) }. */
export function letrero(g, str, x, y, o = {}) {
  const tam = o.tam ?? 150, u = limita(o.u ?? 1), color = o.color || LOOK.magenta;
  g.save(); g.translate(x, y); g.rotate(o.inclina ?? -0.06);
  g.font = `italic 400 ${tam}px "${LOOK.rotulo}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const w = g.measureText(str).width, x0 = -w / 2 - tam * 0.1, xc = lerp(x0, w / 2 + tam * 0.15, u);
  // el tubo apagado: cristal rosado, se ve entero desde el principio
  g.fillStyle = 'rgba(90,47,82,0.45)'; g.strokeStyle = 'rgba(255,160,225,0.25)'; g.lineWidth = tam * 0.012; g.fillText(str, 0, 0); g.strokeText(str, 0, 0);
  if (u > 0) {
    g.save(); g.beginPath(); g.rect(x0 - tam, -tam * 1.5, xc - x0 + tam, tam * 3); g.clip();
    // la sombra oscura de detrás (la fuente la pone para que el letrero se lea sobre la rejilla)
    g.globalAlpha *= 0.62; g.shadowColor = 'rgba(12,0,30,1)'; g.shadowBlur = tam * 0.18; g.fillStyle = 'rgba(40,4,60,1)'; g.fillText(str, 0, 0); g.fillText(str, 0, 0); g.globalAlpha /= 0.62;
    g.globalCompositeOperation = 'lighter';
    g.shadowColor = rgba(mezcla(color, '#ff00a8', 0.5), 1); g.shadowBlur = tam * 0.24; g.strokeStyle = rgba(color, 0.7); g.lineWidth = tam * 0.06; g.strokeText(str, 0, 0);
    g.shadowColor = rgba(color, 1); g.shadowBlur = tam * 0.05; g.strokeStyle = color; g.lineWidth = tam * 0.03; g.strokeText(str, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.shadowBlur = tam * 0.03; g.shadowColor = rgba(color, 1); g.fillStyle = mezcla(color, '#ffffff', 0.78); g.fillText(str, 0, 0);
    g.restore();
    if (u < 1) luz(g, xc, Math.sin(u * 23) * tam * 0.18, tam * 0.35, color, 1);
  }
  g.restore();
  return w;
}

// ============ ETIQUETA ============
/** Una pastilla de neón con letra de máquina en mayúsculas, centrada en (x, y). o: { tam (44), color (cian), p (0 a 1:
 *  salta), alinea ('center' | 'left': x es su borde izquierdo) }. Devuelve su ancho. */
export function etiqueta(g, str, x, y, o = {}) {
  const tam = Math.max(44, o.tam ?? 44), color = o.color || LOOK.cian, p = o.p ?? 1;
  if (p <= 0) return 0;
  g.save(); g.font = `500 ${tam}px "${LOOK.mono}"`; g.letterSpacing = `${(tam * 0.12).toFixed(1)}px`;
  const txt = str.toUpperCase(), w = g.measureText(txt).width + tam * 1.3, h = tam * 1.75;
  const cx = o.alinea === 'left' ? x + w / 2 : x;
  g.translate(cx, y); const s = lerp(0.6, 1, curva.rebote(p, 2.2)); g.scale(s, s); g.globalAlpha *= limita(p * 2);
  silueta(g, [P.rect(-w / 2, -h / 2, w, h, h / 2)], { color, grosor: LOOK.linea * 0.7, y0: -h / 2, y1: h / 2 });
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = LOOK.tinta; g.shadowColor = rgba(color, 0.9); g.shadowBlur = 10;
  g.fillText(txt, tam * 0.06, tam * 0.04);
  g.restore();
  return w;
}

// ============ FLECHA ============
/** Una flecha de neón que pasa por los puntos. o: { u (0 a 1: lo dibujado), color, grosor, punta (true), viaje (t:
 *  una luz recorre la flecha en bucle), vel (vueltas por segundo de la luz: 0,8) } */
export function flecha(g, pts, o = {}) {
  const u = limita(o.u ?? 1), color = o.color || LOOK.cian;
  if (u <= 0) return;
  const r = recorrido(pts), L = r[r.length - 1].d;
  neon(g, P.curva(pts), { color, grosor: o.grosor, u, largo: L + 2 });
  const tip = enRecorrido(r, u), ph = (o.grosor ?? LOOK.linea) * 5;
  if (o.punta !== false) {
    const a = tip.ang, p = new Path2D();
    p.moveTo(tip.x + Math.cos(a + 2.55) * ph, tip.y + Math.sin(a + 2.55) * ph); p.lineTo(tip.x, tip.y); p.lineTo(tip.x + Math.cos(a - 2.55) * ph, tip.y + Math.sin(a - 2.55) * ph);
    neon(g, p, { color, grosor: o.grosor });
  }
  if (u < 1) luz(g, tip.x, tip.y, ph * 1.4, color, 1);
  else if (o.viaje != null) {
    const k = (o.viaje * (o.vel ?? 0.8)) % 1, q = enRecorrido(r, k);
    luz(g, q.x, q.y, ph * 1.3, mezcla(color, '#ffffff', 0.3), Math.sin(Math.PI * k));
  }
}

// ============ NODO ============
/** Un punto de un proceso: un círculo (o un cuadrado redondeado) de cristal con borde de neón y su número o letra.
 *  o: { texto, color (magenta), p (0 a 1: salta), forma ('circulo' | 'cuadro'), activo (0 a 1: se enciende por dentro) } */
export function nodo(g, x, y, r, o = {}) {
  const p = o.p ?? 1, color = o.color || LOOK.magenta, act = limita(o.activo ?? 0);
  if (p <= 0) return;
  g.save(); g.translate(x, y); const s = curva.rebote(p, 2.4); g.scale(s, s);
  const camino = o.forma === 'cuadro' ? P.rect(-r, -r, 2 * r, 2 * r, r * 0.3) : P.circulo(0, 0, r);
  const relleno = act > 0 ? degradado(g, 0, -r, 0, r, [[0, rgba(mezcla('#1a0838', color, 0.25 + 0.5 * act), 0.96)], [1, rgba(mezcla('#0a0118', color, 0.3 * act), 0.96)]]) : 'cristal';
  silueta(g, [camino], { color, material: relleno, y0: -r, y1: r });
  if (o.texto) {
    g.font = `800 ${r * 0.95}px "${LOOK.letra}"`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = LOOK.tinta; g.shadowColor = rgba(color, 1); g.shadowBlur = 16; g.fillText(o.texto, 0, r * 0.05);
  }
  g.restore();
}

// ============ BARRAS EN 3D ============
/** Barras de alambre que crecen sobre el suelo, vistas con la vista v (figuras.js). valores: alturas en unidades del
 *  mundo. o: { u (0 a 1: lo crecido; cada barra un poco después de la anterior), colores ([magenta, cian]), ancho (0,9),
 *  hueco (0,5), resalta (índice de la barra que va en amarillo) }. Devuelve la punta de cada barra en la pantalla. */
export function barras(g, v, valores, o = {}) {
  const n = valores.length, an = o.ancho ?? 0.9, hu = o.hueco ?? 0.5, total = n * an + (n - 1) * hu, cols = o.colores || [LOOK.magenta, LOOK.cian];
  const puntas = [];
  valores.forEach((val, i) => {
    const k = curva.sale(limita((o.u ?? 1) * (1 + n * 0.25) - i * 0.25)), h = Math.max(0.02, val * k);
    const x = -total / 2 + an / 2 + i * (an + hu);
    caja(g, v, { x, y: h / 2, z: 0, an, al: h, fo: an }, { color: i === o.resalta ? LOOK.amarillo : cols[i % cols.length], material: i === o.resalta ? 'cromo' : 'cristal' });
    puntas.push(proyecta(v, [x, h, 0]).slice(0, 2));
  });
  return puntas;
}
