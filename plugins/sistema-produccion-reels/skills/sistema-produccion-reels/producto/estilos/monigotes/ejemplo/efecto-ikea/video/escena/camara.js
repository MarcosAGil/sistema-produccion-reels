// ---------- la cámara y el tiempo de la voz ----------
// Una cámara es { x, y, z, r }: mira al punto (x, y) del mundo con zoom z y giro r. Se pone con applyCam(ctx, cam, prof)
// (env.js): prof 1 para lo de delante, menos para lo lejano (el cielo .08, las montañas .3): eso da paralaje.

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
