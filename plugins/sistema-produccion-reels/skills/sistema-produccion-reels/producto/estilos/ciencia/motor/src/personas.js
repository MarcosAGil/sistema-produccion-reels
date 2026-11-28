// personas.js: gente genérica (nunca alguien de verdad). Cuerpo de formas redondas con el relleno del look, cabeza
// grande, la cara de caras.js, cinco peinados, gafas y barba. persona() de cuerpo entero, de pie; busto() de cerca, de
// los hombros para arriba, para cuando la persona tiene que llenar la pantalla. mano() suelta (con su antebrazo y su
// manga), para pulsar, tocar o señalar algo de cerca.
import { el, g, en, f2, lerp, P } from './formas.js';
import { PAL, tono } from './paleta.js';
import { mancha, circulo } from './materiales.js';
import { sombra } from './luz.js';
import { cara } from './caras.js';

export const PEINADOS = ['corto', 'melena', 'moño', 'rizos', 'coleta', 'nada'];

/** El pelo de una cabeza de radio 66 centrada en (0, hy). Se dibuja detrás (atras: true) y delante. */
function pelo(pe, hy, color, atras) {
  const o = { k: 10, h: 5 };
  if (atras) {
    if (pe === 'melena') return mancha(P.curva([[-78, hy + 70], [-80, hy - 30], [-40, hy - 78], [40, hy - 78], [80, hy - 30], [78, hy + 70], [40, hy + 80], [-40, hy + 80]]), color, o);
    if (pe === 'coleta') return mancha(P.curva([[52, hy - 30], [96, hy - 10], [104, hy + 50], [86, hy + 96], [70, hy + 40], [56, hy]]), color, o);
    return '';
  }
  if (pe === 'corto') return mancha(P.curva([[-68, hy + 4], [-62, hy - 48], [-20, hy - 74], [34, hy - 72], [68, hy - 34], [70, hy - 2], [52, hy - 30], [10, hy - 40], [-34, hy - 30], [-52, hy - 8]]), color, o);
  if (pe === 'melena') return mancha(P.curva([[-70, hy + 10], [-62, hy - 50], [-10, hy - 76], [50, hy - 64], [72, hy - 14], [70, hy + 14], [48, hy - 34], [-10, hy - 40], [-46, hy - 22]]), color, o);
  if (pe === 'coleta') return mancha(P.curva([[-68, hy + 0], [-60, hy - 52], [0, hy - 74], [60, hy - 52], [68, hy + 0], [46, hy - 34], [-46, hy - 34]]), color, o);
  if (pe === 'moño') return circulo(0, hy - 82, 32, color, { k: 8, h: 3 }) + mancha(P.curva([[-68, hy + 2], [-60, hy - 50], [0, hy - 72], [60, hy - 50], [68, hy + 2], [46, hy - 30], [-46, hy - 30]]), color, o);
  if (pe === 'rizos') { let d = ''; for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; d += P.circulo(Math.cos(a) * 60, hy + Math.sin(a) * 56 - 6, 24); } return mancha(d, color, { k: 8, h: 4 }); }
  return '';
}
/** La cabeza entera: pelo de detrás, cabeza, orejas, pelo de delante, cara, gafas y barba. */
function cabeza(hy, o) {
  const piel = o.piel || PAL.piel, pe = o.peinado || 'corto', pc = o.pelo || PAL.pelo;
  let s = pelo(pe, hy, pc, true);
  s += circulo(-64, hy + 8, 15, tono(piel, -0.08), { k: 4, h: 0 }) + circulo(64, hy + 8, 15, tono(piel, -0.08), { k: 4, h: 0 });
  s += circulo(0, hy, 66, piel, { k: 14, h: 5 });
  if (o.barba) s += mancha(`M-60 ${hy + 6}Q-58 ${hy + 74} 0 ${hy + 80}Q58 ${hy + 74} 60 ${hy + 6}Q40 ${hy + 52} 0 ${hy + 54}Q-40 ${hy + 52} -60 ${hy + 6}Z`, pc, { k: 6, h: 3 });
  s += pelo(pe, hy, pc, false);
  s += cara(0, hy + 8, 0.82, { animo: o.animo || 'sonrie', mira: o.mira, parpadeo: o.parpadeo, base: piel, mofletes: !o.barba });
  if (o.gafas) {
    const c = o.gafas === true ? PAL.tinta : o.gafas;
    s += el('path', { d: `M-52 ${hy + 6}a22 20 0 1 0 44 0a22 20 0 1 0 -44 0M8 ${hy + 6}a22 20 0 1 0 44 0a22 20 0 1 0 -44 0M-8 ${hy + 4}Q0 ${hy - 2} 8 ${hy + 4}`, stroke: c, 'stroke-width': 6, fill: '#ffffff', 'fill-opacity': 0.12 });
  }
  return s;
}

/** Una mano suelta con su muñeca, su antebrazo y su manga, que entra en el plano desde un lado: la punta del índice (o
    el centro de la palma, si no señala) en (x, y); s = escala (1: la palma de unos 105 de ancho).
    o: { gesto: 'señala' | 'pulsa' (igual que señala, con la yema un poco aplastada) | 'abierta' | 'puño', desde (grados:
    de dónde viene el brazo; 90 desde abajo, 0 desde la derecha, 180 desde la izquierda; 60 desde abajo a la derecha),
    largo (600: lo que mide el antebrazo con la manga, para que salga por el borde), piel, manga (color o false),
    espejo (la mano izquierda) }
    Una mano que pulsa entra desde abajo o desde el lado a la altura de lo que pulsa, nunca desde arriba cruzando el título. */
export function mano(x, y, s = 1, o = {}) {
  const piel = o.piel || PAL.piel, gesto = o.gesto || 'señala', desde = o.desde !== undefined ? o.desde : 90, largo = o.largo || 600;
  const rot = desde - 90, luz = -125 - rot, M = { k: 10, h: 4, luz }, sombraP = tono(piel, -0.22);
  let h = '';
  // antebrazo y manga (hacia +y, se gira después)
  h += mancha(P.rrect(-36, 150, 72, largo, 30), tono(piel, -0.04), { k: 14, h: 5, luz });
  if (o.manga !== false) h += mancha(P.rrect(-50, 150 + Math.min(260, largo * 0.4), 100, largo, 26), o.manga || PAL.cielo, { k: 18, h: 6, luz })
    + el('rect', { x: -50, y: 150 + Math.min(260, largo * 0.4), width: 100, height: 16, rx: 8, fill: '#ffffff', opacity: 0.25 });
  const yema = gesto === 'pulsa' ? 0.9 : 1;
  if (gesto === 'señala' || gesto === 'pulsa') {
    h += mancha(P.curva([[-50, 108], [-30, 76], [40, 74], [56, 110], [52, 176], [-46, 176]], true, 0.8), piel, { k: 16, h: 6, luz });
    for (let i = 0; i < 3; i++) h += mancha(P.circulo(-8 + i * 22, 92 + i * 4, 18), tono(piel, -0.06), M);
    h += mancha(P.rrect(-56, 104, 34, 66, 16), tono(piel, 0.02), M);
    h += mancha(P.rrect(-17, 0, 34 / yema, 112, 17), piel, M);
    h += mancha(P.rrect(-11, 6, 22, 26, 10), '#ffe4ec', { k: 4, h: 2, luz });
    h += el('path', { d: 'M-12 60Q0 64 12 60', stroke: sombraP, 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' });
  } else if (gesto === 'abierta') {
    [[-44, 40, -14], [-16, 18, -4], [12, 14, 4], [38, 30, 12]].forEach(([fx, fy, a]) => { h += en(fx, fy + 60, 1, a, mancha(P.rrect(-13, -60, 26, 84, 13), piel, M)); });
    h += mancha(P.curva([[-56, 80], [52, 76], [58, 160], [-48, 166]], true, 0.9), piel, { k: 16, h: 6, luz });
    h += en(-60, 110, 1, -40, mancha(P.rrect(-14, -50, 28, 70, 14), piel, M));
  } else {
    h += mancha(P.curva([[-54, 60], [52, 58], [58, 160], [-48, 166]], true, 0.9), piel, { k: 16, h: 6, luz });
    for (let i = 0; i < 4; i++) h += mancha(P.circulo(-36 + i * 24, 66, 16), tono(piel, -0.05), M);
    h += mancha(P.rrect(-58, 86, 60, 30, 15), tono(piel, 0.03), M);
  }
  const dentro = o.espejo ? g(h, { transform: 'scale(-1 1)' }) : h;
  return en(x, y, s, rot, dentro);
}

/** Una persona de pie con los pies en (x, y); s = escala (1 mide unos 430).
    o: { piel, pelo, peinado (corto | melena | moño | rizos | coleta | nada), gafas, barba, camiseta, pantalon, zapatos,
         animo, mira, parpadeo, brazos: [[hombro, codo], [hombro, codo]] en grados (0 colgando, 90 en cruz, 180 arriba),
         apunta: [x, y] (un punto del MUNDO: el brazo derecho, o el izquierdo con apuntaCon: 'izq', dobla el codo y lleva
         la mano hasta ahí; si no llega, señala hacia allí), gesto ('señala' en la mano que apunta: el dedo estirado),
         mangas ('largas' | 'cortas'), piernas: [a, b] (grados de cada pierna: andar), inclina,
         lleva: fn(manoDx, manoDy, manoIx, manoIy) (en coordenadas de la persona), espejo } */
export function persona(x, y, s = 1, o = {}) {
  const piel = o.piel || PAL.piel, camiseta = o.camiseta || PAL.cielo, pantalon = o.pantalon || PAL.anil, zapatos = o.zapatos || PAL.tinta;
  const brazos = (o.brazos || [[12, 6], [12, 6]]).map((b) => b.slice()), piernas = o.piernas || [0, 0];
  const L1 = 82, L2 = 78;
  if (o.apunta) {
    // el punto del mundo en las coordenadas de la persona, y el codo que dobla hacia abajo hasta llegar
    const i = o.apuntaCon === 'izq' ? 0 : 1, sx = i ? 1 : -1, ri = -(o.inclina || 0) * Math.PI / 180;
    let lx = (o.apunta[0] - x) / s, ly = (o.apunta[1] - y) / s;
    [lx, ly] = [lx * Math.cos(ri) - ly * Math.sin(ri), lx * Math.sin(ri) + ly * Math.cos(ri)];
    if (o.espejo) lx = -lx;
    const hx = sx * 56, hy = -318, dd = Math.hypot(lx - hx, ly - hy) || 1;
    lx -= (lx - hx) / dd * 45; ly -= (ly - hy) / dd * 45;               // la muñeca se queda antes: la yema llega al punto
    const dx = lx - hx, dy = ly - hy, d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 1, Math.hypot(dx, dy)));
    const th = Math.atan2(dx, dy), al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    const opc = [th + al, th - al].map((a1) => { const cx = hx + Math.sin(a1) * L1, cy = hy + Math.cos(a1) * L1; return { a1, cx, cy }; });
    const c = opc[0].cy >= opc[1].cy ? opc[0] : opc[1];
    const ex = hx + Math.sin(th) * d, ey = hy + Math.cos(th) * d, a2 = Math.atan2(ex - c.cx, ey - c.cy);
    const g1 = c.a1 * 180 / Math.PI * sx, g2 = a2 * 180 / Math.PI * sx;
    brazos[i] = [g1, g2 - g1];
  }
  let s2 = sombra(0, 0, 95, 0.2);
  [-1, 1].forEach((sx, i) => {
    const pierna = mancha(P.rrect(sx * 30 - 21, -170, 42, 168, 21), pantalon, { k: 10, h: 4 }) + mancha(P.elipse(sx * 34 + sx * 6, -6, 34, 16), zapatos, { k: 6, h: 3, claro: tono(zapatos, 0.25) });
    s2 += piernas[i] ? g(pierna, { transform: `rotate(${f2(piernas[i])} ${sx * 30} -165)` }) : pierna;
  });
  s2 += mancha(P.curva([[-62, -330], [0, -342], [62, -330], [70, -250], [62, -160], [0, -150], [-62, -160], [-70, -250]], true, 0.9), camiseta, { k: 18, h: 7 });
  const brazo = (sx, a) => {
    const hom = [sx * 56, -318], [a1, a2] = a, r1 = (a1 * sx) * Math.PI / 180, r2 = ((a1 + a2) * sx) * Math.PI / 180;
    const co = [hom[0] + Math.sin(r1) * L1, hom[1] + Math.cos(r1) * L1], ma = [co[0] + Math.sin(r2) * L2, co[1] + Math.cos(r2) * L2];
    return { hom, co, d: `M${f2(hom[0])} ${f2(hom[1])}L${f2(co[0])} ${f2(co[1])}L${f2(ma[0])} ${f2(ma[1])}`, mano: ma, r2 };
  };
  const A = [brazo(-1, brazos[0]), brazo(1, brazos[1])];
  A.forEach((a, i) => {
    const manga = tono(camiseta, -0.12);
    if (o.mangas === 'cortas') {
      s2 += el('path', { d: a.d, stroke: tono(piel, -0.04), 'stroke-width': 32, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
      s2 += el('path', { d: `M${f2(a.hom[0])} ${f2(a.hom[1])}L${f2(lerp(a.hom[0], a.co[0], 0.6))} ${f2(lerp(a.hom[1], a.co[1], 0.6))}`, stroke: manga, 'stroke-width': 44, 'stroke-linecap': 'round', fill: 'none' });
    } else {
      s2 += el('path', { d: a.d, stroke: manga, 'stroke-width': 40, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
      s2 += el('path', { d: `M${f2(lerp(a.hom[0], a.co[0], 0.25))} ${f2(lerp(a.hom[1], a.co[1], 0.25))}L${f2(a.co[0])} ${f2(a.co[1])}`, stroke: tono(camiseta, 0.12), 'stroke-width': 10, 'stroke-linecap': 'round', fill: 'none', opacity: 0.5, transform: 'translate(-8 -6)' });
    }
    const apunta = o.apunta && i === (o.apuntaCon === 'izq' ? 0 : 1);
    if (apunta) {
      const ux = Math.sin(a.r2), uy = Math.cos(a.r2);
      s2 += mano(a.mano[0] + ux * 45, a.mano[1] + uy * 45, 0.3, { gesto: o.gesto || 'señala', piel, manga: false, largo: 10, desde: Math.atan2(-uy, -ux) * 180 / Math.PI, espejo: i === 0 });
    }
    else s2 += circulo(a.mano[0], a.mano[1], 19, piel, { k: 5, h: 2 });
  });
  s2 += mancha(P.rrect(-17, -372, 34, 40, 10), tono(piel, -0.12), { k: 0, h: 0 });
  s2 += cabeza(-432, o);
  if (o.lleva) s2 += o.lleva(A[1].mano[0], A[1].mano[1], A[0].mano[0], A[0].mano[1]);
  return en(x, y, s, o.inclina || 0, o.espejo ? g(s2, { transform: 'scale(-1 1)' }) : s2);
}
/** Dónde cae en el mundo un punto (px, py) de una persona(x, y, s) sin inclinar (para un rótulo o un objeto en la mano). */
export const enPersona = (x, y, s, px, py, espejo) => [x + (espejo ? -px : px) * s, y + py * s];

/** Una persona de cerca, de los hombros para arriba (el cuerpo baja 760 por debajo de la cabeza: que salga por abajo de la pantalla); el centro de la cabeza en (x, y); s = escala (1: la cabeza de 132
    de ancho, el busto de unos 330 de ancho). Lo mismo que persona (peinado, gafas, barba, camiseta, animo, mira) y
    mano: { x, y, dibuja } (una mano que sube a la altura de la cara: lleva lo que dibuje, con (0, 0) en la palma). */
export function busto(x, y, s = 1, o = {}) {
  const piel = o.piel || PAL.piel, camiseta = o.camiseta || PAL.cielo;
  let s2 = mancha('M-180 760L-168 196Q-160 116 -44 100L44 100Q160 116 168 196L180 760Z', camiseta, { k: 22, h: 8 });
  s2 += mancha(`M-34 92Q0 136 34 92Z`, tono(camiseta, -0.25), { k: 0, h: 0 });
  s2 += mancha(P.rrect(-26, 40, 52, 66, 16), tono(piel, -0.12), { k: 0, h: 0 });
  s2 += cabeza(0, o);
  if (o.mano) {
    const { x: mx, y: my } = o.mano;
    s2 += el('path', { d: `M128 172Q${f2(Math.max(mx, 120) + 90)} ${f2(my + 230)} ${f2(mx)} ${f2(my + 30)}`, stroke: tono(camiseta, -0.12), 'stroke-width': 46, 'stroke-linecap': 'round', fill: 'none' });
    if (o.mano.dibuja) s2 += en(mx, my, 1, 0, o.mano.dibuja());
    s2 += circulo(mx, my + 10, 26, piel, { k: 6, h: 2 });
  }
  return en(x, y, s, o.inclina || 0, o.espejo ? g(s2, { transform: 'scale(-1 1)' }) : s2);
}
