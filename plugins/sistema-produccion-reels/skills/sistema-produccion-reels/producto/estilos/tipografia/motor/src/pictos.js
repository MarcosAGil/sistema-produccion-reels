// pictos.js: pictogramas mínimos para lo que no se puede decir con letra. Formas planas en tinta, sin contorno, con
// esquinas vivas (los hombros, algo redondeados), un grosor de trazo común (el módulo s = alto / 8) y huecos en papel.
// Solo la parte que la voz marca va en señal (o.color). Son modelos de CÓMO se dibuja cualquier cosa nueva: rectángulos,
// círculos y barras del mismo grosor, frontal o de perfil, nunca en perspectiva.
//
// Todos aceptan o.u (0 a 1): aparecen por barrido de abajo arriba dentro de su caja, con la curva exacta.
import { LOOK, limita, tono, exacta } from './base.js';
import { bloque, circulo, triangulo } from './formas.js';
import { palabra } from './letra.js';

/** Dibuja fn(g) dentro de la caja (x, y, w, h) descubriéndose desde abajo (u) o desde 'izq'. */
export function conBarrido(g, u, x, y, w, h, fn, desde = 'abajo') {
  const k = o_k(u); if (k <= 0) return;
  g.save(); g.beginPath();
  if (desde === 'izq') g.rect(x - 2, y - 2, (w + 4) * k, h + 4); else g.rect(x - 2, y + (h + 4) * (1 - k) - 2, w + 4, (h + 4) * k);
  g.clip(); fn(g); g.restore();
}
const o_k = (u) => (u == null ? 1 : exacta(u));

// una barra de (x, y) con largo l, grosor gr y ángulo a (0: hacia abajo; positivo: hacia la derecha)
function miembro(g, x, y, l, gr, a, color) {
  g.save(); g.translate(x, y); g.rotate(-a); g.fillStyle = color; g.fillRect(-gr / 2, 0, gr, l); g.restore();
  return [x + Math.sin(a) * l, y + Math.cos(a) * l];
}

// los ángulos de una pose: piernas (ab) y brazos (aI, aD), en radianes
function angulos(pose, m, f) {
  let aI = 0.12, aD = -0.12, ab = 0;
  if (pose === 'anda') { ab = 0.36 * f; aI = -0.45 * f + 0.06; aD = 0.45 * f - 0.06; }
  if (pose === 'arriba') { aI = Math.PI - 0.35; aD = -(Math.PI - 0.35); }
  if (pose === 'senala') { if (m > 0) aD = -Math.PI / 2 + 0.08; else aI = Math.PI / 2 - 0.08; }
  if (pose === 'carga') { aI = 0.9; aD = -0.9; }
  if (pose === 'sentada') { aI = m > 0 ? -0.9 : 0.9; aD = aI; }
  return { aI, aD, ab };
}

/** Una persona en pictograma, con los pies en (x, y) y alto px.
 *  o: { pose: 'quieta' | 'anda' | 'senala' | 'arriba' | 'sentada' | 'carga', fase (0 a 1: el paso de 'anda'),
 *  mira (1 derecha, -1 izquierda), color (el tronco: lo que la distingue; 'senal' para la protagonista), u,
 *  de (la pose de antes) y paso (0 a 1: el cambio de la pose de antes a pose, con la curva exacta; así «se alegra» o
 *  «señala» llega con el mismo golpe que todo lo demás, sin salto seco; K.golpe(t, v.t('palabra'), 0.3)) }. */
export function persona(g, x, y, alto, o = {}) {
  const s = alto / 8, ink = tono('tinta'), cuerpo = tono(o.color || 'tinta'), m = o.mira ?? 1;
  const f = Math.sin((o.fase ?? 0) * Math.PI * 2);
  const k = o.de ? exacta(o.paso ?? 1) : 1, pose = o.de && k < 0.5 && (o.de === 'sentada' || o.pose === 'sentada') ? o.de : (o.pose || 'quieta');
  const A = angulos(o.pose || 'quieta', m, f), B = o.de ? angulos(o.de, m, f) : A;
  const { aI, aD, ab } = { aI: B.aI + (A.aI - B.aI) * k, aD: B.aD + (A.aD - B.aD) * k, ab: B.ab + (A.ab - B.ab) * k };
  const sent = pose === 'sentada';
  const yPie = y, yCadera = sent ? y - 2.3 * s : y - 3.6 * s, yHombro = yCadera - 2.9 * s, rCab = 0.66 * s;
  conBarrido(g, o.u, x - 3 * s, y - alto - s, 6 * s, alto + 1.2 * s, (g) => {
    // piernas (de la cadera al pie): dos barras de 0,8 s
    const gp = 0.82 * s, lp = yPie - yCadera;
    if (sent) {
      // de perfil: un muslo hacia donde mira y una espinilla hasta el suelo (la silla, de alto 0,29 del de la persona)
      bloque(g, m > 0 ? x - gp / 2 : x - 1.9 * s, yCadera - gp / 2, 1.9 * s + gp / 2, gp, { color: ink });
      bloque(g, x + m * 1.9 * s - gp / 2, yCadera - gp / 2, gp, lp + gp / 2, { color: ink });
    } else {
      miembro(g, x - 0.52 * s, yCadera - 0.2 * s, lp + 0.2 * s, gp, ab, ink);
      miembro(g, x + 0.52 * s, yCadera - 0.2 * s, lp + 0.2 * s, gp, -ab, ink);
    }
    // brazos (del hombro): barras de 0,62 s y 2,9 s de largo
    const ga = 0.62 * s, la = 2.9 * s, hy = yHombro + 0.35 * s;
    miembro(g, x - 0.98 * s, hy, la, ga, -aI, ink);
    miembro(g, x + 0.98 * s, hy, la, ga, -aD, ink);
    // tronco, con los hombros redondeados
    g.fillStyle = cuerpo; g.beginPath(); g.roundRect(x - 1.02 * s, yHombro, 2.04 * s, yCadera - yHombro + 0.2 * s, [0.55 * s, 0.55 * s, 0, 0]); g.fill();
    // cabeza
    circulo(g, x, yHombro - rCab - 0.3 * s, rCab, { color: 'tinta' });
    if (pose === 'carga' && o.lleva) o.lleva(g, x + m * 0.2 * s, yHombro + 0.6 * s, s);
  });
  return { cabeza: [x, yHombro - rCab - 0.3 * s], mano: [x + m * 3.5 * s, hy0(yHombro, s)], s, ancho: 2 * 3.9 * s };
}
const hy0 = (yh, s) => yh + 0.35 * s;

/** Una pantalla: 'movil', 'monitor' o 'ventana' (una ventana de programa). El marco en tinta, el cristal en hoja y
 *  dentro un contenido hecho de letra y barras: 'texto', 'lista', 'barras', 'codigo', o una función propia
 *  o.dibuja(g, x, y, w, h) (lo de dentro se recorta al cristal). (x, y) es el centro.
 *  o: { tipo, contenido, k (0 a 1: lo que ha salido del contenido, en orden), marca (fila en señal), lineas (textos
 *  de 'codigo' o 'lista'), u }. Devuelve el cristal { x, y, w, h }. */
export function pantalla(g, x, y, w, h, o = {}) {
  const tipo = o.tipo || 'movil', b = tipo === 'movil' ? w * 0.07 : w * 0.035, ink = tono('tinta');
  const x0 = x - w / 2, y0 = y - h / 2;
  const cr = { x: x0 + b, y: y0 + b * (tipo === 'movil' ? 2.2 : 1), w: w - 2 * b, h: h - b * (tipo === 'movil' ? 4.2 : 2) };
  conBarrido(g, o.u, x0 - 10, y0 - 10, w + 20, h + (tipo === 'monitor' ? h * 0.32 : 0) + 20, (g) => {
    g.fillStyle = ink; g.beginPath(); g.roundRect(x0, y0, w, h, tipo === 'movil' ? w * 0.12 : 4); g.fill();
    if (tipo === 'monitor') { bloque(g, x - w * 0.05, y0 + h, w * 0.1, h * 0.2, { color: 'tinta' }); bloque(g, x - w * 0.22, y0 + h * 1.2, w * 0.44, b * 1.2, { color: 'tinta' }); }
    if (tipo === 'movil') bloque(g, x - w * 0.12, y0 + h - b * 1.3, w * 0.24, b * 0.4, { color: 'gris3' });
    bloque(g, cr.x, cr.y, cr.w, cr.h, { color: 'hoja' });
    if (tipo === 'ventana') { bloque(g, cr.x, cr.y, cr.w, Math.max(40, cr.h * 0.09), { color: 'tinta' }); for (let i = 0; i < 3; i++) bloque(g, cr.x + 18 + i * 30, cr.y + 14, 16, 16, { color: i === 0 ? 'senal' : 'gris3' }); }
    g.save(); g.beginPath(); g.rect(cr.x, cr.y, cr.w, cr.h); g.clip();
    const top = cr.y + (tipo === 'ventana' ? Math.max(40, cr.h * 0.09) : 0) + cr.w * 0.08, k = o.k ?? 1, px = cr.x + cr.w * 0.08, an = cr.w * 0.84;
    const c = o.contenido || 'texto';
    if (typeof o.dibuja === 'function') o.dibuja(g, cr.x, cr.y, cr.w, cr.h);
    else if (c === 'texto') {
      const n = 7, alto = (cr.h - (top - cr.y) - cr.w * 0.08) / n;
      bloque(g, px, top, an * 0.62 * limita(k * n), alto * 0.5, { color: 'tinta' });
      for (let i = 1; i < n; i++) bloque(g, px, top + i * alto, an * (i % 3 === 2 ? 0.7 : 0.96) * limita(k * n - i), alto * 0.22, { color: i === o.marca ? 'senal' : 'gris2' });
    } else if (c === 'lista') {
      const filas = o.lineas || ['', '', '', ''], alto = Math.min(cr.w * 0.34, (cr.h - (top - cr.y)) / (filas.length + 0.5));
      filas.forEach((t, i) => {
        const ki = limita(k * filas.length - i); if (ki <= 0) return;
        const yy = top + i * alto;
        bloque(g, px, yy, alto * 0.5, alto * 0.5, { color: i === o.marca ? 'senal' : 'tinta', u: ki });
        if (t) palabra(g, t, px + alto * 0.72, yy + alto * 0.44, { letra: 'rotulo', tam: alto * 0.42, u: ki, color: i === o.marca ? 'senal' : 'tinta' });
        else bloque(g, px + alto * 0.72, yy + alto * 0.14, (an - alto * 0.72) * 0.8 * ki, alto * 0.22, { color: 'gris2' });
      });
    } else if (c === 'barras') {
      const vals = o.valores || [0.35, 0.55, 0.45, 0.8], n = vals.length, base = cr.y + cr.h - cr.w * 0.1, alto = base - top, m = an / n;
      vals.forEach((v, i) => { const h2 = alto * v * exacta(limita(k * n - i)); bloque(g, px + i * m + m * 0.12, base - h2, m * 0.76, h2, { color: i === (o.marca ?? n - 1) ? 'senal' : 'tinta' }); });
    } else if (c === 'codigo') {
      const ls = o.lineas || ['> _'], tam = Math.min(44, cr.w / 17);
      ls.forEach((t, i) => { const ki = limita(k * ls.length - i); if (ki <= 0) return; const n = Math.ceil(t.length * ki); palabra(g, t.slice(0, n), px, top + tam * 1.1 + i * tam * 1.7, { letra: 'mono', tam, color: i === o.marca ? 'senal' : 'tinta' }); });
    }
    g.restore();
  });
  return cr;
}

/** El puntero del ratón: una flecha maciza en tinta con borde de papel. (x, y) es la punta. o: { tam (80), pulsa (0
 *  a 1: se encoge un momento al hacer clic), color }. */
export function puntero(g, x, y, o = {}) {
  const t = (o.tam || 80) * (1 - 0.15 * (o.pulsa || 0)), pts = [[0, 0], [0, 1], [0.27, 0.76], [0.45, 1.1], [0.6, 1.03], [0.43, 0.7], [0.75, 0.7]].map(([a, b]) => [x + a * t * 0.82, y + b * t]);
  g.save(); g.lineJoin = 'miter'; g.strokeStyle = tono('papel'); g.lineWidth = t * 0.08; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.stroke(); g.restore();
  triangulo(g, pts, { color: o.color || 'tinta' });
}

/** Una caja de cartón de frente: el cuerpo en tinta (o color), la cinta en papel y una etiqueta. (x, y): el centro de
 *  la base. o: { color, u, etiqueta (texto corto), abierta (0 a 1: las solapas se levantan) }. */
export function caja(g, x, y, lado, o = {}) {
  const h = lado * 0.82, x0 = x - lado / 2, y0 = y - h;
  conBarrido(g, o.u, x0 - lado * 0.4, y0 - lado * 0.6, lado * 1.8, h + lado * 0.62, (g) => {
    bloque(g, x0, y0, lado, h, { color: o.color || 'tinta' });
    bloque(g, x0, y0 + h * 0.16, lado, LOOK.filete + 2, { color: 'papel' });
    bloque(g, x - lado * 0.07, y0, lado * 0.14, h * 0.5, { color: 'papel' });
    bloque(g, x0 + lado * 0.1, y0 + h * 0.62, lado * 0.34, h * 0.22, { color: 'hoja' });
    if (o.etiqueta) palabra(g, o.etiqueta, x0 + lado * 0.13, y0 + h * 0.78, { letra: 'mono', tam: lado * 0.06, color: 'tinta' });
    const a = (o.abierta || 0) * 1.1;
    if (a > 0) for (const s of [-1, 1]) { g.save(); g.translate(x + s * lado / 2, y0); g.rotate(s * a); bloque(g, s > 0 ? -lado * 0.5 : 0, -LOOK.filete * 3, lado * 0.5, LOOK.filete * 3, { color: o.color || 'tinta' }); g.restore(); }
  });
}

/** Una casa: un pentágono macizo con la puerta y una ventana caladas. (x, y): el centro del suelo.
 *  o: { color (la puerta: 'senal' si es «tu casa»), luz (true: la ventana en señal), u }. */
export function casa(g, x, y, ancho, o = {}) {
  const h = ancho * 0.66, t = ancho * 0.48, x0 = x - ancho / 2;
  conBarrido(g, o.u, x0 - 4, y - h - t - 4, ancho + 8, h + t + 8, (g) => {
    triangulo(g, [[x0, y - h], [x, y - h - t], [x0 + ancho, y - h], [x0 + ancho, y], [x0, y]], { color: 'tinta' });
    bloque(g, x + ancho * 0.08, y - h * 0.58, ancho * 0.22, h * 0.58, { color: o.color || 'papel' });
    bloque(g, x0 + ancho * 0.16, y - h * 0.68, ancho * 0.2, ancho * 0.2, { color: o.luz ? 'senal' : 'papel' });
  });
}

/** Un documento: una hoja blanca con borde de tinta, la esquina doblada y renglones que se escriben (k).
 *  (x, y): el centro. o: { k, titulo (una palabra en rótulo arriba), marca (el renglón en señal), sello, u }. */
export function documento(g, x, y, w, h, o = {}) {
  const x0 = x - w / 2, y0 = y - h / 2, d = w * 0.2, gr = Math.max(6, w * 0.022), k = o.k ?? 1;
  conBarrido(g, o.u, x0 - 10, y0 - 10, w + 20, h + 20, (g) => {
    g.fillStyle = tono('tinta'); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + w - d, y0); g.lineTo(x0 + w, y0 + d); g.lineTo(x0 + w, y0 + h); g.lineTo(x0, y0 + h); g.closePath(); g.fill();
    g.fillStyle = tono('hoja'); g.beginPath(); g.moveTo(x0 + gr, y0 + gr); g.lineTo(x0 + w - d, y0 + gr); g.lineTo(x0 + w - gr, y0 + d); g.lineTo(x0 + w - gr, y0 + h - gr); g.lineTo(x0 + gr, y0 + h - gr); g.closePath(); g.fill();
    triangulo(g, [[x0 + w - d, y0], [x0 + w - d, y0 + d], [x0 + w, y0 + d]], { color: 'tinta' });
    let yy = y0 + h * 0.14;
    if (o.titulo) { palabra(g, o.titulo, x0 + w * 0.1, yy + w * 0.08, { letra: 'rotulo', tam: w * 0.1, u: limita(k * 3) }); yy += w * 0.16; }
    const n = 8, paso = (y0 + h * 0.88 - yy) / n;
    for (let i = 0; i < n; i++) bloque(g, x0 + w * 0.1, yy + i * paso, w * (i % 4 === 3 ? 0.46 : 0.74) * limita(k * n - i), paso * 0.3, { color: i === o.marca ? 'senal' : 'gris2' });
    if (o.sello) { circulo(g, x0 + w * 0.74, y0 + h * 0.8, w * 0.12, { color: 'senal', u: limita(o.sello) }); }
  });
}

/** Una moneda de frente: disco en tinta (o señal), aro de papel y el signo en letra grande. (x, y): el centro.
 *  o: { signo ('€'), color, u }. */
export function moneda(g, x, y, r, o = {}) {
  conBarrido(g, o.u, x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4, (g) => {
    circulo(g, x, y, r, { color: o.color || 'tinta' });
    circulo(g, x, y, r * 0.8, { aro: Math.max(3, r * 0.05), color: 'papel' });
    palabra(g, o.signo || '€', x, y + r * 0.42, { tam: r * 1.15, color: 'papel', alinea: 'center' });
  });
}

/** Un reloj: aro grueso, doce marcas, dos agujas; la porción de tiempo que pasa en señal. (x, y): el centro.
 *  o: { avance (0 a 1 de la vuelta: la aguja larga y la porción), desde (0 a 1: dónde empieza la porción), horas
 *  (la aguja corta, de 0 a 12), u }. */
export function reloj(g, x, y, r, o = {}) {
  const av = o.avance ?? 0.25, de = o.desde ?? 0, gr = r * 0.12;
  conBarrido(g, o.u, x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8, (g) => {
    circulo(g, x, y, r - gr / 2, { color: 'hoja' });
    if (av > 0) { g.fillStyle = tono('senal'); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 0.8, -Math.PI / 2 + de * 2 * Math.PI, -Math.PI / 2 + (de + av) * 2 * Math.PI); g.closePath(); g.fill(); }
    circulo(g, x, y, r - gr / 2, { aro: gr, color: 'tinta' });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, l = i % 3 ? r * 0.08 : r * 0.16; g.save(); g.translate(x, y); g.rotate(a); bloque(g, -r * 0.022, -r + gr * 1.1, r * 0.044, l, { color: 'tinta' }); g.restore(); }
    const aguja = (a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); bloque(g, -w / 2, -l, w, l + w, { color: 'tinta' }); g.restore(); };
    aguja(((o.horas ?? 3) / 12) * Math.PI * 2, r * 0.48, r * 0.075);
    aguja((de + av) * Math.PI * 2, r * 0.7, r * 0.045);
    circulo(g, x, y, r * 0.07, { color: 'tinta' });
  });
}

/** Un vehículo de reparto de perfil: caja de carga, cabina con su ventana calada y dos ruedas que giran (giro, en
 *  vueltas). (x, y): el centro del suelo. o: { color (la caja de carga), giro, mira (1: va a la derecha), u }. */
export function vehiculo(g, x, y, largo, o = {}) {
  const m = o.mira ?? 1, h = largo * 0.42, r = largo * 0.085, x0 = x - largo / 2;
  const X = (a) => (m > 0 ? x0 + a : x0 + largo - a);
  conBarrido(g, o.u, x0 - 4, y - h - 4, largo + 8, h + 8, (g) => {
    const carga = largo * 0.66;
    bloque(g, Math.min(X(0), X(carga)), y - h, carga, h - r * 0.9, { color: o.color || 'tinta' });
    const cab0 = Math.min(X(carga + 10), X(largo)), cabW = largo - carga - 10;
    bloque(g, cab0, y - h * 0.7, cabW, h * 0.7 - r * 0.9, { color: 'tinta' });
    bloque(g, m > 0 ? cab0 + cabW * 0.2 : cab0 + cabW * 0.1, y - h * 0.62, cabW * 0.7, h * 0.24, { color: 'papel' });
    for (const a of [largo * 0.2, largo * 0.8]) {
      const cx = X(a), cy = y - r;
      circulo(g, cx, cy, r, { color: 'tinta' }); circulo(g, cx, cy, r * 0.42, { color: 'papel' });
      g.save(); g.translate(cx, cy); g.rotate((o.giro || 0) * Math.PI * 2 * m); bloque(g, -r * 0.42, -r * 0.08, r * 0.84, r * 0.16, { color: 'tinta' }); g.restore();
    }
  });
}

/** Una bombilla: globo, cuello y rosca; encendida, el globo va en señal y salen rayos cortos. (x, y): el centro del
 *  globo. o: { encendida (0 a 1), u }. */
export function bombilla(g, x, y, r, o = {}) {
  const e = limita(o.encendida ?? 0);
  conBarrido(g, o.u, x - r * 1.9, y - r * 1.9, r * 3.8, r * 3.6, (g) => {
    circulo(g, x, y, r, { color: e > 0.5 ? 'senal' : 'tinta' });
    bloque(g, x - r * 0.46, y + r * 0.7, r * 0.92, r * 0.5, { color: e > 0.5 ? 'senal' : 'tinta' });
    for (let i = 0; i < 3; i++) bloque(g, x - r * 0.46, y + r * (1.28 + i * 0.2), r * 0.92, r * 0.12, { color: 'tinta' });
    if (e > 0) for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.48; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); bloque(g, -r * 0.05, -r * 1.75, r * 0.1, r * 0.42 * exacta(e), { color: 'senal' }); g.restore(); }
  });
}

/** Una mesa de perfil: tablero y dos patas en barras del mismo grosor. (x, y): el centro del suelo. o: { alto, u }. */
export function mesa(g, x, y, ancho, o = {}) {
  const h = o.alto ?? ancho * 0.5, gr = ancho * 0.05;
  conBarrido(g, o.u, x - ancho / 2 - 4, y - h - 4, ancho + 8, h + 8, (g) => {
    bloque(g, x - ancho / 2, y - h, ancho, gr * 1.3, { color: 'tinta' });
    bloque(g, x - ancho / 2 + gr, y - h, gr, h, { color: 'tinta' });
    bloque(g, x + ancho / 2 - 2 * gr, y - h, gr, h, { color: 'tinta' });
  });
}
/** Una silla de perfil (respaldo hacia el lado contrario de mira). (x, y): el centro del suelo bajo el asiento.
 *  o: { mira (1: la persona mira a la derecha), alto (del asiento), color, u }. */
export function silla(g, x, y, ancho, o = {}) {
  const m = o.mira ?? 1, h = o.alto ?? ancho * 0.9, gr = ancho * 0.14, c = o.color || 'tinta';
  conBarrido(g, o.u, x - ancho, y - h * 2.1, ancho * 2, h * 2.1 + 4, (g) => {
    bloque(g, x - ancho / 2, y - h, ancho, gr, { color: c });
    bloque(g, x - ancho / 2, y - h, gr, h, { color: c });
    bloque(g, x + ancho / 2 - gr, y - h, gr, h, { color: c });
    bloque(g, m > 0 ? x - ancho / 2 : x + ancho / 2 - gr, y - h * 2, gr, h, { color: c });
  });
}
