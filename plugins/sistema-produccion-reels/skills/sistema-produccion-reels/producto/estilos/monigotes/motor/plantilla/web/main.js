// ---------- compositor: shots, transitions, captions, grade ----------
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
const WARP = window.WARP || null;
function warpMap(x, from, to) { const A = WARP.anchors; if (x <= A[0][from]) return x - A[0][from] + A[0][to]; for (let i = 0; i < A.length - 1; i++) if (x <= A[i + 1][from]) { const k = (x - A[i][from]) / (A[i + 1][from] - A[i][from]); return A[i][to] + k * (A[i + 1][to] - A[i][to]); } const L = A[A.length - 1]; return x - L[from] + L[to]; }
const toOld = t => WARP ? warpMap(t, 1, 0) : t, toNew = t => WARP ? warpMap(t, 0, 1) : t;
const DUR = WARP ? WARP.new_end + 0.6 : SHOTS[SHOTS.length - 1].end;
window.SHOT_SPANS = SHOTS.map((s, i) => [toNew(s.start), i === SHOTS.length - 1 ? DUR : toNew(s.end)]);
const TOTAL_FRAMES = Math.round(DUR * FPS);

// grain tiles
const grains = [];
for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const id = gc.createImageData(256, 256); const R = rng(k + 11); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); grains.push(g); }

// captions: 1-3 word chunks
const CHUNKS = (() => {
  const ch = []; let cur = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= 2 || (cur.text + ' ' + w.w).length > 13 || /[.,?!:;]$/.test(prev ? prev.w : '') || (prev && prev.line !== w.line);
    if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; }
  });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .5 ? n.s : c.e + .25; });
  return ch;
})();
// caption style: all lowercase, no punctuation (hyphens become spaces; letters, digits and % stay)
const capText = s => s.toLowerCase().replace(/[-\u2013\u2014]/g, ' ').replace(/[^\p{L}\p{N}% ]/gu, '').replace(/\s+/g, ' ').trim();
function drawCaption(ctx, t) {
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const k = clamp((t - c.s) / .1); const sc = .82 + .18 * backOut(k);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 1345); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  text(ctx, capText(c.text), 0, 0, 70, '#fff', '#111', 13, 'Poppins', 700);
  ctx.shadowColor = 'transparent'; text(ctx, capText(c.text), 0, 0, 70, '#fff', '#111', 0, 'Poppins', 700);
  ctx.restore();
}
function renderShot(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, t - s.start, t); ctx.restore();
}
function blit(src, dx, blur) {
  // horizontal motion blur by averaging shifted copies
  const n = blur > 2 ? 9 : 1;
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; out.globalAlpha = 1 / (k + 1); const x = dx + off; out.drawImage(src, x, 0); if (x > 0) out.drawImage(src, x - W, 0); if (x < 0) out.drawImage(src, x + W, 0); }
  out.restore();
}
function blitZoom(src, z) {
  // zoom con desenfoque: copias cada vez más grandes, del centro hacia fuera
  const n = z > 1.05 ? 7 : 1;
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const zz = n > 1 ? z * (1 + (k / (n - 1)) * (z - 1) * .18) : z; out.globalAlpha = 1 / (k + 1); out.drawImage(src, W / 2 - W * zz / 2, H / 2 - H * zz / 2, W * zz, H * zz); }
  out.restore();
}
function renderFrame(f) {
  const tNew = f / FPS; const t = Math.min(toOld(tNew), SHOTS[SHOTS.length - 1].end - 1e-3);
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  const WT = .2; // whip half-length (6 frames)
  out.setTransform(1, 0, 0, 1, 0, 0); out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
  let dx = 0, blur = 0, zoom = 1, iris = null;
  const prev = SHOTS[i - 1], last = i === SHOTS.length - 1;
  // las transiciones las dice el plano que se va (tr): 'cut' (corte), 'sigue' (nada: el mismo sitio partido en dos),
  // 'whip' (barrido hacia un lado), 'zoom' (se mete de golpe en el centro) o 'iris' (un círculo se cierra en s.iris
  // [x, y] y se abre en el plano siguiente, en su irisIn o en el centro)
  const salida = !last && t > s.end - WT ? easeIn((t - (s.end - WT)) / WT) : 0;
  const entradaK = prev && t < s.start + WT ? 1 - easeOut((t - s.start) / WT) : 0;
  if (s.tr === 'whip' && salida) { dx = -salida * 420; blur = salida * 260; }
  if (prev && prev.tr === 'whip' && entradaK) { dx = entradaK * 420; blur = entradaK * 260; }
  if (s.tr === 'zoom' && salida) zoom = 1 + salida * 1.2;
  if (prev && prev.tr === 'zoom' && entradaK) zoom = 1 + entradaK * .5;
  const IT = .32;
  if (s.tr === 'iris' && !last && t > s.end - IT) iris = [...(s.iris || [540, 900]), 1 - ease((t - (s.end - IT)) / IT)];
  if (prev && prev.tr === 'iris' && t < s.start + IT) iris = [...(s.irisIn || [540, 900]), ease((t - s.start) / IT)];
  renderShot(bctx, i, t);
  if (zoom !== 1) blitZoom(buf, zoom); else blit(buf, dx, blur);
  if (iris) { const [ix, iy, k] = iris; out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.beginPath(); out.rect(0, 0, W, H); out.arc(ix, iy, Math.max(0, k * 2300), 0, TAU, true); out.fillStyle = '#120c16'; out.fill('evenodd'); out.beginPath(); out.arc(ix, iy, Math.max(0, k * 2300), 0, TAU); out.lineWidth = 16; out.strokeStyle = INK; out.stroke(); out.restore(); }
  // grade: vignette + grain
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  const g = out.createRadialGradient(540, 900, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,20,.32)'); out.fillStyle = g; out.fillRect(0, 0, W, H);
  out.globalCompositeOperation = 'overlay'; out.globalAlpha = .07; const gr = grains[Math.floor(f) % 4]; const pat = out.createPattern(gr, 'repeat'); out.fillStyle = pat; out.translate((f * 37) % 256, (f * 91) % 256); out.fillRect(-256, -256, W + 512, H + 512);
  out.restore();
  if (window.SUBTITULOS !== false) drawCaption(out, tNew); // con el método de la carpeta, los subtítulos los pone ella
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.renderAt = (t) => renderFrame(t * FPS); // cualquier segundo, no solo fotogramas de 30 fps
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
