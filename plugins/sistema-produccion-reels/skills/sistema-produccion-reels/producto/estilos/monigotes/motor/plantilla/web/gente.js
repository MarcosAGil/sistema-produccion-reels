// ---------- la gente: peinados, ropa, caras, poses y manos que cogen cosas (todo sobre drawStick, de cuerpo.js) ----------
// Un monigote se dibuja con persona(ctx, REPARTO.tu, { x, y, s, cara: 'orgulloso', pose: POSES.abraza, ... }).
// Medidas del monigote, en unidades de su tamaño s (s = alto aproximado, de los pies a lo alto de la cabeza):
// pies en y = 0, cadera -.3, hombros -.535, cabeza en -.765 con radio .19. x crece hacia su derecha (flip = -1 lo gira).

// más colores de camiseta: [color, raya] (si son iguales, lisa)
Object.assign(PAL, {
  orange: ['#f08a3a', '#f08a3a'], pink: ['#e85d9a', '#e85d9a'], teal: ['#2fb3b0', '#2fb3b0'], white: ['#f4f1ea', '#f4f1ea'],
  grey: ['#8d8f9a', '#8d8f9a'], redStripe: ['#e0392f', '#f6f1e8'], greenStripe: ['#3fa35b', '#f6f1e8'], black: ['#3a3440', '#3a3440'],
});

// un corazón con su punta abajo, centrado en (x, y), de ancho ~2s
function corazonForma(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * .9);
  ctx.bezierCurveTo(x - s * 1.2, y + s * .1, x - s * 1.05, y - s * .95, x, y - s * .38);
  ctx.bezierCurveTo(x + s * 1.05, y - s * .95, x + s * 1.2, y + s * .1, x, y + s * .9); ctx.closePath();
}
// la bata de laboratorio: dos solapas blancas por encima de la camiseta, hasta medio muslo
function drawBata(ctx, col, tTop, lw) {
  for (const sd of [-1, 1]) {
    path(ctx, [[sd * .135, tTop + .03], [sd * .03, tTop + .02], [sd * .025, tTop + .16], [sd * .045, -.16], [sd * .15, -.17], [sd * .145, tTop + .1]]);
    fillStroke(ctx, col, lw);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(60,70,110,.12)'; ctx.fillRect(sd > 0 ? .07 : -.2, tTop, .13, .6); ctx.restore();
  }
  rrect(ctx, .055, -.33, .06, .05, .01); fillStroke(ctx, col, lw * .8); // bolsillo
  line(ctx, .07, -.335, .075, -.37, .008, '#2f63c9'); // un boli
}

// peinados y gorros: hat: 'pelo' | 'flequillo' | 'coleta' | 'mono' | 'rizos' | 'melena' | 'calvo' | 'gorra' | 'gorro' |
// 'casco' | 'none'
// Color del pelo: o.pelo; de la gorra o el casco: o.hatCol.
function casquete(ctx, hx, hy, hr, bajo = .42) {
  // la parte de arriba de la cabeza, cortada por una línea a la altura de la frente
  const yb = hy - hr * bajo, a = Math.asin(clamp((hy - yb) / (hr + .012), -1, 1));
  ctx.beginPath(); ctx.arc(hx, hy, hr + .012, Math.PI + a, -a); ctx.closePath();
}
const PELOS = {
  pelo: { delante(ctx, hx, hy, hr, lw, o) {
    const c = o.pelo || '#4a2f22';
    ctx.beginPath(); ctx.arc(hx, hy, hr + .014, Math.PI + .25, -.25);
    ctx.quadraticCurveTo(hx + hr * .5, hy - hr * .45, hx + hr * .05, hy - hr * .58);
    ctx.quadraticCurveTo(hx - hr * .45, hy - hr * .5, hx - hr * .95, hy - hr * .22); ctx.closePath();
    fillStroke(ctx, c, lw);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.22)'; ellipse(ctx, hx - hr * .35, hy - hr * .8, hr * .3, hr * .09, -.3); ctx.fill(); ctx.restore();
  } },
  flequillo: { delante(ctx, hx, hy, hr, lw, o) {
    const c = o.pelo || '#2b2230';
    ctx.beginPath(); ctx.arc(hx, hy, hr + .016, Math.PI + .05, -.05);
    const n = 5; for (let i = 0; i <= n; i++) { const x = hx + hr * (1 - 2 * i / n); ctx.lineTo(x, hy - hr * (i % 2 ? .3 : .5)); }
    ctx.closePath(); fillStroke(ctx, c, lw);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.2)'; ellipse(ctx, hx - hr * .3, hy - hr * .82, hr * .3, hr * .08, -.3); ctx.fill(); ctx.restore();
  } },
  coleta: {
    detras(ctx, hx, hy, hr, lw, o) { ctx.beginPath(); ctx.moveTo(hx + hr * .7, hy - hr * .65); ctx.quadraticCurveTo(hx + hr * 1.9, hy - hr * .7, hx + hr * 1.55, hy + hr * .55); ctx.quadraticCurveTo(hx + hr * 1.3, hy - hr * .1, hx + hr * .8, hy - hr * .2); ctx.closePath(); fillStroke(ctx, o.pelo || '#c2552b', lw); },
    delante(ctx, hx, hy, hr, lw, o) { PELOS.pelo.delante(ctx, hx, hy, hr, lw, Object.assign({}, o, { pelo: o.pelo || '#c2552b' })); circle(ctx, hx + hr * .92, hy - hr * .55, .025); fillStroke(ctx, o.hatCol || '#e85d9a', lw * .8); },
  },
  mono: {
    detras(ctx, hx, hy, hr, lw, o) { circle(ctx, hx, hy - hr * 1.12, hr * .42); fillStroke(ctx, o.pelo || '#2b2230', lw); },
    delante(ctx, hx, hy, hr, lw, o) { PELOS.pelo.delante(ctx, hx, hy, hr, lw, Object.assign({}, o, { pelo: o.pelo || '#2b2230' })); },
  },
  rizos: { delante(ctx, hx, hy, hr, lw, o) {
    const c = o.pelo || '#3a2418', pts = [];
    for (let i = 0; i <= 9; i++) { const a = Math.PI + .15 + i / 9 * (Math.PI - .3); pts.push([hx + Math.cos(a) * (hr + .01), hy + Math.sin(a) * (hr + .01)]); }
    ctx.beginPath(); for (const [x, y] of pts) { ctx.moveTo(x + .05, y); ctx.arc(x, y, .05, 0, TAU); } fillStroke(ctx, c, lw);
    ctx.beginPath(); for (const [x, y] of pts) { ctx.moveTo(x + .03, y); ctx.arc(x, y, .03, 0, TAU); } ctx.fillStyle = c; ctx.fill();
  } },
  melena: {
    detras(ctx, hx, hy, hr, lw, o) { const c = o.pelo || '#6a3a22'; ctx.beginPath(); ctx.moveTo(hx - hr * 1.05, hy - hr * .2); ctx.quadraticCurveTo(hx - hr * 1.25, hy + hr * 1.1, hx - hr * .75, hy + hr * 1.35); ctx.lineTo(hx + hr * .75, hy + hr * 1.35); ctx.quadraticCurveTo(hx + hr * 1.25, hy + hr * 1.1, hx + hr * 1.05, hy - hr * .2); ctx.closePath(); fillStroke(ctx, c, lw); },
    delante(ctx, hx, hy, hr, lw, o) { const c = o.pelo || '#6a3a22'; ctx.beginPath(); ctx.arc(hx, hy, hr + .016, Math.PI + .02, -.02); ctx.quadraticCurveTo(hx + hr * .7, hy - hr * .6, hx + hr * .1, hy - hr * .55); ctx.quadraticCurveTo(hx - hr * .5, hy - hr * .5, hx - hr * 1.0, hy - hr * .05); ctx.closePath(); fillStroke(ctx, c, lw); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.22)'; ellipse(ctx, hx - hr * .3, hy - hr * .82, hr * .32, hr * .09, -.3); ctx.fill(); ctx.restore(); },
  },
  gorro: { delante(ctx, hx, hy, hr, lw, o) {
    const c = o.hatCol || '#7a4bc4';
    casquete(ctx, hx, hy, hr * 1.04, .3); fillStroke(ctx, c, lw);
    ctx.save(); casquete(ctx, hx, hy, hr * 1.04, .3); ctx.clip(); for (let i = -4; i <= 4; i++) line(ctx, hx + i * .04, hy - hr * 1.2, hx + i * .04, hy, .008, 'rgba(0,0,0,.15)'); ctx.restore();
    rrect(ctx, hx - hr * 1.08, hy - hr * .42, hr * 2.16, .06, .025); fillStroke(ctx, mix(c, '#ffffff', .3), lw);
    circle(ctx, hx, hy - hr * 1.12, .045); fillStroke(ctx, mix(c, '#ffffff', .5), lw * .8);
  } },
  calvo: { delante(ctx, hx, hy, hr, lw, o) {
    for (const sd of [-1, 1]) { ellipse(ctx, hx + sd * hr * .92, hy - hr * .1, .035, .07, sd * .2); fillStroke(ctx, o.pelo || '#9a9aa4', lw * .8); }
    ellipse(ctx, hx - hr * .3, hy - hr * .7, hr * .22, hr * .08, -.4); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
  } },
  gorra: { delante(ctx, hx, hy, hr, lw, o) {
    const c = o.hatCol || '#e0392f';
    ctx.beginPath(); ctx.moveTo(hx + hr * .2, hy - hr * .42); ctx.quadraticCurveTo(hx + hr * 1.5, hy - hr * .5, hx + hr * 1.55, hy - hr * .3); ctx.lineTo(hx + hr * .5, hy - hr * .25); ctx.closePath(); fillStroke(ctx, mix(c, '#000000', .2), lw);
    casquete(ctx, hx, hy, hr, .38); fillStroke(ctx, c, lw);
    ctx.save(); casquete(ctx, hx, hy, hr, .38); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ellipse(ctx, hx - hr * .3, hy - hr * .8, hr * .35, hr * .1, -.3); ctx.fill(); ctx.restore();
    circle(ctx, hx, hy - hr - .01, .022); fillStroke(ctx, c, lw * .8);
  } },
  casco: { delante(ctx, hx, hy, hr, lw, o) {
    const c = o.hatCol || '#f2b52a';
    rrect(ctx, hx - hr * 1.2, hy - hr * .5, hr * 2.4, .045, .02); fillStroke(ctx, c, lw);
    casquete(ctx, hx, hy - .01, hr * 1.02, .38); fillStroke(ctx, c, lw);
    rrect(ctx, hx - .02, hy - hr * 1.18, .04, hr * .72, .015); fillStroke(ctx, mix(c, '#ffffff', .35), lw * .7);
  } },
};

// las caras con nombre: face de drawStick (eyes, mouth, brow...). cara('orgulloso', { look: [1, 0] }) añade o cambia.
const CARAS = {
  normal: { eyes: 'normal', mouth: 'smile' },
  feliz: { eyes: 'happy', mouth: 'grin' },
  orgulloso: { eyes: 'smug', mouth: 'smirk', browAng: .25 },
  enamorado: { eyes: 'heart', mouth: 'grin' },
  sorpresa: { eyes: 'wide', mouth: 'o', browUp: 1 },
  miedo: { eyes: 'wide', mouth: 'teeth', browUp: 1, browAng: -.35 },
  enfado: { eyes: 'normal', mouth: 'frown', browAng: .45, pupil: .55 },
  triste: { eyes: 'normal', mouth: 'frown', browAng: -.35, look: [0, .5] },
  dudoso: { eyes: 'normal', mouth: 'flat', browOne: 1, look: [.6, -.4] },
  listo: { eyes: 'smug', mouth: 'smirk', browOne: -1 },
  concentrado: { eyes: 'squint', mouth: 'tongue', browAng: .3 },
  agobiado: { eyes: 'wide', mouth: 'wave', browAng: -.3, browUp: 1 },
  aburrido: { eyes: 'half', mouth: 'flat', look: [.5, .2] },
  mareado: { eyes: 'spiral', mouth: 'o' },
  ko: { eyes: 'x', mouth: 'o' },
  dormido: { eyes: 'closed', mouth: 'flat', brow: false },
  deslumbrado: { eyes: 'star', mouth: 'open' },
  risa: { eyes: 'happy', mouth: 'open', browUp: 1 },
};
const cara = (nombre, extra) => Object.assign({}, CARAS[nombre] || CARAS.normal, extra);

// las poses: { arms, legs } en ángulos (las de cuerpo.js: POSE.idle, POSE.handsUp, POSE.hips). Las que se mueven son
// funciones del tiempo: POSES.anda(t), POSES.corre(t), POSES.saluda(t), POSES.aplaude(t), POSES.salta(u).
const POSES = {
  quieto: POSE.idle,
  manosArriba: POSE.handsUp,
  brazosEnJarras: POSE.hips,
  senala: { arms: { L: [.3, -.1], R: [1.75, -.05] }, legs: { L: [.12, -.04], R: [.12, -.04] } },
  senalaArriba: { arms: { L: [.3, -.1], R: [2.75, -.1] }, legs: { L: [.12, -.04], R: [.12, -.04] } },
  encoge: { arms: { L: [1.15, 1.25], R: [1.15, 1.25] }, legs: { L: [.1, -.04], R: [.1, -.04] } },
  piensa: { arms: { L: [.9, -2.1], R: { ik: [.05, -.6], bend: -1 } }, legs: { L: [.1, -.04], R: [.1, -.04] } },
  celebra: { arms: { L: [2.25, .45], R: [2.25, .45] }, legs: { L: [.3, -.25], R: [.3, -.25] } },
  abraza: { arms: { L: { ik: [-.13, -.42], bend: 1 }, R: { ik: [.13, -.42], bend: 1 } }, legs: { L: [.12, -.04], R: [.12, -.04] } },
  carga: { arms: { L: { ik: [-.16, -.33], bend: 1 }, R: { ik: [.16, -.33], bend: 1 } }, legs: { L: [.16, -.06], R: [.16, -.06] } },
  ofrece: { arms: { L: [.3, -.1], R: { ik: [.36, -.5], bend: -1 } }, legs: { L: [.12, -.04], R: [.12, -.04] } },
  puja: { arms: { L: [.35, -.15], R: [2.9, -.05] }, legs: { L: [.12, -.04], R: [.12, -.04] } },
  presume: { arms: { L: [.9, -2.1], R: [1.9, -.4] }, legs: { L: [.18, -.04], R: [.06, -.04] } },
  sentado: { arms: { L: [.5, -.6], R: [.5, -.6] }, legs: { L: [1.5, -1.5], R: [1.45, -1.5] } },
  teclea: { arms: { L: { ik: [-.05, -.36], bend: -1 }, R: { ik: [.26, -.36], bend: -1 } }, legs: { L: [1.5, -1.5], R: [1.45, -1.5] } },
  miraMovil: { arms: { L: [.3, -.1], R: { ik: [.1, -.62], bend: -1 } }, legs: { L: [.12, -.04], R: [.12, -.04] } },
  empuja: { arms: { L: { ik: [.25, -.45], bend: -1 }, R: { ik: [.3, -.4], bend: -1 } }, legs: { L: [-.25, -.05], R: [.45, -.2] } },
  anda: (t, vel = 9, amp = .55) => ({ legs: { L: [Math.sin(t * vel) * amp + .05, -Math.max(0, Math.sin(t * vel + 1)) * .7], R: [-Math.sin(t * vel) * amp + .05, -Math.max(0, -Math.sin(t * vel + 1)) * .7] }, arms: { L: [.3 - Math.sin(t * vel) * amp, -.3], R: [.3 + Math.sin(t * vel) * amp, -.3] } }),
  corre: (t) => POSES.anda(t, 18, .8),
  saluda: (t) => ({ arms: { L: [.3, -.1], R: [2.6, .5 + Math.sin(t * 14) * .45] }, legs: { L: [.12, -.04], R: [.12, -.04] } }),
  aplaude: (t) => { const k = Math.abs(Math.sin(t * 12)); return { arms: { L: { ik: [-.02 - k * .1, -.5], bend: -1 }, R: { ik: [.02 + k * .1, -.5], bend: -1 } }, legs: { L: [.12, -.04], R: [.12, -.04] } }; },
  // tumbado y recostado giran desde la cadera (pivote -.3), no desde los pies. La cadera queda a .3 s sobre o.y: para
  // tumbar a alguien en una superficie de altura Y (cama, tumbona, suelo), pon y: Y + .17 * s (tumbado) o Y + .28 * s
  // (recostado, con Y el asiento de drawTumbona). La cabeza queda a la izquierda; con flip: -1, a la derecha. Sombra: shadow: false y una sombra() larga.
  tumbado: { arms: { L: [.2, -.05], R: [.2, -.05] }, legs: { L: [.03, 0], R: [.03, 0] }, lean: -1.5708, pivote: -.3 },
  recostado: { arms: { L: [.25, -.3], R: [.7, -1.1] }, legs: { L: [.45, -.45], R: [.3, -.3] }, lean: -.95, pivote: -.3 },
  salta: (u) => ({ arms: { L: [lerp(.4, 2.7, u), .3], R: [lerp(.4, 2.7, u), .3] }, legs: { L: [lerp(.2, .6, u), lerp(-.2, -1.1, u)], R: [lerp(.2, .5, u), lerp(-.2, -1.0, u)] } }),
};
// mezcla dos poses (u 0..1): de pie a sentado, de señalar a celebrar...
function mezclaPose(A, B, u) {
  const I = POSE.idle, P = (X, k) => Object.assign({}, I[k], X[k] || {}); // lo que no diga una pose, de pie quieto
  A = { arms: P(A, 'arms'), legs: P(A, 'legs') }; B = { arms: P(B, 'arms'), legs: P(B, 'legs') };
  const m = (a, b) => (a.ik || b.ik) ? { ik: lerp2(manoLocal(a), manoLocal(b), u), bend: (u < .5 ? a : b).bend || -1 } : [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  return { arms: { L: m(A.arms.L, B.arms.L), R: m(A.arms.R, B.arms.R) }, legs: { L: m(A.legs.L, B.legs.L), R: m(A.legs.R, B.legs.R) } };
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function manoLocal(a, side = 1) { if (a.ik) return a.ik; const p = limbPts(side * .1, -.535, side, a[0], a[1], .14, .13); return [p[2][0], p[2][1]]; }

// el reparto: personajes de partida (cada vídeo hace los suyos con C(REPARTO.tu, {...}))
const REPARTO = {
  tu: { cols: PAL.blue, hat: 'pelo' },
  amigo: { cols: PAL.orange, hat: 'gorra', hatCol: '#2fb3b0' },
  amiga: { cols: PAL.pink, hat: 'coleta' },
  experta: { cols: PAL.purple, hat: 'mono', bata: true, gafas: true },
  experto: { cols: PAL.teal, hat: 'calvo', bata: true, gafas: true, bigote: true },
  jefe: { cols: PAL.white, hat: 'pelo', pelo: '#9a9aa4', corbata: '#e0392f' },
  obrero: { cols: PAL.orange, hat: 'casco', vest: '#f2e04a' },
  vecino: { cols: PAL.green, hat: 'rizos' },
  chica: { cols: PAL.yellow, hat: 'melena' },
  abuela: { cols: PAL.purple, hat: 'mono', pelo: '#c9c6cf', gafas: true },
  gente: { cols: PAL.grey, hat: 'none' },
};

// una persona: base (de REPARTO) + lo de este fotograma. Atajos: cara: 'nombre' y pose: POSES.x (o el resultado de
// POSES.anda(t)); lo demás, como drawStick (x, y, s, flip, lean, squash, bob, headTilt, alpha, prop, propBehind...).
function persona(ctx, base, o = {}) {
  const r = Object.assign({}, base, o.pose || {}, o);
  if (typeof o.cara === 'string') r.face = cara(o.cara, o.face);
  else if (o.cara) r.face = o.cara;
  if (r.face && r.face.eyes === 'spiral' || r.face && r.face.eyes === 'heart') r.t = o.t != null ? o.t : r.t;
  drawStick(ctx, r);
  return r;
}
// para que una mano llegue a un punto del mundo (X, Y): arms: { R: hacia(o, X, Y) }
function hacia(o, X, Y, bend = -1) { const s = o.s || 400, f = o.flip || 1; return { ik: [(X - o.x) / s * f, (Y - o.y) / (s * (o.squash || 1))], bend }; }
// EL ALCANCE DE UN BRAZO: el hombro está a (±.1 s, -.535 s) de los pies y la mano llega, con el brazo estirado, a .27 s
// del hombro. hacia() a un punto más lejos deja el brazo estirado y corto. llega(o, X, Y, lado) dice si alcanza.
const ALCANCE = .27;
function hombro(o, lado = 'R') { const s = o.s || 400, f = o.flip || 1, sd = lado === 'R' ? 1 : -1; return [o.x + sd * .1 * s * f, o.y - .535 * s * (o.squash || 1)]; }
function llega(o, X, Y, lado = 'R') { const [hx, hy] = hombro(o, lado); return Math.hypot(X - hx, Y - hy) <= ALCANCE * (o.s || 400) * .98; }
// apoyar o tocar algo que está al lado (una estantería, una pared, una máquina, el hombro de otro): una mano en (X, Y) y
// la otra quieta. Si no llega, acerca a la persona: el x que le toca para tocarlo a .8 del alcance es cercaDe(o, X, Y).
// pose: apoya(o, X, Y) o apoya(o, X, Y, 'L', POSES.brazosEnJarras)
function apoya(o, X, Y, lado = 'R', resto = POSES.quieto) {
  const r = mezclaPose(resto, resto, 0), b = hacia(o, X, Y, -1);
  r.arms = Object.assign({}, r.arms, { [lado]: b }); return r;
}
function cercaDe(o, X, Y, lado = 'R') { const s = o.s || 400, f = o.flip || 1, sd = lado === 'R' ? 1 : -1, dy = (o.y - .535 * s) - Y, d = ALCANCE * s * .8, dx = Math.sqrt(Math.max(0, d * d - dy * dy)); return X - sd * f * (.1 * s + dx); }
// dónde está su mano (en el mundo) con unos ángulos dados; side -1 izquierda, 1 derecha
function dondeMano(o, side, ang) {
  const s = o.s || 400, f = o.flip || 1, al = o.armLen || 1;
  let a = ang; if (ang.ik) a = ik(side, side * .1, -.535, ang.ik[0], ang.ik[1], .14 * al, .13 * al, ang.bend || 1);
  const p = limbPts(side * .1, -.535, side, a[0], a[1], .14 * al, .13 * al);
  return [o.x + p[2][0] * s * f, o.y + p[2][1] * s * (o.squash || 1)];
}
// algo en la mano, dibujado a tamaño del mundo: prop: enMano('R', s, (ctx) => drawTaza(ctx, 0, 0, 80))
// (ctx ya está en la mano; gira con el brazo si gira = true)
function enMano(lado, s, dibuja, gira = false, flip = 1) {
  return (c, k, h, a, side) => { if (k !== lado) return; c.save(); c.translate(h[0], h[1]); if (gira) c.rotate(-side * a); c.scale(flip / s, 1 / s); dibuja(c, side); c.restore(); };
}
// el centro de la cabeza en el mundo (para poner encima corazones, una gota, un bocadillo)
const cabeza = (o) => [o.x, o.y - .765 * (o.s || 400) * (o.squash || 1)];
// una cara sola sobre cualquier cosa redonda (x, y su centro; r su radio): para dar vida a un objeto, un virus, una
// gota, una moneda. caraEn(ctx, x, y, 80, 'feliz', t) o con piezas: caraEn(ctx, x, y, 80, cara('triste', { look: [1, 0] }))
function caraEn(ctx, x, y, r, nombre = 'normal', t = 0) {
  const f = typeof nombre === 'string' ? cara(nombre) : nombre;
  ctx.save(); ctx.translate(x, y); ctx.scale(r / .19, r / .19); ctx.translate(0, .765);
  drawFace(ctx, 0, -.765, .19, f, { t }); ctx.restore();
}
