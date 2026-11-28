// main.js: el compositor de recortable. Da a la carpeta window.renderAt(t), window.SHOT_SPANS y window.ready, dibuja
// el plano que toca, la transición de papel entre dos planos y el grano de toda la pantalla. No se toca para hacer un
// vídeo: los planos van en shots.js.
//
// Cada plano de SHOTS es { nombre, start, end, dibuja(lt, T, t), tr, foco }:
//   dibuja   pinta el fotograma en el lienzo (con las piezas del kit): lt, el segundo dentro del plano; T, lo que dura;
//            t, el del vídeo. Empieza siempre con una pared (K.pared) que lo cubre todo.
//   tr       cómo se pasa AL SIGUIENTE: 'cut' (o nada), corte · 'sigue', el mismo sitio · 'rasgado', el plano se
//            rompe como una hoja y debajo está el siguiente · 'ventana', el siguiente se abre por un agujero rasgado en
//            foco · 'deslizar', el siguiente entra por la derecha como una hoja nueva encima
//   foco     [x, y] en la pantalla: dónde se abre la 'ventana' (por defecto, el centro)
import { E, W, H, PASOS, fija, curva, clamp, azar, elipse, traza, lerp } from './base.js';
import { PAL, granoPantalla, ventanaRasgada } from './papel.js';
import { SHOTS, DURATION } from './shots.js';

const lienzo = document.getElementById('c'), out = lienzo.getContext('2d');
const nuevo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const bufA = nuevo(), bufB = nuevo();

window.DURATION = DURATION;
window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);

export const TRANSICIONES = { rasgado: 0.5, ventana: 0.6, deslizar: 0.45 };

function dibujaPlano(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = PAL.blanco; ctx.fillRect(0, 0, W, H);
  fija(ctx, t, t - s.start);
  ctx.save(); s.dibuja(t - s.start, s.end - s.start, t); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// el borde de la rotura: una línea dentada casi vertical que cruza la pantalla en x (con su inclinación)
function borde(x, semilla) {
  const R = azar('rotura', semilla), P = [];
  for (let y = -80; y <= H + 80; y += 26) P.push([x + (y - H / 2) * 0.22 + R.n(16) + Math.sin(y * 0.013 + semilla) * 30, y]);
  return P;
}

function transicion(tipo, i, t, k) {
  // k: de 0 a 1 a pasos (la transición también va a 12 imágenes por segundo)
  const ant = SHOTS[i - 1];
  if (tipo === 'rasgado') {
    // el plano de antes es una hoja que se rompe de izquierda a derecha: lo que queda de ella se va a la derecha
    dibujaPlano(out, i, t); dibujaPlano(bufA.getContext('2d'), i - 1, t);
    const u = curva.suave(k), x = lerp(-260, W + 420, u), P = borde(x, i), Q = [...P, [W + 600, H + 100], [W + 600, -100]];
    fija(out, t);
    out.save(); out.shadowColor = 'rgba(35,20,10,0.4)'; out.shadowBlur = 24; out.shadowOffsetX = -8; traza(Q, true); out.fillStyle = PAL.papel; out.fill(); out.restore();
    out.save(); traza(Q, true); out.clip(); out.drawImage(bufA, u * 140, 0); out.restore();
    // el canto blanco de papel roto
    out.save(); out.strokeStyle = '#fbf6ea'; out.lineWidth = 12; out.lineJoin = 'round'; traza(P.map(([a, b]) => [a + 3, b]), false); out.stroke(); out.restore();
  } else if (tipo === 'ventana') {
    dibujaPlano(out, i - 1, t); dibujaPlano(bufB.getContext('2d'), i, t);
    const [fx, fy] = ant.foco || [540, 900], r = lerp(30, 1500, curva.entra(k) * 0.85 + k * 0.15);
    fija(out, t);
    ventanaRasgada(elipse(fx, fy, r, r * 1.08, 0, 48), 'trv' + i, () => out.drawImage(bufB, 0, 0));
  } else if (tipo === 'deslizar') {
    dibujaPlano(out, i - 1, t); dibujaPlano(bufB.getContext('2d'), i, t);
    const u = curva.sale(k);
    out.save(); out.translate((1 - u) * W * 1.08, (1 - u) * 60); out.rotate((1 - u) * 0.07);
    out.shadowColor = 'rgba(35,20,10,0.4)'; out.shadowBlur = 30; out.shadowOffsetX = -10; out.shadowOffsetY = 8;
    out.drawImage(bufB, 0, 0); out.restore();
  }
}

let ultimo = null;
window.renderAt = (t) => {
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SHOTS[0].start ? 0 : SHOTS.length - 1;
  const paso = Math.floor(t * PASOS + 1e-6), clave = i + ':' + paso;
  if (clave === ultimo && !window.__midiendo) return i;   // dentro de un paso el fotograma es el mismo: no se vuelve a dibujar
  ultimo = clave;
  const ant = i > 0 ? SHOTS[i - 1] : null, tipo = ant && ant.tr, d = tipo ? TRANSICIONES[tipo] : 0, lt = paso / PASOS - SHOTS[i].start;
  if (d && lt < d) transicion(tipo, i, t, clamp(lt / d));
  else dibujaPlano(out, i, t);
  fija(out, t);
  granoPantalla();
  out.setTransform(1, 0, 0, 1, 0, 0);
  return i;
};

// la letra: Nunito (OFL, fonts/OFL-nunito.txt)
const letra = [700, 800, 900].map((w) => new FontFace('Nunito', `url(./fonts/nunito-${w}.ttf)`, { weight: String(w) }).load().then((f) => document.fonts.add(f)));
window.ready = Promise.all(letra).then(() => document.fonts.ready).then(() => true);

// vista previa en un navegador: ?t=3.2 para un fotograma; si no, se reproduce en bucle
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const t0 = performance.now();
  const bucle = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(bucle); };
  window.ready.then(bucle);
}
