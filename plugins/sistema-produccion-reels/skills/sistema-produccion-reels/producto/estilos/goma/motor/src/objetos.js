// objetos.js: los volúmenes base y unos pocos objetos muy comunes hechos con ellos, como MODELO de cómo se dibuja
// cualquier cosa en este look: relleno plano de la rampa de grises, una banda de sombra dura, contorno de tinta que
// hierve, la cara de arriba más clara (se ven un poco desde arriba) y, si es liso, una raya de brillo blanca.
// Cualquier objeto de aquí puede cobrar vida con cobra() de figuras.js.
import { LOOK, reloj, mezcla, limita, lerp } from './base.js';
import { F, tinta, raya, manguera } from './tinta.js';

// ============ VOLÚMENES BASE ============
/** Una caja vista un poco desde arriba y de tres cuartos: frente, tapa (más clara) y costado (más oscuro). (x, y): el
 *  centro de la base del frente. w, h: el frente; d: el fondo. o: { color (gris del frente), frente(g, x0, y0, w, h)
 *  (lo que se dibuja en el frente: una etiqueta, una cara, una puerta), lado (1: el costado a la derecha; -1 a la
 *  izquierda), abre (0 a 1: las solapas de la tapa se abren) } */
export function caja(g, x, y, w, h, d = w * 0.35, o = {}) {
  const color = o.color || LOOK.g2, lado = o.lado ?? 1, dx = d * 0.75 * lado, dy = -d * 0.55;
  const x0 = x - w / 2, y0 = y - h, x1 = x + w / 2;
  const sx = lado > 0 ? x1 : x0;
  tinta(g, F.poligono([[sx, y], [sx, y0], [sx + dx, y0 + dy], [sx + dx, y + dy]]), { relleno: mezcla(color, LOOK.tinta, 0.28), banda: false });
  tinta(g, F.poligono([[x0, y0], [x1, y0], [x1 + dx, y0 + dy], [x0 + dx, y0 + dy]]), { relleno: mezcla(color, LOOK.blanco, 0.38), banda: false });
  if (o.abre) {
    const a = limita(o.abre), hh = d * 0.9 * a;
    tinta(g, F.poligono([[x0, y0], [x0 + dx, y0 + dy], [x0 + dx - hh * 0.5, y0 + dy - hh], [x0 - hh * 0.5, y0 - hh]]), { relleno: mezcla(color, LOOK.blanco, 0.2), banda: false });
    tinta(g, F.poligono([[x1, y0], [x1 + dx, y0 + dy], [x1 + dx + hh * 0.5, y0 + dy - hh], [x1 + hh * 0.5, y0 - hh]]), { relleno: mezcla(color, LOOK.blanco, 0.2), banda: false });
  }
  tinta(g, F.rect(x0, y0, w, h, 6), { relleno: color, banda: 0.12 });
  o.frente && o.frente(g, x0, y0, w, h);
}
/** Un cilindro de pie (un bote, un vaso, una lata, una torre, un tronco): cuerpo, boca elíptica arriba y raya de
 *  brillo. (x, y): el centro de la base. o: { color, boca (gris de dentro; null: tapado), brillo (true), frente(g,
 *  x0, y0, w, h) } */
export function cilindro(g, x, y, r, h, o = {}) {
  const color = o.color || LOOK.g2, e = r * 0.3;
  const cuerpo = F.curva([[x - r, y - h], [x - r, y - h * 0.5], [x - r, y - 2], [x - r * 0.7, y + e * 0.75], [x, y + e], [x + r * 0.7, y + e * 0.75], [x + r, y - 2], [x + r, y - h * 0.5], [x + r, y - h]], true);
  tinta(g, cuerpo, { relleno: color, banda: 0.2, brillo: o.brillo !== false });
  tinta(g, F.elipse(x, y - h, r, e), { relleno: o.boca === null ? mezcla(color, LOOK.blanco, 0.35) : (o.boca || mezcla(color, LOOK.tinta, 0.45)), banda: false });
  o.frente && o.frente(g, x - r, y - h, r * 2, h);
}

// ============ OBJETOS MODELO ============
/** Un aparato con pantalla: 'movil' (una losa de esquinas redondas), 'tele' (un mueble de madera con la pantalla
 *  abombada, dos mandos y patas), 'monitor' (marco con peana). (x, y): el centro de abajo. w, h: el aparato.
 *  o: { tipo, dentro(g, w, h) (lo que sale en la pantalla, con el origen en su esquina de arriba a la izquierda;
 *  se dibuja con las mismas piezas), luz (0 a 1: la pantalla encendida, más clara) } */
export function pantalla(g, x, y, w, h, o = {}) {
  const tipo = o.tipo || 'movil', luz = o.luz ?? 1;
  let px, py, pw, ph, r;
  if (tipo === 'movil') {
    tinta(g, F.rect(x - w / 2, y - h, w, h, w * 0.14), { relleno: LOOK.tinta, banda: false });
    px = x - w / 2 + w * 0.07; py = y - h + w * 0.16; pw = w * 0.86; ph = h - w * 0.3; r = w * 0.06;
  } else if (tipo === 'tele') {
    tinta(g, F.poligono([[x - w * 0.36, y - h * 0.12], [x - w * 0.42, y + h * 0.02]]), { relleno: null, grosor: LOOK.linea * 2.2 });
    tinta(g, F.poligono([[x + w * 0.36, y - h * 0.12], [x + w * 0.42, y + h * 0.02]]), { relleno: null, grosor: LOOK.linea * 2.2 });
    tinta(g, F.rect(x - w / 2, y - h, w, h * 0.9, w * 0.08), { relleno: LOOK.g5, banda: 0.1 });
    [0.25, 0.5].forEach((k) => tinta(g, F.circulo(x + w * 0.38, y - h + h * 0.9 * k + h * 0.18, w * 0.045), { relleno: LOOK.g2, banda: false }));
    raya(g, [[x + w * 0.38 - w * 0.06, y - h * 0.3], [x + w * 0.38 + w * 0.06, y - h * 0.3]], { suave: false, grosor: LOOK.linea * 0.6 });
    px = x - w / 2 + w * 0.07; py = y - h + h * 0.08; pw = w * 0.68; ph = h * 0.74; r = w * 0.1;
  } else {
    tinta(g, F.poligono([[x - w * 0.18, y], [x + w * 0.18, y], [x + w * 0.08, y - h * 0.14], [x - w * 0.08, y - h * 0.14]]), { relleno: LOOK.g5, banda: false });
    tinta(g, F.rect(x - w / 2, y - h, w, h * 0.86, w * 0.04), { relleno: LOOK.g6, banda: false });
    px = x - w / 2 + w * 0.05; py = y - h + w * 0.05; pw = w * 0.9; ph = h * 0.86 - w * 0.1; r = w * 0.02;
  }
  const fondo = mezcla(LOOK.g3, LOOK.blanco, 0.35 + 0.55 * luz);
  tinta(g, F.rect(px, py, pw, ph, r), { relleno: fondo, banda: false, grosor: LOOK.linea * 0.7 });
  g.save();
  const clip = new Path2D(); clip.roundRect(px, py, pw, ph, r); g.clip(clip);
  g.translate(px, py); o.dentro && o.dentro(g, pw, ph);
  // la pantalla de época: rayas de barrido muy suaves y bordes oscurecidos
  g.globalAlpha = 0.08; g.fillStyle = LOOK.tinta; for (let yy = 0; yy < ph; yy += 9) g.fillRect(0, yy, pw, 3);
  g.globalAlpha = 1; const v = g.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * 0.3, pw / 2, ph / 2, Math.max(pw, ph) * 0.75);
  v.addColorStop(0, 'rgba(21,19,15,0)'); v.addColorStop(1, 'rgba(21,19,15,0.35)'); g.fillStyle = v; g.fillRect(0, 0, pw, ph);
  g.restore();
  // el brillo del cristal
  raya(g, [[px + pw * 0.1, py + ph * 0.06], [px + pw * 0.35, py + ph * 0.06]], { color: LOOK.blanco, grosor: LOOK.linea * 1.2, suave: false });
  return { x: px, y: py, w: pw, h: ph };
}
/** Una moneda de canto o de frente: aro grueso, cara con un signo (o.signo, '€' por defecto) y brillo. gira (0 a 1):
 *  el giro sobre sí misma (se estrecha y vuelve). */
export function moneda(g, x, y, r, o = {}) {
  const k = Math.abs(Math.cos((o.gira || 0) * Math.PI * 2)), rx = Math.max(r * 0.08, r * k);
  tinta(g, F.elipse(x + r * 0.1 * (1 - k), y, rx, r), { relleno: LOOK.g4, banda: false });
  tinta(g, F.elipse(x, y, rx, r), { relleno: LOOK.g1, banda: 0.18, brillo: true });
  if (k > 0.35) {
    tinta(g, F.elipse(x, y, rx * 0.76, r * 0.76), { relleno: null, grosor: LOOK.linea * 0.7 });
    g.save(); g.translate(x, y); g.scale(k, 1); g.font = `900 ${r * 0.95}px "${LOOK.letraGorda}"`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = LOOK.tinta; g.fillText(o.signo ?? '€', 0, r * 0.06); g.restore();
  }
}
/** Un reloj de esfera (despertador si o.campanas): esfera blanca, doce marcas y dos agujas. horas: la hora que marca
 *  (con decimales; las agujas giran de verdad con ella). */
export function relojEsfera(g, x, y, r, horas = 10.1, o = {}) {
  if (o.campanas) [-1, 1].forEach((l) => { tinta(g, F.circulo(x + l * r * 0.62, y - r * 0.92, r * 0.32), { relleno: LOOK.g4, banda: 0.2 }); });
  if (o.campanas) [-1, 1].forEach((l) => manguera(g, [x + l * r * 0.55, y + r * 0.8], [x + l * r * 0.75, y + r * 1.15], 0, { ancho: r * 0.1 }));
  tinta(g, F.circulo(x, y, r), { relleno: LOOK.g5, banda: 0.12 });
  tinta(g, F.circulo(x, y, r * 0.84), { relleno: LOOK.blanco, banda: 0.1 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; raya(g, [[x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66], [x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76]], { suave: false, grosor: LOOK.linea * (i % 3 ? 0.5 : 0.9) }); }
  const ah = (horas / 12) * Math.PI * 2 - Math.PI / 2, am = (horas % 1) * Math.PI * 2 - Math.PI / 2;
  raya(g, [[x, y], [x + Math.cos(ah) * r * 0.42, y + Math.sin(ah) * r * 0.42]], { suave: false, grosor: LOOK.linea * 1.5 });
  raya(g, [[x, y], [x + Math.cos(am) * r * 0.62, y + Math.sin(am) * r * 0.62]], { suave: false, grosor: LOOK.linea * 0.9 });
  tinta(g, F.circulo(x, y, r * 0.06), { relleno: LOOK.tinta, banda: false });
}
/** Una bombilla: globo blanco, casquillo con roscas, filamento; encendida (0 a 1) suelta rayos que laten con el
 *  compás. (x, y): el centro del globo. */
export function bombilla(g, x, y, r, encendida = 1, o = {}) {
  const t = reloj.t;
  if (encendida > 0) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2, k = 1 + 0.12 * Math.cos(2 * Math.PI * t / LOOK.compas);
    raya(g, [[x + Math.cos(a) * r * 1.3 * k, y + Math.sin(a) * r * 1.3 * k], [x + Math.cos(a) * r * (1.3 + 0.45 * encendida) * k, y + Math.sin(a) * r * (1.3 + 0.45 * encendida) * k]], { suave: false, grosor: LOOK.linea * 1.1 });
  }
  tinta(g, F.curva([[x - r * 0.42, y + r * 1.15], [x - r * 0.5, y + r * 0.7], [x - r, y], [x, y - r], [x + r, y], [x + r * 0.5, y + r * 0.7], [x + r * 0.42, y + r * 1.15]], true), { relleno: encendida > 0.5 ? LOOK.blanco : LOOK.g1, banda: 0.12, brillo: true });
  raya(g, [[x - r * 0.25, y + r * 0.95], [x - r * 0.2, y + r * 0.2], [x - r * 0.07, y + r * 0.05], [x + r * 0.07, y + r * 0.25], [x + r * 0.2, y + r * 0.05], [x + r * 0.25, y + r * 0.95]], { grosor: LOOK.linea * 0.6 });
  tinta(g, F.rect(x - r * 0.45, y + r * 1.1, r * 0.9, r * 0.55, r * 0.08), { relleno: LOOK.g4, banda: 0.2 });
  [0.22, 0.4].forEach((k) => raya(g, [[x - r * 0.45, y + r * (1.1 + k)], [x + r * 0.45, y + r * (1.1 + k) - r * 0.06]], { suave: false, grosor: LOOK.linea * 0.6 }));
  tinta(g, F.elipse(x, y + r * 1.72, r * 0.2, r * 0.12), { relleno: LOOK.tinta, banda: false });
}
