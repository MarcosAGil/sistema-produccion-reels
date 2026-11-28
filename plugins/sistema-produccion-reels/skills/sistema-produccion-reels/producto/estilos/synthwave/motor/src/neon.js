// neon.js: los materiales del look. Todo lo que se dibuja en synthwave es una de estas tres cosas:
//   neón      un tubo de luz: resplandor ancho (30 px) + resplandor apretado (7 px) + núcleo casi blanco
//   cristal   un cuerpo oscuro violeta, casi negro, que deja ver el neón de su borde
//   cromo     el metal de los 80: cielo azul arriba, una raya blanca de horizonte, y abajo ciruela, naranja y crema
// y silueta() junta varias formas en una sola cosa con un único contorno de neón (una persona, una taza, un coche).
import { LOOK, rgba, mezcla, limita, degradado, lerp } from './base.js';

const zoomDe = (g) => { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; };

/** Un tubo de neón por un camino.
 *  o: { color, grosor (px de pantalla), encendido (0 a 1: lo que brilla; 0 = el tubo apagado, de cristal), alfa,
 *       u (0 a 1: lo dibujado), largo (lo que mide el camino, para u), halo (px del resplandor ancho), fijo (el grosor no
 *       cambia con el zoom: true) } */
export function neon(g, camino, o = {}) {
  const color = o.color || LOOK.magenta, alfa = o.alfa ?? 1, enc = limita(o.encendido ?? 1);
  if (alfa <= 0 || (o.u != null && o.u <= 0)) return;
  const z = o.fijo === false ? 1 : zoomDe(g), w = (o.grosor ?? LOOK.linea) / z, halo = o.halo ?? LOOK.halo;
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (o.u != null && o.u < 1) g.setLineDash([(o.largo || 1000) * o.u, 1e5]);
  // el tubo apagado: cristal rosado (se ve antes de encender, como en un letrero de verdad)
  if (enc < 1) { g.strokeStyle = rgba(mezcla('#5a2f52', color, 0.25), 0.55 * alfa * (1 - enc)); g.lineWidth = w; g.stroke(camino); }
  if (enc > 0) {
    g.globalCompositeOperation = 'lighter';
    g.shadowColor = rgba(color, 0.85 * alfa * enc); g.shadowBlur = halo;
    g.strokeStyle = rgba(color, 0.42 * alfa * enc); g.lineWidth = w * 1.9; g.stroke(camino);
    g.shadowColor = rgba(color, alfa * enc); g.shadowBlur = LOOK.halo2;
    g.strokeStyle = rgba(color, alfa * enc); g.lineWidth = w; g.stroke(camino);
    g.shadowBlur = 0;
    g.strokeStyle = rgba(mezcla(color, '#ffffff', 0.72), alfa * enc); g.lineWidth = w * 0.4; g.stroke(camino);
  }
  g.restore();
}

/** Un punto de luz (el extremo de un tubo que se dibuja, una estrella, un faro): núcleo blanco y halo de color. */
export function luz(g, x, y, r, color = LOOK.magenta, a = 1) {
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, `rgba(255,255,255,${limita(a)})`); d.addColorStop(0.18, rgba(mezcla(color, '#ffffff', 0.5), 0.9 * a));
  d.addColorStop(0.5, rgba(color, 0.25 * a)); d.addColorStop(1, rgba(color, 0));
  g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.restore();
}

/** El destello de estrella de cuatro puntas que barre el cromo (la fuente lo pasa por el título al caer). */
export function destello(g, x, y, r, a = 1, giro = 0) {
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(giro);
  const c = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.45);
  c.addColorStop(0, `rgba(255,255,255,${a})`); c.addColorStop(0.3, `rgba(255,200,240,${a * 0.5})`); c.addColorStop(1, 'rgba(255,80,200,0)');
  g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * 0.45, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    const l = g.createLinearGradient(0, 0, r, 0); l.addColorStop(0, `rgba(255,255,255,${a})`); l.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = l; g.beginPath(); g.moveTo(0, -r * 0.05); g.lineTo(r, 0); g.lineTo(0, r * 0.05); g.closePath(); g.fill();
  }
  g.restore();
}

// ============ RELLENOS ============
/** El cristal: un cuerpo oscuro violeta con un poco del color de su neón arriba (de y0 a y1, en coordenadas de g). */
export function cristal(g, y0, y1, color = LOOK.magenta, k = 1) {
  return degradado(g, 0, y0, 0, y1, [[0, mezcla('#1a0838', color, 0.22 * k)], [0.55, '#0d0322'], [1, mezcla('#0a0118', color, 0.08 * k)]]);
}
/** El cromo de los 80 (la cara del título de la fuente), de y0 a y1. variante 'cara' (el cromo entero) o 'tapa' (lo que
 *  mira arriba: solo la parte del cielo, azul a blanco). */
export function cromo(g, y0, y1, variante = 'cara') {
  if (variante === 'tapa') return degradado(g, 0, y0, 0, y1, [[0, '#1d4fae'], [0.55, '#8fd2ff'], [1, '#f2fbff']]);
  return degradado(g, 0, y0, 0, y1, LOOK.cromo);
}
/** El canto del cromo (el borde brillante, para trazos de cromo), de y0 a y1. */
export const canto = (g, y0, y1) => degradado(g, 0, y0, 0, y1, LOOK.canto);

/** Un camino relleno con el material del look y su contorno de neón (una forma sola).
 *  o: { material: 'cristal' | 'cromo' | 'neon' (solo el tubo) | un color o degradado, color (el del neón), y0, y1 (para el
 *       degradado: el alto de la forma), grosor, encendido, alfa, u, largo } */
export function forma(g, camino, o = {}) {
  silueta(g, [camino], o);
}

/** Varias formas como UNA sola cosa: se pinta su contorno de neón por fuera y el relleno encima, así las líneas de dentro
 *  desaparecen y queda un único tubo alrededor (la manera del look de dibujar algo nuevo con formas base).
 *  partes: [Path2D]. o: como forma(), y detalles: [Path2D] (líneas de dentro en neón fino: un ojo, una costura, un reflejo). */
export function silueta(g, partes, o = {}) {
  const color = o.color || LOOK.magenta, mat = o.material ?? 'cristal', alfa = o.alfa ?? 1, enc = limita(o.encendido ?? 1);
  if (alfa <= 0) return;
  const z = o.fijo === false ? 1 : zoomDe(g), w = (o.grosor ?? LOOK.linea) / z, halo = o.halo ?? LOOK.halo;
  const todo = new Path2D(); for (const p of partes) todo.addPath(p);
  const y0 = o.y0 ?? 0, y1 = o.y1 ?? 1920;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.globalAlpha *= alfa;
  // 1. el contorno: se pinta al doble de ancho y el relleno tapa la mitad de dentro
  if (mat !== 'neon') {
    if (enc < 1) { g.strokeStyle = rgba('#5a2f52', 0.6 * (1 - enc)); g.lineWidth = w * 2; g.stroke(todo); }
    if (enc > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.shadowColor = rgba(color, 0.85 * enc); g.shadowBlur = halo; g.strokeStyle = rgba(color, 0.42 * enc); g.lineWidth = w * 3.6; g.stroke(todo);
      g.shadowColor = rgba(color, enc); g.shadowBlur = LOOK.halo2; g.strokeStyle = rgba(color, enc); g.lineWidth = w * 2; g.stroke(todo);
      g.shadowBlur = 0; g.strokeStyle = rgba(mezcla(color, '#ffffff', 0.72), enc); g.lineWidth = w * 0.9; g.stroke(todo);
      g.restore();
    }
    // 2. el relleno, parte a parte (así se unen aunque se crucen)
    const relleno = mat === 'cristal' ? cristal(g, y0, y1, color) : mat === 'cromo' ? cromo(g, y0, y1) : mat;
    g.fillStyle = relleno;
    for (const p of partes) g.fill(p);
    if (mat === 'cromo' && partes.length === 1) {   // el cromo lleva su contorno oscuro fino por dentro del neón, como el título de la fuente
      g.save(); g.clip(todo); g.strokeStyle = rgba(LOOK.oscuro, 0.9); g.lineWidth = w * 0.9; g.stroke(todo); g.restore();
    }
  } else neon(g, todo, { color, grosor: w * z, encendido: enc, u: o.u, largo: o.largo, halo });
  // 3. los detalles, en neón fino
  for (const d of o.detalles || []) neon(g, d, { color: o.colorDetalle || color, grosor: (o.grosor ?? LOOK.linea) * 0.55, encendido: enc, halo: halo * 0.6 });
  g.restore();
}

/** Un reflejo de luz en un cuerpo de cristal o de cromo: una banda diagonal clara que lo cruza (k de 0 a 1 la mueve). */
export function reflejo(g, camino, x0, y0, x1, y1, k = 0.3, a = 0.35) {
  g.save(); g.clip(camino); g.globalCompositeOperation = 'lighter';
  const cx = lerp(x0, x1, k), cy = lerp(y0, y1, k), d = Math.hypot(x1 - x0, y1 - y0) * 0.12;
  const l = g.createLinearGradient(cx - d, cy - d, cx + d, cy + d);
  l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.5, `rgba(255,255,255,${a})`); l.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = l; g.fillRect(Math.min(x0, x1) - d * 4, Math.min(y0, y1) - d * 4, Math.abs(x1 - x0) + d * 8, Math.abs(y1 - y0) + d * 8);
  g.restore();
}
