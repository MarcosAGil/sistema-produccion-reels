// cristal.js: los materiales del look aurora. Todo lo que no es fondo es cristal esmerilado o línea de luz.
//   cristal(g, camino, caja, o)   el cristal esmerilado de la fuente sobre cualquier camino: lo de detrás desenfocado
//                                 (30 px) y saturado (×1,38), un 8,5 % de luz blanca, brillo interior en el canto,
//                                 un reflejo ancho en diagonal y el filo de luz de 2 px, más claro arriba a la izquierda
//   panel(g, x, y, an, al, o)     una tarjeta de cristal (con contenido dentro) que entra subiendo, y puede ir inclinada
//   silueta(g, partes, o)         una cosa de cristal hecha de varias formas base con UN solo contorno de luz: así se
//                                 dibuja cualquier objeto o persona nueva (mira figuras.js y personas.js)
//   linea(g, camino, o)           la línea de luz: blanca (o en degradado violeta → cian) con un resplandor suave
//   orbe(g, x, y, r, o)           la bola de aurora (de lila claro a cian), con su filo
//   lente(g, x, y, an, al, o)     la lente de cristal líquido: aumenta lo de detrás, separa los colores en el borde y
//                                 tiene brillo especular. Es la lupa del look (el momento fuerte de la fuente)
//   sombra(g, camino, o)          la sombra índigo, suave y ancha, que dejan los cristales sobre la luz
//   esmerilado(g)                 lo que hay dibujado, desenfocado y saturado (lo usan los cristales)
// Adaptado a canvas 2D de los sombreadores FS_CARD y FS_LENS de mg-styles-15 (demo 12, MIT: LICENCIA-mg-styles-15.txt).
import { LOOK, ANCHO, ALTO, P, rgba, limita, lienzo, degradado, TAU } from './base.js';

const Q = 4;   // el cristal se desenfoca a 1/4 de resolución (270 × 480): es borroso de todas formas
/** Lo que hay dibujado en el lienzo de g, desenfocado radio px y saturado: un lienzo de 270 × 480. */
export function esmerilado(g, radio = LOOK.esmerilado, satura = 1.38) {
  const [c, e] = lienzo('esmerilado', ANCHO / Q, ALTO / Q);
  e.fillStyle = LOOK.fondo; e.fillRect(0, 0, ANCHO / Q, ALTO / Q);
  e.filter = `blur(${radio / Q}px) saturate(${satura})`;
  e.drawImage(g.canvas, -8, -8, ANCHO / Q + 16, ALTO / Q + 16);
  e.filter = 'none';
  return c;
}

/** La sombra suave que deja un cristal: o { y (caída, 30), blur (70), a (0,34) }. Se pinta antes que el cristal. */
export function sombra(g, camino, o = {}) {
  const m = g.getTransform(), p = new Path2D();
  p.addPath(camino, new DOMMatrix().translateSelf(-30000, 0).multiplySelf(m));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.shadowColor = `rgba(3,2,20,${o.a ?? 0.34})`; g.shadowBlur = o.blur ?? 70; g.shadowOffsetX = 30000; g.shadowOffsetY = o.y ?? 30;
  g.fillStyle = '#000'; g.fill(p);
  g.restore();
}

/** El cristal esmerilado sobre un camino. caja: [x, y, an, al] del camino (para los degradados). o: {
 *    esmerilado (px de desenfoque, 30), blanco (la luz que suma, 0,085), tinte (un color que tiñe un poco el cristal),
 *    borde (grueso del filo, 2), filo (alfa del filo en el lado de la luz, 0,75), brillo (de -1 a 1: dónde va el
 *    destello que cruza; null, sin), sombra (true), contenido (fn(g, caja): lo que va dentro, recortado) } */
export function cristal(g, camino, caja, o = {}) {
  const [x, y, w, h] = caja;
  if (o.sombra !== false) sombra(g, camino, typeof o.sombra === 'object' ? o.sombra : {});
  const fr = esmerilado(g, o.esmerilado ?? LOOK.esmerilado);
  g.save();
  g.clip(camino);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fr, 0, 0, ANCHO, ALTO); g.restore();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = `rgba(255,255,255,${o.blanco ?? LOOK.blanco})`; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  g.fillStyle = 'rgba(3,3,8,1)'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  if (o.tinte) { g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(o.tinte, 0.12); g.fillRect(x, y, w, h); g.globalCompositeOperation = 'lighter'; }
  // arriba a la izquierda, un poco más claro
  g.fillStyle = (() => { const d = g.createLinearGradient(x, y, x + w * 0.45, y + h * 0.9); d.addColorStop(0, 'rgba(255,255,255,0.06)'); d.addColorStop(1, 'rgba(255,255,255,0)'); return d; })();
  g.fillRect(x, y, w, h);
  // el reflejo ancho en diagonal (una caja de luz reflejada) y el destello que cruza
  const diag = (s, ancho, a) => {
    const L = Math.hypot(w, h), ux = 0.8, uy = 0.6, cx = x + w / 2, cy = y + h / 2, px = cx + ux * s * L * 0.5, py = cy + uy * s * L * 0.5;
    const d = g.createLinearGradient(px - ux * ancho * L, py - uy * ancho * L, px + ux * ancho * L, py + uy * ancho * L);
    d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(0.5, `rgba(255,255,255,${a})`); d.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = d; g.fillRect(x, y, w, h);
  };
  diag(o.reflejo ?? -0.35, 0.32, 0.045);
  if (o.brillo != null && Math.abs(o.brillo) < 1.3) diag(o.brillo, 0.1, 0.11);
  // el canto coge luz: un brillo interior suave, más fuerte del lado de la luz (arriba a la izquierda)
  const d = g.createLinearGradient(x, y, x + w, y + h);
  d.addColorStop(0, 'rgba(255,255,255,0.22)'); d.addColorStop(0.5, 'rgba(255,255,255,0.07)'); d.addColorStop(1, 'rgba(255,255,255,0.10)');
  g.filter = 'blur(9px)'; g.strokeStyle = d; g.lineWidth = 22; g.stroke(camino); g.filter = 'none';
  g.globalCompositeOperation = 'source-over';
  if (o.contenido) { g.save(); o.contenido(g, caja); g.restore(); }
  // el filo de luz: 2 px por dentro, del 75 % del lado de la luz al 14 % del otro
  const fa = o.filo ?? 0.75, f = g.createLinearGradient(x, y, x + w, y + h);
  f.addColorStop(0, `rgba(255,255,255,${fa})`); f.addColorStop(0.45, `rgba(255,255,255,${fa * 0.32})`); f.addColorStop(1, `rgba(255,255,255,${fa * 0.2})`);
  g.strokeStyle = f; g.lineWidth = (o.borde ?? LOOK.borde) * 2; g.stroke(camino);
  g.restore();
}

/** Una tarjeta de cristal. o: las de cristal, y además { radio (44), p ({ a, dy } de aparece(): entra subiendo),
 *  giro (grados), inclina (de -1 a 1: la tarjeta se tuerce como si girara en el espacio) }. Devuelve su caja. */
export function panel(g, x, y, an, al, o = {}) {
  const p = o.p ?? { a: 1, dy: 0 }, a = typeof p === 'number' ? p : p.a, dy = typeof p === 'number' ? LOOK.subida * (1 - p) : p.dy;
  if (a <= 0.001) return [x, y, an, al];
  g.save();
  g.globalAlpha *= limita(a);
  g.translate(0, dy);
  if (o.giro || o.inclina) {
    const cx = x + an / 2, cy = y + al / 2, k = o.inclina || 0;
    g.translate(cx, cy); g.rotate(((o.giro || 0) * Math.PI) / 180); g.transform(1 - Math.abs(k) * 0.04, k * 0.07, 0, 1, 0, 0); g.translate(-cx, -cy);
  }
  cristal(g, P.rect(x, y, an, al, o.radio ?? LOOK.redondeo), [x, y, an, al], o);
  g.restore();
  return [x, y, an, al];
}

/** La línea de luz del look. o: { color ('#ffffff'), degradado ([x0, y0, x1, y1]: de violeta a cian a lo largo),
 *  colores (los del degradado), grosor (LOOK.linea; fijo con el zoom), alfa (0,95), brillo (px de resplandor, 14),
 *  u (0 a 1: lo dibujado), largo (lo que mide el camino, para u), punta ('round' o 'butt') } */
export function linea(g, camino, o = {}) {
  const m = g.getTransform(), zoom = Math.hypot(m.a, m.b) || 1;
  if (o.u != null && o.u <= 0) return;
  g.save();
  g.globalAlpha *= o.alfa ?? 0.95; g.lineCap = o.punta || 'round'; g.lineJoin = 'round';
  g.lineWidth = (o.grosor ?? LOOK.linea) / (o.fijo === false ? 1 : zoom);
  let st = o.color || '#ffffff';
  if (o.degradado) { const [x0, y0, x1, y1] = o.degradado; st = degradado(g, x0, y0, x1, y1, o.colores || LOOK.degradado); }
  if (o.u != null && o.u < 1) g.setLineDash([(o.largo || 1000) * o.u, 1e5]);
  const brillo = o.brillo ?? 14;
  if (brillo > 0) { g.shadowColor = rgba(o.halo || (o.degradado ? LOOK.acento : '#b8c8ff'), 0.75); g.shadowBlur = brillo; }
  g.strokeStyle = st; g.stroke(camino);
  g.restore();
}

/** La bola de aurora: degradado radial de lila claro a cian con su filo blanco. o: { colores, filo (0,5), p (alfa) } */
export function orbe(g, x, y, r, o = {}) {
  const c = o.colores || LOOK.orbe;
  g.save(); g.globalAlpha *= o.p ?? 1;
  if (o.halo !== false) { const h = g.createRadialGradient(x, y, r * 0.5, x, y, r * 2.4); h.addColorStop(0, rgba(c[2], 0.35)); h.addColorStop(1, rgba(c[2], 0)); g.fillStyle = h; g.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); }
  const d = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  c.forEach((col, i) => d.addColorStop([0, 0.35, 0.75, 1][i] ?? i / (c.length - 1), col));
  g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = `rgba(255,255,255,${o.filo ?? 0.5})`; g.lineWidth = Math.max(1.5, r * 0.03); g.beginPath(); g.arc(x, y, r - g.lineWidth / 2, 0, TAU); g.stroke();
  // el reflejo de arriba
  const e = g.createRadialGradient(x - r * 0.3, y - r * 0.55, 0, x - r * 0.3, y - r * 0.55, r * 0.55);
  e.addColorStop(0, 'rgba(255,255,255,0.55)'); e.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = e; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.restore();
}

/** Una cosa de cristal hecha de varias formas base, con UN solo contorno de luz (las formas se unen). partes: lista de
 *  Path2D o de { c: Path2D (o una lista: P.une(a, b), cada una se rellena aparte), quita: true (hace un agujero),
 *  luz: de -0,4 a 0,4 (esa cara más clara u oscura) }. No juntes con P.junta formas que se solapan: deja agujeros.
 *  o: { caja ([x, y, an, al]: dónde cae, en las mismas medidas que las partes; hace falta para ir rápido),
 *       color (el del resplandor del contorno; LOOK.acento), tinte (un color que tiñe el cuerpo), solido (0 a 1:
 *       cuánto se rellena con el degradado del look en vez de cristal: para lo que es luz o protagonista),
 *       colores (los de ese degradado), detalles (Path2D o lista: líneas de luz finas encima), grosorDetalle (3),
 *       encima (fn(g): lo que se pinta encima, con la misma cámara), sombra (true), p (alfa),
 *       brillo (de -1 a 1: un destello de luz que cruza el cuerpo en diagonal; t en bucle: lo que mantiene viva una
 *       cosa quieta), brilloA (su fuerza, 0,22) } */
export function silueta(g, partes, o = {}) {
  const m = g.getTransform();
  const [x, y, w, h] = o.caja || [0, 0, ANCHO, ALTO];
  const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
  const pad = 48, bx = Math.floor(Math.max(0, Math.min(...pts.map((q) => q[0])) - pad)), by = Math.floor(Math.max(0, Math.min(...pts.map((q) => q[1])) - pad));
  const bw = Math.ceil(Math.min(ANCHO, Math.max(...pts.map((q) => q[0])) + pad) - bx), bh = Math.ceil(Math.min(ALTO, Math.max(...pts.map((q) => q[1])) + pad) - by);
  if (bw <= 0 || bh <= 0) return;
  const a = o.p ?? 1;
  if (a <= 0.001) return;
  // 1. la máscara: todas las partes juntas
  const [cM, M] = lienzo('silM', bw, bh);
  M.setTransform(m.a, m.b, m.c, m.d, m.e - bx, m.f - by);
  const lista = partes.map((q) => (q instanceof Path2D ? { c: q } : q));
  for (const q of lista) { M.globalCompositeOperation = q.quita ? 'destination-out' : 'source-over'; M.fillStyle = '#fff'; for (const c of [].concat(q.c)) M.fill(c); }
  M.setTransform(1, 0, 0, 1, 0, 0); M.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a;
  // 2. la sombra
  if (o.sombra !== false) { g.save(); g.filter = 'blur(20px) brightness(0)'; g.globalAlpha *= 0.42; g.drawImage(cM, bx, by + 26); g.restore(); }
  // 3. el cuerpo: cristal (lo de detrás esmerilado) o luz sólida
  const fr = esmerilado(g);
  const [cB, Bc] = lienzo('silB', bw, bh);
  Bc.drawImage(fr, bx / Q, by / Q, bw / Q, bh / Q, 0, 0, bw, bh);
  Bc.globalCompositeOperation = 'lighter';
  Bc.fillStyle = 'rgba(255,255,255,0.10)'; Bc.fillRect(0, 0, bw, bh);
  const vy = Bc.createLinearGradient(0, 0, 0, bh); vy.addColorStop(0, 'rgba(255,255,255,0.10)'); vy.addColorStop(1, 'rgba(255,255,255,0)');
  Bc.fillStyle = vy; Bc.fillRect(0, 0, bw, bh);
  Bc.globalCompositeOperation = 'source-over';
  if (o.tinte) { Bc.fillStyle = rgba(o.tinte, 0.16); Bc.fillRect(0, 0, bw, bh); }
  if (o.solido) { Bc.globalAlpha = o.solido; Bc.fillStyle = degradado(Bc, 0, 0, bw, bh, o.colores || [LOOK.acento2, LOOK.pervinca, LOOK.acento]); Bc.fillRect(0, 0, bw, bh); Bc.globalAlpha = 1; }
  Bc.setTransform(m.a, m.b, m.c, m.d, m.e - bx, m.f - by);
  for (const q of lista) if (q.luz) { Bc.globalCompositeOperation = q.luz > 0 ? 'lighter' : 'source-over'; Bc.fillStyle = q.luz > 0 ? `rgba(255,255,255,${q.luz})` : `rgba(4,3,22,${-q.luz})`; for (const c of [].concat(q.c)) Bc.fill(c); }
  if (o.brillo != null && Math.abs(o.brillo) < 1.3) { Bc.setTransform(1, 0, 0, 1, 0, 0); Bc.globalCompositeOperation = 'lighter'; const L = Math.hypot(bw, bh), cx = bw / 2 + 0.8 * o.brillo * L * 0.5, cy = bh / 2 + 0.6 * o.brillo * L * 0.5, d = Bc.createLinearGradient(cx - 0.8 * L * 0.12, cy - 0.6 * L * 0.12, cx + 0.8 * L * 0.12, cy + 0.6 * L * 0.12); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(0.5, `rgba(255,255,255,${o.brilloA ?? 0.22})`); d.addColorStop(1, 'rgba(255,255,255,0)'); Bc.fillStyle = d; Bc.fillRect(0, 0, bw, bh); Bc.setTransform(m.a, m.b, m.c, m.d, m.e - bx, m.f - by); }
  Bc.setTransform(1, 0, 0, 1, 0, 0);
  // el canto por dentro coge luz (la máscara menos ella misma desenfocada)
  const [cE, E] = lienzo('silE', bw, bh);
  E.drawImage(cM, 0, 0); E.globalCompositeOperation = 'destination-out'; E.filter = 'blur(10px)'; E.drawImage(cM, 0, 0); E.filter = 'none';
  E.globalCompositeOperation = 'source-in';
  const de = E.createLinearGradient(0, 0, bw, bh); de.addColorStop(0, 'rgba(255,255,255,0.75)'); de.addColorStop(0.55, 'rgba(255,255,255,0.22)'); de.addColorStop(1, 'rgba(255,255,255,0.32)');
  E.fillStyle = de; E.fillRect(0, 0, bw, bh);
  Bc.globalCompositeOperation = 'lighter'; Bc.drawImage(cE, 0, 0);
  Bc.globalCompositeOperation = 'destination-in'; Bc.drawImage(cM, 0, 0);
  g.drawImage(cB, bx, by);
  // 4. el contorno de luz: la máscara engordada 2,5 px menos ella misma, con su resplandor
  const [cR, R] = lienzo('silR', bw, bh), rr = (o.borde ?? LOOK.borde) * 1.25;
  for (let i = 0; i < 12; i++) R.drawImage(cM, Math.cos((i * TAU) / 12) * rr, Math.sin((i * TAU) / 12) * rr);
  R.globalCompositeOperation = 'destination-out'; R.drawImage(cM, 0, 0);
  R.globalCompositeOperation = 'source-in';
  const dr = R.createLinearGradient(0, 0, bw, bh); dr.addColorStop(0, 'rgba(255,255,255,1)'); dr.addColorStop(0.5, 'rgba(235,240,255,0.7)'); dr.addColorStop(1, 'rgba(220,235,255,0.55)');
  R.fillStyle = dr; R.fillRect(0, 0, bw, bh);
  g.save(); g.shadowColor = rgba(o.color || LOOK.acento, 0.9); g.shadowBlur = 16; g.drawImage(cR, bx, by); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(5px)'; g.globalAlpha *= 0.5; g.drawImage(cR, bx, by); g.restore();
  g.restore();
  // 5. los detalles en línea de luz fina y lo de encima, con la cámara de g
  if (o.detalles) { g.save(); g.globalAlpha *= a; const ds = Array.isArray(o.detalles) ? o.detalles : [o.detalles]; ds.forEach((d) => linea(g, d, { grosor: o.grosorDetalle ?? 3, alfa: 0.8, brillo: 8 })); g.restore(); }
  if (o.encima) { g.save(); g.globalAlpha *= a; o.encima(g); g.restore(); }
}

/** Un barrido de luz que cruza en diagonal lo que haya dentro de un camino (una pantalla, una tarjeta, un objeto ya
 *  dibujado): s de -1 a 1 (dónde va; con t en bucle, pasa cada cierto tiempo), o: { ancho (0,12 de la diagonal), a
 *  (0,2), color ('#ffffff') }. Es lo que «se mueve» en un plano tranquilo sin romper la calma. */
export function barrido(g, camino, caja, s, o = {}) {
  if (Math.abs(s) > 1.3) return;
  const [x, y, w, h] = caja, L = Math.hypot(w, h), cx = x + w / 2 + 0.8 * s * L * 0.5, cy = y + h / 2 + 0.6 * s * L * 0.5, an = (o.ancho ?? 0.12) * L;
  g.save(); g.clip(camino); g.globalCompositeOperation = 'lighter';
  const d = g.createLinearGradient(cx - 0.8 * an, cy - 0.6 * an, cx + 0.8 * an, cy + 0.6 * an);
  d.addColorStop(0, rgba(o.color || '#ffffff', 0)); d.addColorStop(0.5, rgba(o.color || '#ffffff', o.a ?? 0.2)); d.addColorStop(1, rgba(o.color || '#ffffff', 0));
  g.fillStyle = d; g.fillRect(x, y, w, h); g.restore();
}
/** Un barrido que pasa cada `cada` segundos (s de -1,3 a 1,3 en `dura` s y luego espera): para barrido() o brillo. */
export const bucleBrillo = (t, cada = 2.4, dura = 1.2, fase = 0) => { const u = (((t + fase) % cada) + cada) % cada; return u > dura ? 9 : -1.3 + (2.6 * u) / dura; };

/** La lente de cristal líquido, en la PANTALLA (no va dentro de conCamara): aumenta lo que hay debajo, separa rojo y
 *  azul en el borde, y tiene el bisel con brillo. o: { aumento (1,35), dispersion (0,025), radio (alto/2: píldora;
 *  menos, más cuadrada), p (alfa), alto (cuánto flota: la sombra, 0-1) } */
export function lente(g, x, y, an, al, o = {}) {
  const a = o.p ?? 1; if (a <= 0.001) return;
  const mag = o.aumento ?? 1.35, disp = o.dispersion ?? 0.025, rad = o.radio ?? Math.min(an, al) / 2;
  const bx = Math.floor(x - an / 2 - 4), by = Math.floor(y - al / 2 - 4), bw = Math.ceil(an + 8), bh = Math.ceil(al + 8);
  const forma = P.rect(x - an / 2, y - al / 2, an, al, rad);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a;
  sombra(g, forma, { y: 10 + 22 * (o.alto ?? 0.5), blur: 30 + 30 * (o.alto ?? 0.5), a: 0.3 });
  // los tres canales, cada uno con su aumento: el borde se separa en color
  const [cA, A] = lienzo('lenteA', bw, bh), [cB, B] = lienzo('lenteB', bw, bh);
  A.fillStyle = '#000'; A.fillRect(0, 0, bw, bh); A.globalCompositeOperation = 'lighter';
  for (const [k, col] of [[-1, '#ff0000'], [0, '#00ff00'], [1, '#0000ff']]) {
    const mm = mag * (1 + disp * k);
    B.globalCompositeOperation = 'source-over'; B.setTransform(1, 0, 0, 1, 0, 0); B.clearRect(0, 0, bw, bh);
    B.setTransform(mm, 0, 0, mm, x - bx - x * mm, y - by - y * mm);
    B.drawImage(g.canvas, 0, 0);
    B.setTransform(1, 0, 0, 1, 0, 0); B.globalCompositeOperation = 'multiply'; B.fillStyle = col; B.fillRect(0, 0, bw, bh);
    A.drawImage(cB, 0, 0);
  }
  g.save(); g.clip(forma);
  g.drawImage(cA, bx, by);
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = 'rgba(255,255,255,0.035)'; g.fillRect(bx, by, bw, bh);
  // el bisel: refleja la luz de alrededor (más en el lado de la luz y en el de rebote)
  const bis = g.createLinearGradient(bx, by, bx + bw, by + bh);
  bis.addColorStop(0, 'rgba(255,255,255,0.42)'); bis.addColorStop(0.5, 'rgba(200,210,255,0.08)'); bis.addColorStop(1, 'rgba(255,255,255,0.26)');
  g.filter = 'blur(6px)'; g.strokeStyle = bis; g.lineWidth = 26; g.stroke(forma); g.filter = 'none';
  // el destello especular arriba a la izquierda y el rebote abajo a la derecha
  for (const [sx, sy, sa] of [[-0.3, -0.62, 0.55], [0.32, 0.6, 0.22]]) {
    const cx = x + sx * an * 0.5, cy = y + sy * al * 0.5, R = Math.min(an, al) * 0.32;
    const e = g.createRadialGradient(cx, cy, 0, cx, cy, R); e.addColorStop(0, `rgba(255,255,255,${sa})`); e.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.translate(cx, cy); g.scale(2.2, 0.55); g.translate(-cx, -cy); g.fillStyle = e; g.fillRect(cx - R, cy - R, 2 * R, 2 * R); g.restore();
  }
  g.restore();
  // el filo
  const f = g.createLinearGradient(bx, by, bx + bw, by + bh);
  f.addColorStop(0, 'rgba(255,255,255,0.95)'); f.addColorStop(0.5, 'rgba(255,255,255,0.35)'); f.addColorStop(1, 'rgba(255,255,255,0.7)');
  g.strokeStyle = f; g.lineWidth = 2.5; g.stroke(forma);
  g.restore();
}
