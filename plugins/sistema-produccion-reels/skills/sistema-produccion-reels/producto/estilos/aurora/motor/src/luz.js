// luz.js: el fondo del look aurora y su acabado.
//   aurora(g, t, o)   la base índigo casi negra con 7 manchas de luz desenfocadas que derivan despacio y se mezclan
//                     (mesh gradient), con valles más oscuros entre ellas, cortinas de seda muy suaves y motas de luz
//   halo(g, ...)      un charco de luz suelto (detrás de lo importante)
//   motas(g, t, o)    puntos de luz que flotan (los pone aurora; sueltos, para encima de una tarjeta)
//   acabado(g, t)     grano y viñeta: lo pone main.js encima de TODO plano (un plano no lo llama)
//
// La aurora adapta a canvas 2D el sombreador FS_AURORA de mg-styles-15 (demo 12, MIT, LICENCIA-mg-styles-15.txt):
// cada mancha es una gaussiana elíptica girada; el color es la media de las manchas pesada por su luz, mezclada con la
// base según la cobertura pow(1 - exp(-1,5·w), 1,3), más un 7 % de luz sumada, y donde se solapan se calienta (×1,22).
// Se calcula en una rejilla de 180 × 320 (un punto cada 6 px) y se amplía: las manchas ya son borrosas.
import { LOOK, ANCHO, ALTO, TAU, azar, al, ruido, aRgb, rgba, limita, lienzo, lerp } from './base.js';

// Las paletas: siempre tonos vecinos (la fuente: «撞色会脏», los colores que chocan ensucian).
//   aurora  violeta, magenta, cian y azules (la de la fuente)
//   fria    sin magenta: violeta, azules y cian (para lo técnico, lo tranquilo, el agua, el frío)
//   calida  magenta, rosa y melocotón sobre violeta (la rampa cálida de la lente: para lo humano, lo cálido, la tarde)
//   noche   casi apagada: la base y dos manchas tenues (para que mande una cosa, o un final)
export const PALETAS = {
  aurora: { base: LOOK.fondo, c: [LOOK.violeta, LOOK.magenta, LOOK.cian, LOOK.azul, LOOK.indigo, LOOK.pervinca, LOOK.azul2], i: [1.15, 0.9, 1.0, 0.95, 0.32, 0.45, 0.55] },
  fria: { base: '#030414', c: [LOOK.violeta, '#4f6dff', LOOK.cian, LOOK.azul, LOOK.indigo, '#7fb8ff', LOOK.azul2], i: [1.0, 0.8, 1.1, 1.0, 0.32, 0.5, 0.6] },
  calida: { base: '#080312', c: [LOOK.violeta, '#e07bd8', '#ff9fb8', LOOK.magenta, '#3a1f8f', '#ffc2a0', '#6a3fd8'], i: [1.0, 1.0, 0.75, 0.9, 0.32, 0.4, 0.55] },
  noche: { base: '#030210', c: [LOOK.violeta, LOOK.magenta, LOOK.cian, LOOK.azul, LOOK.indigo, LOOK.pervinca, LOOK.azul2], i: [0.55, 0.25, 0.4, 0.5, 0.25, 0.2, 0.3] },
};
// dónde está cada mancha (en un vertical 1080 × 1920), sus radios, su giro y lo que tarda su vuelta (20-40 s)
const SITIOS = [
  { x: 300, y: 560, rx: 540, ry: 400, ang: 18, per: 30, f: 0.05 },
  { x: 880, y: 260, rx: 440, ry: 300, ang: -28, per: 34, f: 0.6 },
  { x: 820, y: 1480, rx: 420, ry: 340, ang: 32, per: 26, f: 0.12 },
  { x: 250, y: 1200, rx: 560, ry: 330, ang: -8, per: 36, f: 0.5 },
  { x: 560, y: 960, rx: 640, ry: 560, ang: 0, per: 40, f: 0.3 },
  { x: 640, y: 820, rx: 300, ry: 230, ang: 10, per: 24, f: 0.1 },
  { x: 520, y: 1900, rx: 520, ry: 280, ang: -6, per: 32, f: 0.2 },
];
// la vuelta de una mancha: un lazo suave por 4 puntos alrededor de su sitio (Catmull-Rom → Bézier, como la fuente)
function lazo(s, k, t, sem) {
  const R = 150 + 60 * al(k * 7 + sem, 0, 1), a0 = al(k * 13 + sem, 0, TAU);
  const pts = [0, 1, 2, 3].map((j) => [s.x + Math.cos(a0 + j * TAU / 4) * R * (0.7 + 0.3 * al(k * 31 + j + sem)), s.y + Math.sin(a0 + j * TAU / 4) * R * 0.8]);
  const u = (((t / s.per + s.f + sem * 0.137) % 1) + 1) % 1 * 4, i = Math.floor(u), q = u - i, n = 4;
  const p0 = pts[(i + 3) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
  const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], r = 1 - q;
  return [0, 1].map((e) => r * r * r * p1[e] + 3 * r * r * q * c1[e] + 3 * r * q * q * c2[e] + q * q * q * p2[e]);
}

const W = 180, H = 320, PASO = ANCHO / W;
/** El fondo del look. o: {
 *    paleta   'aurora' (por defecto), 'fria', 'calida', 'noche', o una tuya { base, c: [7 colores], i: [7 luces] }
 *    semilla  cambia dónde están las manchas y su vuelta (cada plano de un vídeo, una distinta: no se repiten)
 *    foco     { x, y, r, i, color }: una mancha más, detrás de lo importante (la luz va a la cosa)
 *    luz      la ganancia de toda la luz (1; 1,3 en el momento fuerte; 0,6 para apagar)
 *    ola      { x, y, t0, vel }: una onda lenta de luz que sale de un punto en t0 (el momento fuerte)
 *    motas    cuántas motas de luz (10 por defecto; 0, sin)
 *    deriva   { x, y }: desplaza todo el campo (parallax de la cámara: la luz se mueve un 35 % de lo que se mueve
 *             la cámara, como en la fuente)
 *  } */
export function aurora(g, t, o = {}) {
  const pal = typeof o.paleta === 'object' ? o.paleta : PALETAS[o.paleta || 'aurora'];
  const sem = o.semilla || 0, espejo = sem % 2 === 1, dx = o.deriva?.x || 0, dy = o.deriva?.y || 0;
  const B = SITIOS.map((s, k) => {
    let [x, y] = lazo(s, k, t, sem);
    if (sem) { y += al(sem * 3 + k, -160, 160); }
    if (espejo) x = ANCHO - x;
    const ang = ((espejo ? -s.ang : s.ang) * Math.PI) / 180 + 0.08 * Math.sin(t * 0.3 + k);
    return { x: x - dx * 0.35, y: y - dy * 0.35, rx: s.rx, ry: s.ry, ca: Math.cos(ang), sa: Math.sin(ang), i: pal.i[k], c: aRgb(pal.c[k]) };
  });
  if (o.foco) {
    const f = o.foco;
    B.push({ x: f.x, y: f.y, rx: f.r || 380, ry: (f.r || 380) * 0.8, ca: 1, sa: 0, i: f.i ?? 0.7, c: aRgb(f.color || LOOK.pervinca) });
  }
  const base = aRgb(pal.base).map((v) => v / 255), gain = o.luz ?? 1;
  const ola = o.ola && t >= o.ola.t0 ? { x: o.ola.x, y: o.ola.y, r: (t - o.ola.t0) * (o.ola.vel || 520), a: Math.max(0, 1 - (t - o.ola.t0) / 2.6) } : null;
  const [cv, c] = lienzo('aurora', W, H), im = c.createImageData(W, H), d = im.data;
  const n = B.length, bx = B.map((b) => b.x), by = B.map((b) => b.y), irx = B.map((b) => 1 / b.rx), iry = B.map((b) => 1 / b.ry);
  const T1 = t * 0.035, T2 = t * 0.06, T3 = t * 0.05;
  let k = 0;
  for (let j = 0; j < H; j++) {
    const py = j * PASO + PASO / 2;
    for (let i = 0; i < W; i++, k += 4) {
      const px = i * PASO + PASO / 2, qx = px / 1080, qy = py / 1080;
      // el campo se tuerce con ruido lento (uWarp = 150 px)
      const wx = ruido(qx * 0.9, qy * 0.9, T1), wy = ruido(qx * 0.9 + 5.2, qy * 0.9 + 1.3, T1 + 11);
      let x = px + wx * 150 + ruido(qx * 2.1 + 3.1, qy * 2.1, T2) * 45, y = py + wy * 150 + ruido(qx * 2.1 + 8.4, qy * 2.1, T2 + 4) * 45;
      let ring = 0;
      if (ola) {
        const ex = px - ola.x, ey = py - ola.y, rl = Math.hypot(ex, ey) || 1;
        ring = Math.exp(-(((rl - ola.r) / 170) ** 2)) * ola.a;
        x += (ex / rl) * ring * 46; y += (ey / rl) * ring * 46;
      }
      let ar = 0, ag = 0, ab = 0, ws = 0;
      for (let m = 0; m < n; m++) {
        const b = B[m], ux = x - bx[m], uy = y - by[m];
        const rx = (b.ca * ux + b.sa * uy) * irx[m], ry = (-b.sa * ux + b.ca * uy) * iry[m];
        const w = Math.exp(-(rx * rx + ry * ry)) * b.i;
        ar += b.c[0] * w; ag += b.c[1] * w; ab += b.c[2] * w; ws += w;
      }
      const iw = 1 / Math.max(ws, 1e-4) / 255;
      const cov = Math.pow(1 - Math.exp(-ws * 1.5), 1.3);
      let r = lerp(base[0], ar * iw, cov) + (ar / 255) * 0.07, gg = lerp(base[1], ag * iw, cov) + (ag / 255) * 0.07, bb = lerp(base[2], ab * iw, cov) + (ab / 255) * 0.07;
      // donde se solapan las manchas la luz se calienta, no se ensucia
      const core = limita((ws - 0.75) / 1.35), cs = core * core * (3 - 2 * core) * 0.55;
      r = lerp(r, r * 1.22 + 0.035, cs); gg = lerp(gg, gg * 1.22 + 0.03, cs); bb = lerp(bb, bb * 1.22 + 0.07, cs);
      // cortinas de seda verticales, muy suaves
      const silk = 1 + ruido(px / 260 + wx * 0.8, py / 1400, T3) * 0.05 * cov;
      const gk = gain * (1 + ring * 0.2) * silk;
      r = r * gk + 0.5 * ring * 0.045 * cov; gg = gg * gk + 0.36 * ring * 0.045 * cov; bb = bb * gk + ring * 0.045 * cov;
      d[k] = r * 255; d[k + 1] = gg * 255; d[k + 2] = bb * 255; d[k + 3] = 255;
    }
  }
  c.putImageData(im, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(cv, -PASO / 2, -PASO / 2, ANCHO + PASO, ALTO + PASO);
  g.restore();
  if ((o.motas ?? 10) > 0) motas(g, t, { n: o.motas ?? 10, semilla: sem, deriva: o.deriva });
}

/** Puntos de luz que flotan (desenfocados, a 0,1-0,25), a menos de 10 px por segundo. o: { n, semilla, zona: [x,y,w,h] } */
export function motas(g, t, o = {}) {
  const r = azar(900 + (o.semilla || 0)), n = o.n ?? 10, [zx, zy, zw, zh] = o.zona || [0, 0, ANCHO, ALTO];
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const hx = r(), hy = r(), vx = (r() - 0.5) * 12 + 2, vy = (r() - 0.5) * 8 - 4, sig = lerp(4, 8, r()), amp = lerp(0.12, 0.26, r()), f = 0.5 + r(), fa = r() * TAU;
    const x = zx + ((((hx * zw + vx * t - (o.deriva?.x || 0) * 0.5) % zw) + zw) % zw), y = zy + ((((hy * zh + vy * t - (o.deriva?.y || 0) * 0.5) % zh) + zh) % zh);
    const a = amp * (0.8 + 0.2 * Math.sin(t * f + fa));
    const d = g.createRadialGradient(x, y, 0, x, y, sig * 3);
    d.addColorStop(0, `rgba(219,230,255,${a})`); d.addColorStop(0.35, `rgba(219,230,255,${a * 0.45})`); d.addColorStop(1, 'rgba(219,230,255,0)');
    g.fillStyle = d; g.fillRect(x - sig * 3, y - sig * 3, sig * 6, sig * 6);
  }
  g.restore();
}

/** Un charco de luz (gaussiano) en (x, y), de radio r: pone luz detrás de lo importante. modo 'screen' por defecto. */
export function halo(g, x, y, r, color = LOOK.pervinca, a = 0.35, modo = 'screen') {
  g.save(); g.globalCompositeOperation = modo;
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, rgba(color, a)); d.addColorStop(0.4, rgba(color, a * 0.45)); d.addColorStop(1, rgba(color, 0));
  g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}

/** Un velo: charco OSCURO, suave, para que se lea algo claro (una cifra blanca, un texto) sobre una mancha clara o un
 *  foco. (x, y) el centro; rx, ry sus radios; a su fuerza (0,55). Va en la pantalla, después de la aurora y antes del
 *  texto. Con la paleta 'calida' y un foco detrás de una cifra, sin velo la cifra no se lee. */
export function velo(g, x, y, rx, ry = rx * 0.6, a = 0.55, color = LOOK.fondo) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const d = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  d.addColorStop(0, rgba(color, a)); d.addColorStop(0.5, rgba(color, a * 0.6)); d.addColorStop(1, rgba(color, 0));
  g.fillStyle = d; g.fillRect(-rx, -rx, rx * 2, rx * 2);
  g.restore();
}
/** El suelo de luz: donde se apoya la cosa principal (abajo, de y 1300 a 1440). Un charco de luz aplastado, una línea
 *  de luz fina que se apaga a los lados y el reflejo de lo que haya encima (si se le pasa refleja: fn(g) que lo dibuja
 *  otra vez; sale volteado, desenfocado y al 18 %). o: { color (LOOK.pervinca), a (0,35), refleja, p } */
export function suelo(g, x, y, an, o = {}) {
  const a = (o.a ?? 0.35) * (o.p ?? 1), col = o.color || LOOK.pervinca;
  if (a <= 0.001) return;
  g.save();
  if (o.refleja) {
    g.save(); g.globalAlpha *= 0.18 * (o.p ?? 1); g.filter = 'blur(6px)';
    g.beginPath(); g.rect(x - an, y, an * 2, an * 0.5); g.clip();
    g.translate(0, 2 * y); g.scale(1, -1); o.refleja(g); g.restore();
  }
  g.globalCompositeOperation = 'screen';
  g.save(); g.translate(x, y); g.scale(1, 0.16);
  const d = g.createRadialGradient(0, 0, 0, 0, 0, an * 0.6);
  d.addColorStop(0, rgba(col, a)); d.addColorStop(1, rgba(col, 0));
  g.fillStyle = d; g.fillRect(-an * 0.6, -an * 0.6, an * 1.2, an * 1.2); g.restore();
  const l = g.createLinearGradient(x - an / 2, 0, x + an / 2, 0);
  l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.5, `rgba(255,255,255,${a * 1.4})`); l.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalCompositeOperation = 'source-over'; g.fillStyle = l; g.shadowColor = rgba(LOOK.acento, 0.6); g.shadowBlur = 10;
  g.fillRect(x - an / 2, y - 1.5, an, 3);
  g.restore();
}

// ============ EL ACABADO (lo pone main.js en todo plano) ============
let texturaGrano = null;
/** Grano (3-5 %, cambia cada fotograma con semilla) y viñeta índigo. */
export function acabado(g, t, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none';
  const v = o.vineta ?? LOOK.vineta;
  if (v > 0) {
    const r = g.createRadialGradient(540, 980, 420, 540, 980, 1320);
    r.addColorStop(0, 'rgba(3,2,16,0)'); r.addColorStop(0.6, `rgba(3,2,16,${v * 0.45})`); r.addColorStop(1, `rgba(3,2,16,${v})`);
    g.fillStyle = r; g.fillRect(0, 0, ANCHO, ALTO);
  }
  const cantidad = o.grano ?? LOOK.grano;
  if (cantidad > 0) {
    if (!texturaGrano) {
      texturaGrano = document.createElement('canvas'); texturaGrano.width = texturaGrano.height = 256;
      const gg = texturaGrano.getContext('2d'), im = gg.createImageData(256, 256), r = azar(4242);
      for (let i = 0; i < im.data.length; i += 4) { const x = (r() + r()) * 127.5; im.data[i] = im.data[i + 1] = im.data[i + 2] = x; im.data[i + 3] = 255; }
      gg.putImageData(im, 0, 0);
    }
    const k = Math.floor(t * 30), ox = (k * 97) % 256, oy = (k * 57) % 256;
    g.globalAlpha = cantidad * 2.2; g.globalCompositeOperation = 'soft-light';
    g.fillStyle = g.createPattern(texturaGrano, 'repeat');
    g.translate(-ox, -oy); g.fillRect(0, 0, ANCHO + 256, ALTO + 256);
  }
  g.restore();
}
