// figuras.js: LAS PERSONAS Y LO QUE TIENE CARA. En recortable todo lo que actúa tiene cara: una persona, un animal, la
// chispa (el protagonista naranja), o una cosa a la que se le pegan ojos (una taza, una caja, una nube). La cara es
// siempre la misma: dos puntos de tinta con su brillo, dos coloretes rosas y una boca de una raya. Lo que siente se
// cambia con el ánimo, en la palabra que toca.
import { E, TAU, azar, rect, elipse, capsula, arco, onda } from './base.js';
import { PAL, recorta, tinta, punto, patron } from './papel.js';

// ---------------------------------------------------------------- la cara
// cara(x, y, s, animo, o): s = 1 es una cara de 80 px de ancho.
//   animo: 'sonrie' | 'feliz' (ojos cerrados, boca abierta) | 'asombro' | 'triste' | 'atento' (ojos de raya) |
//          'enfado' | 'duda' (una ceja arriba, boca torcida) | 'dormido'
//   o.mira [dx, dy] de -1 a 1: hacia dónde miran los ojos · o.parpadea false: no parpadea · o.coloretes false
export const ANIMOS = ['sonrie', 'feliz', 'asombro', 'triste', 'atento', 'enfado', 'duda', 'dormido'];
export function cara(x, y, s = 1, animo = 'sonrie', o = {}) {
  const I = o.tinta ?? PAL.tinta, k = 'cara' + (o.clave ?? Math.round(x) + '_' + Math.round(y));
  // un parpadeo cada pocos segundos (dura un paso)
  const parpadeo = o.parpadea !== false && !['feliz', 'atento', 'dormido'].includes(animo) && (E.B + (azar('bl', k).i(0, 40))) % 41 < 1;
  const [mx, my] = o.mira ?? [0, 0];
  const ojo = (ex) => {
    if (animo === 'feliz') { tinta(arco(ex, y + 5 * s, 8 * s, Math.PI * 1.15, Math.PI * 1.85, 8), { w: 3.6 * s, color: I, temblor: 0.2, clave: k + 'fe' + ex }); return; }
    if (animo === 'atento' || animo === 'dormido' || parpadeo) {
      if (animo === 'dormido') tinta(arco(ex, y - 2 * s, 7 * s, 0.25, Math.PI - 0.25, 6), { w: 3.4 * s, color: I, temblor: 0.2, clave: k + 'fd' + ex });
      else tinta([[ex - 7 * s, y], [ex + 7 * s, y]], { w: 3.6 * s, color: I, temblor: 0.2, clave: k + 'ff' + ex });
      return;
    }
    const r = (animo === 'asombro' ? 7.5 : 6) * s;
    punto(ex + mx * 3 * s, y + my * 3 * s, r, I); punto(ex + mx * 3 * s + 2 * s, y + my * 3 * s - 2.4 * s, 2 * s, '#fff');
  };
  ojo(x - 16 * s); ojo(x + 16 * s);
  if (o.coloretes !== false) { const ctx = E.ctx; ctx.fillStyle = 'rgba(240,110,120,0.45)'; ctx.beginPath(); ctx.ellipse(x - 27 * s, y + 11 * s, 7 * s, 4.5 * s, 0, 0, TAU); ctx.ellipse(x + 27 * s, y + 11 * s, 7 * s, 4.5 * s, 0, 0, TAU); ctx.fill(); }
  const ctx = E.ctx;
  if (animo === 'triste') {
    tinta([[x - 24 * s, y - 13 * s], [x - 10 * s, y - 9 * s]], { w: 3 * s, color: I, temblor: 0.2, clave: k + 'bl' }); tinta([[x + 24 * s, y - 13 * s], [x + 10 * s, y - 9 * s]], { w: 3 * s, color: I, temblor: 0.2, clave: k + 'br' });
    tinta(arco(x, y + 22 * s, 8 * s, Math.PI * 1.2, Math.PI * 1.8, 8), { w: 3.2 * s, color: I, temblor: 0.2, clave: k + 'ms' });
  } else if (animo === 'enfado') {
    tinta([[x - 25 * s, y - 15 * s], [x - 9 * s, y - 8 * s]], { w: 3.4 * s, color: I, temblor: 0.2, clave: k + 'el' }); tinta([[x + 25 * s, y - 15 * s], [x + 9 * s, y - 8 * s]], { w: 3.4 * s, color: I, temblor: 0.2, clave: k + 'er' });
    tinta([[x - 8 * s, y + 18 * s], [x + 8 * s, y + 16 * s]], { w: 3.2 * s, color: I, temblor: 0.2, clave: k + 'me' });
  } else if (animo === 'duda') {
    tinta(arco(x + 16 * s, y - 14 * s, 9 * s, Math.PI * 1.15, Math.PI * 1.85, 6), { w: 3 * s, color: I, temblor: 0.2, clave: k + 'dc' });
    tinta([[x - 9 * s, y + 17 * s], [x + 9 * s, y + 13 * s]], { w: 3.2 * s, color: I, temblor: 0.2, clave: k + 'md' });
  } else if (animo === 'asombro') { ctx.fillStyle = I; ctx.beginPath(); ctx.ellipse(x, y + 16 * s, 5 * s, 7 * s, 0, 0, TAU); ctx.fill(); }
  else if (animo === 'feliz') {
    ctx.fillStyle = I; ctx.beginPath(); ctx.arc(x, y + 10 * s, 10 * s, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8707a'; ctx.beginPath(); ctx.ellipse(x, y + 16 * s, 5.5 * s, 3 * s, 0, 0, TAU); ctx.fill();
  } else if (animo === 'dormido') { tinta(arco(x, y + 14 * s, 4 * s, 0, TAU, 10), { w: 2.6 * s, color: I, temblor: 0.2, clave: k + 'mz' }); }
  else tinta(arco(x, y + 8 * s, 8 * s, Math.PI * 0.2, Math.PI * 0.8, 8), { w: 3.2 * s, color: I, temblor: 0.2, clave: k + 'm' + animo });
}

// ---------------------------------------------------------------- la chispa: el protagonista
// Una estrella de rayos de papel naranja con cara. Es «la idea», «tú», «el dato», «la cosa de la que va el vídeo»
// cuando no hay una persona: el único naranja del cuadro. Respira y parpadea sola.
// chispa(x, y, r, { rayos (9; más rayos = más grande o más tarde), animo, clave, s (escala) })
export function chispa(x, y, r, o = {}) {
  const sc = o.s ?? 1; if (sc <= 0.01) return; r *= sc;
  const k = o.clave ?? 'chispa', ph = k.length * 1.7;
  y += Math.sin(E.TT * TAU * 0.9 + ph) * r * 0.035;
  const n = o.rayos ?? 9, r0 = (o.rot ?? -Math.PI / 2) + Math.sin(E.TT * 2.1 + ph) * 0.05, RR = azar('rays', k);
  for (let i = 0; i < n; i++) {
    const a = r0 + i / n * TAU + RR.n(0.05), L = r * (0.92 + RR.f() * 0.16);
    recorta(capsula(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25, x + Math.cos(a) * L, y + Math.sin(a) * L, r * 0.36), o.color ?? PAL.naranja, { clave: k + 'r' + i, cera: PAL.naranjaO, crAl: 0.4, crPer: 30, sb: 6, sy: 4, rasgado: 0.7, grano: 0.6 });
  }
  recorta(elipse(x, y, r * 0.52, r * 0.5, 0, 30), o.color ?? PAL.naranja, { clave: k + 'b', cera: PAL.naranjaO, crAl: 0.3, crPer: 30, sombra: false, rasgado: 0.5, grano: 0.6 });
  cara(x, y + r * 0.04, r / 64, o.animo ?? 'sonrie', { clave: k, mira: o.mira });
}

// ---------------------------------------------------------------- peinados
// peinado(x, cy, rx, ry, estilo, color, clave): el pelo de una cabeza de centro (x, cy) y radios rx, ry.
//   estilo: 'corto' | 'largo' | 'mono' (moño) | 'rizado' | 'flequillo' | 'calvo' | 'gorro'
export const PEINADOS = ['corto', 'largo', 'mono', 'rizado', 'flequillo', 'calvo', 'gorro'];
function peinadoDetras(x, cy, rx, ry, estilo, color, k) {
  if (estilo === 'largo') recorta([[x - rx * 1.12, cy - ry * 0.3], [x - rx * 1.05, cy + ry * 1.25], [x - rx * 0.4, cy + ry * 1.05], [x + rx * 0.4, cy + ry * 1.05], [x + rx * 1.05, cy + ry * 1.25], [x + rx * 1.12, cy - ry * 0.3], [x, cy - ry * 1.15]], color, { clave: k + 'pl', sb: 6 });
  if (estilo === 'mono') recorta(elipse(x, cy - ry * 1.12, rx * 0.42, ry * 0.36, 0, 20), color, { clave: k + 'pm', sb: 5 });
  if (estilo === 'rizado') { const R = azar('riz', k); for (let i = 0; i < 11; i++) { const a = Math.PI * (0.95 + i / 10 * 1.1); recorta(elipse(x + Math.cos(a) * rx * 0.98, cy + Math.sin(a) * ry * 0.95, rx * R.r(0.3, 0.38), rx * R.r(0.3, 0.38), 0, 14), color, { clave: k + 'rz' + i, sb: 4 }); } }
}
function peinadoDelante(x, cy, rx, ry, estilo, color, k) {
  if (estilo === 'calvo') return;
  if (estilo === 'gorro') {
    recorta([[x - rx * 1.06, cy - ry * 0.28], [x - rx * 0.9, cy - ry * 0.95], [x, cy - ry * 1.22], [x + rx * 0.9, cy - ry * 0.95], [x + rx * 1.06, cy - ry * 0.28]], PAL.azul, { clave: k + 'gr', pat: patron.rayas('rgba(255,255,255,0.3)', 8, 22, Math.PI / 2) });
    recorta(elipse(x, cy - ry * 1.22, rx * 0.26, rx * 0.24, 0, 16), PAL.nieve, { clave: k + 'pom' });
    return;
  }
  if (estilo === 'flequillo') { recorta([[x - rx * 1.05, cy - ry * 0.05], [x - rx * 1.02, cy - ry * 0.75], [x - rx * 0.5, cy - ry * 1.1], [x + rx * 0.5, cy - ry * 1.1], [x + rx * 1.02, cy - ry * 0.75], [x + rx * 1.05, cy - ry * 0.05], [x + rx * 0.8, cy - ry * 0.35], [x - rx * 0.8, cy - ry * 0.35]], color, { clave: k + 'pf', sb: 4 }); return; }
  // corto, largo, moño, rizado: el casco de arriba
  recorta([[x - rx * 1.05, cy - ry * 0.05], [x - rx * 1.08, cy - ry * 0.6], [x - rx * 0.55, cy - ry * 1.12], [x + rx * 0.55, cy - ry * 1.12], [x + rx * 1.1, cy - ry * 0.58], [x + rx * 1.05, cy - ry * 0.08], [x + rx * 0.8, cy - ry * 0.48], [x - rx * 0.62, cy - ry * 0.55]], color, { clave: k + 'pc', sb: 4 });
}

// ---------------------------------------------------------------- una persona de cuerpo entero, de frente
// persona(x, y, alto, o): los pies en (x, y); alto = la altura entera (600 es una persona grande en pantalla).
//   piel (PAL.piel1..3), pelo (color), peinado (PEINADOS), camiseta (color), pat (estampado de la camiseta),
//   pantalon, zapatos, vestido (true: un vestido en vez de camiseta y pantalón), gafas, barba,
//   animo (de cara), mira, pose (POSES.x o { i: [hombro, codo], d: [hombro, codo] } en radianes; 0 = colgando),
//   lleva (función (mx, my) que dibuja algo en las manos: se llama con el punto medio entre ellas), clave
export const POSES = {
  quieto: { i: [0.18, 0], d: [0.18, 0] },
  saluda: () => ({ i: [0.18, 0], d: [2.5, 0.45 + 0.3 * onda(1.6)] }),
  senala: { i: [0.18, 0], d: [1.55, 0.05] },
  senalaArriba: { i: [0.18, 0], d: [2.6, 0.1] },
  brazosArriba: () => ({ i: [2.55 + 0.08 * onda(2), 0.15], d: [2.55 + 0.08 * onda(2, 1), 0.15] }),
  piensa: { i: [0.18, 0], d: [0.35, -3.05] },
  lleva: { i: [0.32, -1.45], d: [0.32, -1.45] },
  jarras: { i: [0.7, -2.0], d: [0.7, -2.0] },   // manos en la cintura
  anda: () => ({ i: [0.15 + 0.35 * onda(1.5), -0.1], d: [0.15 - 0.35 * onda(1.5), -0.1], andando: true }),
};
export function persona(x, y, alto, o = {}) {
  const u = alto / 600, k = o.clave ?? 'per', piel = o.piel ?? PAL.piel1, pelo = o.pelo ?? '#2b211d';
  const camiseta = o.camiseta ?? PAL.azul, pantalon = o.pantalon ?? PAL.marino, zapatos = o.zapatos ?? PAL.carbon;
  let pose = typeof o.pose === 'function' ? o.pose() : (o.pose ?? POSES.quieto);
  const anda = pose.andando ? 0.32 * onda(1.5) : 0, bote = pose.andando ? Math.abs(onda(1.5)) * 8 * u : 0;
  y -= bote;
  const cadera = y - 250 * u, hombro = y - 438 * u, cy = y - 540 * u, rx = 76 * u, ry = 84 * u;
  // piernas y zapatos
  for (const [lado, a] of [[-1, anda], [1, -anda]]) {
    const hx = x + lado * 34 * u, px = hx + Math.sin(a) * 250 * u, py = cadera + Math.cos(a) * 250 * u;
    if (!o.vestido) recorta(capsula(hx, cadera, px, py - 20 * u, 58 * u), pantalon, { clave: k + 'pi' + lado, sb: 6 });
    else recorta(capsula(hx, cadera + 80 * u, px, py - 20 * u, 30 * u), piel, { clave: k + 'pi' + lado, sb: 5 });
    recorta(elipse(px + lado * 12 * u, py - 8 * u, 42 * u, 20 * u, 0, 18), zapatos, { clave: k + 'za' + lado, sb: 5 });
  }
  // el brazo de detrás de la ropa no existe: los dos van delante del cuerpo, como un recortable con encuadernador
  const brazo = (lado, [a1, a2]) => {
    const sx = x + lado * 70 * u, sy = hombro + 14 * u;
    const ex = sx + lado * Math.sin(a1) * 105 * u, ey = sy + Math.cos(a1) * 105 * u;
    const hx = ex + lado * Math.sin(a1 + a2) * 95 * u, hy = ey + Math.cos(a1 + a2) * 95 * u;
    return { sx, sy, ex, ey, hx, hy };
  };
  const bi = brazo(-1, pose.i), bd = brazo(1, pose.d);
  // el cuerpo
  if (o.vestido) recorta([[x - 74 * u, hombro], [x + 74 * u, hombro], [x + 128 * u, cadera + 110 * u], [x - 128 * u, cadera + 110 * u]], camiseta, { clave: k + 'cu', pat: o.pat, sb: 10 });
  else {
    recorta(rect(x - 84 * u, cadera - 30 * u, 168 * u, 70 * u, 14 * u), pantalon, { clave: k + 'cin', sb: 6 });
    recorta(rect(x - 86 * u, hombro - 6 * u, 172 * u, cadera - hombro + 20 * u, 34 * u), camiseta, { clave: k + 'cu', pat: o.pat, sb: 10 });
  }
  // el cuello y la cabeza
  recorta(rect(x - 22 * u, hombro - 46 * u, 44 * u, 50 * u, 10 * u), piel, { clave: k + 'cue', sombra: false });
  peinadoDetras(x, cy, rx, ry, o.peinado ?? 'corto', pelo, k);
  recorta(elipse(x - rx, cy + 6 * u, 14 * u, 20 * u, 0, 14), piel, { clave: k + 'ori' });
  recorta(elipse(x + rx, cy + 6 * u, 14 * u, 20 * u, 0, 14), piel, { clave: k + 'ord' });
  recorta(elipse(x, cy, rx, ry, 0, 30), piel, { clave: k + 'cab' });
  if (o.barba) recorta([[x - rx * 0.98, cy - ry * 0.05], [x - rx * 0.9, cy + ry * 0.6], [x - rx * 0.4, cy + ry * 1.02], [x + rx * 0.4, cy + ry * 1.02], [x + rx * 0.9, cy + ry * 0.6], [x + rx * 0.98, cy - ry * 0.05], [x + rx * 0.6, cy + ry * 0.45], [x - rx * 0.6, cy + ry * 0.45]], pelo, { clave: k + 'bar', sombra: false });
  peinadoDelante(x, cy, rx, ry, o.peinado ?? 'corto', pelo, k);
  cara(x, cy + 8 * u, u * 1.25, o.animo ?? 'sonrie', { clave: k, mira: o.mira });
  if (o.gafas) { const ctx = E.ctx; ctx.strokeStyle = PAL.tinta; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.arc(x - 20 * u, cy + 8 * u, 17 * u, 0, TAU); ctx.moveTo(x + 37 * u, cy + 8 * u); ctx.arc(x + 20 * u, cy + 8 * u, 17 * u, 0, TAU); ctx.moveTo(x - 3 * u, cy + 6 * u); ctx.lineTo(x + 3 * u, cy + 6 * u); ctx.stroke(); }
  // los brazos (manga corta del color de la camiseta y el resto de piel) y las manos
  if (o.lleva) o.lleva((bi.hx + bd.hx) / 2, (bi.hy + bd.hy) / 2);
  for (const [lado, b] of [[-1, bi], [1, bd]]) {
    recorta(capsula(b.ex, b.ey, b.hx, b.hy, 34 * u), piel, { clave: k + 'an' + lado, sb: 5 });
    recorta(capsula(b.sx, b.sy, b.ex, b.ey, 46 * u), o.vestido ? piel : camiseta, { clave: k + 'br' + lado, sb: 5, pat: o.vestido ? null : o.pat });
    recorta(elipse(b.hx, b.hy, 22 * u, 22 * u, 0, 16), piel, { clave: k + 'ma' + lado, sb: 4 });
  }
  return { cabeza: [x, cy], manoI: [bi.hx, bi.hy], manoD: [bd.hx, bd.hy], boca: [x, cy + 30 * u], arriba: cy - ry };
}
// un busto (de los hombros arriba), para los primeros planos: los hombros en (x, y), s = 1 son 250 px de ancho
export function busto(x, y, s, o = {}) {
  const k = o.clave ?? 'bus', piel = o.piel ?? PAL.piel1, pelo = o.pelo ?? '#2b211d', cy = y - 116 * s, rx = 76 * s, ry = 86 * s;
  recorta(rect(x - 125 * s, y, 250 * s, 330 * s, 80 * s), o.camiseta ?? PAL.azul, { clave: k + 't', pat: o.pat });
  recorta(rect(x - 24 * s, y - 46 * s, 48 * s, 66 * s, 12 * s), piel, { clave: k + 'n', sombra: false });
  peinadoDetras(x, cy, rx, ry, o.peinado ?? 'corto', pelo, k);
  recorta(elipse(x - 74 * s, y - 112 * s, 14 * s, 20 * s, 0, 14), piel, { clave: k + 'el' });
  recorta(elipse(x + 74 * s, y - 112 * s, 14 * s, 20 * s, 0, 14), piel, { clave: k + 'er' });
  recorta(elipse(x, cy, rx, ry, 0, 30), piel, { clave: k + 'h' });
  if (o.barba) recorta([[x - 74 * s, y - 120 * s], [x - 70 * s, y - 60 * s], [x - 30 * s, y - 32 * s], [x + 30 * s, y - 32 * s], [x + 70 * s, y - 60 * s], [x + 74 * s, y - 120 * s], [x + 50 * s, y - 80 * s], [x - 50 * s, y - 80 * s]], pelo, { clave: k + 'bd', sombra: false });
  peinadoDelante(x, cy, rx, ry, o.peinado ?? 'corto', pelo, k);
  cara(x, y - 112 * s, s * 1.25, o.animo ?? 'sonrie', { clave: k, mira: o.mira });
  if (o.gafas) { const ctx = E.ctx; ctx.strokeStyle = PAL.tinta; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.arc(x - 21 * s, y - 112 * s, 17 * s, 0, TAU); ctx.moveTo(x + 38 * s, y - 112 * s); ctx.arc(x + 21 * s, y - 112 * s, 17 * s, 0, TAU); ctx.stroke(); }
}
// una mano de manopla con su manga, que entra desde un lado y apunta en el ángulo a desde el final de la manga (x, y)
export function mano(x, y, s, a, o = {}) {
  const c = Math.cos(a), si = Math.sin(a), k = o.clave ?? 'mano', piel = o.piel ?? PAL.piel1;
  recorta(capsula(x - c * 260 * s, y - si * 260 * s, x, y, 92 * s, 4), o.manga ?? PAL.tweed, { clave: k + 's', pat: o.pat });
  recorta(elipse(x + c * 40 * s, y + si * 40 * s, 46 * s, 36 * s, a, 22), piel, { clave: k + 'h' });
  if (o.dedo) recorta(capsula(x + c * 60 * s, y + si * 60 * s, x + c * 120 * s, y + si * 120 * s, 22 * s), piel, { clave: k + 'd', sb: 4 });
  recorta(elipse(x + c * 36 * s - si * 34 * s, y + si * 36 * s + c * 34 * s, 22 * s, 13 * s, a + 0.5, 14), piel, { clave: k + 't', sb: 4 });
}

// ---------------------------------------------------------------- animales (vida de fondo y personajes)
// un gato que duerme hecho un pan, con sus zetas
export function gato(x, y, s, color = PAL.carbon, clave = 'gato') {
  recorta(elipse(x, y, 80 * s, 40 * s, 0, 30), color, { clave: clave + 'b' });
  recorta(capsula(x + 70 * s, y + 20 * s, x - 70 * s, y + 30 * s, 20 * s), color, { clave: clave + 't', sb: 4 });
  recorta([[x - 96 * s, y - 34 * s], [x - 88 * s, y - 72 * s], [x - 70 * s, y - 44 * s], [x - 46 * s, y - 72 * s], [x - 40 * s, y - 30 * s], [x - 50 * s, y + 6 * s], [x - 90 * s, y + 6 * s]], color, { clave: clave + 'h' });
  tinta(arco(x - 78 * s, y - 24 * s, 6 * s, 0.2, Math.PI - 0.2, 6), { w: 2.6, color: '#d8d0c4', temblor: 0.2, clave: clave + 'e1' });
  tinta(arco(x - 58 * s, y - 24 * s, 6 * s, 0.2, Math.PI - 0.2, 6), { w: 2.6, color: '#d8d0c4', temblor: 0.2, clave: clave + 'e2' });
  const zf = ((E.TT * 18) % 36 + 36) % 36, ctx = E.ctx;
  ctx.save(); ctx.font = `800 ${34 * s}px Nunito, sans-serif`; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillText('z', x - 30 * s, y - (70 + zf) * s); ctx.font = `800 ${26 * s}px Nunito, sans-serif`; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillText('z', x - 10 * s, y - (100 + zf) * s); ctx.restore();
}
// un pájaro pequeño de perfil, mirando a la derecha (flip -1 a la izquierda); vuela: true bate las alas
export function pajaro(x, y, s = 1, color = '#5a6a86', o = {}) {
  const k = o.clave ?? 'paj' + Math.round(x), f = o.flip ?? 1, ctx = E.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
  recorta(elipse(0, -22 * s, 26 * s, 22 * s, 0, 20), color, { clave: k + 'c', sb: 4 });
  if (o.vuela) { const al = onda(4, x) * 0.8; recorta([[-6 * s, -30 * s], [-30 * s, -30 * s - 40 * s * al], [10 * s, -26 * s]], color, { clave: k + 'al', sb: 3 }); }
  punto(10 * s, -30 * s, 3.5 * s);
  recorta([[22 * s, -28 * s], [36 * s, -24 * s], [22 * s, -20 * s]], PAL.amarillo, { clave: k + 'p', sombra: false });
  ctx.restore();
}
