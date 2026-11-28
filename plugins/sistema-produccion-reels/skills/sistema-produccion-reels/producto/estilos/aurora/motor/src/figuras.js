// figuras.js: los objetos del look aurora.
//   icono(g, nombre, x, y, tam, o)   iconos de línea de luz (rejilla de 24, trazo de 1,8): ICONOS dice cuáles hay
//   moneda, casa, movil, caja        cuatro objetos de MODELO hechos con silueta() y las formas base: enseñan cómo se
//                                    hace cualquier otro (GUIA.md, apartado 5). No son de ningún tema.
import { LOOK, P, TAU, rgba, limita, curva } from './base.js';
import { silueta, linea } from './cristal.js';

// ============ ICONOS: caminos propios en una rejilla de 24 × 24 (dibujados para este look) ============
const estrella = () => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.2 : 9.5; p.push(`${i ? 'L' : 'M'}${(12 + Math.cos(a) * r).toFixed(2)} ${(12.6 + Math.sin(a) * r).toFixed(2)}`); } return p.join(' ') + ' Z'; };
const rueda = () => { const p = []; for (let i = 0; i < 32; i++) { const a = (i * TAU) / 32, r = Math.floor(i / 2) % 2 ? 7 : 9.4; p.push(`${i ? 'L' : 'M'}${(12 + Math.cos(a + 0.1) * r).toFixed(2)} ${(12 + Math.sin(a + 0.1) * r).toFixed(2)}`); } return p.join(' ') + ' Z M15 12 A3 3 0 1 1 9 12 A3 3 0 1 1 15 12'; };
const rayos = () => { let s = 'M16 12 A4 4 0 1 1 8 12 A4 4 0 1 1 16 12'; for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; s += ` M${(12 + Math.cos(a) * 6.8).toFixed(2)} ${(12 + Math.sin(a) * 6.8).toFixed(2)} L${(12 + Math.cos(a) * 9.6).toFixed(2)} ${(12 + Math.sin(a) * 9.6).toFixed(2)}`; } return s; };
const euro = () => { const a0 = (-48 * Math.PI) / 180, a1 = (48 * Math.PI) / 180, r = 7.2, cx = 13.2, cy = 12; return `M${(cx + Math.cos(a0) * r).toFixed(2)} ${(cy + Math.sin(a0) * r).toFixed(2)} A${r} ${r} 0 1 0 ${(cx + Math.cos(a1) * r).toFixed(2)} ${(cy + Math.sin(a1) * r).toFixed(2)} M4.5 10 H13 M4.5 14 H12`; };
export const ICONOS = {
  casa: 'M3 11 L12 3.5 L21 11 M5.5 9.2 V20.5 H18.5 V9.2 M10 20.5 V14.5 H14 V20.5',
  persona: 'M16 8 A4 4 0 1 1 8 8 A4 4 0 1 1 16 8 M4.5 21 C4.5 16.6 7.8 14 12 14 C16.2 14 19.5 16.6 19.5 21',
  reloj: 'M21 12 A9 9 0 1 1 3 12 A9 9 0 1 1 21 12 M12 7 V12 L15.5 14.2',
  calendario: 'M4 6 H20 V20.5 H4 Z M4 10.5 H20 M8.5 3.5 V7.5 M15.5 3.5 V7.5',
  corazon: 'M12 20 C5 15 2.5 11.5 2.5 8.2 C2.5 5.5 4.6 3.5 7.2 3.5 C9.2 3.5 11 4.8 12 6.6 C13 4.8 14.8 3.5 16.8 3.5 C19.4 3.5 21.5 5.5 21.5 8.2 C21.5 11.5 19 15 12 20 Z',
  estrella: estrella(),
  check: 'M21 12 A9 9 0 1 1 3 12 A9 9 0 1 1 21 12 M7.8 12.4 L10.7 15.3 L16.4 9.2',
  rayo: 'M13.2 2.5 L4.5 13.8 H11.2 L10.2 21.5 L19.5 9.8 H12.8 Z',
  gota: 'M12 2.8 C12 2.8 5.2 10.4 5.2 14.9 A6.8 6.8 0 0 0 18.8 14.9 C18.8 10.4 12 2.8 12 2.8 Z',
  hoja: 'M5 19 C5 10.5 10.5 4.5 20 4.5 C20 14 14 19 5 19 Z M5 19 L13.5 10.5',
  sol: rayos(),
  luna: 'M19.8 14.6 A8.4 8.4 0 1 1 9.4 4.2 A6.8 6.8 0 0 0 19.8 14.6 Z',
  nube: 'M7 18.5 H17.4 A4 4 0 0 0 17.6 10.5 A5.6 5.6 0 0 0 6.8 11.6 A3.5 3.5 0 0 0 7 18.5 Z',
  termometro: 'M12 3 A2.4 2.4 0 0 1 14.4 5.4 V13.9 A4.4 4.4 0 1 1 9.6 13.9 V5.4 A2.4 2.4 0 0 1 12 3 Z M12 9.5 V17',
  candado: 'M5.5 11 H18.5 V20.5 H5.5 Z M8.5 11 V7.8 A3.5 3.5 0 0 1 15.5 7.8 V11 M12 14.5 V17',
  mensaje: 'M5.5 4.5 H18.5 Q20.5 4.5 20.5 6.5 V14.5 Q20.5 16.5 18.5 16.5 H10.5 L5.5 20.5 V16.5 Q3.5 16.5 3.5 14.5 V6.5 Q3.5 4.5 5.5 4.5 Z',
  campana: 'M6 16.5 V11 A6 6 0 0 1 18 11 V16.5 L19.8 18.3 H4.2 Z M10 21 H14',
  carrito: 'M2.5 3.5 H5.2 L7.6 15 H18.4 L20.8 7.2 H6.1 M10.2 19.8 A1.4 1.4 0 1 1 7.4 19.8 A1.4 1.4 0 1 1 10.2 19.8 M18.2 19.8 A1.4 1.4 0 1 1 15.4 19.8 A1.4 1.4 0 1 1 18.2 19.8',
  ubicacion: 'M12 21.5 C12 21.5 5 14.6 5 9.6 A7 7 0 0 1 19 9.6 C19 14.6 12 21.5 12 21.5 Z M14.5 9.6 A2.5 2.5 0 1 1 9.5 9.6 A2.5 2.5 0 1 1 14.5 9.6',
  engranaje: rueda(),
  buscar: 'M17 10.5 A6.5 6.5 0 1 1 4 10.5 A6.5 6.5 0 1 1 17 10.5 M15.3 15.3 L20.5 20.5',
  euro: euro(),
  grafica: 'M3.5 3.5 V20.5 H20.5 M7 15.5 L11 10.5 L14 13.5 L19.5 6.5',
  tendencia: 'M3 17 L9 11 L13 15 L20.5 7.5 M15 7.5 H20.5 V13',
  documento: 'M6 2.8 H14 L18.5 7.3 V21.2 H6 Z M14 2.8 V7.3 H18.5 M9 12 H15.5 M9 16 H15.5',
  caja: 'M3.5 7.6 L12 3.4 L20.5 7.6 V16.4 L12 20.6 L3.5 16.4 Z M3.5 7.6 L12 11.8 L20.5 7.6 M12 11.8 V20.6',
  pantalla: 'M3 4.5 H21 V15.5 H3 Z M8.5 20 H15.5 M12 15.5 V20',
  movil: 'M7.5 2.5 H16.5 Q18 2.5 18 4 V20 Q18 21.5 16.5 21.5 H7.5 Q6 21.5 6 20 V4 Q6 2.5 7.5 2.5 Z M10.6 18.6 H13.4',
  bombilla: 'M9.3 18 H14.7 M10.2 21 H13.8 M8.7 15 C6.8 13.6 5.7 11.6 5.7 9.4 A6.3 6.3 0 0 1 18.3 9.4 C18.3 11.6 17.2 13.6 15.3 15 Z',
  mas: 'M12 5 V19 M5 12 H19',
  menos: 'M5 12 H19',
  flecha: 'M4 12 H19.5 M13.5 6 L19.5 12 L13.5 18',
};
/** Un icono de línea de luz, centrado en (x, y), de tam px. o: { grosor (tam × 0,075), color, degradado (true: de
 *  violeta a cian), u (0 a 1: se dibuja), brillo (12), alfa } */
export function icono(g, nombre, x, y, tam, o = {}) {
  const d = ICONOS[nombre]; if (!d) return;
  const k = tam / 24, cam = P.svg(d, x - 12 * k, y - 12 * k, k);
  linea(g, cam, { grosor: o.grosor ?? tam * 0.075, color: o.color, degradado: o.degradado ? [x - tam / 2, y - tam / 2, x + tam / 2, y + tam / 2] : null, u: o.u, largo: tam * 6, brillo: o.brillo ?? 12, alfa: o.alfa });
}

// ============ OBJETOS DE MODELO (con silueta: cuerpo de cristal, un contorno de luz, detalles en línea fina) ============
/** Una moneda vista en tres cuartos, que puede girar. o: { giro (de -1 a 1: cos del giro; 1, de frente), simbolo
 *  ('€'), calida (true: la rampa cálida; false: el degradado frío), p } */
export function moneda(g, x, y, r, o = {}) {
  const gx = Math.max(0.12, Math.abs(o.giro ?? 1)), ry = r * 0.92, canto = r * 0.16;
  // el canto es una media luna: entre la mitad de abajo de la cara y la de la elipse de atrás (no un rectángulo, que
  // cruzaría la cara como una franja oscura)
  const rx = r * gx, cara = P.elipse(x, y, rx, ry), atras = P.elipse(x, y + canto, rx, ry), lado = new Path2D();
  lado.moveTo(x - rx, y); lado.lineTo(x - rx, y + canto); lado.ellipse(x, y + canto, rx, ry, 0, Math.PI, 0, true);
  lado.lineTo(x + rx, y); lado.ellipse(x, y, rx, ry, 0, 0, Math.PI, false); lado.closePath();
  silueta(g, [atras, { c: lado, luz: -0.16 }, { c: cara, luz: 0.06 }], {
    caja: [x - r, y - ry, 2 * r, 2 * ry + canto], solido: 0.5, colores: o.calida === false ? [LOOK.acento2, LOOK.pervinca, LOOK.acento] : LOOK.calido, color: o.calida === false ? LOOK.acento : LOOK.calido[0], p: o.p,
    detalles: [P.elipse(x, y, r * gx * 0.78, ry * 0.78)], brillo: o.brillo,
    encima: (g) => {
      if (gx < 0.35) return;
      g.save(); g.translate(x, y); g.scale(gx, 1);
      g.font = `300 ${r * 0.95}px "${LOOK.letra}"`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.shadowColor = 'rgba(80,30,90,0.5)'; g.shadowBlur = 12; g.fillText(o.simbolo ?? '€', 0, r * 0.04);
      g.restore();
    },
  });
}
/** Una casa de frente: cuerpo + tejado + puerta y ventana en línea. (x, yBase): el centro del suelo. o: { tinte, luz
 *  (true: la ventana encendida), p } */
export function casa(g, x, yb, an, o = {}) {
  const al = an * 0.62, x0 = x - an / 2, yt = yb - al, tej = an * 0.42;
  const cuerpo = P.rect(x0, yt, an, al, an * 0.04), tejado = P.poligono([[x0 - an * 0.08, yt + 4], [x, yt - tej], [x0 + an * 1.08, yt + 4]]);
  const pw = an * 0.2, ph = al * 0.55, vw = an * 0.22;
  silueta(g, [cuerpo, { c: tejado, luz: 0.08 }], {
    caja: [x0 - an * 0.1, yt - tej, an * 1.2, al + tej], tinte: o.tinte, p: o.p,
    detalles: [P.rect(x - pw / 2 - an * 0.18, yb - ph, pw, ph, 6), P.rect(x + an * 0.08, yt + al * 0.22, vw, vw, 6)],
    encima: (g) => { if (o.luz) { const cx = x + an * 0.08 + vw / 2, cy = yt + al * 0.22 + vw / 2; const d = g.createRadialGradient(cx, cy, 0, cx, cy, vw); d.addColorStop(0, rgba(LOOK.calido[2], 0.85)); d.addColorStop(1, rgba(LOOK.calido[1], 0)); g.fillStyle = d; g.fillRect(cx - vw, cy - vw, vw * 2, vw * 2); } },
  });
}
/** Un móvil de frente (o cualquier pantalla de mano). (x, y): el centro; al: su alto. o: { pantalla (fn(g, caja): lo
 *  que se ve en la pantalla, recortado), giro (grados), tinte, p }. Devuelve la caja de la pantalla. */
export function movil(g, x, y, al, o = {}) {
  const an = al * 0.49, x0 = x - an / 2, y0 = y - al / 2, m = an * 0.06;
  const caja = [x0 + m, y0 + m, an - 2 * m, al - 2 * m];
  g.save();
  if (o.giro) { g.translate(x, y); g.rotate((o.giro * Math.PI) / 180); g.translate(-x, -y); }
  silueta(g, [P.rect(x0, y0, an, al, an * 0.16), { c: P.rect(...caja, an * 0.11), luz: -0.32 }], {
    caja: [x0, y0, an, al], tinte: o.tinte, p: o.p,
    detalles: [P.capsula(x - an * 0.14, y0 + m + an * 0.04, an * 0.28, an * 0.07)],
    encima: (g) => {
      if (!o.pantalla) return;
      g.save(); g.clip(P.rect(...caja, an * 0.11)); o.pantalla(g, caja); g.restore();
    },
  });
  g.restore();
  return caja;
}
/** Una caja con volumen (cara de delante, de arriba y del lado), en vista oblicua. (x, y): el centro de la cara de
 *  delante. o: { fondo (profundidad, an × 0,45), lado (1: el lado a la derecha; -1, a la izquierda), tinte, solido,
 *  colores, detalles (más líneas), brillo (destello que cruza), p }. Sirve de base para cualquier cosa con volumen (un mueble, un aparato, un edificio). */
export function caja(g, x, y, an, al, o = {}) {
  const fo = o.fondo ?? an * 0.45, s = o.lado ?? 1, dx = fo * 0.62 * s, dy = -fo * 0.5;
  const x0 = x - an / 2, y0 = y - al / 2, x1 = x0 + an, y1 = y0 + al;
  const del = P.rect(x0, y0, an, al, 6);
  const arriba = P.poligono([[x0, y0], [x1, y0], [x1 + dx, y0 + dy], [x0 + dx, y0 + dy]]);
  const ld = s > 0 ? P.poligono([[x1, y0], [x1 + dx, y0 + dy], [x1 + dx, y1 + dy], [x1, y1]]) : P.poligono([[x0, y0], [x0 + dx, y0 + dy], [x0 + dx, y1 + dy], [x0, y1]]);
  const borde = s > 0 ? [[x1, y0], [x1, y1]] : [[x0, y0], [x0, y1]];
  silueta(g, [del, { c: arriba, luz: 0.14 }, { c: ld, luz: -0.18 }], {
    caja: [Math.min(x0, x0 + dx), y0 + dy, an + Math.abs(dx), al - dy], tinte: o.tinte, solido: o.solido, colores: o.colores, p: o.p, brillo: o.brillo,
    detalles: [P.poligono([[x0, y0], [x1, y0]], false), P.poligono(borde, false), ...(o.detalles || [])],
    encima: o.encima,
  });
}
