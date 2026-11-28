// luz.js: el material del look cosmos. Todo cuerpo es un relleno plano SIN contorno, iluminado desde la derecha y
// arriba: un lado de noche violeta (nunca negro) en la parte de abajo a la izquierda, un canto claro donde da la luz,
// un brillo blando arriba a la derecha y, si emite o es importante, un halo borroso de su color. Con cuerpo() cualquier
// silueta sale ya con el look; el resto de piezas del kit lo usan.
import { LOOK, P, rgba, tono, mezcla, limita } from './base.js';

/** Dibuja fn(g) recortado por el camino (para bandas, manchas, ventanas... dentro de un cuerpo). */
export function dentro(g, camino, fn) { g.save(); g.clip(camino); fn(g); g.restore(); }

const corre = (camino, dx, dy) => { const p = new Path2D(); p.addPath(camino, new DOMMatrix().translate(dx, dy)); return p; };
// Pinta, dentro del recorte que ya tiene g (el cuerpo), todo MENOS el cuerpo corrido (dx, dy). Se hace en un lienzo
// aparte para que una silueta de varias piezas que se pisan (P.junta) no salga a cuadros.
let aparte = null;
function resto(g, camino, dx, dy, color) {
  if (!aparte) { aparte = document.createElement('canvas'); aparte.width = 1080; aparte.height = 1920; }
  const a = aparte.getContext('2d'), m = g.getTransform();
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, 1080, 1920);
  a.fillStyle = color; a.fillRect(0, 0, 1080, 1920);
  a.setTransform(m); a.globalCompositeOperation = 'destination-out'; a.fillStyle = '#000'; a.fill(corre(camino, dx, dy));
  a.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(aparte, 0, 0); g.restore();
}

/** Pinta un cuerpo con el material del look.
 *  camino: un Path2D (P.*) · color: el relleno base ('#rrggbb').
 *  o: { tam: lo que mide la cosa en px (200 por defecto; da el tamaño de la sombra y del halo),
 *       noche: la fuerza del lado de noche (0 a 1; 0,6 por defecto; 0 en lo que es plano de verdad: una etiqueta),
 *       luz: cuánto se ve de cara a la luz (fracción de tam; LOOK.luz por defecto; más, más noche),
 *       canto: el canto claro donde da la luz (0 a 1; 0,5 por defecto), brillo: el reflejo blando (0 a 1; 0,7),
 *       halo: el resplandor de su color alrededor (0 a 1; 0 por defecto; 0,5 en lo que emite o en lo importante),
 *       haloColor, detalles: (g) => {} lo que va dentro (bandas, manchas, ventanas), que también recibe la sombra,
 *       alfa }. */
export function cuerpo(g, camino, color, o = {}) {
  const { tam = 200, noche = 0.6, luz = LOOK.luz, canto = 0.5, brillo = 0.7, halo = 0, alfa = 1 } = o;
  g.save(); g.globalAlpha *= alfa;
  if (halo > 0) {
    g.save();
    g.shadowColor = rgba(o.haloColor || color, limita(halo)); g.shadowBlur = tam * 0.4;
    g.fillStyle = rgba(o.haloColor || color, 0.55 * limita(halo)); g.fill(camino); g.fill(camino);
    g.restore();
  }
  g.fillStyle = color; g.fill(camino);
  g.save(); g.clip(camino);
  if (o.detalles) o.detalles(g);
  const d = tam * luz;
  // el canto claro: lo que queda del cuerpo si se corre un poco hacia la sombra
  if (canto > 0) resto(g, camino, -d * 0.28, d * 0.18, rgba(tono(color, 0.42), canto));
  // el lado de noche: lo que queda del cuerpo si se corre hacia la luz
  if (noche > 0) resto(g, camino, d * 0.86, -d * 0.52, rgba(LOOK.noche, 0.78 * limita(noche)));
  if (brillo > 0) {
    const b = g.getTransform();
    g.filter = `blur(${Math.max(1, tam * 0.03 * Math.hypot(b.a, b.b))}px)`;
    const bb = boxOf(o);
    g.fillStyle = `rgba(255,255,255,${0.16 * brillo})`;
    if (bb) g.fill(P.elipse(bb[0] + bb[2] * 0.7, bb[1] + bb[3] * 0.24, bb[2] * 0.14, bb[3] * 0.09, -0.5));
    g.filter = 'none';
  }
  g.restore(); g.restore();
}
const boxOf = (o) => o.caja || null;

/** Un resplandor redondo y borroso (detrás de lo importante, de una luz, de una pantalla). a: de 0 a 1. */
export function halo(g, x, y, r, color = LOOK.violeta, a = 0.5) {
  if (a <= 0 || r <= 0) return;
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, rgba(color, 0.55 * a)); l.addColorStop(0.45, rgba(color, 0.22 * a)); l.addColorStop(1, rgba(color, 0));
  g.fillStyle = l; g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
/** El destello de cuatro puntas de la fuente (curvas cuadráticas hacia el centro). s: el radio; a: la opacidad. */
export function destello(g, x, y, s, a = 0.8, color = LOOK.destello) {
  if (a <= 0 || s <= 0) return;
  const p = new Path2D();
  p.moveTo(x, y - s); p.quadraticCurveTo(x, y, x + s, y); p.quadraticCurveTo(x, y, x, y + s);
  p.quadraticCurveTo(x, y, x - s, y); p.quadraticCurveTo(x, y, x, y - s); p.closePath();
  g.save(); g.globalAlpha *= a; g.fillStyle = color; g.shadowColor = color; g.shadowBlur = s * 0.8; g.fill(p); g.restore();
}
/** La sombra de contacto: una elipse violeta borrosa bajo lo que se apoya (nunca negra). */
export function sombraSuelo(g, x, y, ancho, a = 0.55) {
  g.save(); g.filter = `blur(${Math.max(2, ancho * 0.05)}px)`;
  g.fillStyle = rgba(LOOK.noche, a); g.fill(P.elipse(x, y, ancho / 2, ancho * 0.09)); g.restore();
}
/** Un trazo que brilla (flechas, órbitas, caminos, rayos): línea redonda del color, con su resplandor.
 *  o: { grosor (8), brillo (px de resplandor, 18), u (0 a 1: lo dibujado), largo (lo que mide), alfa, discontinuo: [a, b] } */
export function trazoLuz(g, camino, color, o = {}) {
  const { grosor = 8, brillo = 18, alfa = 1 } = o;
  if (o.u != null && o.u <= 0) return;
  g.save(); g.globalAlpha *= alfa; g.lineCap = 'round'; g.lineJoin = 'round';
  if (o.discontinuo) g.setLineDash(o.discontinuo);
  else if (o.u != null && o.u < 1) g.setLineDash([(o.largo || 1000) * o.u, 1e5]);
  g.strokeStyle = color; g.lineWidth = grosor;
  if (brillo) { g.shadowColor = rgba(color, 0.9); g.shadowBlur = brillo; }
  g.stroke(camino);
  g.restore();
}
/** Una luz que sale de algo (un foco, una pantalla, una bombilla): un cono blando de su color. */
export function cono(g, x, y, ancho, alto, color = LOOK.amarillo, a = 0.35, giro = 0) {
  g.save(); g.translate(x, y); g.rotate(giro);
  const l = g.createLinearGradient(0, 0, 0, alto);
  l.addColorStop(0, rgba(color, a)); l.addColorStop(1, rgba(color, 0));
  g.fillStyle = l; g.fill(P.poligono([[-ancho * 0.12, 0], [ancho * 0.12, 0], [ancho / 2, alto], [-ancho / 2, alto]]));
  g.restore();
}
/** Pinta una cara plana de una caja (sin sombra propia; el tono lo pone quien llama). */
export const plano = (g, camino, color, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = color; g.fill(camino); g.restore(); };
