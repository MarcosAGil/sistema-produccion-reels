// fondos.js: los decorados. Son aguadas grises pintadas UNA vez (quietas, con semilla) y guardadas: un lavado plano,
// manchas suaves de ±5 %, los bordes un poco más oscuros y grano de papel. No hierven nunca (los personajes sí). Viven en
// los grises de en medio (g2 a g5) para que lo blanco y la tinta de los personajes salten.
// Motivos de época: papel pintado de rombos o rayas, ladrillo, tablas, suelo de damero, telón de teatro.
import { LOOK, ANCHO, ALTO, azar, mezcla, rgba, lerp, reloj, respira } from './base.js';
import { F, tinta, raya, juntas } from './tinta.js';

const cache = new Map();
/** Una aguada guardada: un lienzo de w × h con el color base, manchas, bordes oscuros y grano de papel. */
function aguada(w, h, color, semilla = 1) {
  const k = `${w}x${h}:${color}:${semilla}`;
  if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
  const g = c.getContext('2d'), r = azar(semilla * 31 + 7);
  g.fillStyle = color; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) {
    const x = r() * w, y = r() * h, rr = (0.15 + r() * 0.35) * Math.max(w, h), claro = r() > 0.5;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, claro ? 'rgba(255,252,244,0.1)' : 'rgba(21,19,15,0.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  // el borde de la aguada, un poco más oscuro (el pigmento se acumula)
  const b = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
  b.addColorStop(0, 'rgba(21,19,15,0)'); b.addColorStop(1, 'rgba(21,19,15,0.16)'); g.fillStyle = b; g.fillRect(0, 0, w, h);
  // grano de papel
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(im, 0, 0);
  cache.set(k, c);
  return c;
}
/** Pinta una aguada en un rectángulo (x, y, w, h) del mundo: color de la rampa y semilla. */
export function lavado(g, x, y, w, h, color = LOOK.g3, semilla = 1) { g.drawImage(aguada(w, h, color, semilla), x, y, w, h); }

/** El fondo entero, de borde a borde (con margen para la cámara): una aguada del gris que digas (g3 por defecto). */
export function fondo(g, color = LOOK.g3, semilla = 1) { lavado(g, -200, -200, ANCHO + 400, ALTO + 400, color, semilla); }

/** Una pared con motivo, de y0 a y1 (del mundo). o: { color (g2), motivo ('rombos', 'rayas', 'ladrillo', 'tablas',
 *  'liso'), zocalo (true: una moldura y un zócalo más oscuro abajo), semilla } */
export function pared(g, y0, y1, o = {}) {
  const color = o.color || LOOK.g2, motivo = o.motivo || 'rombos', x0 = -300, x1 = ANCHO + 300;
  lavado(g, x0, y0, x1 - x0, y1 - y0, color, o.semilla || 2);
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  const osc = mezcla(color, LOOK.tinta, 0.22);
  g.fillStyle = osc; g.strokeStyle = osc;
  if (motivo === 'rombos') { for (let y = y0 + 60, f = 0; y < y1; y += 120, f++) for (let x = x0 + (f % 2) * 70; x < x1; x += 140) { g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x + 9, y); g.lineTo(x, y + 13); g.lineTo(x - 9, y); g.fill(); } }
  else if (motivo === 'rayas') { g.globalAlpha = 0.5; for (let x = x0; x < x1; x += 64) g.fillRect(x, y0, 22, y1 - y0); }
  else if (motivo === 'ladrillo') { g.lineWidth = 4; for (let y = y0, f = 0; y < y1; y += 56, f++) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); for (let x = x0 + (f % 2) * 60; x < x1; x += 120) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 56); g.stroke(); } } }
  else if (motivo === 'tablas') { g.lineWidth = 5; for (let y = y0; y < y1; y += 70) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } }
  g.restore();
  if (o.zocalo !== false && motivo !== 'ladrillo') {
    lavado(g, x0, y1 - 90, x1 - x0, 90, mezcla(color, LOOK.tinta, 0.3), 3);
    raya(g, [[x0, y1 - 90], [x1, y1 - 90]], { suave: false, grosor: LOOK.linea * 0.8, semilla: 5 });
  }
}

/** El suelo desde la línea yh hasta abajo. o: { motivo ('damero' en perspectiva, 'tablas', 'liso'), color (g4),
 *  fuga ([x, y]: el punto de fuga, por defecto el centro muy arriba), semilla } */
export function suelo(g, yh, o = {}) {
  const color = o.color || LOOK.g4, motivo = o.motivo || 'damero', y1 = ALTO + 300, x0 = -400, x1 = ANCHO + 400;
  lavado(g, x0, yh, x1 - x0, y1 - yh, color, o.semilla || 4);
  const fx = o.fuga ? o.fuga[0] : 540, fy = o.fuga ? o.fuga[1] : yh - 900;
  g.save(); g.beginPath(); g.rect(x0, yh, x1 - x0, y1 - yh); g.clip();
  if (motivo === 'damero') {
    // filas cada vez más altas hacia delante; columnas que se abren desde el punto de fuga
    const filas = [], n = 9; for (let i = 0; i <= n; i++) filas.push(yh + (y1 - yh) * Math.pow(i / n, 1.6));
    const k = (y) => (y - fy) / (yh - fy), X = (j, y) => fx + (540 + j * 130 - fx) * k(y);
    g.fillStyle = rgba(LOOK.tinta, 0.17);
    for (let i = 0; i < n; i++) for (let j = -14; j < 14; j++) {
      if ((i + j + 100) % 2 === 0) continue;
      const ya = filas[i], yb = filas[i + 1];
      g.beginPath(); g.moveTo(X(j, ya), ya); g.lineTo(X(j + 1, ya), ya); g.lineTo(X(j + 1, yb), yb); g.lineTo(X(j, yb), yb); g.fill();
    }
  } else if (motivo === 'tablas') {
    g.strokeStyle = rgba(LOOK.tinta, 0.3); g.lineWidth = 4;
    const k = (y) => (y - fy) / (yh - fy);
    for (let j = -14; j < 15; j++) { const x = 540 + j * 120; g.beginPath(); g.moveTo(fx + (x - fx) * k(yh), yh); g.lineTo(fx + (x - fx) * k(y1), y1); g.stroke(); }
  }
  g.restore();
  raya(g, [[x0, yh], [x1, yh]], { suave: false, grosor: LOOK.linea, semilla: 6 });
}

/** Una sombra de contacto: el óvalo oscuro bajo lo que pisa el suelo (se encoge cuando salta). */
export function sombraSuelo(g, x, y, w, salto = 0) {
  const k = 1 / (1 + salto / 160);
  g.save(); g.fillStyle = rgba(LOOK.tinta, 0.3 * k + 0.1); g.beginPath(); g.ellipse(x, y + 4, w * 0.5 * k, w * 0.09 * k, 0, 0, Math.PI * 2); g.fill(); g.restore();
}

/** Fuera: cielo claro con nubes de borde de tinta que respiran con el compás y colinas que ondulan. yh: el horizonte.
 *  o: { nubes (3), colinas (true), sol (false: un sol de rayos), semilla } */
export function exterior(g, yh, o = {}) {
  lavado(g, -300, -300, ANCHO + 600, yh + 300, LOOK.g1, o.semilla || 8);
  const r = azar(o.semilla || 8), t = reloj.t;
  if (o.sol) { const k = 1 + 0.05 * Math.cos(2 * Math.PI * t / LOOK.compas); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + t * 0.3; raya(g, [[880 + Math.cos(a) * 110 * k, 560 + Math.sin(a) * 110 * k], [880 + Math.cos(a) * 160 * k, 560 + Math.sin(a) * 160 * k]], { suave: false, grosor: LOOK.linea * 1.2 }); } tinta(g, F.circulo(880, 560, 85 * k), { relleno: LOOK.blanco, banda: 0.12 }); }
  for (let i = 0; i < (o.nubes ?? 3); i++) {
    const x = 120 + r() * 840, y = 560 + r() * Math.max(60, yh - 900), s = 0.7 + r() * 0.6, [sx, sy] = respira(t, 0.05, i * 0.5);
    g.save(); g.translate(x, y); g.scale(s * sx, s * sy);
    juntas(g, [F.circulo(-70, 10, 55), F.circulo(0, -20, 75), F.circulo(75, 8, 58), F.elipse(0, 30, 130, 40)], { relleno: LOOK.blanco, banda: 0.18, semilla: 20 + i });
    g.restore();
  }
  if (o.colinas !== false) {
    const ond = (y, a, f, ph) => Array.from({ length: 13 }, (_, i) => [-300 + i * 140, y + a * Math.sin(i * f + ph + 0.4 * Math.cos(2 * Math.PI * t / LOOK.compas))]);
    tinta(g, F.curva([...ond(yh - 120, 50, 0.7, 1), [1500, ALTO + 300], [-420, ALTO + 300]], true), { relleno: LOOK.g3, banda: false });
    tinta(g, F.curva([...ond(yh - 20, 40, 0.9, 3), [1500, ALTO + 300], [-420, ALTO + 300]], true), { relleno: LOOK.g4, banda: false });
  }
}

/** El telón de teatro a los lados y la bambalina arriba (un escenario: el sitio de un número, una presentación).
 *  abre: 0 cerrado, 1 abierto del todo. */
export function telon(g, abre = 1, o = {}) {
  const t = reloj.t, ancho = lerp(560, 150, abre), col = o.color || LOOK.g6;
  [-1, 1].forEach((l) => {
    const x0 = l < 0 ? -40 : ANCHO + 40, x1 = l < 0 ? ancho : ANCHO - ancho;
    const pts = [[x0, -40], [x1, -40]];
    for (let i = 0; i <= 10; i++) { const y = (i / 10) * (ALTO + 80); pts.push([x1 + l * 18 * Math.sin(i * 1.3 + t * 2) - l * (i > 7 ? (i - 7) * 18 : 0), y]); }
    pts.push([x0, ALTO + 40]);
    tinta(g, F.poligono(pts), { relleno: col, banda: false });
    for (let k = 1; k < 4; k++) { const xx = lerp(x0, x1, k / 4); raya(g, [[xx, 0], [xx + l * 10, ALTO * 0.5], [xx, ALTO]], { color: mezcla(col, LOOK.tinta, 0.5), grosor: LOOK.linea * 1.4 }); }
  });
  const ond = Array.from({ length: 9 }, (_, i) => [-40 + i * 145, 250 + (i % 2 ? 40 : 0)]);
  tinta(g, F.curva([[-40, -40], [1120, -40], [1120, 250], ...ond.reverse()], true), { relleno: col, banda: false });
}

/** Un foco de teatro: un círculo de luz en el suelo y su cono (lo que está en el foco es lo que importa). */
export function foco(g, x, y, w = 520, fuerza = 1) {
  g.save(); g.globalAlpha = 0.22 * fuerza; g.fillStyle = LOOK.blanco;
  g.beginPath(); g.moveTo(x - 60, -50); g.lineTo(x + 60, -50); g.lineTo(x + w / 2, y); g.lineTo(x - w / 2, y); g.fill();
  g.globalAlpha = 0.35 * fuerza; g.beginPath(); g.ellipse(x, y, w / 2, w * 0.1, 0, 0, Math.PI * 2); g.fill(); g.restore();
}
