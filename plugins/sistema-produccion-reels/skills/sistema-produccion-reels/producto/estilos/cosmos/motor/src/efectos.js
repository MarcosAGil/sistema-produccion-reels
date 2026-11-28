// efectos.js: lo que acompaña a un momento en el look cosmos, siempre con semilla y siempre del segundo t.
//   estallido(g, x, y, r, t, t0, o)   un anillo de luz que se abre y puntos que salen (cuando algo llega o se cumple)
//   chispas(g, x, y, t, t0, o)        destellos de cuatro puntas que saltan y se apagan
//   polvo(g, t, o)                    motas que flotan despacio por el plano (aire, ambiente, que nada esté quieto)
//   estela(g, x, y, dx, dy, o)        rayas de velocidad detrás de algo que se mueve
//   pulsoLuz(g, x, y, r, t, o)        ondas que salen de algo que emite (una señal, un aviso, un latido)
import { LOOK, P, azar, rgba, limita, curva } from './base.js';
import { destello } from './luz.js';

export function estallido(g, x, y, r, t, t0, o = {}) {
  const d = o.d || 0.55, k = (t - t0) / d;
  if (k < 0 || k > 1) return;
  const color = o.color || LOOK.amarillo, e = curva.sale(k), az = azar(o.semilla || 7);
  g.save(); g.globalAlpha *= 1 - k; g.lineCap = 'round';
  g.strokeStyle = color; g.shadowColor = color; g.shadowBlur = 20; g.lineWidth = 10 * (1 - k) + 2;
  g.stroke(P.circulo(x, y, r * (0.4 + 0.8 * e)));
  const n = o.n || 10;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + az() * 0.3, rr = r * (0.6 + 0.9 * e) * (0.85 + 0.3 * az());
    g.fillStyle = i % 2 ? color : LOOK.tinta; g.fill(P.circulo(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 9 * (1 - k) + 2));
  }
  g.restore();
}

export function chispas(g, x, y, t, t0, o = {}) {
  const d = o.d || 0.8, k = (t - t0) / d;
  if (k < 0 || k > 1) return;
  const az = azar(o.semilla || 13), n = o.n || 7, r = o.r || 200;
  for (let i = 0; i < n; i++) {
    const a = az() * Math.PI * 2, rr = r * (0.4 + 0.6 * az()) * curva.sale(k), s = (o.s || 22) * (0.6 + 0.6 * az());
    destello(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr - 40 * k, s * (1 - k * 0.6), (1 - k) * 0.95, o.color || LOOK.amarillo);
  }
}

export function polvo(g, t, o = {}) {
  const az = azar(o.semilla || 31), n = o.n || 26, [y0, y1] = o.zona || [500, 1500];
  for (let i = 0; i < n; i++) {
    const x0 = az() * 1080, v = 12 + az() * 30, r = 2 + az() * 4, f = az() * 6.28;
    const y = y1 - (((t * v + az() * (y1 - y0)) % (y1 - y0)) + (y1 - y0)) % (y1 - y0);
    g.fillStyle = rgba(o.color || LOOK.estrella2, (0.15 + 0.35 * az()) * (0.6 + 0.4 * Math.sin(t * 2 + f)));
    g.fill(P.circulo(x0 + Math.sin(t * 0.8 + f) * 14, y, r));
  }
}

export function estela(g, x, y, dx, dy, o = {}) {
  const n = o.n || 4, color = o.color || LOOK.tinta, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  g.save(); g.lineCap = 'round'; g.strokeStyle = rgba(color, o.alfa ?? 0.55); g.lineWidth = o.grosor || 8;
  for (let i = 0; i < n; i++) {
    const s = (i - (n - 1) / 2) * (o.sep || 34), k = 0.6 + 0.4 * ((i * 37) % 5) / 5;
    g.beginPath(); g.moveTo(x + nx * s, y + ny * s); g.lineTo(x + nx * s - dx * k, y + ny * s - dy * k); g.stroke();
  }
  g.restore();
}

export function pulsoLuz(g, x, y, r, t, o = {}) {
  const color = o.color || LOOK.cian, n = o.n || 3, per = o.periodo || 1.4;
  g.save(); g.lineWidth = o.grosor || 6; g.strokeStyle = color; g.shadowColor = color; g.shadowBlur = 16;
  for (let i = 0; i < n; i++) {
    const k = (((t / per + i / n) % 1) + 1) % 1;
    g.globalAlpha = (1 - k) * 0.8; g.stroke(P.circulo(x, y, r * (1 + k * (o.crece ?? 1.2))));
  }
  g.restore();
}
