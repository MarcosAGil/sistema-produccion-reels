// interfaz.js: la micro-interfaz del look aurora, para dentro de las tarjetas de cristal (o suelta). Todo es lento:
// entra con opacidad y subida, los interruptores y deslizadores se mueven en seno.
//   cabecera(g, caja, titulo, o)       la fila de arriba de una tarjeta: orbe, título y un dato a la derecha
//   burbuja(g, str, x, y, o)           una burbuja de conversación de cristal (o el texto de respuesta, sin burbuja)
//   ondas(g, x, y, an, al, t, o)       la onda de voz: barras en degradado frío que respiran, con su luz al final
//   interruptor(g, x, y, k, o)         un interruptor (k de 0 a 1: apagado a encendido)
//   deslizador(g, x, y, an, v, o)      un deslizador con su valor
//   barra(g, x, y, an, v, o)           una barra de progreso de luz
//   boton(g, str, x, y, o)             un botón de cristal (pulso: se hunde y se enciende)
//   escribe(g, lineas, x, y, t, t0, o) líneas de texto que llegan palabra a palabra (o letra a letra, mono); devuelve
//                                      dónde va el final, cuántas palabras van y cuándo acaba: el cursor se cuelga de ahí
//   cursor(g, x, y, tam, t, o)         el cursor de texto: una barra de luz cian que respira (no parpadea a golpes)
import { LOOK, P, TAU, rgba, limita, lerp, curva, al, degradado } from './base.js';
import { cristal, linea, orbe } from './cristal.js';
import { texto } from './rotulos.js';

const pe = (p) => (p == null ? { a: 1, dy: 0 } : typeof p === 'number' ? { a: curva.seno(p), dy: LOOK.subida * (1 - curva.sale(p)) } : p);
const fuente = (peso, tam, letra) => `${peso} ${tam}px "${letra || (peso <= 400 ? LOOK.letra : LOOK.letraUI)}", sans-serif`;

/** La cabecera de una tarjeta: orbe + título (Inter 600) + dato a la derecha (Inter 500, al 50 %; 36 px como poco).
 *  caja: la de la tarjeta. o: { dato ('ahora'), tam (44), margen (44), p, orbe (true) } */
export function cabecera(g, caja, titulo, o = {}) {
  const [x, y, w] = caja, m = o.margen ?? 44, tam = o.tam ?? 44, p = pe(o.p), cy = y + m + tam * 0.6 + p.dy;
  if (p.a <= 0.001) return;
  g.save(); g.globalAlpha *= p.a;
  let tx = x + m;
  if (o.orbe !== false) { orbe(g, x + m + tam * 0.6, cy, tam * 0.6, { halo: false }); tx += tam * 1.55; }
  texto(g, titulo, tx, cy, { tam, peso: 600, alinea: 'left', sombra: false });
  if (o.dato) texto(g, o.dato, x + w - m, cy, { tam: Math.max(36, tam * 0.8), peso: 500, alinea: 'right', alfa: 0.5, sombra: false });
  g.restore();
}

/** Parte un texto en líneas que caben en ancho (con la letra que tenga g puesta). */
function partir(g, str, ancho) {
  const out = []; let l = '';
  for (const w of String(str).split(' ')) { const s = l ? l + ' ' + w : w; if (g.measureText(s).width > ancho && l) { out.push(l); l = w; } else l = s; }
  if (l) out.push(l);
  return out;
}
/** Una burbuja de conversación. o: { lado ('der': la de quien pregunta, cristal claro alineado a la derecha de x;
 *  'izq': alineada a la izquierda de x; 'sola': solo el texto, sin burbuja, como la respuesta), tam (44), max (ancho,
 *  700), p }. Devuelve [x, y, an, al]. */
export function burbuja(g, str, x, y, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return null;
  const tam = o.tam ?? 44, lado = o.lado || 'der', max = o.max ?? 700;
  g.save(); g.globalAlpha *= p.a;
  g.font = fuente(500, tam);
  const ls = partir(g, str, max - tam * 1.4), an = Math.max(...ls.map((l) => g.measureText(l).width)) + tam * 1.4, alto = ls.length * tam * 1.3 + tam * 0.95;
  const x0 = lado === 'der' ? x - an : x, y0 = y + p.dy;
  if (lado !== 'sola') cristal(g, P.rect(x0, y0, an, alto, Math.min(alto / 2, tam * 0.95)), [x0, y0, an, alto], { sombra: { y: 12, blur: 30, a: 0.28 }, blanco: lado === 'der' ? 0.13 : 0.08, filo: 0.6, tinte: lado === 'izq' ? LOOK.acento2 : null });
  ls.forEach((l, i) => texto(g, l, x0 + tam * 0.7, y0 + tam * 0.48 + tam * 0.65 + i * tam * 1.3, { tam, peso: 500, alinea: 'left', sombra: lado === 'sola' }));
  g.restore();
  return [x0, y0, an, alto];
}

/** La onda de voz: n barras finas en degradado (cian claro, blanco, lila) que respiran con t, y la bola de luz al final.
 *  o: { n (22), fuerza (0 a 1: lo que se mueven), luz (true: la bola cian al final), p } */
export function ondas(g, x, y, an, alto, t, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return;
  const n = o.n ?? 22, fz = o.fuerza ?? 1, paso = an / n, bw = Math.max(4, paso * 0.42);
  g.save(); g.globalAlpha *= p.a; g.translate(0, p.dy);
  for (let i = 0; i < n; i++) {
    const e = 0.5 + 0.5 * Math.sin(t * (2.2 + al(i, 0, 1.6)) + al(i * 3, 0, TAU)) * Math.sin(t * 1.3 + i * 0.7);
    const h = alto * (0.18 + 0.82 * Math.abs(e) * fz * (0.45 + 0.55 * Math.sin((i / n) * Math.PI)));
    const bx = x + i * paso + (paso - bw) / 2, by = y - h / 2;
    const d = g.createLinearGradient(0, by, 0, by + h);
    d.addColorStop(0, 'rgba(170,238,255,0.95)'); d.addColorStop(0.5, 'rgba(255,255,255,0.95)'); d.addColorStop(1, 'rgba(196,176,255,0.95)');
    g.fillStyle = d; g.shadowColor = 'rgba(140,220,255,0.6)'; g.shadowBlur = 10;
    g.beginPath(); g.roundRect(bx, by, bw, h, bw / 2); g.fill();
  }
  g.shadowBlur = 0;
  if (o.luz !== false) {
    const cx = x + an + alto * 0.45, r = alto * 0.32 * (1 + 0.08 * Math.sin(t * 2.4));
    const h = g.createRadialGradient(cx, y, 0, cx, y, r * 2.6);
    h.addColorStop(0, 'rgba(120,228,255,0.95)'); h.addColorStop(0.28, 'rgba(67,211,242,0.64)'); h.addColorStop(0.6, 'rgba(67,211,242,0.26)'); h.addColorStop(1, 'rgba(67,211,242,0)');
    g.globalCompositeOperation = 'screen'; g.fillStyle = h; g.fillRect(cx - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
    g.globalCompositeOperation = 'source-over';
    const c = g.createRadialGradient(cx, y, 0, cx, y, r); c.addColorStop(0, '#ffffff'); c.addColorStop(0.35, '#bff4ff'); c.addColorStop(1, '#43d3f2');
    g.fillStyle = c; g.beginPath(); g.arc(cx, y, r, 0, TAU); g.fill();
  }
  g.restore();
}

/** Un interruptor: (x, y) su centro; k de 0 (apagado) a 1 (encendido). o: { tam (alto, 64), p } */
export function interruptor(g, x, y, k, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return;
  const h = o.tam ?? 64, w = h * 1.85, x0 = x - w / 2, y0 = y - h / 2 + p.dy, kk = curva.seno(k);
  g.save(); g.globalAlpha *= p.a;
  const pista = P.capsula(x0, y0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill(pista);
  if (kk > 0) { g.save(); g.globalAlpha *= kk; g.fillStyle = degradado(g, x0, 0, x0 + w, 0, LOOK.degradado2); g.shadowColor = rgba(LOOK.acento, 0.6); g.shadowBlur = 22; g.fill(pista); g.restore(); }
  g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 2; g.stroke(pista);
  const r = h * 0.4, cx = lerp(x0 + h / 2, x0 + w - h / 2, kk);
  g.shadowColor = 'rgba(10,5,40,0.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3; g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(cx, y0 + h / 2, r, 0, TAU); g.fill();
  g.restore();
}

/** Un deslizador: v de 0 a 1. o: { texto (true: el % debajo a la derecha), p } */
export function deslizador(g, x, y, an, v, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return;
  const yy = y + p.dy, h = 10, kx = x + an * limita(v);
  g.save(); g.globalAlpha *= p.a;
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.roundRect(x, yy - h / 2, an, h, h / 2); g.fill();
  g.fillStyle = degradado(g, x, 0, x + an, 0, LOOK.degradado); g.shadowColor = rgba(LOOK.acento, 0.6); g.shadowBlur = 14;
  g.beginPath(); g.roundRect(x, yy - h / 2, Math.max(h, kx - x), h, h / 2); g.fill();
  g.shadowColor = 'rgba(10,5,40,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 2; g.fillStyle = '#fff';
  g.beginPath(); g.arc(kx, yy, 22, 0, TAU); g.fill();
  g.restore();
  if (o.texto !== false) texto(g, `${Math.round(limita(v) * 100)} %`, x + an, yy + 54, { tam: 36, peso: 500, alinea: 'right', alfa: 0.55, sombra: false, p: o.p });
}

/** Una barra de progreso de luz (más gruesa que el deslizador, sin tirador). o: { alto (18), texto, p } */
export function barra(g, x, y, an, v, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return;
  const h = o.alto ?? 18, yy = y + p.dy;
  g.save(); g.globalAlpha *= p.a;
  g.fillStyle = 'rgba(255,255,255,0.13)'; g.beginPath(); g.roundRect(x, yy - h / 2, an, h, h / 2); g.fill();
  if (v > 0) {
    const w = Math.max(h, an * limita(v));
    g.fillStyle = degradado(g, x, 0, x + an, 0, LOOK.degradado); g.shadowColor = rgba(LOOK.acento, 0.7); g.shadowBlur = 20;
    g.beginPath(); g.roundRect(x, yy - h / 2, w, h, h / 2); g.fill();
    g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.roundRect(x + 4, yy - h / 2 + 3, w - 8, h * 0.28, h * 0.14); g.fill();
  }
  g.restore();
  if (o.texto) texto(g, o.texto, x + an, yy - h - 30, { tam: 36, peso: 500, alinea: 'right', alfa: 0.7, p: o.p });
}

/** Un botón de cristal. o: { tam (44), pulso (0 a 1: se hunde un poco y su filo se enciende), icono, p } */
export function boton(g, str, x, y, o = {}) {
  const p = pe(o.p); if (p.a <= 0.001) return;
  const tam = o.tam ?? 44, k = o.pulso || 0;
  g.save(); g.globalAlpha *= p.a;
  g.font = fuente(500, tam);
  const an = g.measureText(str).width + tam * 1.8, alto = tam * 2.1, s = 1 - 0.04 * k;
  g.translate(x, y + p.dy); g.scale(s, s); g.translate(-x, -y);
  const x0 = x - an / 2, y0 = y - alto / 2, forma = P.capsula(x0, y0, an, alto);
  cristal(g, forma, [x0, y0, an, alto], { sombra: { y: 14 * (1 - k * 0.6), blur: 34, a: 0.3 }, blanco: 0.1 + 0.06 * k, filo: 0.6 });
  if (k > 0) { g.save(); g.globalAlpha *= k; linea(g, forma, { grosor: 2.5, degradado: [x0, y0, x0 + an, y0], brillo: 22 }); g.restore(); }
  texto(g, str, x, y + tam * 0.03, { tam, peso: 500, sombra: false });
  g.restore();
}

/** Líneas que llegan palabra a palabra desde t0 (una palabra cada ritmo s), o letra a letra con mono: true (una cada
 *  ritmo s: una orden que se teclea). o: { tam (46), peso (500), mono (false: JetBrains Mono 500, para terminal y
 *  código), interlinea (1,35), ritmo (0,09 por palabra; 0,045 por letra con mono), alinea ('left'), color, alfa,
 *  cursor (true: dibuja el cursor al final de lo escrito, con su luz) }.
 *  Devuelve { x, y, n, total, fin }: dónde acaba lo ya escrito (para colgar un cursor u otra cosa), cuántas piezas van,
 *  cuántas hay y el segundo en que entra la última. */
export function escribe(g, lineas, x, y, t, t0, o = {}) {
  const tam = o.tam ?? 46, mono = !!o.mono, ritmo = o.ritmo ?? (mono ? 0.045 : 0.09), peso = o.peso ?? 500;
  const letra = mono ? LOOK.letraMono : null, inter = tam * (o.interlinea ?? 1.35), dur = mono ? 0.12 : 0.5;
  let n = 0, vistas = 0, fx = x, fy = y;
  g.save(); g.font = fuente(peso, tam, letra);
  const esp = g.measureText(' ').width;
  lineas.forEach((l, li) => {
    const ws = mono ? [...l] : l.split(' '), sep = mono ? 0 : esp;
    const tot = ws.reduce((a, w) => a + g.measureText(w).width, 0) + sep * (ws.length - 1);
    let cx = o.alinea === 'center' ? x - tot / 2 : x;
    const ly = y + li * inter;
    if (li === 0) { fx = cx; fy = ly; }
    ws.forEach((w) => {
      const k = limita((t - t0 - n * ritmo) / dur); n++;
      const wa = g.measureText(w).width;
      if (k > 0) {
        if (w !== ' ') texto(g, w, cx, ly, { tam, peso, letra, alinea: 'left', p: mono ? { a: k, dy: 0 } : k, color: o.color, alfa: o.alfa, sombra: o.sombra ?? false });
        vistas++; fx = cx + wa; fy = ly;
      }
      g.font = fuente(peso, tam, letra);
      cx += wa + sep;
    });
  });
  g.restore();
  const r = { x: fx + (vistas ? tam * 0.12 : 0), y: fy, n: vistas, total: n, fin: t0 + Math.max(0, n - 1) * ritmo + dur };
  if (o.cursor) cursor(g, r.x, r.y, tam, t, { quieto: t < r.fin });
  return r;
}

/** El cursor de texto: una barra de luz cian, alta como la letra, que respira en seno (de 0,3 a 1). (x, y): el centro de
 *  la línea a su izquierda. o: { quieto (true mientras escribe: encendido del todo), color (LOOK.acento), p } */
export function cursor(g, x, y, tam, t, o = {}) {
  const a = (o.p ?? 1) * (o.quieto ? 1 : 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(t * TAU * 0.9)));
  if (a <= 0.01) return;
  const w = Math.max(5, tam * 0.11), h = tam * 1.05;
  g.save(); g.globalAlpha *= a; g.fillStyle = o.color || LOOK.acento; g.shadowColor = rgba(o.color || LOOK.acento, 0.9); g.shadowBlur = 16;
  g.beginPath(); g.roundRect(x, y - h / 2, w, h, w / 2); g.fill(); g.restore();
}
