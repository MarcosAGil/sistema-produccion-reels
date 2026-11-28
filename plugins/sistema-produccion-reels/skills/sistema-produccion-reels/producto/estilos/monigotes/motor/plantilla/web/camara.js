// ---------- la cámara y el tiempo de la voz ----------
// Una cámara es { x, y, z, r }: mira al punto (x, y) del mundo con zoom z y giro r. Se pone con applyCam(ctx, cam, prof)
// antes de dibujar cada capa: prof 1 para lo de delante, menos para lo lejano (el cielo .08, las montañas .3): paralaje.
function applyCam(ctx, cam, depth = 1) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const z = 1 + (cam.z - 1) * depth;
  ctx.translate(W / 2, H / 2); ctx.rotate((cam.r || 0) * depth); ctx.scale(z, z);
  ctx.translate(-(540 + (cam.x - 540) * depth), -(960 + (cam.y - 960) * depth));
}

// cuándo dice la voz una palabra, en los segundos de los planos (los de video/escena/tiempos-ref.json). Se busca sin
// tildes ni signos: palabra('torcido'), palabra('caja', 2) la segunda vez, palabra('pujó', 1, 7) la primera de la frase 7.
const _norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ%]/g, '');
function _viejo(x) { // de los segundos de la voz de ahora a los de la toma con que se cronometró (si la voz cambió)
  const Wp = window.WARP; if (!Wp) return x; const A = Wp.anchors;
  if (x <= A[0][1]) return x - A[0][1] + A[0][0];
  for (let i = 0; i < A.length - 1; i++) if (x <= A[i + 1][1]) { const k = (x - A[i][1]) / (A[i + 1][1] - A[i][1]); return A[i][0] + k * (A[i + 1][0] - A[i][0]); }
  const L = A[A.length - 1]; return x - L[1] + L[0];
}
function _busca(p, n = 1, frase) {
  const q = _norm(p); let c = 0;
  for (const w of (typeof WORDS !== 'undefined' ? WORDS : [])) if (_norm(w.w) === q && (frase == null || w.line === frase - 1) && ++c === n) return w;
  throw new Error(`La voz no dice «${p}»${n > 1 ? ` ${n} veces` : ''}${frase ? ` en la frase ${frase}` : ''}.`);
}
const palabra = (p, n = 1, frase) => _viejo(_busca(p, n, frase).s);
const finPalabra = (p, n = 1, frase) => _viejo(_busca(p, n, frase).e);
// el principio y el final de una frase (1, 2, ...)
function frase(n) { const ws = (typeof WORDS !== 'undefined' ? WORDS : []).filter(w => w.line === n - 1); if (!ws.length) throw new Error(`No hay frase ${n}.`); return { inicio: _viejo(ws[0].s), fin: _viejo(ws[ws.length - 1].e) }; }

// cámara en mano: un vaivén suave (a, en píxeles) que nunca se para
const enMano2 = (t, a = 4) => shake(t * .35, a, 1, 2);
// una cámara que pasa por claves [[t, { x, y, z, r }], ...] sin tirones, con su vaivén en mano (mano: píxeles, 0 sin él)
function camara(t, claves, mano = 3) {
  const ks = claves.map(([tt, c]) => [tt, [c.x ?? 540, c.y ?? 960, c.z ?? 1, c.r ?? 0], c.ease]);
  const [x, y, z, r] = kf(t, ks);
  const h = mano ? enMano2(t, mano) : [0, 0];
  return { x: x + h[0], y: y + h[1], z, r };
}
// la sacudida de un golpe en t0: devuelve [dx, dy, giro] para sumar a la cámara (fuerza en píxeles; se apaga en dura)
function golpe(t, t0, fuerza = 30, dura = .3) {
  const k = t - t0; if (k < 0 || k > dura) return [0, 0, 0];
  const a = fuerza * (1 - k / dura), s = shake(t * 3, a, 3);
  return [s[0], s[1], s[0] * .0006];
}
// suma golpes a una cámara: conGolpes(cam, t, [[t0, fuerza], ...])
function conGolpes(cam, t, golpes) { const c = Object.assign({}, cam); for (const [t0, f, d] of golpes) { const g = golpe(t, t0, f, d); c.x += g[0]; c.y += g[1]; c.r = (c.r || 0) + g[2]; } return c; }
// un empujón de zoom en una palabra (sube y vuelve): devuelve cuánto sumar a z
const empujon = (t, t0, cuanto = .08, dura = .5) => cuanto * Math.sin(Math.PI * clamp((t - t0) / dura)) * (t >= t0 ? 1 : 0);

// el tiempo de las cosas: aparece (0..1 con rebote) desde t0 en dura; se va (1..0) desde t1; las dos a la vez:
const aparece = (t, t0, dura = .25) => backOut(clamp((t - t0) / dura));
const seVa = (t, t1, dura = .2) => 1 - easeIn(clamp((t - t1) / dura));
const vive = (t, t0, t1, dentro = .25, fuera = .2) => Math.min(aparece(t, t0, dentro), seVa(t, t1, fuera));
// un tramo 0..1 suave entre a y b (como k.suave(k.tramo()) del kit)
const tramo = (t, a, b, fn = ease) => fn(clamp((t - a) / (b - a)));

// QUÉ VE UNA CÁMARA: el rectángulo del mundo que entra en el cuadro con la cámara cam (a la profundidad prof; sin contar
// el giro). vista(cam) da { x0, y0, x1, y1 }. Úsalo antes de colocar nada: lo que importa tiene que caber entero.
function vista(cam, prof = 1) {
  const z = 1 + (cam.z - 1) * prof, cx = 540 + (cam.x - 540) * prof, cy = 960 + (cam.y - 960) * prof;
  return { x0: cx - 540 / z, x1: cx + 540 / z, y0: cy - 960 / z, y1: cy + 960 / z, z };
}
// de un punto del mundo a la pantalla (1080 × 1920) con la cámara cam: para saber si una cara cae en la franja de los
// subtítulos (y de 1250 a 1420) o en la columna que tapa Instagram (x > 950 desde y 1050)
function aPantalla(cam, X, Y, prof = 1) { const v = vista(cam, prof); return [(X - v.x0) * v.z, (Y - v.y0) * v.z]; }
// la cámara que encuadra una caja del mundo [x0, y0, x1, y1] dentro de la zona útil (x 100 a 950, y 270 a 1250, la parte
// libre de subtítulos), lo más cerca posible: camaraPara([300, 600, 900, 1400]) da { x, y, z }. margen en píxeles de pantalla.
function camaraPara(caja, margen = 30) {
  const [x0, y0, x1, y1] = caja, uw = 850 - margen * 2, uh = 980 - margen * 2;
  const z = Math.min(uw / (x1 - x0), uh / (y1 - y0));
  // el centro de la caja tiene que caer en el centro de la zona útil (525, 760), no en el del cuadro (540, 960)
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return { x: cx - (525 - 540) / z, y: cy - (760 - 960) / z, z };
}
