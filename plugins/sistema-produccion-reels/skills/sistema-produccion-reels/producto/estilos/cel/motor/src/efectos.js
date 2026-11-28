// efectos.js: los efectos cel, dibujados a mano encima de la animación: chispas de cuatro puntas, estallidos, nubes
// de humo, rayas de velocidad, líneas de golpe, gotas y temblores. Son lo que hace que el look parezca dibujos
// animados: úsalos en cada llegada, golpe o cambio (uno o dos por plano, no más).
//
//   chispa(x, y, R, o)               una chispa de cuatro puntas (o: color, giro, p 0..1 para que nazca y se apague)
//   chispas(x, y, r, t, t0, o)       un ramillete de chispas que salta desde t0 alrededor de (x, y) (o: n, semilla)
//   estallido(x, y, r, o)            una estrella de picos (o: puntas, color, centro, p)
//   humo(x, y, r, u, o)              una nube de humo que sale, crece y se deshace (u de 0 a 1)
//   nube(x, y, w, o)                 una nube quieta (o: color)
//   velocidad(x, y, dx, dy, o)       rayas de velocidad detrás de algo que se mueve hacia (dx, dy) (o: n, largo, ancho)
//   radiales(x, y, r0, r1, o)        rayas que salen del centro (golpe, foco, sorpresa) (o: n, grosor, p)
//   temblor(x, y, r, o)              las rayitas curvas de algo que tiembla o vibra a los dos lados
//   gotas(x, y, s, o)                gotas de sudor o de agua que saltan (o: n, color, u)
import { S, PAL, TAU, hs, limita, salta, lerp, mezcla, curva } from './base.js';
import { pinta, trazo } from './tinta.js';
import { P } from './formas.js';

function puntas4(x, y, R, giro = 0, sem = 1) {
  const v = [];
  for (let i = 0; i < 8; i++) {
    const a = giro - Math.PI / 2 + (i * Math.PI) / 4, r = i % 2 ? R * 0.2 : R * (i % 4 === 0 ? 1 : 0.72);
    v.push([x + Math.cos(a) * r, y + Math.sin(a) * r, i % 2 ? 0 : 1]);
  }
  return P.curva(v);
}
export function chispa(x, y, R, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return;
  const k = Math.sin(Math.PI * limita(p)) ** 0.6 || (p >= 1 ? 1 : 0), r = R * (o.p == null ? 1 : k);
  if (r < 3) return;
  pinta(puntas4(x, y, r, o.giro || 0), { relleno: o.color || PAL.amarillo, grosor: Math.max(3, Math.min(6, r * 0.12)), desfase: [-3, 2], semilla: o.semilla ?? 401, cortes: 1 });
}
export function chispas(x, y, r, t, t0, o = {}) {
  const n = o.n ?? 6, sem = o.semilla ?? 7, d = o.dura ?? 0.7;
  for (let i = 0; i < n; i++) {
    const a = hs(sem, i) * TAU, u = (t - t0 - hs(sem, i, 2) * 0.12) / d;
    if (u <= 0 || u >= 1) continue;
    const rr = r * (0.7 + 0.6 * curva.sale(u)) * (0.8 + 0.4 * hs(sem, i, 3));
    chispa(x + Math.cos(a) * rr, y + Math.sin(a) * rr, (o.tam ?? 34) * (0.7 + 0.6 * hs(sem, i, 4)), { p: u, giro: (hs(sem, i, 5) - 0.5) * 0.6, color: i % 3 === 2 ? PAL.blanco : (o.color || PAL.amarillo), semilla: 410 + i });
  }
}
export function estallido(x, y, r, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return;
  const n = o.puntas ?? 11, sem = o.semilla ?? 421, v = [];
  for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n + (o.giro || 0), rr = i % 2 ? r * 0.62 : r * (0.9 + 0.2 * hs(sem, i)); v.push([x + Math.cos(a) * rr * p, y + Math.sin(a) * rr * p, 1]); }
  pinta(P.curva(v), { relleno: o.color || PAL.amarillo, semilla: sem, grosor: 6 });
  if (o.centro !== false) pinta(P.circulo(x, y, r * 0.38 * p), { relleno: PAL.blanco, tinta: null, desfase: 0, semilla: sem + 1 });
}
export function humo(x, y, r, u, o = {}) {
  if (u <= 0 || u >= 1) return;
  const sem = o.semilla ?? 431, n = o.n ?? 5, dx = o.dx ?? 0, dy = o.dy ?? -1;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hs(sem, i) * 0.6, d = r * (0.35 + 0.9 * curva.sale(u)) * (0.6 + 0.5 * hs(sem, i, 2));
    const rr = r * (0.42 + 0.3 * hs(sem, i, 3)) * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7;
    if (rr < 4) continue;
    const cx = x + Math.cos(a) * d + dx * r * u, cy = y + Math.sin(a) * d * 0.7 + dy * r * u * 0.8;
    pinta(P.circulo(cx, cy, rr), { relleno: o.color || PAL.blanco, grosor: 5, semilla: sem + i * 3, desfase: [-3, 3], cortes: 1 });
  }
}
export function nube(x, y, w, o = {}) {
  // un óvalo con bultos (festón): cada bulto es medio arco, con una esquina viva donde se juntan; la base, más plana
  const n = o.bultos ?? 7, rx = w / 2, ry = w * 0.27, v = [];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k <= 6; k++) {
      const u = (i + k / 6) / n, a = Math.PI * 0.95 + u * Math.PI * 1.1, h = Math.sin(Math.PI * (k / 6)) * 0.22;
      v.push([x + Math.cos(a) * rx * (1 + h * 0.6), y + Math.sin(a) * ry * (1 + h * 1.4), k === 0 ? 1 : 0]);
    }
  }
  v.push([x + rx * 0.98, y + ry * 0.35, 1], [x - rx * 0.98, y + ry * 0.35, 1]);
  pinta(P.curva(v), { relleno: o.color || PAL.blanco, semilla: o.semilla ?? 441, brillo: false, sombra: 0.3 });
}
export function velocidad(x, y, dx, dy, o = {}) {
  const n = o.n ?? 5, l = o.largo ?? 220, an = o.ancho ?? 160, sem = o.semilla ?? 451, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  for (let i = 0; i < n; i++) {
    const off = (i / (n - 1) - 0.5) * an, li = l * (0.55 + 0.45 * hs(sem, i, S.h)), sx = x - uy * off - ux * (30 + hs(sem, i) * 40), sy = y + ux * off - uy * (30 + hs(sem, i) * 40);
    trazo([[sx, sy], [sx - ux * li, sy - uy * li]], { grosor: o.grosor ?? 6, semilla: sem + i * 7, ent: 3, sal: li * 0.6, min: 0.05, color: o.color || PAL.tinta });
  }
}
export function radiales(x, y, r0, r1, o = {}) {
  const n = o.n ?? 14, sem = o.semilla ?? 461, p = o.p ?? 1; if (p <= 0) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hs(sem, i) * 0.2, a0 = r0 * (1 + 0.1 * hs(sem, i, S.h)), a1 = lerp(r0, r1, p) * (0.85 + 0.25 * hs(sem, i, 2));
    trazo([[x + Math.cos(a) * a0, y + Math.sin(a) * a0], [x + Math.cos(a) * a1, y + Math.sin(a) * a1]], { grosor: o.grosor ?? 7, semilla: sem + i * 5, ent: 3, sal: 30, min: 0.1, color: o.color || PAL.tinta });
  }
}
export function temblor(x, y, r, o = {}) {
  for (const l of [-1, 1]) for (let k = 0; k < 2; k++) {
    const rr = r * (1 + k * 0.22), a0 = l > 0 ? -0.5 : Math.PI - 0.5;
    const pts = []; for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * 1.0; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    trazo(pts, { grosor: o.grosor ?? 5, semilla: (o.semilla ?? 471) + l * 3 + k });
  }
}
export function gotas(x, y, s, o = {}) {
  const n = o.n ?? 3, u = o.u ?? 1, sem = o.semilla ?? 481;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.7, d = s * (0.5 + 0.8 * curva.sale(u));
    pinta(P.gota(x + Math.cos(a) * d, y + Math.sin(a) * d + s * u * u * 0.6, s * 0.16), { relleno: o.color || '#8fd0f5', grosor: 4, semilla: sem + i, desfase: [-2, 2] });
  }
}
