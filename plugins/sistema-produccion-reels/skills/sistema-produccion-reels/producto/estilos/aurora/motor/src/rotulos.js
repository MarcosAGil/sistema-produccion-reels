// rotulos.js: el texto, las cifras y los signos del look aurora (flechas, nodos, anillos, barras, gráficas).
//   texto(g, str, x, y, o)      texto suelto con la letra del look (entra con opacidad y subida)
//   titulo(g, str, x, y, o)     el titular: Montserrat ligera (300) grande, palabra a palabra, con sombra índigo
//   cifra(g, str, x, y, o)      la cifra enorme: Montserrat 200, blanca a hielo, con halo de luz; unidad más pequeña
//   cuenta(t, t0, d, a, b, o)   el número que cuenta (texto con miles con punto y decimales con coma)
//   etiqueta(g, str, x, y, o)   la pastilla de cristal con texto (o solo el texto en versalitas, cristal: false)
//   flecha(g, pts, o)           una línea de luz curva con su punta y una luz que viaja por ella
//   nodo(g, x, y, r, o)         un círculo de cristal con un número o un icono dentro; activo: se enciende
//   anillo(g, x, y, r, v, o)    un anillo de progreso en degradado violeta → cian
//   barras(g, x, y, an, al, vs, o)   barras de cristal que crecen; la que se resalta, llena de luz
//   grafica(g, x, y, an, al, vs, o)  una línea de datos de luz con su área y su punto
import { LOOK, P, TAU, rgba, limita, lerp, degradado, muestrea, recorrido, curva } from './base.js';
import { cristal, linea, orbe, sombra } from './cristal.js';
import { icono } from './figuras.js';
import { velo } from './luz.js';

const pe = (p) => (p == null ? { a: 1, dy: 0 } : typeof p === 'number' ? { a: curva.seno(p), dy: LOOK.subida * (1 - curva.sale(p)) } : p);
const fuente = (peso, tam, letra) => `${peso} ${tam}px "${letra || (peso <= 400 ? LOOK.letra : LOOK.letraUI)}", sans-serif`;

/** Texto suelto. o: { tam (48), peso (300: Montserrat ligera; 500 o 600: Inter), letra, color ('#fff'), alfa (0,95),
 *  alinea ('center'), p (0 a 1, o { a, dy } de aparece()), max (ancho máximo), espacio (px entre letras), sombra (true) }.
 *  Devuelve su ancho. */
export function texto(g, str, x, y, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001 || !str) return 0;
  const tam = o.tam ?? 48, peso = o.peso ?? 300;
  g.save();
  g.font = fuente(peso, tam, o.letra); g.textAlign = o.alinea || 'center'; g.textBaseline = 'middle';
  g.letterSpacing = `${o.espacio ?? 0}px`;
  g.globalAlpha *= p.a * (o.alfa ?? 0.95);
  if (o.sombra !== false) { g.shadowColor = LOOK.sombra; g.shadowBlur = 14; g.shadowOffsetY = 2; }
  g.fillStyle = o.color || '#ffffff';
  const w = g.measureText(str).width;
  g.fillText(str, x, y + p.dy, o.max);
  g.restore();
  return Math.min(w, o.max || w);
}

/** El titular del look: Montserrat 300, palabra a palabra (cada una entra subiendo, 0,12 s después de la anterior).
 *  Admite '\n' para partir líneas. o: { t (el segundo del vídeo), t0 (cuándo empieza), d (0,8), tam (120), peso (300),
 *  color, alinea, max (ancho máximo de la línea: si no cabe, se encoge), interlinea (1,1), brillo (de -1 a 1: un
 *  destello que cruza las letras), p (en vez de t y t0: todas a la vez) } */
export function titulo(g, str, x, y, o = {}) {
  const tam0 = o.tam ?? 120, lineas = String(str).split('\n'), alin = o.alinea || 'center', peso = o.peso ?? 300;
  g.save();
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.letterSpacing = `${o.espacio ?? -tam0 * 0.01}px`;
  let tam = tam0;
  g.font = fuente(peso, tam, o.letra);
  const anch = Math.max(...lineas.map((l) => g.measureText(l).width));
  if (o.max && anch > o.max) { tam = tam0 * o.max / anch; g.font = fuente(peso, tam, o.letra); }
  const esp = g.measureText(' ').width, alto = tam * (o.interlinea ?? 1.1);
  let n = 0;
  lineas.forEach((l, li) => {
    const ws = l.split(' '), anchos = ws.map((w) => g.measureText(w).width), tot = anchos.reduce((a, b) => a + b, 0) + esp * (ws.length - 1);
    let cx = alin === 'center' ? x - tot / 2 : alin === 'right' ? x - tot : x;
    const cy = y + (li - (lineas.length - 1) / 2) * alto;
    ws.forEach((w, i) => {
      const p = o.p != null ? pe(o.p) : pe(limita(((o.t ?? 1e9) - (o.t0 ?? 0) - n * 0.12) / (o.d ?? 0.8)));
      n++;
      if (p.a > 0.001) {
        g.save(); g.globalAlpha *= p.a;
        g.shadowColor = LOOK.sombra; g.shadowBlur = tam * 0.12; g.shadowOffsetY = 3;
        g.fillStyle = o.color || 'rgba(255,255,255,0.97)'; g.fillText(w, cx, cy + p.dy * (tam / 120));
        g.shadowBlur = 0; g.shadowOffsetY = 0;
        if (o.brillo != null) {
          const L = tot + tam, s = (o.brillo + 1) / 2, px = (alin === 'center' ? x - tot / 2 : x) + s * L - tam / 2;
          const d = g.createLinearGradient(px - tam * 0.6, cy - tam, px + tam * 0.6, cy + tam);
          d.addColorStop(0, 'rgba(201,210,255,0)'); d.addColorStop(0.5, 'rgba(160,235,255,0.9)'); d.addColorStop(1, 'rgba(201,210,255,0)');
          g.globalCompositeOperation = 'source-atop'; g.fillStyle = d; g.fillText(w, cx, cy + p.dy * (tam / 120));
        }
        g.restore();
      }
      cx += anchos[i] + esp;
    });
  });
  g.restore();
}

/** La cifra grande. o: { tam (240), peso (200), unidad ('%', '€', 'h': más pequeña, detrás), antes (delante, pequeña),
 *  p, alinea ('center'), max, halo (0,45), colores (degradado de arriba abajo), velo (true o su fuerza, 0,5: un charco
 *  oscuro detrás para que se lea sobre un foco claro o la paleta 'calida') } */
export function cifra(g, str, x, y, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return 0;
  let tam = o.tam ?? 240; const peso = o.peso ?? 200, tu = tam * 0.42;
  g.save(); g.globalAlpha *= p.a; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.letterSpacing = `${-tam * 0.02}px`;
  const mide = () => { g.font = fuente(peso, tam); const w = g.measureText(str).width; g.font = fuente(300, tu); return [w, o.unidad ? g.measureText(o.unidad).width + tu * 0.15 : 0, o.antes ? g.measureText(o.antes).width + tu * 0.15 : 0]; };
  let [w, wu, wa] = mide();
  if (o.max && w + wu + wa > o.max) { const k = o.max / (w + wu + wa); tam *= k; [w, wu, wa] = mide(); }
  const tot = w + wu + wa, al = o.alinea || 'center', x0 = al === 'center' ? x - tot / 2 : al === 'right' ? x - tot : x;
  const base = y + tam * 0.36 + p.dy;
  if (o.velo) { g.save(); g.globalAlpha = p.a; velo(g, x0 + tot / 2, y, tot * 0.75 + tam * 0.3, tam * 0.95, o.velo === true ? 0.5 : o.velo); g.restore(); }
  const d = g.createLinearGradient(0, base - tam * 0.75, 0, base);
  (o.colores || ['#ffffff', '#e8ebff', LOOK.hielo]).forEach((c, i, a) => d.addColorStop(i / (a.length - 1), c));
  g.shadowColor = rgba(LOOK.pervinca, o.halo ?? 0.45); g.shadowBlur = tam * 0.18;
  if (o.antes) { g.font = fuente(300, tu); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText(o.antes, x0, base - tam * 0.38); }
  g.font = fuente(peso, tam); g.fillStyle = d; g.fillText(str, x0 + wa, base);
  if (o.unidad) { g.font = fuente(300, tu); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(o.unidad, x0 + wa + w + tu * 0.15, base); }
  g.restore();
  return tot;
}

/** El número de a a b entre t0 y t0 + d (en seno). o: { decimales (0), antes, despues } → '1.250' o '3,5'. */
export function cuenta(t, t0, d, a, b, o = {}) {
  const v = lerp(a, b, curva.seno((t - t0) / d)), dec = o.decimales ?? 0;
  const [ent, fr] = Math.abs(v).toFixed(dec).split('.');
  const miles = ent.length > 3 ? ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ent;
  return `${o.antes || ''}${v < 0 ? '−' : ''}${miles}${fr ? ',' + fr : ''}${o.despues ? ' ' + o.despues : ''}`;
}

/** La pastilla de cristal con texto. o: { tam (44), peso (500), p, icono (nombre de figuras.js, delante), punto (un
 *  color: un punto de estado delante), cristal (true; false: solo el texto, en mayúsculas y espaciado, al mismo tam),
 *  activo (0 a 1: el filo se enciende en cian), alinea ('center') }. Devuelve [x, y, an, al] de la pastilla. */
export function etiqueta(g, str, x, y, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return null;
  const tam = o.tam ?? 44, peso = o.peso ?? 500;
  g.save(); g.globalAlpha *= p.a;
  if (o.cristal === false) {
    g.font = fuente(peso, tam); g.letterSpacing = `${tam * 0.1}px`; g.textAlign = o.alinea || 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.shadowColor = LOOK.sombra; g.shadowBlur = 10;
    g.fillText(String(str).toUpperCase(), x, y + p.dy); g.restore(); return null;
  }
  g.font = fuente(peso, tam); g.letterSpacing = '0px';
  const tw = g.measureText(str).width, extra = o.icono ? tam * 1.25 : o.punto ? tam * 0.75 : 0;
  const an = tw + extra + tam * 1.3, al = tam * 1.9, x0 = (o.alinea === 'left' ? x : o.alinea === 'right' ? x - an : x - an / 2), y0 = y - al / 2 + p.dy;
  cristal(g, P.capsula(x0, y0, an, al), [x0, y0, an, al], { sombra: { y: 14, blur: 34, a: 0.3 }, blanco: 0.11, filo: 0.6 + 0.35 * (o.activo || 0) });
  if (o.activo) { g.save(); g.globalAlpha *= o.activo; linea(g, P.capsula(x0, y0, an, al), { grosor: 2.5, degradado: [x0, y0, x0 + an, y0], brillo: 16 }); g.restore(); }
  let tx = x0 + tam * 0.65;
  if (o.punto) { g.save(); g.fillStyle = o.punto; g.shadowColor = o.punto; g.shadowBlur = 12; g.beginPath(); g.arc(tx + tam * 0.2, y0 + al / 2, tam * 0.18, 0, TAU); g.fill(); g.restore(); tx += tam * 0.75; }
  if (o.icono) { icono(g, o.icono, tx + tam * 0.45, y0 + al / 2, tam * 0.95, { brillo: 6 }); tx += tam * 1.25; }
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.95)';
  g.fillText(str, tx, y0 + al / 2 + tam * 0.03);
  g.restore();
  return [x0, y0, an, al];
}

/** Una flecha de luz por una curva suave. o: { u (0 a 1: lo dibujado), viaje (0 a 1, o más: una luz que recorre la
 *  flecha; con t × velocidad da vueltas), grosor (LOOK.linea), punta (true), colores (degradado de inicio a fin),
 *  discontinua (false: true, a trazos, para lo que aún no pasa) } */
export function flecha(g, pts, o = {}) {
  const u = o.u ?? 1; if (u <= 0) return;
  const m = muestrea(pts, 64), f = recorrido(m), gr = o.grosor ?? LOOK.linea;
  const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1];
  const camino = P.poligono(m, false);
  g.save();
  if (o.discontinua) g.setLineDash([gr * 3, gr * 3]);
  linea(g, camino, { grosor: gr, degradado: [x0, y0, x1, y1], colores: o.colores, u: o.discontinua ? undefined : u, largo: f.largo + 2, brillo: 16 });
  g.restore();
  const [hx, hy, ha] = f(limita(u));
  if (o.punta !== false && u > 0.02) {
    const L = gr * 4.2, s = 0.55;
    linea(g, P.poligono([[hx - Math.cos(ha - s) * L, hy - Math.sin(ha - s) * L], [hx, hy], [hx - Math.cos(ha + s) * L, hy - Math.sin(ha + s) * L]], false), { grosor: gr, color: (o.colores || LOOK.degradado).slice(-1)[0], brillo: 16 });
  }
  if (o.viaje != null && u >= 1) {
    const k = ((o.viaje % 1) + 1) % 1, [vx, vy] = f(k);
    for (let i = 6; i >= 1; i--) { const [cx, cy] = f(Math.max(0, k - i * 0.012)); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(200,240,255,${0.12 * (1 - i / 7)})`; g.beginPath(); g.arc(cx, cy, gr * 1.4, 0, TAU); g.fill(); g.restore(); }
    g.save(); g.globalCompositeOperation = 'lighter';
    const d = g.createRadialGradient(vx, vy, 0, vx, vy, gr * 5); d.addColorStop(0, 'rgba(255,255,255,0.95)'); d.addColorStop(0.3, 'rgba(160,235,255,0.6)'); d.addColorStop(1, 'rgba(67,211,242,0)');
    g.fillStyle = d; g.fillRect(vx - gr * 5, vy - gr * 5, gr * 10, gr * 10); g.restore();
  }
}

/** Un nodo: círculo de cristal con un número (texto) o un icono dentro. o: { texto, icono, activo (0 a 1: se llena de
 *  luz y se enciende su anillo), p, tam (de lo de dentro) } */
export function nodo(g, x, y, r, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return;
  const ac = o.activo || 0;
  g.save(); g.globalAlpha *= p.a; g.translate(0, p.dy);
  cristal(g, P.circulo(x, y, r), [x - r, y - r, 2 * r, 2 * r], { sombra: { y: 18, blur: 40, a: 0.32 } });
  if (ac > 0) {
    g.save(); g.globalAlpha *= ac; g.globalCompositeOperation = 'screen';
    const d = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    LOOK.orbe.forEach((c, i) => d.addColorStop([0, 0.35, 0.75, 1][i], rgba(c, 0.55)));
    g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
    g.save(); g.globalAlpha *= ac; linea(g, P.circulo(x, y, r + 8), { grosor: 3, degradado: [x - r, y - r, x + r, y + r], brillo: 22 }); g.restore();
  }
  if (o.icono) icono(g, o.icono, x, y, o.tam ?? r * 1.05);
  else if (o.texto != null) texto(g, String(o.texto), x, y + 2, { tam: o.tam ?? r * 0.95, peso: 300, sombra: true });
  g.restore();
}

/** Un anillo de progreso: v de 0 a 1. o: { grosor (16), texto (en el centro), tam, p } */
export function anillo(g, x, y, r, v, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return;
  const gr = o.grosor ?? 16, a0 = -Math.PI / 2, a1 = a0 + TAU * limita(v);
  g.save(); g.globalAlpha *= p.a; g.translate(0, p.dy);
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  if (v > 0.002) {
    const d = g.createConicGradient(a0, x, y); d.addColorStop(0, LOOK.acento2); d.addColorStop(0.6, LOOK.pervinca); d.addColorStop(1, LOOK.acento);
    g.shadowColor = rgba(LOOK.acento, 0.7); g.shadowBlur = 24; g.strokeStyle = d; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
    g.shadowBlur = 18; g.shadowColor = 'rgba(255,255,255,0.8)'; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + Math.cos(a1) * r, y + Math.sin(a1) * r, gr * 0.62, 0, TAU); g.fill();
  }
  g.restore();
  if (o.texto != null) cifra(g, String(o.texto), x, y - (o.tam ?? r * 0.55) * 0.02, { tam: o.tam ?? r * 0.6, unidad: o.unidad, p: o.p });
}

/** Barras de cristal que crecen desde y + al (la base). vs: los valores (de 0 a 1, o cualquiera: se escalan al mayor).
 *  o: { u (0 a 1: lo que han crecido), resalta (índice de la que se llena de luz), etiquetas (textos debajo),
 *  valores (textos encima), hueco (0,28 del ancho), p } */
export function barras(g, x, y, an, al, vs, o = {}) {
  const n = vs.length, hueco = o.hueco ?? 0.28, bw = an / (n + (n - 1) * hueco), max = o.max ?? Math.max(...vs), u = o.u ?? 1;
  const pu = [];
  vs.forEach((v, i) => {
    const k = curva.sale(limita(u * 1.4 - i * (0.4 / Math.max(1, n - 1)))), h = Math.max(bw * 0.5, (al * v) / max * k);
    const bx = x + i * bw * (1 + hueco), by = y + al - h;
    const forma = P.rect(bx, by, bw, h, Math.min(28, bw * 0.3));
    const res = o.resalta === i;
    cristal(g, forma, [bx, by, bw, h], { sombra: { y: 20, blur: 44, a: 0.3 }, blanco: res ? 0.12 : 0.085, filo: res ? 0.95 : 0.7 });
    if (res) {
      g.save(); g.clip(forma); g.globalAlpha *= 0.85;
      g.fillStyle = degradado(g, bx, y + al, bx, by, [LOOK.acento2, LOOK.pervinca, LOOK.acento]); g.fillRect(bx, by, bw, h);
      const e = g.createLinearGradient(bx, 0, bx + bw, 0); e.addColorStop(0, 'rgba(255,255,255,0.25)'); e.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = e; g.fillRect(bx, by, bw, h);
      g.restore();
      g.save(); g.globalCompositeOperation = 'screen'; g.filter = 'blur(30px)'; g.globalAlpha *= 0.55; g.fillStyle = LOOK.acento; g.fillRect(bx, by, bw, h); g.restore();
    }
    pu.push([bx + bw / 2, by]);
    if (o.etiquetas?.[i]) texto(g, o.etiquetas[i], bx + bw / 2, y + al + 48, { tam: Math.max(36, Math.min(40, bw * 0.4)), peso: 500, alfa: 0.6 });
    if (o.valores?.[i] && k > 0.6) texto(g, o.valores[i], bx + bw / 2, by - 40, { tam: Math.min(46, bw * 0.45), peso: 500, p: (k - 0.6) / 0.4 });
  });
  return pu;
}

/** Una línea de datos de luz. vs: los valores (se escalan entre el menor y el mayor). o: { u (0 a 1: dibujada hasta),
 *  area (true), punto (true), min, max, p } */
export function grafica(g, x, y, an, al, vs, o = {}) {
  const u = o.u ?? 1, mn = o.min ?? Math.min(...vs), mx = o.max ?? Math.max(...vs);
  const pts = vs.map((v, i) => [x + (an * i) / (vs.length - 1), y + al - ((v - mn) / ((mx - mn) || 1)) * al]);
  const m = muestrea(pts, 80), f = recorrido(m), k = limita(u), corte = m.filter((q) => q[0] <= f(k)[0] + 0.5);
  corte.push(f(k).slice(0, 2));
  // la rejilla, muy suave
  g.save(); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1.5;
  for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(x, y + (al * i) / 3); g.lineTo(x + an, y + (al * i) / 3); g.stroke(); }
  g.restore();
  if (o.area !== false && corte.length > 1) {
    const ar = P.poligono([...corte, [corte[corte.length - 1][0], y + al], [x, y + al]]);
    g.save(); const d = g.createLinearGradient(0, y, 0, y + al); d.addColorStop(0, rgba(LOOK.acento, 0.32)); d.addColorStop(1, rgba(LOOK.acento2, 0)); g.fillStyle = d; g.fill(ar); g.restore();
  }
  linea(g, P.poligono(corte, false), { grosor: o.grosor ?? LOOK.linea, degradado: [x, y, x + an, y], brillo: 18 });
  if (o.punto !== false && u > 0.02) { const [px, py] = f(k); orbe(g, px, py, 18, { halo: true }); }
  return pts;
}
