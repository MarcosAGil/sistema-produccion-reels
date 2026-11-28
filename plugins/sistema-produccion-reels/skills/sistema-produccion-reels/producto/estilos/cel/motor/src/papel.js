// papel.js: el fondo del look. Papel crema de animación con su diente, manchas de acuarela redondas detrás de lo
// importante, y el pase final del diente del papel multiplicado encima de todo (cada dibujo es una hoja nueva: el
// diente se mueve con el hervor).
//
//   fondo(o)                      el papel (o: color, mota, vineta)
//   mancha(x, y, r, o)            una mancha de acuarela redonda (o: color, semilla, alfa, ry, borde)
//   suelo(y, x0, x1, o)           una línea de suelo a tinta con su sombra en hachuras (opcional)
//   diente()                      el grano del papel multiplicado encima (lo llama main.js al final de cada fotograma)
import { S, LOOK, PAL, W, H, TAU, azar, ruido, rgba, mezcla } from './base.js';
import { trazo, camino, sombraSuelo } from './tinta.js';

let TEX = null;
function texturas() {
  if (TEX) return TEX;
  const N = 512, mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  // el diente: casi blanco, más oscuro en los valles de la fibra (para multiplicar)
  const d = mk(), gd = d.getContext('2d'), im = gd.createImageData(N, N), r = azar(77);
  const val = (x, y, f, z) => ruido((x / N) * f, (y / N) * f, z);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    // ruido que se repite en el borde: mezcla de las cuatro esquinas del toro
    const u = x / N, v = y / N, oct = (f, z) => {
      const a = val(x, y, f, z), b = val(x - N, y, f, z), c = val(x, y - N, f, z), e = val(x - N, y - N, f, z);
      return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + e * u * v;
    };
    const n = 0.55 * oct(64, 1) + 0.3 * oct(140, 2) + 0.15 * (r() * 2 - 1);
    const fibra = Math.max(0, -n);   // los valles
    const l = 1 - LOOK.diente * Math.min(1, fibra * 1.9) - (r() < 0.0015 ? 0.18 : 0);   // y alguna mota suelta
    const i = 4 * (y * N + x), c = Math.round(255 * l);
    im.data[i] = c; im.data[i + 1] = Math.round(c * 0.995); im.data[i + 2] = Math.round(c * 0.985); im.data[i + 3] = 255;
  }
  gd.putImageData(im, 0, 0);
  TEX = { diente: d };
  return TEX;
}

/** El papel crema, con manchas grandes muy suaves (la hoja no es igual en todas partes) y los bordes en sombra. */
export function fondo(o = {}) {
  const g = S.g, color = o.color || PAL.papel;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = color; g.fillRect(0, 0, W, H);
  const r = azar(o.semilla ?? 5), mota = o.mota ?? 0.05;
  for (let i = 0; i < 9; i++) {
    const x = r() * W, y = r() * H, rr = 300 + r() * 500, claro = r() < 0.5;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, claro ? `rgba(255,250,235,${mota})` : `rgba(150,120,80,${mota * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  const v = o.vineta ?? 0.1;
  if (v > 0) {
    const gr = g.createRadialGradient(W / 2, H / 2, 650, W / 2, H / 2, 1250);
    gr.addColorStop(0, 'rgba(120,90,50,0)'); gr.addColorStop(1, `rgba(120,90,50,${v})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  g.restore();
}

/** Una mancha de acuarela redonda: borde irregular que no hierve (está pintada en el fondo), un halo más pálido
 *  alrededor, el pigmento que se acumula en el borde y el centro algo más claro.
 *  o: color (PAL.acuarela), semilla, alfa (0,6), ry (alto distinto del ancho), borde (cuánto se oscurece el borde) */
export function mancha(x, y, r, o = {}) {
  const g = S.g, color = o.color || PAL.acuarela, sem = o.semilla ?? 3, ry = o.ry ?? r, alfa = o.alfa ?? 0.62;
  if (r <= 2) return;
  const forma = (k, z) => {
    const n = 90, out = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, w = 1 + 0.07 * ruido(Math.cos(a) * 1.3, Math.sin(a) * 1.3, sem + z) + 0.025 * ruido(Math.cos(a) * 4, Math.sin(a) * 4, sem + z + 9);
      out.push([x + Math.cos(a) * r * k * w, y + Math.sin(a) * ry * k * w]);
    }
    return out;
  };
  g.save();
  g.globalAlpha *= alfa * 0.35; g.fillStyle = color; g.beginPath(); camino(g, forma(1.1, 4)); g.fill();
  g.restore();
  g.save();
  const f = forma(1, 0);
  g.globalAlpha *= alfa; g.beginPath(); camino(g, f);
  const gr = g.createRadialGradient(x - r * 0.2, y - ry * 0.25, 0, x, y, Math.max(r, ry));
  gr.addColorStop(0, mezcla(color, '#fff8e8', 0.28)); gr.addColorStop(0.75, color); gr.addColorStop(1, mezcla(color, '#b07a20', 0.12));
  g.fillStyle = gr; g.fill();
  // el borde: el pigmento se acumula al secarse
  g.clip();
  g.filter = 'blur(4px)'; g.strokeStyle = rgba(mezcla(color, '#a0661a', 0.35), (o.borde ?? 0.5)); g.lineWidth = 12;
  g.beginPath(); camino(g, f); g.stroke(); g.filter = 'none';
  g.restore();
}

/** Una línea de suelo a tinta, de x0 a x1 a la altura y, con hachuras debajo si o.sombra. */
export function suelo(y, x0 = 40, x1 = 1040, o = {}) {
  trazo([[x0, y + 3], [(x0 + x1) / 2, y - 2], [x1, y + 2]], { grosor: o.grosor ?? 6, semilla: o.semilla ?? 41 });
  if (o.sombra) sombraSuelo(o.sx ?? (x0 + x1) / 2, y + 12, o.ancho ?? (x1 - x0) * 0.5, { semilla: 42 });
}

/** El diente del papel multiplicado encima de todo. Cambia de sitio con cada dibujo del ciclo (cada cel es una hoja). */
export function diente() {
  const g = S.g, t = texturas();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  const ox = (S.h * 173) % 512, oy = (S.h * 311) % 512;
  g.fillStyle = g.createPattern(t.diente, 'repeat');
  g.translate(-ox, -oy); g.fillRect(0, 0, W + 512, H + 512);
  g.restore();
}
