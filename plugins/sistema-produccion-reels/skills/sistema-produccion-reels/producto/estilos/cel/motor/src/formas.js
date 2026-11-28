// formas.js: las formas base, como listas de puntos (cerradas, densas) que se pintan con pinta() de tinta.js.
// Con ellas se construye cualquier cosa nueva: una persona, un objeto, una pantalla. Todas en coordenadas del mundo
// (1080 × 1920 si no hay cámara).
//
//   P.circulo(x, y, r)            P.elipse(x, y, rx, ry, giro)     P.rect(x, y, w, h, radio)
//   P.poligono([[x,y],...])       P.curva([[x,y],...])  (cerrada y suave; [x, y, 1] = esquina viva)
//   P.gota(x, y, r)               P.estrella(x, y, puntas, rFuera, rDentro, giro)   P.alubia(x, y, w, h, giro)
//   P.cuarto(x, y, w, h, o)       una caja vista en tres cuartos: { frente, tapa, lado } (tres caras para pintar)
//   mueve(pts, { x, y, giro, sx, sy, cx, cy })   escala y gira alrededor de (cx, cy) y desplaza
//   estira(pts, dx, dy, k)        el «smear»: alarga la forma en la dirección (dx, dy) un factor k (1,5 a 3, un dibujo)
import { TAU, lerp } from './base.js';
import { spline, remuestrea, limites } from './tinta.js';

export const P = {
  circulo: (x, y, r, n = 0) => P.elipse(x, y, r, r, 0, n),
  elipse: (x, y, rx, ry, giro = 0, n = 0) => {
    n = n || Math.max(14, Math.round((TAU * Math.max(rx, ry)) / 5));
    const c = Math.cos(giro), s = Math.sin(giro), out = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU - Math.PI / 2, px = rx * Math.cos(a), py = ry * Math.sin(a); out.push([x + px * c - py * s, y + px * s + py * c]); }
    return out;
  },
  rect: (x, y, w, h, radio = 14) => {
    const r = Math.max(0, Math.min(radio, Math.abs(w) / 2, Math.abs(h) / 2)), out = [];
    const esq = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const [cx, cy, a0] of esq) {
      const m = r > 1 ? 6 : 1;
      for (let k = 0; k <= m; k++) { const a = a0 + (k / m) * (Math.PI / 2); out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    }
    return remuestrea(out, 4, true);
  },
  poligono: (pts) => remuestrea(pts.map((p) => [p[0], p[1]]), 4, true),
  curva: (pts) => spline(pts, true, 4),
  gota: (x, y, r) => P.curva([[x, y - r * 1.7, 1], [x + r * 0.75, y - r * 0.35], [x + r, y + r * 0.25], [x, y + r], [x - r, y + r * 0.25], [x - r * 0.75, y - r * 0.35]]),
  estrella: (x, y, puntas = 5, rf = 100, rd = 45, giro = 0) => {
    const v = [];
    for (let i = 0; i < puntas * 2; i++) { const a = giro - Math.PI / 2 + (i * Math.PI) / puntas, r = i % 2 ? rd : rf; v.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    return P.poligono(v);
  },
  /** Una alubia: la forma blanda de un cuerpo, una nube pequeña o una hoja. */
  alubia: (x, y, w, h, giro = 0) => mueve(P.curva([[0, -h / 2], [w * 0.42, -h * 0.38], [w / 2, h * 0.1], [w * 0.3, h / 2], [-w * 0.3, h / 2], [-w / 2, h * 0.1], [-w * 0.42, -h * 0.38]]), { x, y, giro }),
  /** Una caja en tres cuartos: el frente (rectángulo), la tapa y el lado derecho, con fondo f (de 0 a 1 de w). */
  cuarto: (x, y, w, h, o = {}) => {
    const f = (o.fondo ?? 0.3) * w, dx = f * 0.75, dy = -f * 0.55;
    return {
      frente: P.poligono([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]),
      tapa: P.poligono([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]]),
      lado: P.poligono([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]]),
      dx, dy,
    };
  },
};

/** Escala (sx, sy) y gira (giro) alrededor de (cx, cy) (por defecto el origen) y luego desplaza (x, y). */
export function mueve(pts, o = {}) {
  const { x = 0, y = 0, giro = 0, sx = 1, sy = 1, cx = 0, cy = 0 } = o, c = Math.cos(giro), s = Math.sin(giro);
  return pts.map((p) => { const px = (p[0] - cx) * sx, py = (p[1] - cy) * sy; return [cx + x + px * c - py * s, cy + y + px * s + py * c, p[2]]; });
}
/** El smear de la animación a mano: un solo dibujo en el que la forma se alarga (k = 1,5 a 3) hacia donde va. La
 *  parte de delante queda en su sitio y la de atrás se estira hacia atrás. */
export function estira(pts, dx, dy, k = 2) {
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, b = limites(pts);
  let maxd = -Infinity; for (const p of pts) maxd = Math.max(maxd, (p[0] - b.cx) * ux + (p[1] - b.cy) * uy);
  return pts.map((p) => { const d = (p[0] - b.cx) * ux + (p[1] - b.cy) * uy, e = (maxd - d) * (k - 1); return [p[0] - ux * e, p[1] - uy * e]; });
}
/** Mezcla dos formas con el mismo número de puntos (k de 0 a 1). */
export function funde(a, b, k) { return a.map((p, i) => [lerp(p[0], b[i % b.length][0], k), lerp(p[1], b[i % b.length][1], k)]); }
export { limites };
