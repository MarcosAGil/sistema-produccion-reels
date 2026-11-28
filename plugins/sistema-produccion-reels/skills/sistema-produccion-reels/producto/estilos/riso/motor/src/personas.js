// personas.js: la gente del look riso. Una persona impresa: tintas planas, ojos de papel con la pupila oscura,
// mejillas rosas, brazos y piernas como cintas de pincel y ropa de un solo tono. Se llama DENTRO de una capa.
//
//   persona(x, y, alto, { ropa, pantalon, piel, pelo, peinado, brazos, anda, cara, mira, sujeta, clave })
//     (x, y): los pies. alto: de los pies a la coronilla (600 a 1100 px es una persona protagonista).
//     brazos: [izquierdo, derecho] en radianes: 0 colgando, 1,6 en horizontal, 2,8 arriba. anda: el segundo (lt) si
//     camina (piernas y brazos se balancean), o null quieta. cara: 'normal', 'feliz', 'sorpresa', 'piensa', 'triste'.
//     mira: [dx, dy] de -1 a 1 (a dónde miran las pupilas). sujeta(x, y): dibuja algo en la mano derecha.
//   cabeza(x, y, r, o): solo la cabeza (una cara suelta, un icono)
//   busto(x, y, r, o): el PRIMER PLANO de una persona: cabeza, cuello y hombros que salen por abajo del cuadro
//   bicho(x, y, r, o): la judía de tinta con ojos (para lo que siente sin ser persona: una idea, un dato, una app)
//   mano(x, y, tam, ang, { gesto: 'senala' | 'abierta' | 'puno' }): una mano grande que entra en el plano
// Cada persona distinta lleva su clave y su combinación de ropa y pelo: dos personas del mismo vídeo nunca igual.
import { TAU, elipsePts, arcoPts, rrectPts, suaviza, tiembla } from './base.js';
import { TONO, oscurece, relleno, trazo, borde, circ, elip, curvo, aMano, girado } from './imprenta.js';

export const PEINADOS = ['corto', 'largo', 'mono', 'rizos', 'calvo'];

export function cabeza(x, y, r, o = {}) {
  const k = o.clave ?? 'cab', piel = o.piel ?? TONO.piel, pelo = o.pelo ?? TONO.oscuro, pein = o.peinado ?? 'corto';
  if (pein === 'largo') relleno(aMano([[x - r * 1.05, y - r * 0.2], [x + r * 1.05, y - r * 0.2], [x + r * 1.1, y + r * 1.25], [x - r * 1.1, y + r * 1.25]], k + 'pl', r * 0.012), pelo);
  for (const s of [-1, 1]) relleno(elip(x + s * r * 0.9, y + r * 0.08, r * 0.17, r * 0.22), oscurece(piel, 0.12));
  relleno(aMano(elipsePts(x, y, r * 0.93, r, 0, 36), k + 'c', Math.max(0.8, r * 0.012)), piel);
  borde(elipsePts(x, y, r * 0.93, r, 0, 36), k + 'cr', { tones: oscurece(piel, 0.3), w: Math.max(3, r * 0.045), amt: 0.8, rough: 0.4, double: false });
  // el pelo
  if (pein === 'corto' || pein === 'largo') relleno(aMano([...arcoPts(x, y - r * 0.05, r * 1.02, Math.PI * 1.02, Math.PI * 1.98, 16), [x + r * 0.7, y - r * 0.55], [x - r * 0.1, y - r * 0.42], [x - r * 0.85, y - r * 0.3]], k + 'p', r * 0.012), pelo);
  if (pein === 'mono') { relleno(aMano(arcoPts(x, y - r * 0.05, r * 1.0, Math.PI, TAU, 14).concat([[x + r, y - r * 0.2], [x - r, y - r * 0.2]]), k + 'p', r * 0.01), pelo); relleno(aMano(elipsePts(x, y - r * 1.15, r * 0.42, r * 0.34, 0, 20), k + 'mo', r * 0.01), pelo); }
  if (pein === 'rizos') for (let i = 0; i < 9; i++) { const a = Math.PI * (1.0 + i / 8); relleno(circ(x + Math.cos(a) * r * 0.95, y - r * 0.08 + Math.sin(a) * r * 0.95, r * 0.3), pelo); }
  // la cara
  const lk = o.mira ?? [0, 0], ey = y - r * 0.02, cara = o.cara ?? 'normal';
  for (const s of [-1, 1]) {
    const ex = x + s * r * 0.36;
    if (cara === 'feliz') { trazo(arcoPts(ex, ey + r * 0.06, r * 0.15, Math.PI * 1.15, Math.PI * 1.85, 8), TONO.oscuro, { w: r * 0.07, amt: 0.3, knock: true, key: k + 'oj' + s }); }
    else {
      const ry = r * (cara === 'sorpresa' ? 0.24 : 0.19);
      relleno(elip(ex, ey, r * 0.15, ry), {});
      relleno(circ(ex + lk[0] * r * 0.06, ey + lk[1] * r * 0.08, r * 0.085), TONO.oscuro);
      relleno(circ(ex + lk[0] * r * 0.06 - r * 0.03, ey + lk[1] * r * 0.08 - r * 0.035, r * 0.026), {});
    }
    if (cara === 'piensa' || cara === 'sorpresa' || cara === 'triste') {
      const yb = ey - r * (cara === 'sorpresa' ? 0.38 : 0.3), incl = cara === 'triste' ? 0.18 : cara === 'piensa' && s > 0 ? -0.15 : 0;
      trazo([[ex - r * 0.15, yb + s * incl * r], [ex + r * 0.15, yb - s * incl * r]], pelo, { w: r * 0.07, amt: 0.3, knock: true, key: k + 'ce' + s });
    }
    relleno(circ(x + s * r * 0.58, y + r * 0.3, r * 0.12), { rosa: 0.9 });
  }
  const my = y + r * 0.42;
  if (cara === 'sorpresa') { relleno(elip(x, my, r * 0.13, r * 0.17), TONO.oscuro); relleno(elip(x, my + r * 0.07, r * 0.08, r * 0.06), TONO.rosa); }
  else if (cara === 'feliz') { relleno((g) => { g.moveTo(x - r * 0.28, my - r * 0.06); g.quadraticCurveTo(x, my + r * 0.42, x + r * 0.28, my - r * 0.06); g.closePath(); }, TONO.oscuro); relleno(elip(x, my + r * 0.12, r * 0.13, r * 0.06), TONO.rosa); }
  else if (cara === 'triste') trazo(arcoPts(x, my + r * 0.2, r * 0.18, Math.PI * 1.2, Math.PI * 1.8, 10), TONO.oscuro, { w: r * 0.07, amt: 0.3, knock: true, key: k + 'b' });
  else if (cara === 'piensa') trazo([[x - r * 0.12, my + r * 0.02], [x + r * 0.16, my - r * 0.04]], TONO.oscuro, { w: r * 0.07, amt: 0.3, knock: true, key: k + 'b' });
  else trazo(arcoPts(x, my - r * 0.08, r * 0.16, Math.PI * 0.18, Math.PI * 0.82, 10), TONO.oscuro, { w: r * 0.07, amt: 0.3, knock: true, key: k + 'b' });
}

export function persona(x, y, alto, o = {}) {
  const k = o.clave ?? 'per', r = alto * 0.125, piel = o.piel ?? TONO.piel, ropa = o.ropa ?? TONO.turquesa, pant = o.pantalon ?? TONO.marino;
  const anda = o.anda != null ? Math.sin(o.anda * TAU * 1.6) : 0, bote = o.anda != null ? Math.abs(Math.cos(o.anda * TAU * 1.6)) * alto * 0.012 : 0;
  const yc = y - alto + r - bote, hombro = yc + r * 1.3, cadera = y - alto * 0.4 - bote, anchoH = r * 1.15;
  if (o.sombra !== false) relleno(elip(x, y + 4, alto * 0.2, alto * 0.025), { turquesa: 0.35, rosa: 0.3 });
  // piernas y zapatos: cintas gruesas del pantalón, el zapato oscuro con su brillo
  for (const s of [-1, 1]) {
    const a = anda * 0.38 * s, px = x + s * r * 0.45, pie = [px + Math.sin(a) * alto * 0.4, y - (s * anda > 0 ? alto * 0.025 : 0) - r * 0.12];
    trazo([[px, cadera], pie], pant, { w: r * 0.78, amt: 0.5, key: k + 'pi' + s, knock: true });
    relleno(aMano(elipsePts(pie[0] + s * r * 0.15, pie[1] + r * 0.02, r * 0.45, r * 0.22, 0, 18), k + 'za' + s, 0.6), o.zapatos ?? TONO.oscuro);
    trazo([[pie[0] - r * 0.12 + s * r * 0.1, pie[1] - r * 0.08], [pie[0] + r * 0.12 + s * r * 0.1, pie[1] - r * 0.1]], {}, { w: r * 0.06, amt: 0.2, knock: true, key: k + 'zb' + s });
  }
  // el cuerpo (la ropa): hombros redondos, su lado de sombra y un brillo de papel
  const C = tiembla(rrectPts(x - anchoH, hombro - r * 0.05, anchoH * 2, cadera - hombro + r * 0.45, r * 0.75, 5), true, r * 0.012, k + 'cu', 6);
  relleno(curvo(C), ropa);
  relleno(aMano([[x + anchoH * 0.38, hombro + r * 0.2], [x + anchoH * 0.85, hombro + r * 0.1], [x + anchoH, hombro + r * 0.8], [x + anchoH, cadera + r * 0.38], [x + anchoH * 0.45, cadera + r * 0.38]], k + 'cs', r * 0.01), oscurece(ropa, 0.25));
  trazo([[x - anchoH * 0.62, hombro + r * 0.45], [x - anchoH * 0.62, cadera - r * 0.2]], {}, { w: r * 0.1, taper: 0.4, knock: true, key: k + 'cb', amt: 0.5 });
  if (o.cuello !== false) relleno(elip(x, hombro + r * 0.05, r * 0.42, r * 0.22), oscurece(ropa, 0.4));
  // los brazos: hombro, codo y mano; la manga es de la ropa y la mano de la piel
  const br = o.brazos ?? [0.2, 0.2], manos = [];
  for (const [i, s] of [[0, -1], [1, 1]]) {
    let a = br[i]; if (o.anda != null) a += -anda * 0.45 * s;
    const sx = x + s * anchoH * 0.82, sy = hombro + r * 0.35, L = alto * 0.19;
    const cx = sx + s * Math.sin(a) * L, cy = sy + Math.cos(a) * L, a2 = a + (o.codos ?? 0.3) * (a > 1.4 ? -1 : 1);
    const hx = cx + s * Math.sin(a2) * L * 0.9, hy = cy + Math.cos(a2) * L * 0.9;
    trazo(suaviza([[sx, sy], [cx, cy], [hx, hy]], 5), ropa, { w: r * 0.55, amt: 0.4, key: k + 'br' + s, knock: true, taper: 0 });
    relleno(circ(hx, hy, r * 0.34), piel);
    manos.push([hx, hy]);
  }
  // el cuello y la cabeza
  relleno(aMano([[x - r * 0.28, yc + r * 0.7], [x + r * 0.28, yc + r * 0.7], [x + r * 0.3, hombro + 4], [x - r * 0.3, hombro + 4]], k + 'cue', 0.6), oscurece(piel, 0.15));
  cabeza(x, yc, r, { ...o, clave: k + 'h' });
  if (o.sujeta) o.sujeta(manos[1][0], manos[1][1], manos[0]);
  return { manos, cabeza: [x, yc, r] };
}

// el bicho: una judía de tinta con ojos de papel, mejillas rosas y un brote verde (el héroe de la fuente). Sirve para
// lo que no es una persona pero tiene que sentir: una idea, una célula, un dato, una app, el producto, una gota.
// (x, y): su centro; r: su radio (60 a 200). o: tono (TONO.azul), cara ('normal', 'feliz', 'sorpresa'), brazos [i, d]
// (0 abajo, 2,7 arriba), mira [dx, dy], salto (px hacia arriba), brote (false sin él), sujeta(x, y) entre las manos
export function bicho(x, y, r, o = {}) {
  const k = o.clave ?? 'bicho', t = o.tono ?? TONO.azul, salto = o.salto ?? 0;
  if (o.sombra !== false) relleno(elip(x, y + r * 1.32, r * 0.8 * (1 - salto / (r * 6)), r * 0.16), { turquesa: 0.35, rosa: 0.3 });
  y -= salto;
  const piernaY = y + r * 0.85;
  for (const s of [-1, 1]) { trazo([[x + s * r * 0.3, piernaY - r * 0.1], [x + s * r * 0.34, y + r * 1.28]], t, { w: r * 0.14, amt: 0.6, key: k + 'pi' + s, knock: true }); relleno(elip(x + s * r * 0.42, y + r * 1.3, r * 0.17, r * 0.08), t); }
  const br = o.brazos ?? [0.35, 0.35], manos = [];
  for (const [i, s] of [[0, -1], [1, 1]]) {
    const a = br[i], sx = x + s * r * 0.62, sy = y + r * 0.1, L = r * 0.75, hx = sx + s * Math.sin(a) * L, hy = sy + Math.cos(a) * L;
    trazo([[sx, sy], [(sx + hx) / 2 + s * r * 0.06, (sy + hy) / 2], [hx, hy]], t, { w: r * 0.13, amt: 0.5, key: k + 'br' + s, knock: true });
    relleno(circ(hx, hy, r * 0.11), t); manos.push([hx, hy]);
  }
  if (o.brote !== false) { trazo([[x, y - r * 0.95], [x + r * 0.04, y - r * 1.2], [x + r * 0.12, y - r * 1.34]], TONO.verde, { w: r * 0.06, amt: 0.4, key: k + 'ta', knock: true }); relleno(elip(x + r * 0.26, y - r * 1.36, r * 0.17, r * 0.08, -0.4), TONO.verde); }
  relleno(curvo(tiembla(elipsePts(x, y, r * 0.78, r, 0, 40), true, Math.max(0.6, r * 0.012), k, 6)), t);
  relleno(elip(x, y + r * 0.42, r * 0.44, r * 0.36), { turquesa: Math.min(1, (t.turquesa || 0) * 0.55), rosa: Math.min(1, (t.rosa || 0) * 0.35), amarillo: Math.min(1, (t.amarillo || 0) * 0.35) });
  const lk = o.mira ?? [0, 0], ey = y - r * 0.25;
  for (const s of [-1, 1]) {
    const ex = x + s * r * 0.3;
    relleno(elip(ex, ey, r * 0.17, r * (o.cara === 'sorpresa' ? 0.25 : 0.22)), {});
    relleno(circ(ex + lk[0] * r * 0.06, ey + lk[1] * r * 0.08, r * 0.085), TONO.oscuro);
    relleno(circ(ex + lk[0] * r * 0.06 - r * 0.03, ey + lk[1] * r * 0.08 - r * 0.035, r * 0.025), {});
    relleno(circ(x + s * r * 0.5, y + r * 0.02, r * 0.09), { rosa: 1 });
  }
  const my = y + r * 0.08;
  if (o.cara === 'sorpresa') { relleno(elip(x, my + r * 0.04, r * 0.08, r * 0.1), {}); relleno(elip(x, my + r * 0.07, r * 0.05, r * 0.05), TONO.rosa); }
  else trazo(arcoPts(x, my - r * (o.cara === 'feliz' ? 0.1 : 0.04), r * (o.cara === 'feliz' ? 0.16 : 0.1), Math.PI * 0.15, Math.PI * 0.85, 10), {}, { w: r * 0.05, amt: 0.3, key: k + 'bo', knock: true });
  if (o.sujeta) o.sujeta((manos[0][0] + manos[1][0]) / 2, Math.min(manos[0][1], manos[1][1]));
  return manos;
}

// una mano grande (primer plano): palma, cuatro dedos y pulgar como cintas gruesas de piel con su borde más oscuro
export function mano(x, y, tam, ang = 0, o = {}) {
  const k = o.clave ?? 'mano', piel = o.piel ?? TONO.piel, gesto = o.gesto ?? 'senala', c = Math.cos(ang), sn = Math.sin(ang);
  const P = (u, v) => [x + (u * c - v * sn) * tam, y + (u * sn + v * c) * tam];
  // la manga
  trazo([P(0, 0.9), P(0, 1.6)], o.manga ?? TONO.turquesa, { w: tam * 0.62, amt: 0.6, key: k + 'mg', knock: true });
  const palma = rrectPts(-0.34, 0.14, 0.68, 0.82, 0.2, 5).map(([u, v]) => P(u, v));
  relleno(aMano(palma, k + 'pa', tam * 0.008), piel);
  const dedos = gesto === 'senala' ? [[-0.2, 1], [0.0, 0], [0.13, 0], [0.26, 0]] : gesto === 'puno' ? [[-0.2, 0], [-0.07, 0], [0.07, 0], [0.2, 0]] : [[-0.24, 1], [-0.08, 1], [0.08, 1], [0.24, 1]];
  dedos.forEach(([u, largo], i) => {
    const L = largo ? (i === 0 && gesto === 'senala' ? 0.85 : 0.55) : 0.16;
    trazo([P(u, 0.36), P(u * (largo ? 1.15 : 1), 0.24 - L)], piel, { w: tam * 0.17, amt: 0.4, key: k + 'd' + i, knock: true });
    trazo([P(u + 0.06, 0.24 - L * 0.9), P(u + 0.06, 0.24 - L * 0.55)], oscurece(piel, 0.2), { w: tam * 0.03, amt: 0.3, key: k + 'dl' + i });
  });
  trazo([P(0.3, 0.6), P(0.52, 0.32)], piel, { w: tam * 0.17, amt: 0.4, key: k + 'pul', knock: true });
  borde(palma, k + 'br', { tones: oscurece(piel, 0.25), w: tam * 0.025, double: false, amt: 0.8 });
  return gesto === 'senala' ? P(-0.23, -0.62) : P(0, -0.2);
}

// el busto: el plano más común de una historia (alguien que piensa, reacciona, mira). (x, y): el centro de la cara;
// r: el radio de la cabeza (180 a 340). Los hombros bajan hasta salir del cuadro. o: lo mismo que cabeza() (piel,
// pelo, peinado, cara, mira) más ropa, cuello ('redondo', 'camisa' o 'pico'), hombros (medio ancho en radios, 2,4) e
// inclina (radianes: la persona se ladea desde el pecho, con lt para que respire o dude)
export function busto(x, y, r, o = {}) {
  const k = o.clave ?? 'busto', ropa = o.ropa ?? TONO.turquesa, piel = o.piel ?? TONO.piel, ancho = r * (o.hombros ?? 2.4), yh = y + r * 1.42, yb = y + r * 7;
  girado(x, y + r * 3, o.inclina ?? 0, () => {
    const C = tiembla(rrectPts(x - ancho, yh, ancho * 2, yb - yh, r * 0.95, 6), true, r * 0.01, k + 't', 6);
    relleno(curvo(C), ropa);
    relleno(aMano([[x + ancho * 0.3, yh + r * 0.12], [x + ancho * 0.78, yh + r * 0.22], [x + ancho, yh + r * 1.0], [x + ancho, yb], [x + ancho * 0.35, yb]], k + 'ts', r * 0.01), oscurece(ropa, 0.22));
    trazo(arcoPts(x - ancho * 0.45, yh + r * 1.0, r * 0.8, Math.PI * 1.12, Math.PI * 1.42, 8), {}, { w: r * 0.07, taper: 0.4, knock: true, key: k + 'bh', amt: 0.4 });
    trazo([[x - ancho * 0.55, yh + r * 1.6], [x - ancho * 0.6, yb]], oscurece(ropa, 0.2), { w: r * 0.04, amt: 0.6, key: k + 'brz' });
    trazo([[x + ancho * 0.6, yh + r * 1.6], [x + ancho * 0.62, yb]], oscurece(ropa, 0.35), { w: r * 0.04, amt: 0.6, key: k + 'brd' });
    relleno(aMano([[x - r * 0.3, y + r * 0.55], [x + r * 0.3, y + r * 0.55], [x + r * 0.38, yh + r * 0.3], [x - r * 0.38, yh + r * 0.3]], k + 'cu', 0.6), oscurece(piel, 0.12));
    relleno(elip(x + r * 0.05, y + r * 1.05, r * 0.32, r * 0.12), oscurece(piel, 0.25), { over: true });
    const cu = o.cuello ?? 'redondo';
    if (cu === 'camisa') for (const sd of [-1, 1]) relleno(aMano([[x, yh + r * 0.55], [x + sd * r * 0.42, yh - r * 0.05], [x + sd * r * 0.62, yh + r * 0.4]], k + 'sol' + sd, 0.5), o.camisa ?? {});
    else if (cu === 'pico') trazo([[x - r * 0.45, yh + r * 0.05], [x, yh + r * 0.75], [x + r * 0.45, yh + r * 0.05]], oscurece(ropa, 0.4), { w: r * 0.09, amt: 0.5, key: k + 'pi', knock: true });
    else trazo(arcoPts(x, yh - r * 0.15, r * 0.5, Math.PI * 0.12, Math.PI * 0.88, 12), oscurece(ropa, 0.4), { w: r * 0.1, amt: 0.5, key: k + 're', knock: true });
    cabeza(x, y, r, { ...o, clave: k + 'h' });
  });
}
