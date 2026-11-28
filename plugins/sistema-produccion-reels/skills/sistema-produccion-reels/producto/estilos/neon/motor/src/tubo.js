// tubo.js: el material del look. TODO lo que se enseña en neón es un tubo de vidrio doblado:
//   - el cristal (se ve aunque esté apagado: gris lechoso, con su brillo arriba),
//   - la columna de gas del color del tubo, con un núcleo casi blanco (lo más claro de la imagen),
//   - el brillo del vidrio a lo largo del tubo, arriba,
//   - los electrodos: las puntas pintadas de negro, con su capuchón (un punto oscuro en cada extremo),
//   - los apoyos: una pinza oscura cada 170 px,
//   - la sombra del tubo en el tablero o la pared,
//   - y la luz que echa (va a la capa de luz: halo, pared iluminada y reflejo en el suelo los pone luz.js).
//
// tubo(g, dibujo, o): dibujo es una lista de tramos (trazos.js). Opciones:
//   color      el gas (GAS.rosa, GAS.cian...). Un color por cosa.
//   grosor     px del mundo (LOOK.tubo = 15). Escala con la cámara: es un objeto. Letras pequeñas: 0,11 de su alto.
//   encendido  0 a 1: lo que luce (0: el cristal apagado). Con arranque()/encendido() de luz.js.
//   u          0 a 1: cuánto tubo HAY (se va haciendo, con una chispa en la punta). Para «se dibuja mientras se dice».
//   corre      0 a 1: hasta dónde ha llegado la luz por el tubo (el resto, cristal apagado). La figura que «cobra vida».
//   desde      0 a 1: la luz empieza aquí (con corre: un tramo encendido entre desde y corre).
//   persigue   { vel, n, seg }: la luz corre a saltos por trozos de seg px (uno de cada n encendido, vel saltos por
//              segundo). Necesita o.t. Flechas, bordes, cintas: dirección y avance.
//   palido     0 a 1: el gas que se agota se vuelve blanco lavanda.  destello: 0 a 1, el fogonazo blanco de una rotura.
//   hueco      [a, b] (de 0 a 1): un trozo roto, sin tubo.
//   electrodos, apoyos, sombra: true (false para quitarlos).  alfa: 1.
import { LOOK, mezcla, rgba, limita } from './base.js';
import { largo, trozo } from './trazos.js';
import { emite } from './luz.js';

const linea = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); };
const traza = (c, pts, color, w, dx = 0, dy = 0) => {
  if (pts.length < 2) return;
  c.strokeStyle = color; c.lineWidth = w;
  if (dx || dy) { c.save(); c.translate(dx, dy); linea(c, pts); c.stroke(); c.restore(); } else { linea(c, pts); c.stroke(); }
};

export function tubo(g, dibujo, o = {}) {
  if (!dibujo || !dibujo.length) return;
  const color = o.color || LOOK.acento, w = o.grosor ?? LOOK.tubo, alfa = o.alfa ?? 1;
  const enc = limita(o.encendido ?? 1) * alfa, palido = limita(o.palido || 0), destello = limita(o.destello || 0);
  const col = palido > 0 ? mezcla(color, '#efe4ff', palido * 0.85) : color;
  const nucleo = mezcla(col, '#ffffff', 0.6), cristal = rgba(mezcla(color, '#b9bccb', 0.78), 0.3 * alfa);
  const meds = dibujo.map((tr) => largo(tr)), total = meds.reduce((a, m) => a + m.total, 0) || 1;
  const U = (o.u ?? 1) * total, C0 = (o.desde ?? 0) * total, C1 = (o.corre ?? 1) * total;
  const hueco = o.hueco ? [o.hueco[0] * total, o.hueco[1] * total] : null;
  const per = o.persigue;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';

  // los trozos que hay (con su principio s0 en el total), quitando el hueco
  const hay = [];
  let s = 0;
  dibujo.forEach((tr, i) => {
    const m = meds[i], e = Math.min(m.total, U - s);
    if (e > 0.5) {
      let rangos = [[0, e]];
      if (hueco) rangos = rangos.flatMap(([a, b]) => { const h0 = hueco[0] - s, h1 = hueco[1] - s; if (h1 <= a || h0 >= b) return [[a, b]]; return [[a, h0], [h1, b]].filter(([x, y]) => y - x > 1); });
      for (const [a, b] of rangos) hay.push({ tr, m, s, a, b, fin: b >= m.total - 0.5 && !(hueco && hueco[0] - s < m.total && hueco[1] - s >= m.total), ini: a <= 0.5 });
    }
    s += m.total;
  });
  const pts = (h, a = h.a, b = h.b) => trozo(h.tr, a, b, h.m);

  // 1. la sombra en el tablero y 2. el cristal (se ve encendido o no)
  if (o.sombra !== false) for (const h of hay) traza(g, pts(h), `rgba(0,0,0,${0.5 * alfa})`, w * 1.2, w * 0.35, w * 0.8);
  for (const h of hay) { const p = pts(h); traza(g, p, cristal, w); traza(g, p, `rgba(255,255,255,${0.16 * alfa})`, w * 0.16, 0, -w * 0.28); }

  // 3. el gas encendido: qué trozos lucen y cuánto
  if (enc > 0.002) {
    const luces = [];
    for (const h of hay) {
      const a = Math.max(h.a, C0 - h.s), b = Math.min(h.b, C1 - h.s);
      if (b - a <= 0.5) continue;
      if (per) {
        const seg = per.seg || w * 2.6, n = per.n || 3, k0 = Math.floor((o.t || 0) * (per.vel || 8));
        for (let x = Math.floor((h.s + a) / seg) * seg; x < h.s + b; x += seg) {
          const k = Math.round(x / seg), on = ((k - k0) % n + n) % n === 0;
          luces.push({ p: pts(h, Math.max(a, x - h.s), Math.min(b, x - h.s + seg)), k: on ? 1 : 0.16 });
        }
      } else luces.push({ p: pts(h, a, b), k: 1 });
    }
    for (const { p, k } of luces) {
      const b = enc * k;
      traza(g, p, rgba(col, Math.min(1, b * 1.05)), w * 0.94);
      traza(g, p, rgba(nucleo, b), w * 0.52);
      traza(g, p, `rgba(255,255,255,${0.9 * b})`, w * 0.2);
      traza(g, p, `rgba(255,255,255,${0.3 * b})`, w * 0.12, 0, -w * 0.3);
    }
    emite(g, (e) => { e.lineCap = 'round'; e.lineJoin = 'round'; for (const { p, k } of luces) traza(e, p, rgba(col, enc * k), w * 2.3); });
  }
  if (destello > 0) {
    for (const h of hay) traza(g, pts(h), `rgba(255,255,255,${destello})`, w * 1.25);
    emite(g, (e) => { e.lineCap = 'round'; for (const h of hay) traza(e, pts(h), `rgba(255,255,255,${destello})`, w * 4); });
  }

  // 4. los apoyos: una pinza oscura cada 170 px
  if (o.apoyos !== false) {
    g.strokeStyle = `rgba(8,8,10,${0.8 * alfa})`; g.lineWidth = w * 0.26; g.lineCap = 'butt';
    for (const h of hay) for (let x = 85; x < h.m.total - 40; x += 170) {
      if (x < h.a || x > h.b) continue;
      const q = trozo(h.tr, x - 1, x + 1, h.m); if (q.length < 2) continue;
      const dx = q[q.length - 1][0] - q[0][0], dy = q[q.length - 1][1] - q[0][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      g.beginPath(); g.moveTo(q[0][0] + nx * w * 0.75, q[0][1] + ny * w * 0.75); g.lineTo(q[0][0] - nx * w * 0.75, q[0][1] - ny * w * 0.75); g.stroke();
    }
    g.lineCap = 'round';
  }

  // 5. los electrodos: la punta pintada de negro y el capuchón
  if (o.electrodos !== false) {
    const capuchon = (x, y) => {
      g.fillStyle = `rgba(6,6,8,${alfa})`; g.beginPath(); g.arc(x, y, w * 0.62, 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(255,255,255,${0.16 * alfa})`; g.beginPath(); g.arc(x - w * 0.2, y - w * 0.22, w * 0.2, 0, Math.PI * 2); g.fill();
    };
    for (const h of hay) {
      const L = Math.min(w * 1.5, h.m.total * 0.18);
      if (h.ini) { traza(g, pts(h, 0, L), `rgba(10,10,12,${alfa})`, w * 1.1); const p = h.tr[0]; capuchon(p[0], p[1]); }
      if (h.fin) { traza(g, pts(h, h.m.total - L, h.m.total), `rgba(10,10,12,${alfa})`, w * 1.1); const p = h.tr[h.tr.length - 1]; capuchon(p[0], p[1]); }
    }
  }
  // la chispa en la punta del tubo que se está haciendo
  if (o.u != null && o.u < 1 && enc > 0) {
    let acc = 0;
    for (const m of meds) { if (U <= acc + m.total) break; acc += m.total; }
    const i = meds.findIndex((m, j) => meds.slice(0, j + 1).reduce((a, x) => a + x.total, 0) >= U);
    if (i >= 0) {
      const q = trozo(dibujo[i], U - acc - 1, U - acc, meds[i]), p = q[q.length - 1];
      if (p) {
        g.fillStyle = `rgba(255,255,255,${enc})`; g.beginPath(); g.arc(p[0], p[1], w * 0.55, 0, Math.PI * 2); g.fill();
        emite(g, (e) => { e.fillStyle = rgba(col, enc); e.beginPath(); e.arc(p[0], p[1], w * 2.2, 0, Math.PI * 2); e.fill(); });
      }
    }
  }
  g.restore();
}

/** Lo que mide un dibujo entero (para saber cuánto tarda la luz en recorrerlo). */
export const mide = (dibujo) => dibujo.reduce((a, tr) => a + largo(tr).total, 0);
