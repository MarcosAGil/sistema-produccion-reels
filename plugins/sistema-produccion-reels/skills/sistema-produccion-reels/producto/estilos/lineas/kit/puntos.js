// Los puntos: lo único macizo del estilo. Una persona, una idea, una unidad, el que salta. Y lo que sale de ellos:
// la onda que se abre cuando algo llega o se marca, y las chispas cuando algo revienta.
import { azar } from "#kit";
import { TINTA, c, escala } from "./tinta.js";
import { pintar } from "./trazo.js";

// Un punto macizo con su halo. r en px de pantalla (a zoom 1).
//   aplasta: 1 normal; < 1 aplastado (al caer), > 1 estirado (al saltar)
//   hueco: 0 macizo; 1 solo el contorno (lo que aún no está, lo que falta)
export function punto(g, x, y, r, o = {}) {
  const { color = TINTA.linea, al = 1, aplasta = 1, hueco = 0, halo = 1 } = o;
  if (al <= 0.004 || r <= 0) return;
  const E = escala(), R = r / E, sx = 1 / Math.sqrt(aplasta), sy = aplasta / Math.sqrt(aplasta);
  g.save();
  g.translate(x, y + R * (1 - sy));
  if (halo > 0) {
    g.globalCompositeOperation = "lighter";
    const h = g.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 3.2);
    h.addColorStop(0, c(color, 0.22 * al * halo)); h.addColorStop(1, c(color, 0));
    g.fillStyle = h; g.beginPath(); g.arc(0, 0, R * 3.2, 0, 6.2832); g.fill();
    g.globalCompositeOperation = "source-over";
  }
  g.scale(sx, sy);
  if (hueco < 1) {
    // un poco de volumen: más claro arriba a la izquierda
    const v = g.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R);
    v.addColorStop(0, c("255,255,255", al)); v.addColorStop(1, c(color, al * (1 - hueco)));
    g.fillStyle = v; g.beginPath(); g.arc(0, 0, R, 0, 6.2832); g.fill();
  }
  if (hueco > 0) { g.beginPath(); g.arc(0, 0, R, 0, 6.2832); pintar(g, { color, al: al * hueco, ancho: 2.2, brillo: 0.6 }); }
  g.restore();
}

// Una onda que sale de (x, y): un aro fino que se abre y se apaga. u de 0 a 1 (lo que lleva); R: hasta dónde llega.
export function onda(g, x, y, u, R = 220, o = {}) {
  if (u <= 0 || u >= 1) return;
  const E = escala(), e = 1 - Math.pow(1 - u, 3);
  g.beginPath(); g.arc(x, y, (o.r0 || 20) / E + (R / E) * e, 0, 6.2832);
  pintar(g, { ancho: 2.2 * (1 - u) + 0.6, al: (o.al ?? 0.9) * (1 - u), color: o.color, brillo: 1.2 });
}

// Chispas: trazos cortos que salen de (x, y) en todas direcciones y se apagan. u de 0 a 1; R: hasta dónde llegan.
export function chispas(g, x, y, u, o = {}) {
  if (u <= 0 || u >= 1) return;
  const { n = 14, R = 260, semilla = 1, color, al = 1 } = o, az = azar(semilla), E = escala(), e = 1 - Math.pow(1 - u, 2.4);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + (az() - 0.5) * 0.5, d = (0.55 + az() * 0.45) * R / E, largo = (18 + az() * 30) * (1 - u) / E;
    const r1 = d * e, r0 = Math.max(0, r1 - largo);
    g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    pintar(g, { ancho: 2, al: al * (1 - u * u), color, brillo: 1.4 });
  }
}

// El salto de un punto de a a b, con u de 0 a 1: { x, y, aplasta } (sube en parábola, se aplasta al despegar y al caer).
export function salto(a, b, u, alto = 140) {
  const s = Math.max(0, Math.min(1, u));
  const x = a[0] + (b[0] - a[0]) * s, y = a[1] + (b[1] - a[1]) * s - alto * 4 * s * (1 - s);
  const golpe = (q) => Math.exp(-Math.pow(q / 0.06, 2));
  const aplasta = 1 - 0.28 * golpe(s) - 0.3 * golpe(1 - s) + 0.16 * Math.sin(Math.PI * s) * (s > 0 && s < 1 ? 1 : 0);
  return { x, y, aplasta };
}
