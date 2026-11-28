// mundo.js: los fondos del look. Se pintan en la pantalla (no dentro de la cámara) y se mueven solos con t: la rejilla
// corre hacia la cámara, las bandas del sol bajan, la bruma respira. Hay cuatro sitios, para que dos planos seguidos no
// sean el mismo decorado:
//   horizonte  el sitio del look: cielo, sol rayado, montañas de alambre (opcional), palmeras (opcional) y rejilla
//   sala       un cuarto de neón: pared de rejilla al fondo y suelo de rejilla; para enseñar una cosa de cerca
//   tunel      marcos de neón que vienen hacia la cámara; para un paso, un proceso, un salto en el tiempo
//   noche      solo el cielo con estrellas y la bruma; para una cifra o un titular solos
import { LOOK, ANCHO, ALTO, rgba, mezcla, limita, lerp, azar, al, ruido, degradado } from './base.js';
import { neon } from './neon.js';

// ============ CIELO ============
/** El cielo de la fuente: de casi negro arriba a ciruela en el horizonte (yH), con la bruma rosa que sube y estrellas.
 *  o: { estrellas (cuántas: 140), bruma (0 a 1), semilla } */
export function cielo(g, t, yH = 1080, o = {}) {
  g.fillStyle = degradado(g, 0, 0, 0, yH, [[0, LOOK.fondo], [0.45, LOOK.fondo2], [0.82, LOOK.cielo3], [1, LOOK.horizonte]]);
  g.fillRect(0, 0, ANCHO, yH + 2);
  const b = o.bruma ?? 1;
  if (b > 0) {   // la bruma: dos capas, una apretada (12 px) y una ancha (55 px) en la fuente; aquí escaladas al vertical
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = degradado(g, 0, yH - 420, 0, yH, [[0, rgba(LOOK.bruma, 0)], [0.7, rgba(LOOK.bruma, 0.14 * b)], [1, rgba(LOOK.bruma, 0.42 * b)]]);
    g.fillRect(0, yH - 420, ANCHO, 420);
    g.restore();
  }
  const n = o.estrellas ?? 140, r = azar(o.semilla ?? 1986);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = r() * ANCHO, y = r() * (yH - 140), h = r(), tw = 0.65 + 0.35 * Math.sin(t * (1.2 + h * 3) + h * 40);
    const a = (0.35 + 0.65 * r()) * tw * limita(1 - y / (yH - 100)) * 1.2, big = h > 0.95;
    g.fillStyle = `rgba(245,235,255,${a})`;
    g.fillRect(x, y, big ? 3 : 2, big ? 3 : 2);
    if (big) { g.fillStyle = `rgba(245,235,255,${a * 0.35})`; g.fillRect(x - 6, y + 1, 15, 1); g.fillRect(x + 1, y - 6, 1, 15); }
  }
  g.restore();
}

// ============ SOL ============
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
let telaSol = null;
/** El sol rayado: un disco con el degradado de la fuente (amarillo pálido arriba, magenta abajo), cortado por bandas
 *  horizontales que se ensanchan hacia abajo y bajan despacio, y su halo rosa. Se puede tapar con el horizonte (yH).
 *  o: { yH (lo que queda por debajo no se ve), halo (0 a 1), bandas (true) } */
export function sol(g, t, x, y, r, o = {}) {
  const yH = o.yH ?? Infinity, halo = o.halo ?? 1;
  if (halo > 0) {
    g.save(); g.globalCompositeOperation = 'lighter';
    const h = g.createRadialGradient(x, y, r * 0.8, x, y, r * 2.1);
    h.addColorStop(0, rgba('#ff4785', 0.45 * halo)); h.addColorStop(0.35, rgba('#ff4785', 0.14 * halo)); h.addColorStop(1, rgba('#ff4785', 0));
    g.fillStyle = h; g.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, Math.min(r * 4.4, yH - (y - r * 2.2)));
    g.restore();
  }
  const s = Math.ceil(r * 2 + 4);
  if (!telaSol || telaSol.width < s) telaSol = tela(s, s);
  const q = telaSol.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, telaSol.width, telaSol.height);
  q.fillStyle = degradado(q, 0, 2, 0, 2 + r * 2, LOOK.sol.map((c, i) => [i / (LOOK.sol.length - 1), c]));
  q.beginPath(); q.arc(s / 2, s / 2, r, 0, Math.PI * 2); q.fill();
  if (o.bandas !== false) {   // las bandas: w = 0,38 - y; fase = w · 8,5 - t · 0,55; hueco = w · 0,42 (hasta 0,62), como el shader
    q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000';
    for (let py = 0; py < s; py += 1) {
      const yn = -(py - s / 2) / r, w = 0.38 - yn;
      if (w <= 0) continue;
      const fase = w * 8.5 - t * 0.55, hueco = Math.min(0.62, w * 0.42), f = fase - Math.floor(fase);
      if (f < hueco) q.fillRect(0, py, s, 1);
    }
  }
  g.save();
  if (Number.isFinite(yH)) { g.beginPath(); g.rect(0, 0, ANCHO, yH); g.clip(); }
  g.drawImage(telaSol, 0, 0, s, s, x - s / 2, y - s / 2, s, s);
  g.restore();
}

// ============ REJILLA ============
/** El suelo de rejilla en perspectiva que corre hacia la cámara (la firma del look).
 *  o: { yH (horizonte), vx (punto de fuga x), vel (casillas por segundo: 1,6), paso (ancho de casilla abajo, px),
 *       color, color2 (el de las líneas que van al fondo, si es otro), foco (900: menos, casillas más altas),
 *       brillo (0 a 1), reflejo (el reflejo del sol en el suelo: x, o null) } */
export function rejilla(g, t, o = {}) {
  const yH = o.yH ?? 1080, vx = o.vx ?? 540, vel = o.vel ?? 1.6, color = o.color || LOOK.magenta, color2 = o.color2 || color;
  const br = o.brillo ?? 1, H = ALTO - yH;
  // el suelo
  g.fillStyle = degradado(g, 0, yH, 0, ALTO, [[0, mezcla(LOOK.suelo2, LOOK.bruma, 0.18)], [0.08, LOOK.suelo2], [1, LOOK.suelo]]);
  g.fillRect(0, yH, ANCHO, H);
  if (o.reflejo != null) {   // el reflejo del sol en el suelo brillante: una columna de luz bajo el sol
    g.save(); g.globalCompositeOperation = 'lighter';
    const rx = o.reflejo, l = g.createLinearGradient(rx - 260, 0, rx + 260, 0);
    l.addColorStop(0, 'rgba(255,61,143,0)'); l.addColorStop(0.5, 'rgba(255,90,150,0.22)'); l.addColorStop(1, 'rgba(255,61,143,0)');
    g.fillStyle = l; g.fillRect(rx - 260, yH, 520, H * 0.55);
    g.restore();
  }
  // las líneas que van al fondo: salen del punto de fuga y se abren hasta abajo
  const paso = o.paso ?? 150, n = Math.ceil((ANCHO * 3) / paso / 2) + 2;
  const largas = new Path2D();
  for (let i = -n; i <= n; i++) { const xb = vx + i * paso; largas.moveTo(vx + (xb - vx) * 0.015, yH + H * 0.015); largas.lineTo(xb, ALTO); }
  // las transversales: a la distancia z (en casillas) caen en y = yH + foco / z; se mueven con t
  const cortas = [[], [], [], []];   // por brillo: de lejos (tenues) a cerca
  const fase = (t * vel) % 1, z0 = (o.foco ?? 900) / paso;   // casillas cuadradas: la de abajo está a z0 casillas
  for (let k = -1; k < 90; k++) {
    const z = z0 + k - fase, y = yH + H * z0 / z;   // a z casillas de la cámara, la raya cae en esta y
    if (z <= 0.05 || y > ALTO + 4 || y < yH + 1) continue;
    const cerca = limita((y - yH) / (H * 0.6));
    cortas[Math.min(3, Math.floor(cerca * 4))].push(y);
  }
  g.save(); g.beginPath(); g.rect(0, yH, ANCHO, H); g.clip();
  neon(g, largas, { color: color2, grosor: 3.2, halo: 18 * br, alfa: 0.85 * br, fijo: false });
  cortas.forEach((ys, i) => {
    if (!ys.length) return;
    const p = new Path2D(); for (const y of ys) { p.moveTo(0, y); p.lineTo(ANCHO, y); }
    neon(g, p, { color, grosor: 1.6 + i * 0.7, halo: 10 + i * 6, alfa: (0.35 + i * 0.22) * br, fijo: false });
  });
  // la raya caliente del horizonte (la fuente: blanco rosado, muy fina)
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = degradado(g, 0, yH - 10, 0, yH + 10, [[0, 'rgba(255,209,245,0)'], [0.5, `rgba(255,220,250,${0.95 * br})`], [1, 'rgba(255,209,245,0)']]);
  g.fillRect(0, yH - 10, ANCHO, 20);
  g.restore();
}

// ============ MONTAÑAS DE ALAMBRE ============
/** Una sierra de alambre de triángulos sobre el horizonte, de x0 a x1, alta h (px), con el borde cian arriba y magenta
 *  abajo (como la fuente). o: { semilla, filas (3), color (arriba), color2 (abajo) } */
export function montanas(g, yH, x0, x1, h, o = {}) {
  const sem = o.semilla ?? 7, filas = o.filas ?? 3, cols = Math.max(4, Math.round(Math.abs(x1 - x0) / 46));
  const alto = (i) => { const u = i / cols, borde = Math.sin(Math.PI * u) ** 0.7; return h * borde * (0.45 + 0.55 * ruido(i * 0.55, sem)) * (0.8 + 0.2 * ruido(i * 2.3, sem + 3)); };
  const pt = (i, j) => { const u = i / cols, k = j / filas, jit = (al(i * 31 + j * 7 + sem) - 0.5) * 18 * (j > 0 && j < filas ? 1 : 0);
    return [lerp(x0, x1, u) + jit, yH - alto(i) * (1 - k) * (j === filas ? 0 : 1) + (j === filas ? 0 : 0)]; };
  const cuerpo = new Path2D(); cuerpo.moveTo(x0, yH);
  for (let i = 0; i <= cols; i++) cuerpo.lineTo(...pt(i, 0));
  cuerpo.lineTo(x1, yH); cuerpo.closePath();
  g.save();
  g.fillStyle = degradado(g, 0, yH - h, 0, yH, [[0, '#120428'], [1, '#2a0838']]); g.fill(cuerpo);
  const malla = new Path2D();
  for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
    const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), d = pt(i + 1, j + 1);
    malla.moveTo(...a); malla.lineTo(...b); malla.lineTo(...c); malla.lineTo(...a);
    malla.moveTo(...b); malla.lineTo(...d); malla.lineTo(...c);
  }
  const col = degradado(g, 0, yH - h, 0, yH, [[0, o.color || LOOK.cian], [1, o.color2 || LOOK.magenta]]);
  g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  g.shadowColor = rgba(o.color || LOOK.cian, 0.7); g.shadowBlur = 12; g.strokeStyle = col; g.globalAlpha = 0.55; g.lineWidth = 2.2; g.stroke(malla);
  g.shadowBlur = 0; g.globalAlpha = 0.9; g.lineWidth = 1.2; g.stroke(malla);
  g.restore();
}

// ============ PALMERA ============
/** Una palmera en silueta oscura con canto magenta (la fuente: dos pasadas, el borde de color y el negro encima).
 *  x, y: el pie del tronco; h: su alto; o: { lado (-1/1: hacia dónde se inclina), viento (t para que se mezan), color } */
export function palmera(g, x, y, h, o = {}) {
  const lado = o.lado ?? 1, t = o.t ?? 0, color = o.color || LOOK.magenta;
  const top = [x + lado * h * 0.22 + Math.sin(t * 0.8) * h * 0.01, y - h];
  const tronco = new Path2D();
  const n = 10;
  const izq = [], der = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, cx = lerp(x, top[0], u * u * 0.8 + u * 0.2), cy = lerp(y, top[1], u), w = lerp(h * 0.045, h * 0.022, u);
    izq.push([cx - w, cy]); der.push([cx + w, cy]);
  }
  tronco.moveTo(...izq[0]); for (const p of izq) tronco.lineTo(...p); for (const p of der.reverse()) tronco.lineTo(...p); tronco.closePath();
  const hojas = new Path2D();
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.52 + Math.sin(t * 1.1 + k) * 0.03, L = h * (0.48 + 0.08 * Math.cos(k * 1.7)), caida = 0.55 + 0.25 * Math.abs(k - 3) / 3;
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, ang = a + (a > -Math.PI / 2 ? 1 : -1) * u * u * caida * 1.4;
      pts.push([top[0] + Math.cos(ang) * L * u, top[1] + Math.sin(ang) * L * u + u * u * L * 0.35]);
    }
    const ancho = (u) => Math.sin(Math.PI * Math.min(1, u * 1.15)) * h * 0.05;
    const A = [], B = [];
    pts.forEach(([px, py], i) => {
      const u = i / 12, [qx, qy] = pts[Math.min(12, i + 1)], [rx, ry] = pts[Math.max(0, i - 1)], an = Math.atan2(qy - ry, qx - rx), w = ancho(u) * (i % 2 ? 1.25 : 0.7);
      A.push([px + Math.cos(an + Math.PI / 2) * w, py + Math.sin(an + Math.PI / 2) * w]); B.push([px - Math.cos(an + Math.PI / 2) * w * 0.4, py - Math.sin(an + Math.PI / 2) * w * 0.4]);
    });
    hojas.moveTo(...A[0]); for (const p of A) hojas.lineTo(...p); for (const p of B.reverse()) hojas.lineTo(...p); hojas.closePath();
  }
  const todo = new Path2D(); todo.addPath(tronco); todo.addPath(hojas);
  g.save();
  g.translate(lado * 4, 0); g.shadowColor = rgba(color, 0.9); g.shadowBlur = 14; g.fillStyle = rgba(color, 0.9); g.fill(todo);
  g.translate(-lado * 4, 0); g.shadowBlur = 0; g.fillStyle = '#0a0118'; g.fill(todo);
  g.restore();
}

// ============ LOS SITIOS ============
/** El horizonte entero. o: { yH (1120), sol: { x, y, r } o false, montanas (true), palmeras (false), vel, vx, semilla,
 *  rejilla: { ...opciones de rejilla } } */
export function horizonte(g, t, o = {}) {
  const yH = o.yH ?? 1120;
  cielo(g, t, yH, { semilla: o.semilla });
  if (o.sol !== false) { const s = { x: 540, y: yH - 170, r: 300, ...(o.sol || {}) }; sol(g, t, s.x, s.y, s.r, { yH }); }
  if (o.montanas !== false) { montanas(g, yH, -40, 400, 170, { semilla: (o.semilla ?? 3) + 1 }); montanas(g, yH, 700, 1120, 190, { semilla: (o.semilla ?? 3) + 2 }); }
  rejilla(g, t, { yH, vel: o.vel, vx: o.vx, reflejo: o.sol === false ? null : (o.sol?.x ?? 540), ...(o.rejilla || {}) });
  if (o.palmeras) { palmera(g, 120, yH + 6, 420, { lado: 1, t }); palmera(g, 960, yH + 6, 360, { lado: -1, t: t + 2 }); }
}

/** Un cuarto de neón: la pared del fondo con rejilla cian (cuadrada) y el suelo con rejilla magenta.
 *  o: { yS (dónde se juntan pared y suelo: 1240), vel (0: quieto), color, color2 } */
export function sala(g, t, o = {}) {
  const yS = o.yS ?? 1240, color = o.color || LOOK.magenta, color2 = o.color2 || LOOK.cian;
  g.fillStyle = degradado(g, 0, 0, 0, yS, [[0, LOOK.fondo], [0.6, LOOK.fondo2], [1, mezcla(LOOK.cielo3, LOOK.fondo2, 0.4)]]);
  g.fillRect(0, 0, ANCHO, yS);
  const pared = new Path2D(), c = 120, desl = ((o.vel ?? 0) * t * c) % c;
  for (let x = -c + (desl % c); x <= ANCHO + c; x += c) { pared.moveTo(x, 0); pared.lineTo(x, yS); }
  for (let y = yS; y >= -c; y -= c) { pared.moveTo(0, y); pared.lineTo(ANCHO, y); }
  neon(g, pared, { color: color2, grosor: 1.6, halo: 10, alfa: 0.28, fijo: false });
  // una luz grande detrás de lo importante
  g.save(); g.globalCompositeOperation = 'lighter';
  const l = g.createRadialGradient(540, yS - 380, 0, 540, yS - 380, 760);
  l.addColorStop(0, rgba(color, 0.22)); l.addColorStop(1, rgba(color, 0));
  g.fillStyle = l; g.fillRect(0, 0, ANCHO, ALTO);
  g.restore();
  rejilla(g, t, { yH: yS, vel: o.vel ?? 0, color, paso: 170, foco: 700, brillo: 0.8 });
}

/** Marcos de neón que vienen hacia la cámara desde un punto de fuga (x, y). o: { vel (marcos por segundo: 1,2),
 *  forma ('rect' o 'circulo'), color, color2, n (8) } */
export function tunel(g, t, o = {}) {
  const fx = o.x ?? 540, fy = o.y ?? 900, vel = o.vel ?? 1.2, n = o.n ?? 9;
  const d = g.createRadialGradient(fx, fy, 0, fx, fy, 1300);
  d.addColorStop(0, LOOK.cielo3); d.addColorStop(0.25, LOOK.fondo2); d.addColorStop(1, LOOK.fondo);
  g.fillStyle = d; g.fillRect(0, 0, ANCHO, ALTO);
  const fase = (t * vel) % 1;
  // las aristas del túnel (de las esquinas al punto de fuga)
  const aristas = new Path2D();
  for (const [x, y] of [[-200, -300], [1280, -300], [-200, 2220], [1280, 2220], [540, -300], [540, 2220], [-200, 960], [1280, 960]]) { aristas.moveTo(fx + (x - fx) * 0.02, fy + (y - fy) * 0.02); aristas.lineTo(x, y); }
  neon(g, aristas, { color: o.color2 || LOOK.cian, grosor: 1.6, halo: 10, alfa: 0.4, fijo: false });
  for (let k = n; k >= 0; k--) {
    const z = k + 1 - fase, s = 1 / (z * 0.55), a = limita(1.4 - z / n) * limita(z * 1.2);
    if (s > 4) continue;
    const w = 760 * s, h = 1250 * s, color = k % 2 ? (o.color2 || LOOK.cian) : (o.color || LOOK.magenta);
    const p = o.forma === 'circulo' ? (() => { const q = new Path2D(); q.ellipse(fx, fy, w * 0.6, w * 0.6, 0, 0, Math.PI * 2); return q; })() : (() => { const q = new Path2D(); q.roundRect(fx - w / 2, fy - h / 2, w, h, 30 * s); return q; })();
    neon(g, p, { color, grosor: 2 + 5 * s, halo: 12 + 20 * s, alfa: a, fijo: false });
  }
}

/** Solo la noche: cielo con estrellas, sin horizonte, con un resplandor bajo (para una cifra, un titular, una idea). */
export function noche(g, t, o = {}) {
  cielo(g, t, ALTO, { estrellas: o.estrellas ?? 220, bruma: o.bruma ?? 0.6, semilla: o.semilla });
}
