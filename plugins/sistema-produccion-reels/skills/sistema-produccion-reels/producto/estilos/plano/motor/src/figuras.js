// figuras.js: los modelos de cómo se dibujan las cosas más comunes en este look, hechos con las formas base. No son
// de ningún tema: son la persona, la pantalla, el engranaje y el muelle de un plano. Para dibujar algo nuevo se mira
// cómo están hechos (GUIA.md, «Cómo se dibuja algo nuevo»).
//
//   persona(g, x, y, alto, pose, o)   el maniquí de proporciones: cápsulas rellenas de papel, articulaciones, ejes
//   POSES                             pie, brazos, senala, sentado, empuja, anda(t) (frente o perfil)
//   pantalla(g, x, y, w, h, o)        un móvil, una ventana o un monitor con su interfaz en alambre
//   ui                                las piezas de una interfaz: barra, imagen, texto, boton, cursor, casilla
//   engranaje(g, x, y, r, dientes, o) una rueda dentada con buje, chavetero y radios; giro para que engrane
//   muelle(g, a, b, o)                un muelle entre dos puntos (se comprime si se acercan)
//   moneda(g, x, y, r, o)             una moneda de frente o girando de canto
//   balanza(g, x, y, ancho, ang, o)   una balanza de dos platos que se inclina; devuelve dónde se apoya lo de cada plato
//   estante(g, x, y, w, h, o)         un mueble de tableros de frente (estantería, armario abierto) que se puede torcer
//   nivel(g, x, y, w, o)              un nivel de burbuja: la burbuja se va al lado alto
//   tecla(g, x, y, w, h, texto, o)    una tecla vista desde arriba, que se hunde
//   teclado(g, x, y, w, o)            un trozo de teclado (filas de teclas) con una tecla destacada
//   liquido(g, recipiente, nivel, t, o)   el líquido de un recipiente en sección: rayado horizontal, superficie que
//                                     ondula y el ▽ de nivel; devuelve la altura de la superficie para lo que flota
import { LOOK, limita, lerp, sobrePivote } from './base.js';
import { P, traza, forma, rayado, mueve, material, giraPunto } from './trazo.js';
import { cota, cruzEje, eje, marcaNivel } from './anotaciones.js';
import { rotulo, medida } from './letra.js';

const sub = (u, a, b) => limita((u - a) / (b - a));
const rad = (d) => (d * Math.PI) / 180;

// ============ PERSONA ============
/** La cápsula de un miembro, de a a b, con ancho wa en a y wb en b (extremos redondos). */
export function capsula(a, b, wa, wb) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), pts = [];
  for (let i = 0; i <= 10; i++) { const t = ang + Math.PI / 2 + (i / 10) * Math.PI; pts.push([a[0] + Math.cos(t) * wa / 2, a[1] + Math.sin(t) * wa / 2]); }
  for (let i = 0; i <= 10; i++) { const t = ang - Math.PI / 2 + (i / 10) * Math.PI; pts.push([b[0] + Math.cos(t) * wb / 2, b[1] + Math.sin(t) * wb / 2]); }
  return P.poligono(pts);
}
const desde = (p, ang, L) => [p[0] + Math.sin(ang) * L, p[1] + Math.cos(ang) * L];   // ang 0: hacia abajo

/** Las poses: ángulos en grados desde «colgando hacia abajo». En frente, positivo es hacia fuera del cuerpo; en
 *  perfil, positivo es hacia delante (hacia donde mira). [hombro, codo] y [cadera, rodilla]: codo y rodilla se suman
 *  al tramo de arriba (la rodilla dobla hacia atrás con valores negativos). */
export const POSES = {
  pie: { vista: 'frente', bi: [12, 6], bd: [12, 6], pi: [3, 0], pd: [3, 0] },
  brazos: { vista: 'frente', bi: [150, 10], bd: [150, 10], pi: [8, 0], pd: [8, 0] },
  senala: { vista: 'frente', bi: [10, 8], bd: [95, -8], pi: [4, 0], pd: [6, 0] },
  sentado: { vista: 'perfil', bi: [30, 50], bd: [24, 55], pi: [88, -88], pd: [84, -86], torso: -4 },
  empuja: { vista: 'perfil', bi: [78, 8], bd: [84, 4], pi: [-18, 4], pd: [24, -10], torso: 14 },
  /** de cuclillas, de perfil, con los brazos hacia delante (coger algo del suelo, mirar de cerca) */
  agachado: { vista: 'perfil', bi: [40, 40], bd: [55, 30], pi: [80, -150], pd: [72, -140], torso: 38, baja: 0.374 },
  /** de rodillas, de perfil: las dos rodillas en el suelo, el cuerpo recto */
  rodillas: { vista: 'perfil', bi: [20, 30], bd: [35, 40], pi: [2, -92], pd: [6, -96], torso: 6, baja: 0.255 },
  /** montando: una rodilla en el suelo, la otra pierna delante y los brazos trabajando delante (con o.herramienta) */
  monta: { vista: 'perfil', bi: [62, 28], bd: [74, 14], pi: [0, -90], pd: [90, -90], torso: 16, baja: 0.25 },
  /** andando, de perfil: un paso cada 0,55 s */
  anda: (t, per = 1.1) => { const s = Math.sin((2 * Math.PI * t) / per), c = Math.cos((2 * Math.PI * t) / per); return { vista: 'perfil', bi: [-26 * s, 18 + 8 * s], bd: [26 * s, 18 - 8 * s], pi: [24 * s, -Math.max(0, 30 * c)], pd: [-24 * s, -Math.max(0, -30 * c)], torso: 4, bota: Math.abs(c) * 0.012 }; },
};

/** Una persona dibujada como el maniquí de proporciones de un plano (8 cabezas de alto). (x, y): los pies.
 *  pose: un objeto de POSES (o uno propio; baja: lo que baja la cadera, en fracción del alto, para agacharse o
 *  arrodillarse con los pies en el suelo). o: { u (se dibuja: piernas, cuerpo, brazos, cabeza, ejes), mira (1 o -1, en
 *  perfil), cota (true: la cota de altura con el texto o.altura), altura ('1750'), ejes (true), alfa, herramienta
 *  (true | 'destornillador' | 'martillo': en la mano de delante) } */
export function persona(g, x, y, alto, pose = POSES.pie, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const H = alto, perfil = pose.vista === 'perfil', mira = o.mira ?? 1, tor = rad(pose.torso || 0) * mira;
  const yb = y - H * (pose.bota || 0) + H * (pose.baja || 0);
  const cadera = [x, yb - H * 0.5], cuello = desde(cadera, Math.PI - tor, H * 0.33);
  const hombroW = perfil ? H * 0.02 : H * 0.115, caderaW = perfil ? H * 0.01 : H * 0.055;
  const lado = (s) => (perfil ? mira : s);   // en perfil, «hacia fuera» es hacia delante
  const miembro = (raiz, [a1, a2], L1, L2, s, w1, w2, w3) => {
    const d = lado(s), ang1 = rad(a1) * d, j = desde(raiz, ang1, L1), ang2 = ang1 + rad(a2) * d, f = desde(j, ang2, L2);
    return { a: raiz, j, f, w1, w2, w3, ang2 };
  };
  const hI = [cuello[0] - hombroW, cuello[1] + H * 0.035], hD = [cuello[0] + hombroW, cuello[1] + H * 0.035];
  const cI = [cadera[0] - caderaW, cadera[1]], cD = [cadera[0] + caderaW, cadera[1]];
  const pi = miembro(cI, pose.pi, H * 0.245, H * 0.245, -1, H * 0.085, H * 0.06, H * 0.045);
  const pd = miembro(cD, pose.pd, H * 0.245, H * 0.245, 1, H * 0.085, H * 0.06, H * 0.045);
  const bi = miembro(hI, pose.bi, H * 0.19, H * 0.17, -1, H * 0.055, H * 0.045, H * 0.035);
  const bd = miembro(hD, pose.bd, H * 0.19, H * 0.17, 1, H * 0.055, H * 0.045, H * 0.035);
  const c = { alfa: o.alfa, plumin: o.plumin };
  const dibMiembro = (m, k, lejos) => {
    const op = { ...c, peso: lejos ? 'fina' : 'detalle', u: k, alfa: (o.alfa ?? 1) * (lejos ? 0.75 : 1) };
    forma(g, capsula(m.a, m.j, m.w1, m.w2), op);
    forma(g, capsula(m.j, m.f, m.w2, m.w3), op);
    if (k > 0.6) traza(g, P.circulo(m.j[0], m.j[1], m.w2 * 0.22), { peso: 'pelo', alfa: 0.8, plumin: false });
  };
  const pie = (m, k, lejos) => {   // el pie: una cuña hacia delante
    if (k <= 0) return;
    const d = perfil ? mira : (m.a[0] < x ? -1 : 1), L = H * 0.075, b = m.f;
    forma(g, P.poligono([[b[0] - d * H * 0.015, b[1] - H * 0.01], [b[0] + d * L, b[1] + H * 0.012], [b[0] - d * H * 0.02, b[1] + H * 0.016]]), { ...c, peso: lejos ? 'fina' : 'detalle', u: k });
  };
  const kp = sub(u, 0, 0.35), kt = sub(u, 0.2, 0.55), kb = sub(u, 0.4, 0.75), kc = sub(u, 0.55, 0.85);
  // lo lejano primero (en perfil, la pierna y el brazo de detrás)
  if (perfil) { dibMiembro(bi, kb, true); dibMiembro(pi, kp, true); pie(pi, kp, true); }
  else { dibMiembro(pi, kp); dibMiembro(pd, kp); pie(pi, kp); pie(pd, kp); }
  // el tronco: un trapecio de hombros a cintura y la pelvis
  const cin = desde(cadera, Math.PI - tor, H * 0.1), wC = perfil ? H * 0.07 : H * 0.062, wH = perfil ? H * 0.06 : H * 0.135;
  const nx = Math.cos(tor), ny = Math.sin(tor);
  const tronco = P.curva([[cuello[0] - wH * nx * 0.55, cuello[1] - wH * ny * 0.55 + H * 0.01], [hI[0] - (perfil ? wH : H * 0.03) * nx, hI[1] + H * 0.02], [cin[0] - wC * nx, cin[1] - wC * ny], [cadera[0] - wC * 1.3 * nx, cadera[1] + H * 0.03], [cadera[0] + wC * 1.3 * nx, cadera[1] + H * 0.03], [cin[0] + wC * nx, cin[1] + wC * ny], [hD[0] + (perfil ? wH : H * 0.03) * nx, hD[1] + H * 0.02], [cuello[0] + wH * nx * 0.55, cuello[1] + wH * ny * 0.55 + H * 0.01]], true, 6);
  forma(g, tronco, { ...c, peso: 'contorno', u: kt });
  if (perfil) { dibMiembro(pd, kp); pie(pd, kp); }
  // los brazos (en frente, los dos; en perfil, el de delante)
  if (perfil) dibMiembro(bd, kb); else { dibMiembro(bi, kb); dibMiembro(bd, kb); }
  // la cabeza: un óvalo con su cruz de ejes; en perfil, la nariz dice hacia dónde mira
  const cab = desde(cuello, Math.PI - tor, H * 0.075), rc = H * 0.062;
  forma(g, P.elipse(cab[0], cab[1], rc * 0.86, rc), { ...c, peso: 'contorno', u: kc, relleno: 'tinte' });
  if (perfil && kc > 0.8) traza(g, P.poligono([[cab[0] + mira * rc * 0.8, cab[1] - rc * 0.1], [cab[0] + mira * rc * 1.05, cab[1] + rc * 0.15], [cab[0] + mira * rc * 0.82, cab[1] + rc * 0.25]], false), { peso: 'fina', plumin: false });
  if (o.ejes !== false) {
    cruzEje(g, cab[0], cab[1], rc * 0.7, { u: sub(u, 0.85, 1), alfa: 0.6 });
    if (!perfil) eje(g, [x, y + H * 0.04], [x, y - H * 1.04], { u: sub(u, 0.8, 1), alfa: 0.45 });
  }
  if (o.cota) cota(g, [x - H * 0.3, y], [x - H * 0.3, y - H], { sep: H * 0.04, texto: o.altura ?? '1750', u: sub(u, 0.75, 1), tam: Math.max(20, H * 0.045) });
  if (o.herramienta) {
    // en la mano de delante, siguiendo el antebrazo: el mango (cápsula) y la pieza de metal
    const m = perfil ? bd : bd, dx = Math.sin(m.ang2), dy = Math.cos(m.ang2), a = m.f, b = [a[0] + dx * H * 0.06, a[1] + dy * H * 0.06];
    const kh = sub(u, 0.8, 1);
    forma(g, capsula(a, b, H * 0.026, H * 0.022), { peso: 'detalle', u: kh, relleno: 'tinte' });
    if (o.herramienta === 'martillo') {
      const c = [b[0] + dx * H * 0.07, b[1] + dy * H * 0.07];
      traza(g, P.linea(b, c), { peso: 'detalle', u: kh, plumin: false });
      forma(g, mueve(P.rect(-H * 0.045, -H * 0.016, H * 0.09, H * 0.032), c[0], c[1], 1, Math.atan2(dy, dx) + Math.PI / 2), { peso: 'detalle', u: kh });
    } else traza(g, P.linea(b, [b[0] + dx * H * 0.09, b[1] + dy * H * 0.09]), { peso: 'detalle', u: kh, plumin: false });
  }
  return { cabeza: cab, manoI: bi.f, manoD: bd.f, pieI: pi.f, pieD: pd.f, cadera, cuello };
}

// ============ PANTALLA E INTERFAZ ============
/** Las piezas de una interfaz en alambre (como se dibuja una pantalla en un plano: cajas y rayas, nunca una marca). */
export const ui = {
  /** una barra de arriba con su título en rótulo pequeño */
  barra: (g, x, y, w, h, titulo = '', u = 1) => { traza(g, P.linea([x, y + h], [x + w, y + h]), { peso: 'fina', u, plumin: false }); if (titulo) rotulo(g, titulo, x + 18, y + h / 2, { tam: h * 0.32, u: sub(u, 0.3, 1) }); },
  /** el hueco de una imagen: un rectángulo con sus diagonales */
  imagen: (g, x, y, w, h, u = 1) => { traza(g, P.rect(x, y, w, h), { peso: 'fina', u: sub(u, 0, 0.6), plumin: false }); traza(g, P.linea([x, y], [x + w, y + h]), { peso: 'pelo', u: sub(u, 0.5, 0.8), plumin: false }); traza(g, P.linea([x + w, y], [x, y + h]), { peso: 'pelo', u: sub(u, 0.6, 1), plumin: false }); },
  /** n líneas de texto (rayas; la última más corta) */
  texto: (g, x, y, w, n = 3, sep = 22, u = 1) => { for (let i = 0; i < n; i++) traza(g, P.linea([x, y + i * sep], [x + w * (i === n - 1 ? 0.6 : 1 - (i % 2) * 0.08), y + i * sep]), { peso: 'detalle', u: sub(u, i / n, (i + 1) / n), alfa: 0.75, plumin: false }); },
  /** un botón con su rótulo; activo: con velo blanco */
  boton: (g, x, y, w, h, texto = '', u = 1, activo = false) => { forma(g, P.rect(x, y, w, h, h / 2), { peso: 'detalle', u, relleno: activo ? 'tinte' : 'papel' }); if (texto) rotulo(g, texto, x + w / 2, y + h / 2, { tam: h * 0.36, alinea: 'center', u: sub(u, 0.5, 1) }); },
  /** una casilla, marcada o no */
  casilla: (g, x, y, s, marcada = 0, u = 1) => { traza(g, P.rect(x, y, s, s), { peso: 'fina', u, plumin: false }); if (marcada > 0) traza(g, P.poligono([[x + s * 0.2, y + s * 0.5], [x + s * 0.42, y + s * 0.75], [x + s * 0.85, y + s * 0.22]], false), { peso: 'detalle', u: marcada }); },
  /** una línea de comandos: el símbolo, lo escrito (letra a letra, como en un terminal) y el cursor de bloque que
   *  parpadea. o: { u (0 a 1: lo escrito), t (el segundo: para el parpadeo), tam (34), simbolo ('>'), cursor (true) } */
  prompt: (g, x, y, texto, o = {}) => {
    const tam = o.tam ?? 34, u = o.u ?? 1, s = o.simbolo ?? '>', n = Math.round(String(texto).length * limita(u)), parte = String(texto).slice(0, n);
    rotulo(g, s, x, y, { tam, plumin: false });
    const x0 = x + medida(s, tam).w + tam * 0.7, w = parte ? medida(parte, tam).w : 0;
    if (parte) rotulo(g, parte, x0, y, { tam, plumin: false });
    const enciende = u < 1 || o.t == null || Math.floor(o.t * 2.5) % 2 === 0;
    if (o.cursor !== false && enciende) { g.save(); g.fillStyle = LOOK.tinta; g.globalAlpha *= 0.85; g.fillRect(x0 + w + (parte ? tam * 0.25 : 0), y - tam * 0.55, tam * 0.55, tam * 1.1); g.restore(); }
    return { x: x0 + w, w: x0 + w - x };
  },
  /** una fila de lista: la casilla y su texto; marcada de 0 a 1 (la marca se dibuja), tacha de 0 a 1 (lo hecho se tacha).
   *  o: { u, tam (28), marcada, tacha } */
  fila: (g, x, y, w, texto, o = {}) => {
    const tam = o.tam ?? 28, s = tam * 1.15, u = o.u ?? 1;
    ui.casilla(g, x, y - s / 2, s, o.marcada ?? 0, sub(u, 0, 0.4));
    const r = rotulo(g, texto, x + s + tam * 0.6, y, { tam, u: sub(u, 0.3, 1), max: w - s - tam * 0.6, plumin: false });
    if ((o.tacha ?? 0) > 0) traza(g, P.linea([x + s + tam * 0.4, y], [x + s + tam * 0.4 + (r.w + tam * 0.4) * limita(o.tacha), y]), { peso: 'fina', plumin: false });
  },
  /** la flecha del ratón */
  cursor: (g, x, y, s = 40, u = 1) => forma(g, P.poligono([[x, y], [x, y + s], [x + s * 0.27, y + s * 0.74], [x + s * 0.47, y + s * 1.1], [x + s * 0.62, y + s * 1.03], [x + s * 0.43, y + s * 0.68], [x + s * 0.75, y + s * 0.66]]), { peso: 'fina', u, relleno: 'tinte' }),
};

/** Un aparato con pantalla. o: { tipo ('movil' | 'ventana' | 'monitor'), u, titulo (de la barra), contenido
 *  (fn(g, area, u): lo que hay dentro; por defecto, una interfaz en alambre), cotas (true: ancho y alto acotados) }
 *  Devuelve el área de dentro { x, y, w, h }. */
export function pantalla(g, x, y, w, h, o = {}) {
  const u = o.u ?? 1, tipo = o.tipo || 'movil';
  if (u <= 0) return null;
  const kc = sub(u, 0, 0.35), kd = sub(u, 0.25, 0.5), ki = sub(u, 0.45, 1);
  let area;
  if (tipo === 'movil') {
    forma(g, P.rect(x, y, w, h, w * 0.13), { peso: 'contorno', u: kc });
    const m = w * 0.05;
    traza(g, P.rect(x + m, y + m * 1.6, w - 2 * m, h - m * 3.2, w * 0.08), { peso: 'fina', u: kd, plumin: false });
    traza(g, P.linea([x + w * 0.4, y + m * 0.85], [x + w * 0.6, y + m * 0.85]), { peso: 'detalle', u: kd, plumin: false });
    traza(g, P.linea([x + w, y + h * 0.18], [x + w, y + h * 0.27]), { peso: 7, u: kd, plumin: false });
    area = { x: x + m * 1.6, y: y + m * 2.4, w: w - m * 3.2, h: h - m * 4.8 };
  } else if (tipo === 'ventana') {
    forma(g, P.rect(x, y, w, h, 10), { peso: 'contorno', u: kc });
    traza(g, P.linea([x, y + 52], [x + w, y + 52]), { peso: 'detalle', u: kd, plumin: false });
    for (let i = 0; i < 3; i++) traza(g, P.circulo(x + 28 + i * 26, y + 26, 7.5), { peso: 'fina', u: kd, plumin: false });
    if (o.titulo) rotulo(g, o.titulo, x + w / 2, y + 26, { tam: 26, alinea: 'center', u: kd });
    area = { x: x + 22, y: y + 74, w: w - 44, h: h - 96 };
  } else {
    forma(g, P.poligono([[x + w * 0.42, y + h], [x + w * 0.58, y + h], [x + w * 0.62, y + h + h * 0.2], [x + w * 0.38, y + h + h * 0.2]]), { peso: 'detalle', u: kd });
    forma(g, P.rect(x + w * 0.26, y + h * 1.2, w * 0.48, h * 0.05, 6), { peso: 'detalle', u: kd });
    forma(g, P.rect(x, y, w, h, 12), { peso: 'contorno', u: kc });
    traza(g, P.rect(x + 18, y + 18, w - 36, h - 36, 4), { peso: 'fina', u: kd, plumin: false });
    area = { x: x + 34, y: y + 34, w: w - 68, h: h - 68 };
  }
  if (o.contenido) o.contenido(g, area, ki);
  else if (o.contenido !== null) {
    const a = area, k = (i) => sub(ki, i * 0.16, i * 0.16 + 0.4);
    ui.barra(g, a.x, a.y, a.w, a.h * 0.09, o.titulo && tipo === 'movil' ? o.titulo : '', k(0));
    ui.imagen(g, a.x, a.y + a.h * 0.13, a.w, a.h * 0.3, k(1));
    ui.texto(g, a.x, a.y + a.h * 0.5, a.w, 3, Math.max(18, a.h * 0.055), k(2));
    ui.boton(g, a.x, a.y + a.h * 0.78, a.w, a.h * 0.09, o.boton ?? '', k(3), o.activo);
  }
  if (o.cotas) {
    cota(g, [x, y + h], [x + w, y + h], { sep: -50, texto: o.textoAncho, u: sub(u, 0.7, 1), tam: 24 });
    cota(g, [x, y], [x, y + h], { sep: 50, texto: o.textoAlto, u: sub(u, 0.75, 1), tam: 24 });
  }
  return area;
}

// ============ ENGRANAJE Y MUELLE ============
/** El contorno de una rueda dentada (radio primitivo r, n dientes, altura de diente m). */
export function ruedaDentada(x, y, r, n, giro = 0, m = null) {
  m = m ?? Math.max(8, (2 * Math.PI * r) / n * 0.42);
  const pts = [], ra = r + m * 0.55, rb = r - m * 0.6;
  for (let i = 0; i < n; i++) {
    const a = giro + (i * 2 * Math.PI) / n, d = (2 * Math.PI) / n;
    for (const [f, rr] of [[-0.5, rb], [-0.26, rb], [-0.15, ra], [0.15, ra], [0.26, rb]]) pts.push([x + Math.cos(a + f * d) * rr, y + Math.sin(a + f * d) * rr]);
  }
  return P.poligono(pts);
}
/** Una rueda dentada de plano. o: { giro (rad), u, radios (4: radios; 0: disco con agujeros), rayado (false),
 *  ejes (true) }. Para que dos engranen: la segunda gira -giro × n1 / n2 (+ π / n2 de desfase), a r1 + r2 de distancia. */
export function engranaje(g, x, y, r, n, o = {}) {
  const u = o.u ?? 1, giro = o.giro ?? 0;
  if (u <= 0) return;
  const kc = sub(u, 0, 0.5), kd = sub(u, 0.35, 0.8);
  const rueda = ruedaDentada(x, y, r, n, giro);
  forma(g, rueda, { peso: 'contorno', u: kc, alfa: o.alfa });
  if (o.rayado) rayado(g, P.circulo(x, y, r * 0.62), { u: sub(u, 0.8, 1) });
  traza(g, P.circulo(x, y, r), { peso: 'pelo', tipo: 'eje', u: kd, alfa: 0.6, plumin: false, color: LOOK.apagado });
  const rh = Math.max(14, r * 0.22);
  forma(g, P.circulo(x, y, r * 0.68), { peso: 'detalle', u: kd, relleno: null });
  const nr = o.radios ?? 4;
  if (nr > 0) for (let i = 0; i < nr; i++) {
    const a = giro + (i * 2 * Math.PI) / nr + Math.PI / nr, c = Math.cos(a), s = Math.sin(a), w = r * 0.09;
    for (const sg of [-1, 1]) traza(g, P.linea([x + c * rh * 1.25 - s * w * sg, y + s * rh * 1.25 + c * w * sg], [x + c * r * 0.66 - s * w * sg, y + s * r * 0.66 + c * w * sg]), { peso: 'fina', u: kd, plumin: false });
  }
  forma(g, P.circulo(x, y, rh * 1.25), { peso: 'detalle', u: kd, relleno: 'tinte' });
  // el agujero del eje con su chavetero
  const ag = mueve(P.poligono([[-rh * 0.55, -rh * 0.55], [-rh * 0.12, -rh * 0.55], [-rh * 0.12, -rh * 0.78], [rh * 0.12, -rh * 0.78], [rh * 0.12, -rh * 0.55], [rh * 0.55, -rh * 0.55], [rh * 0.55, rh * 0.55], [-rh * 0.55, rh * 0.55]]), x, y, 1, giro);
  traza(g, P.circulo(x, y, rh * 0.62), { peso: 'fina', u: kd, plumin: false });
  if (o.ejes !== false) cruzEje(g, x, y, r + 8, { u: sub(u, 0.7, 1), alfa: 0.55 });
  return { rueda, ag };
}

/** Un muelle de a a b: n espiras de ancho w; se comprime solo si a y b se acercan. o: { n (8), w (40), u, peso } */
export function muelle(g, a, b, o = {}) {
  const n = o.n ?? 8, w = o.w ?? 40, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, tx = dx / L, ty = dy / L, nx = -ty, ny = tx;
  const pts = [a], ini = L * 0.08, fin = L * 0.92;
  for (let i = 0; i <= n * 2; i++) { const d = lerp(ini, fin, i / (n * 2)), s = i === 0 || i === n * 2 ? 0 : i % 2 ? 1 : -1; pts.push([a[0] + tx * d + nx * s * w / 2, a[1] + ty * d + ny * s * w / 2]); }
  pts.push(b);
  traza(g, P.poligono(pts, false), { peso: o.peso ?? 'detalle', u: o.u ?? 1, plumin: o.plumin });
  traza(g, P.linea(a, b), { peso: 'pelo', tipo: 'eje', u: o.u ?? 1, alfa: 0.5, color: LOOK.apagado, plumin: false });
}

// ============ OBJETOS COMUNES (modelos de cómo se dibuja algo con las formas base) ============
/** Una moneda: el canto (aro), el anillo de dentro y su valor. Girando de canto, se estrecha sobre los puntos (no con
 *  g.scale) y enseña el grueso de su canto con estrías.
 *  o: { canto (1: de frente; 0: de canto; negativo: el revés), valor ('1'), unidad (''), u, grueso (r × 0,13), alfa } */
export function moneda(g, x, y, r, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const k = o.canto ?? 1, ak = Math.max(0.03, Math.abs(k)), e = o.grueso ?? r * 0.13, dx = e * Math.sqrt(Math.max(0, 1 - k * k)) * (k >= 0 ? 1 : -1);
  const c = { alfa: o.alfa }, kc = sub(u, 0, 0.6), kd = sub(u, 0.4, 0.85);
  if (Math.abs(dx) > 1) {
    // el canto: el aro de detrás, la banda que lo une y sus estrías
    forma(g, P.elipse(x + dx, y, r * ak, r), { ...c, peso: 'detalle', u: kc });
    forma(g, P.poligono([[x, y - r], [x + dx, y - r], [x + dx, y + r], [x, y + r]]), { ...c, trazo: null, lleno: kc });
    if (Math.abs(dx) > 5 && kc >= 1) for (let i = -8; i <= 8; i++) { const yy = y + (i / 9) * r; traza(g, P.linea([x + Math.sign(dx) * r * ak * Math.sqrt(1 - (i / 9) ** 2), yy], [x + dx + Math.sign(dx) * r * ak * Math.sqrt(1 - (i / 9) ** 2), yy]), { peso: 'pelo', alfa: 0.6, plumin: false }); }
  }
  forma(g, P.elipse(x, y, r * ak, r), { ...c, peso: 'contorno', u: kc });
  traza(g, P.elipse(x, y, r * ak * 0.8, r * 0.8), { peso: 'fina', u: kd, plumin: false, alfa: o.alfa });
  // el valor solo en la cara (k > 0,3): de espaldas (k < 0) no se escribe, que salía del revés («Ǝ1»)
  if (o.valor != null && k > 0.3) {
    g.save(); g.translate(x, y); g.scale(ak, 1);
    const txt = String(o.valor) + (o.unidad ?? ''), tam = r * (txt.length > 2 ? 0.55 : 0.8);
    rotulo(g, txt, 0, 0, { tam, alinea: 'center', u: sub(u, 0.6, 1), alfa: o.alfa });
    g.restore();
  }
}

/** Una balanza de dos platos. (x, y): el pie, en la mesa. ang (radianes): positivo, baja el plato de la derecha.
 *  o: { u, alto (ancho × 0,6), cuelga (ancho × 0,3: de la cruz al plato), plato (ancho × 0,36), fiel (true) }
 *  Devuelve { izq, der }: el punto del centro de cada plato donde se apoya lo que se pesa. */
export function balanza(g, x, y, ancho, ang = 0, o = {}) {
  const u = o.u ?? 1, H = o.alto ?? ancho * 0.6, L = ancho / 2, cu = o.cuelga ?? ancho * 0.3, pw = o.plato ?? ancho * 0.36;
  const piv = [x, y - H], extremo = (s) => [piv[0] + s * L * Math.cos(ang), piv[1] + s * L * Math.sin(ang)];
  const A = extremo(-1), B = extremo(1), platoY = (p) => p[1] + cu;
  const res = { izq: [A[0], platoY(A)], der: [B[0], platoY(B)] };
  if (u <= 0) return res;
  const k1 = sub(u, 0, 0.35), k2 = sub(u, 0.25, 0.6), k3 = sub(u, 0.5, 0.9);
  // el pie y la columna
  forma(g, P.poligono([[x - ancho * 0.16, y], [x + ancho * 0.16, y], [x + ancho * 0.07, y - ancho * 0.05], [x - ancho * 0.07, y - ancho * 0.05]]), { peso: 'contorno', u: k1 });
  forma(g, P.rect(x - ancho * 0.022, y - H, ancho * 0.044, H - ancho * 0.05), { peso: 'detalle', u: k1 });
  // el fiel: una aguja que sube desde el pivote y se tuerce con la cruz, con su arco graduado
  if (o.fiel !== false) {
    traza(g, P.arco(piv[0], piv[1], ancho * 0.14, -120, -60), { peso: 'pelo', u: k2, plumin: false });
    for (let i = -3; i <= 3; i++) { const a = (-90 + i * 10) * Math.PI / 180; traza(g, P.linea([piv[0] + Math.cos(a) * ancho * 0.14, piv[1] + Math.sin(a) * ancho * 0.14], [piv[0] + Math.cos(a) * ancho * (i ? 0.125 : 0.115), piv[1] + Math.sin(a) * ancho * (i ? 0.125 : 0.115)]), { peso: 'pelo', u: k2, plumin: false }); }
    forma(g, P.poligono([giraPunto([piv[0], piv[1] - ancho * 0.15], ang, piv[0], piv[1]), giraPunto([piv[0] + 6, piv[1]], ang, piv[0], piv[1]), giraPunto([piv[0] - 6, piv[1]], ang, piv[0], piv[1])]), { peso: 'fina', u: k2, relleno: 'tinte', plumin: false });
  }
  // la cruz: una barra que adelgaza hacia los extremos
  const n = [-Math.sin(ang), Math.cos(ang)], w0 = ancho * 0.022, w1 = ancho * 0.009;
  forma(g, P.poligono([[A[0] + n[0] * w1, A[1] + n[1] * w1], [piv[0] + n[0] * w0, piv[1] + n[1] * w0], [B[0] + n[0] * w1, B[1] + n[1] * w1], [B[0] - n[0] * w1, B[1] - n[1] * w1], [piv[0] - n[0] * w0, piv[1] - n[1] * w0], [A[0] - n[0] * w1, A[1] - n[1] * w1]]), { peso: 'detalle', u: k2 });
  forma(g, P.circulo(piv[0], piv[1], ancho * 0.022), { peso: 'detalle', u: k2, relleno: 'tinte' });
  // los platos: tres hilos que bajan rectos (la gravedad no se tuerce) y el plato
  for (const E of [A, B]) {
    const py = platoY(E);
    for (const s of [-1, 1]) traza(g, P.linea(E, [E[0] + s * pw * 0.42, py]), { peso: 'pelo', u: k3, plumin: false });
    traza(g, P.linea(E, [E[0], py]), { peso: 'pelo', u: k3, plumin: false, alfa: 0.6 });
    forma(g, P.poligono([...P.arco(E[0], py, pw / 2, 0, 180, pw * 0.16).pts]), { peso: 'detalle', u: k3 });
    traza(g, P.linea([E[0] - pw / 2, py], [E[0] + pw / 2, py]), { peso: 'detalle', u: k3, plumin: false });
    forma(g, P.circulo(E[0], E[1], 5), { peso: 'fina', u: k3, plumin: false });
  }
  return res;
}

/** Un mueble de tableros visto de frente (alzado): costados, techo, base, baldas y, si se quiere, lo que hay en cada
 *  hueco (libros y cajas). Los tableros llevan la veta de la madera y los huecos quedan limpios: así se lee «mueble» y no
 *  «radiador». (x, y): la esquina de abajo a la izquierda, en el suelo.
 *  o: { huecos (3), e (grosor del tablero, 24), u, inclina (radianes: se tuerce sobre o.pivote), pivote ([x, y]),
 *  objetos (true: libros y cajas), patas (true), puertas (0: ninguna) }
 *  Devuelve { hueco(i): { x, y, w, h } (sin torcer), arriba: [x, y] (el centro del techo, sin torcer) }. */
export function estante(g, x, y, w, h, o = {}) {
  const u = o.u ?? 1, n = o.huecos ?? 3, e = o.e ?? 24, pata = o.patas === false ? 0 : 18, Y0 = y - h, Y1 = y - pata;
  const hh = (Y1 - Y0 - e * (n + 1)) / n;
  const hueco = (i) => ({ x: x + e, y: Y0 + e + i * (hh + e), w: w - 2 * e, h: hh });
  const res = { hueco, arriba: [x + w / 2, Y0] };
  if (u <= 0) return res;
  sobrePivote(g, o.pivote ?? [x, y], o.inclina ?? 0, (g) => {
    const k1 = sub(u, 0, 0.4), k2 = sub(u, 0.3, 0.65), k3 = sub(u, 0.55, 0.85), k4 = sub(u, 0.7, 1);
    const caja = P.rect(x, Y0, w, Y1 - Y0);
    forma(g, caja, { peso: 'contorno', u: k1 });
    material(g, caja, 'madera', { u: k2, sep: 9, alfa: 0.55 });
    for (let i = 0; i < n; i++) { const r = hueco(i); forma(g, P.rect(r.x, r.y, r.w, r.h), { peso: 'detalle', u: k2 }); }
    if (pata) for (const px of [x + e * 0.6, x + w - e * 0.6 - 34]) forma(g, P.rect(px, Y1, 34, pata), { peso: 'detalle', u: k2 });
    if (o.objetos !== false) {
      const r = azar0(Math.round(w + h));
      for (let i = 0; i < n; i++) {
        const hq = hueco(i); let xx = hq.x + 10;
        const tipo = i % 3;   // libros de pie, una caja, libros tumbados
        if (tipo === 1) { const bw = hq.w * 0.42, bh = hq.h * 0.62; forma(g, P.rect(xx + hq.w * 0.08, hq.y + hq.h - bh, bw, bh), { peso: 'fina', u: k3 }); traza(g, P.rect(xx + hq.w * 0.08 + bw * 0.3, hq.y + hq.h - bh * 0.62, bw * 0.4, bh * 0.2, 6), { peso: 'pelo', u: k4, plumin: false }); xx += hq.w * 0.6; }
        if (tipo === 2) { for (let j = 0; j < 3; j++) { const lw = hq.w * (0.5 - j * 0.06), lh = hq.h * 0.12; forma(g, P.rect(xx + j * 6, hq.y + hq.h - lh * (j + 1), lw, lh), { peso: 'fina', u: k3 }); } xx += hq.w * 0.62; }
        while (xx < hq.x + hq.w - 30) {
          const lw = 18 + r() * 18, lh = hq.h * (0.62 + r() * 0.3), inc = r() < 0.12 && xx > hq.x + 40;
          const libro = P.rect(xx, hq.y + hq.h - lh, lw, lh);
          forma(g, inc ? mueve(libro, 0, 0, 1, -0.22, xx, hq.y + hq.h) : libro, { peso: 'fina', u: k3 });
          if (!inc && lh > 60) traza(g, P.linea([xx + 4, hq.y + hq.h - lh * 0.8], [xx + lw - 4, hq.y + hq.h - lh * 0.8]), { peso: 'pelo', u: k4, plumin: false });
          xx += lw + 2 + (inc ? 14 : 0);
        }
      }
    }
  });
  return res;
}
// un azar pequeño con semilla (para los libros): el mismo cada fotograma
function azar0(s) { let a = s * 9301 + 49297; return () => ((a = (a * 9301 + 49297) % 233280) / 233280); }

/** Un nivel de burbuja de largo w, centrado en (x, y). o: { giro (radianes: lo que está torcido), desvio (-1 a 1: dónde
 *  está la burbuja; por defecto se va al lado alto según el giro), u } */
export function nivel(g, x, y, w, o = {}) {
  const u = o.u ?? 1, h = w * 0.17, giro = o.giro ?? 0, des = o.desvio ?? limita(-giro / 0.05, -1, 1);
  if (u <= 0) return;
  sobrePivote(g, [x, y], giro, (g) => {
    const k1 = sub(u, 0, 0.5), k2 = sub(u, 0.4, 1);
    forma(g, P.rect(x - w / 2, y - h / 2, w, h, h * 0.18), { peso: 'contorno', u: k1, relleno: 'tinte' });
    const vw = w * 0.34, vh = h * 0.5;
    forma(g, P.rect(x - vw / 2, y - vh / 2, vw, vh, vh / 2), { peso: 'detalle', u: k2 });
    for (const s of [-1, 1]) traza(g, P.linea([x + s * vw * 0.16, y - vh * 0.7], [x + s * vw * 0.16, y + vh * 0.7]), { peso: 'fina', u: k2, plumin: false });
    for (const s of [-1, 1]) traza(g, P.circulo(x + s * w * 0.36, y, h * 0.18), { peso: 'fina', u: k2, plumin: false });
    if (k2 >= 1) { const br = vh * 0.34, bx = x + des * (vw / 2 - br * 1.6); forma(g, P.elipse(bx, y, br * 1.5, br), { peso: 'fina', relleno: 'tinte', plumin: false }); }
  });
}

/** Una tecla vista desde arriba: el hueco, el capuchón con sus caras inclinadas y su rótulo. (x, y): la esquina de
 *  arriba a la izquierda. o: { pulsa (0 a 1: se hunde), u, activo (velo blanco), tam } */
export function tecla(g, x, y, w, h, texto = '', o = {}) {
  const u = o.u ?? 1, p = limita(o.pulsa ?? 0), m = Math.min(w, h) * 0.13 * (1 - p * 0.6), dy = -m * 0.5 * (1 - p);
  if (u <= 0) return;
  const k1 = sub(u, 0, 0.5), k2 = sub(u, 0.35, 0.8);
  forma(g, P.rect(x, y, w, h, Math.min(w, h) * 0.12), { peso: 'detalle', u: k1 });
  const t = [x + m, y + m + dy, w - 2 * m, h - 2 * m];
  for (const [a, b] of [[[x, y], [t[0], t[1]]], [[x + w, y], [t[0] + t[2], t[1]]], [[x + w, y + h], [t[0] + t[2], t[1] + t[3]]], [[x, y + h], [t[0], t[1] + t[3]]]]) traza(g, P.linea(a, b), { peso: 'pelo', u: k2, plumin: false });
  forma(g, P.rect(...t, Math.min(w, h) * 0.08), { peso: 'detalle', u: k2, relleno: o.activo ? 'tinte' : 'papel' });
  if (texto) rotulo(g, texto, t[0] + t[2] / 2, t[1] + t[3] / 2, { tam: o.tam ?? Math.min(t[3] * 0.32, (t[2] * 0.8) / Math.max(1, String(texto).length) * 1.3), alinea: 'center', u: sub(u, 0.6, 1) });
}

/** Un trozo de teclado: filas de teclas en su marco y UNA tecla destacada (más ancha, con su rótulo y su velo), que se
 *  hunde con o.pulsa. (x, y): la esquina de arriba a la izquierda; w: el ancho. o: { filas (4), u, destaca ('INTRO'),
 *  pulsa (0 a 1), rotulos (true: unas pocas letras en la fila de arriba) }. Devuelve el centro de la tecla destacada. */
export function teclado(g, x, y, w, o = {}) {
  const u = o.u ?? 1, filas = o.filas ?? 4, s = w / 12.6, gap = s * 0.1, pad = s * 0.35;
  const H = filas * s + pad * 2;
  let dest = null;
  if (u <= 0) return [x + w * 0.85, y + H * 0.4];
  forma(g, P.rect(x - pad, y - pad, w + pad * 2, H, s * 0.3), { peso: 'contorno', u: sub(u, 0, 0.3) });
  const letras = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];
  for (let f = 0; f < filas; f++) {
    const yy = y + f * s, k = sub(u, 0.2 + (f / filas) * 0.6, 0.45 + (f / filas) * 0.55);
    if (f === filas - 1) {   // la fila de abajo: la barra espaciadora
      tecla(g, x + s * 0.0, yy, s * 1.4 - gap, s - gap, '', { u: k });
      tecla(g, x + s * 1.4, yy, s * 1.4 - gap, s - gap, '', { u: k });
      tecla(g, x + s * 2.8, yy, s * 6.2 - gap, s - gap, '', { u: k });
      tecla(g, x + s * 9.0, yy, s * 1.4 - gap, s - gap, '', { u: k });
      tecla(g, x + s * 10.4, yy, w - s * 10.4 - gap, s - gap, '', { u: k });
      continue;
    }
    const sangria = [0, 0.35, 0.75][f % 3] * s, nTeclas = 10 - (f === 2 ? 1 : 0);
    let xx = x + sangria;
    for (let i = 0; i < nTeclas; i++) { tecla(g, xx, yy, s - gap, s - gap, o.rotulos === false ? '' : (letras[f] || '')[i] || '', { u: k, tam: s * 0.3 }); xx += s; }
    // al final de la fila 1 (o la última de letras), la tecla destacada, más ancha
    const resto = x + w - xx - gap;
    if (f === 1 && o.destaca !== null) { dest = [xx, yy, resto, s - gap]; }
    else if (resto > s * 0.4) tecla(g, xx, yy, resto, s - gap, '', { u: k });
  }
  if (dest) tecla(g, dest[0], dest[1] - s, dest[2], dest[3] + s, o.destaca ?? 'INTRO', { u: sub(u, 0.5, 1), activo: true, pulsa: o.pulsa, tam: s * 0.3 });
  return dest ? [dest[0] + dest[2] / 2, dest[1] - s / 2 + dest[3] / 2] : null;
}

// ============ LÍQUIDO ============
/** El líquido de un recipiente visto en sección: rayado horizontal de líquido debajo de la superficie, la superficie
 *  que ondula (con t) y el ▽ de nivel. recipiente: la forma CERRADA de su hueco de dentro; nivel: la y de la superficie
 *  en reposo. o: { u (0 a 1: el rayado se llena), ola (5: la altura de la onda; 0, quieto), marca (x del ▽; null: sin
 *  marca), texto (al lado del ▽), alfa }
 *  Devuelve sup(x): la y de la superficie en x (para poner encima lo que flota, con un poco hundido). */
export function liquido(g, f, nivel, t = 0, o = {}) {
  const u = o.u ?? 1, ola = o.ola ?? 5, xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys);
  const sup = (x) => nivel + ola * Math.sin(x * 0.021 - t * 3.1) * 0.6 + ola * 0.4 * Math.sin(x * 0.047 + t * 2.3);
  if (u <= 0) return sup;
  const borde = []; for (let x = x0; x <= x1 + 6; x += 6) borde.push([Math.min(x, x1), sup(Math.min(x, x1))]);
  const agua = P.poligono([...borde, [x1, y1 + 4], [x0, y1 + 4]]);
  g.save();
  g.beginPath(); f.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  material(g, agua, 'liquido', { u: sub(u, 0.2, 1), alfa: (o.alfa ?? 1) * 0.8 });
  traza(g, P.poligono(borde, false), { peso: 'detalle', u: sub(u, 0, 0.5), alfa: o.alfa, plumin: false });
  g.restore();
  if (o.marca != null) marcaNivel(g, o.marca, sup(o.marca) - 6, { u: sub(u, 0.5, 1), texto: o.texto });
  return sup;
}
