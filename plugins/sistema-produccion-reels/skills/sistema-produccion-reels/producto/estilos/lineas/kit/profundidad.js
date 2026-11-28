// La profundidad: lo que hace que la línea fina sobre negro no se quede plana, de icono. Un suelo que se pierde hacia
// el fondo y llena la mitad de abajo, un charco de luz debajo de lo que manda, esferas con volumen para lo que pesa, y
// motas desenfocadas por delante que se mueven más que el mundo (están más cerca de la cámara).
import { azar } from "#kit";
import { TINTA, c, escala } from "./tinta.js";
import { linea, pintar } from "./trazo.js";

const tr = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));

// ---------------------------------------------------------------- piso
// Un suelo visto un poco desde arriba, en el mundo 2D (con la vista puesta): la línea del suelo en y, de lado a lado de
// lo que se ve, y por debajo líneas tenues que se juntan hacia un punto de fuga y rayas que se aprietan hacia el fondo.
// Llena la parte de abajo de la pantalla (y 1100-1440) sin poner nada que distraiga.
//   fuga: x del punto de fuga (540); alto: lo alto que queda ese punto sobre la línea (900); hondo: hasta dónde baja (700)
//   n: líneas que se juntan (13); rayas: las de través (6); al (0,5); color (tenue); u: lo dibujado (sale del centro)
//   brillo: el velo de luz que cae sobre el suelo justo debajo de la línea (0,05)
export function piso(g, V, y, u = 1, o = {}) {
  const { fuga = V.x ?? 540, alto = 900, hondo = 700, n = 13, rayas = 6, al = 0.5, color = TINTA.tenue, brillo = 0.05 } = o;
  const z = V.zoom ?? 1, medio = 1300 / z, x0 = (V.x ?? 540) - medio, x1 = (V.x ?? 540) + medio, fy = y - alto;
  if (u <= 0) return;
  if (brillo > 0) {
    const gr = g.createLinearGradient(0, y, 0, y + hondo);
    gr.addColorStop(0, c(o.colorBrillo || TINTA.linea, brillo * u)); gr.addColorStop(1, c(o.colorBrillo || TINTA.linea, 0));
    g.save(); g.fillStyle = gr; g.fillRect(x0, y, x1 - x0, hondo); g.restore();
  }
  // la línea del suelo, del centro hacia los lados
  const cx = Math.max(x0, Math.min(x1, fuga));
  linea(g, cx, y, x1, y, u, { color, ancho: 1.6, al: al * 1.4, brillo: 0.5 });
  linea(g, cx, y, x0, y, u, { color, ancho: 1.6, al: al * 1.4, brillo: 0.5 });
  // las que se juntan: van del borde de abajo hacia el punto de fuga, y se cortan en la línea del suelo
  const abajo = y + hondo, sep = (2 * medio * 1.6) / (n - 1);
  for (let i = 0; i < n; i++) {
    const xb = fuga - medio * 1.6 + i * sep, f = (y - fy) / (abajo - fy), xs = fuga + (xb - fuga) * f;
    linea(g, xs, y, xb, abajo, tr(u, 0.2, 1), { color, ancho: 1.1, al: al * 0.7, brillo: 0 });
  }
  // las de través, cada vez más juntas hacia la línea del suelo
  for (let j = 1; j <= rayas; j++) {
    const q = Math.pow(j / (rayas + 1), 1.8), yy = y + q * hondo;
    linea(g, x0, yy, x1, yy, tr(u, 0.3 + j * 0.05, 1), { color, ancho: 1.1, al: al * 0.55 * (0.5 + q), brillo: 0 });
  }
}

// ---------------------------------------------------------------- reflejo
// Un charco de luz en el suelo, debajo de algo (x, y: el centro; w: lo ancho). Lo asienta y le da peso. al: 0,1-0,25.
export function reflejo(g, x, y, w, o = {}) {
  const { al = 0.16, color = TINTA.linea, aplasta = 0.22 } = o;
  if (al <= 0.004) return;
  g.save();
  g.globalCompositeOperation = "lighter";
  g.translate(x, y); g.scale(1, aplasta);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, w / 2);
  gr.addColorStop(0, c(color, al)); gr.addColorStop(0.5, c(color, al * 0.4)); gr.addColorStop(1, c(color, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w / 2, 0, 6.2832); g.fill();
  g.restore();
}

// ---------------------------------------------------------------- esfera
// Una esfera maciza con volumen (la luz arriba a la izquierda, el borde más oscuro) y su halo: lo que pesa, lo que
// manda, una persona en una red, un planeta, una gota. r: 40-120 px del mundo. Es el punto en grande: úsala para una o
// dos cosas por plano, no para todo. o: color, al, halo (0,8), anillo (0 a 1: un aro fino que la rodea).
export function esfera(g, x, y, r, o = {}) {
  const { color = TINTA.linea, al = 1, halo = 0.8, anillo = 0 } = o;
  if (al <= 0.004 || r <= 0) return;
  g.save();
  if (halo > 0) {
    g.globalCompositeOperation = "lighter";
    const h = g.createRadialGradient(x, y, r * 0.8, x, y, r * 2.6);
    h.addColorStop(0, c(color, 0.2 * al * halo)); h.addColorStop(1, c(color, 0));
    g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 2.6, 0, 6.2832); g.fill();
    g.globalCompositeOperation = "source-over";
  }
  const v = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r);
  const oscuro = color.split(",").map((n) => Math.round(+n * 0.62)).join(",");
  v.addColorStop(0, c("255,255,255", al)); v.addColorStop(0.45, c(color, al)); v.addColorStop(1, c(oscuro, al));
  g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
  g.restore();
  if (anillo > 0) { g.beginPath(); g.arc(x, y, r * 1.55, -Math.PI / 2, -Math.PI / 2 + 6.2832 * Math.min(1, anillo)); pintar(g, { color, al: al * 0.8, ancho: 1.6 }); }
}

// ---------------------------------------------------------------- motas
// Motas desenfocadas en primer plano: discos grandes, suaves y muy tenues que flotan despacio por delante de todo. Se
// dibujan pegadas a la pantalla (después de g.restore()) y, si les pasas la vista V, se mueven con ella más que el
// mundo (paralaje): así la cámara se nota y la imagen gana fondo. Nunca en la franja del subtítulo.
//   n (7), semilla, al (0,07), color (hueso), r: [min, max] (40-130), par: lo que se mueven con la vista (1,8)
export function motas(g, t, o = {}) {
  const { n = 7, semilla = 3, al = 0.07, color = TINTA.linea, r = [40, 130], par = 1.8, V = null } = o, az = azar(semilla);
  const dx = V ? -((V.x ?? 540) - 540) * (V.zoom ?? 1) * (par - 1) : 0, dy = V ? -((V.y ?? 960) - 960) * (V.zoom ?? 1) * (par - 1) : 0;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const R = r[0] + az() * (r[1] - r[0]), f = az() * 6.28, vx = (az() - 0.5) * 18, vy = -6 - az() * 14;
    const x = ((az() * 1280 + vx * t + Math.sin(t * 0.35 + f) * 24 + dx) % 1280 + 1280) % 1280 - 100;
    const y = ((az() * 1400 + vy * t + dy) % 1400 + 1400) % 1400 + 560 + R * 0.6;
    const k = al * (0.55 + 0.45 * Math.sin(t * 0.6 + f) ** 2);
    const gr = g.createRadialGradient(x, y, R * 0.15, x, y, R);
    gr.addColorStop(0, c(color, k)); gr.addColorStop(0.6, c(color, k * 0.55)); gr.addColorStop(1, c(color, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.fill();
  }
  g.restore();
}
