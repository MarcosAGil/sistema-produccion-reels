// main.js: el montaje del look riso. Busca el plano del segundo t, le pone su cámara, lo imprime y hace las
// transiciones del look. window.renderAt(t), window.SHOT_SPANS y window.ready son lo que usa la carpeta para hacer cada
// fotograma (motor/lib/escena-hilo.mjs). No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
//
// Un plano: { nombre, start, end, tr, camara, dibuja(lt, t, u), iris: [x, y] }
//   start, end  segundos del vídeo (con voz: v.t('palabra'))
//   dibuja      imprime el fotograma: hoja(), capas, finHoja(). lt: segundo dentro del plano; u: de 0 a 1 en el plano
//   camara      de camara.js (quieta, acerca, paneo, claves) o una función (lt, u) => { x, y, z }; sin ella, quieta()
//   tr          cómo se pasa AL SIGUIENTE: 'cut' (corte), 'iris' (el plano nuevo se abre en un círculo con borde de
//               pincel turquesa, en iris: [x, y] del siguiente), 'hoja' (la hoja nueva entra desde abajo, como el papel
//               en la máquina) o 'sigue' (el mismo sitio partido en dos)
// Todo va a doses: el dibujo cambia 12 veces por segundo (base.js, PASO). Entre dos pasos el fotograma no cambia.
import { SHOTS } from './shots.js';
import { E, W, H, PASO, cuantiza, clamp, curva } from './base.js';
import { hoja, finHoja, impreso, borde, trazo, TRAMA, TONO, anilloPts } from './imprenta.js';
import { quieta, ponCamara } from './camara.js';

const visible = document.getElementById('c');
visible.width = W; visible.height = H;
const gv = visible.getContext('2d', { willReadFrequently: true });
const lienzo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return { c, g: c.getContext('2d', { willReadFrequently: true }) }; };
const A = lienzo(), Bc = lienzo();

window.SHOTS = SHOTS;
window.FADES = [];
window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.DURATION = SHOTS.length ? SHOTS[SHOTS.length - 1].end : 0;

const IRIS = [0.34, [170, 420, 680, 1250, 2300]];   // dura 0,34 s (4 pasos): el círculo crece a saltos, como en la fuente
const HOJA = 0.34;

function imprimePlano(L, i, t) {
  const s = SHOTS[i], lt = Math.max(0, t - s.start), u = clamp(lt / Math.max(1e-3, s.end - s.start));
  E.g = L.g;
  L.g.setTransform(1, 0, 0, 1, 0, 0); L.g.globalAlpha = 1; L.g.globalCompositeOperation = 'source-over';
  L.g.fillStyle = '#000'; L.g.fillRect(0, 0, W, H);
  const cam = (s.camara || quieta())(lt, u);
  ponCamara(L.g, cam);
  L.g.save();
  s.dibuja(lt, t, u);
  L.g.restore();
  L.g.setTransform(1, 0, 0, 1, 0, 0);
}

let ultimo = null;
window.renderAt = (t0) => {
  const t = cuantiza(t0), paso = Math.round(t / PASO);
  if (ultimo === paso) return;
  ultimo = paso;
  E.B = paso; E.TT = t;
  let i = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < (SHOTS[0] ? SHOTS[0].start : 0) ? 0 : SHOTS.length - 1;
  const s = SHOTS[i], antes = SHOTS[i - 1], lt = t - s.start;
  imprimePlano(A, i, t);
  gv.setTransform(1, 0, 0, 1, 0, 0);
  if (antes && antes.tr === 'iris' && lt < IRIS[0]) {
    // el plano de antes, quieto en su último paso, y el nuevo abriéndose en un círculo con borde de pincel
    imprimePlano(Bc, i - 1, Math.max(antes.start, s.start - PASO));
    const k = Math.min(IRIS[1].length - 1, Math.floor(lt / PASO)), r = IRIS[1][k], [cx, cy] = s.iris || [540, 960];
    gv.drawImage(Bc.c, 0, 0);
    gv.save(); gv.beginPath(); gv.arc(cx, cy, r, 0, Math.PI * 2); gv.clip(); gv.drawImage(A.c, 0, 0); gv.restore();
    if (r < 1400) { E.g = gv; hoja([cx - r - 30, cy - r - 30, cx + r + 30, cy + r + 30]); impreso(TRAMA.mundo, { auto: true }, () => borde(anilloPts(cx, cy, r), 'iris' + i, { w: 14, amt: 2 })); finHoja(); }
  } else if (antes && antes.tr === 'hoja' && lt < HOJA) {
    // la hoja nueva sube desde abajo sobre la de antes, con su canto impreso
    imprimePlano(Bc, i - 1, Math.max(antes.start, s.start - PASO));
    const y = Math.round(H * (1 - curva.sale((Math.floor(lt / PASO) + 1) / Math.ceil(HOJA / PASO))));
    gv.drawImage(Bc.c, 0, 0);
    gv.drawImage(A.c, 0, y);
    if (y > 4 && y < H) { E.g = gv; hoja([0, y - 30, W, y + 30]); impreso(TRAMA.mundo, { auto: true }, () => trazo([[-40, y], [W / 2, y + 3], [W + 40, y]], TONO.turquesa, { w: 12, rough: 0.5, amt: 1.5, key: 'canto' + i })); finHoja(); }
  } else gv.drawImage(A.c, 0, 0);
};
// las letras cargadas antes del primer fotograma
window.ready = (async () => {
  if (document.fonts) {
    await Promise.all(['900 40px "Nunito"', '800 40px "Nunito"', '400 40px "Anton"', '500 40px "JetBrains Mono"'].map((f) => document.fonts.load(f)));
    await document.fonts.ready;
  }
  return true;
})();
