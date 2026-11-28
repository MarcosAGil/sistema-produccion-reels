// pantallas.js: pantallas e interfaz en riso (software, apps, webs, mensajes, cualquier cosa que pase en una pantalla).
// Una pantalla impresa no brilla: es una placa de tinta con su interfaz calada en papel y en tintas planas. Se llama
// DENTRO de una capa (impreso(TRAMA.mundo, ...)); para interfaz grande y nítida, mejor una capa de TRAMA.fina.
//
//   movil(x, y, alto, { pantalla(x0, y0, w, h), carcasa, fondo })      (x, y): centro
//   portatil(x, y, ancho, { pantalla(x0, y0, w, h), carcasa, fondo })  (x, y): el centro del borde de delante
//   ventana(x0, y0, w, h, { titulo, barra, fondo })                    una ventana de app con sus tres puntos; devuelve
//                                                                      la zona de dentro [x0, y0, w, h]
//   filas(x0, y0, w, n, { alto, hueco, tonos, u })                      líneas de texto falso que se escriben (u de 0 a 1)
//   boton(x, y, w, h, texto, { tono, pulsa })                          pulsa: de 0 a 1 (se hunde y se calma)
//   cursor(x, y, tam, { clic })                                        la flecha del ratón (clic: 0 a 1, un aro que sale)
//   burbuja(x, y, w, h, texto, { lado, tono, tam })                    un mensaje de chat; lado -1 izquierda, 1 derecha
//   icono(x, y, r, tipo, tono, { fondo })                              'check', 'cruz', 'corazon', 'estrella', 'mas',
//                                                                      'alerta', 'campana', 'lupa', 'carpeta': el signo
//                                                                      va calado en papel sobre un círculo del tono; con
//                                                                      fondo: false, el signo suelto en su tono
//   carga(x0, y0, w, h, u, tono)                                       una barra de progreso que se llena
//   codigo(x0, y0, lineas, { tam, u, tonos })                          líneas de terminal en letra de imprenta mono
//   terminal(x0, y0, w, h, { lineas, u, prompt, cursor, lt, titulo })  la ventana oscura de un terminal: prompt verde,
//                                                                      la orden que se escribe (u) y el cursor que parpadea
//   tecla(x, y, tam, { letra, forma, hunde, tono })                    una tecla en 2,5D: forma 'cuadrada', 'ancha',
//                                                                      'espacio' o 'intro' (la L); hunde de 0 a 1
//   teclado(x, y, ancho, { pulsa, hunde, tono })                       un teclado entero (filas de teclas, intro en L);
//                                                                      pulsa: 'intro', 'espacio' o una letra
import { TAU, clamp, arcoPts, elipsePts } from './base.js';
import { TONO, oscurece, aclara, relleno, trazo, aro, circ, elip, poli, rect, rred, aMano, cajaPts, letras, anchoLetras, LETRA, LETRA_MONO } from './imprenta.js';

export function movil(x, y, alto, o = {}) {
  const w = alto * 0.5, k = o.clave ?? 'movil', x0 = x - w / 2, y0 = y - alto / 2, m = alto * 0.035;
  relleno(aMano(cajaPts(x0 + 14, y0 + 16, w, alto), k + 's', 1), { turquesa: 0.35, rosa: 0.3 });   // la sombra de imprenta, plana
  relleno(rred(x0, y0, w, alto, alto * 0.07), o.carcasa ?? TONO.oscuro);
  relleno(rred(x0 + m, y0 + m, w - 2 * m, alto - 2 * m, alto * 0.045), o.fondo ?? {});
  if (o.pantalla) o.pantalla(x0 + m, y0 + m + alto * 0.04, w - 2 * m, alto - 2 * m - alto * 0.06);
  relleno(rred(x - w * 0.16, y0 + m + 8, w * 0.32, alto * 0.026, 10), o.carcasa ?? TONO.oscuro);   // la isla de la cámara
  trazo([[x0 + w * 0.12, y0 + alto * 0.12], [x0 + w * 0.12, y0 + alto * 0.3]], {}, { w: 7, taper: 0.4, knock: true, key: k + 'b', amt: 0.4 });
  return [x0 + m, y0 + m + alto * 0.04, w - 2 * m, alto - 2 * m - alto * 0.06];
}
export function portatil(x, y, ancho, o = {}) {
  const k = o.clave ?? 'port', h = ancho * 0.62, x0 = x - ancho / 2, y0 = y - h - ancho * 0.04, m = ancho * 0.035;
  relleno(aMano(cajaPts(x0, y0, ancho, h), k + 't', 1.1), o.carcasa ?? TONO.oscuro);
  relleno(rect(x0 + m, y0 + m, ancho - 2 * m, h - 2 * m), o.fondo ?? {});
  if (o.pantalla) o.pantalla(x0 + m, y0 + m, ancho - 2 * m, h - 2 * m);
  relleno(aMano([[x0 - ancho * 0.08, y - ancho * 0.04], [x0 + ancho * 1.08, y - ancho * 0.04], [x0 + ancho * 1.02, y + ancho * 0.03], [x0 - ancho * 0.02, y + ancho * 0.03]], k + 'b', 1), o.base ?? TONO.gris);
  relleno(rred(x - ancho * 0.1, y - ancho * 0.035, ancho * 0.2, ancho * 0.02, 6), oscurece(o.base ?? TONO.gris, 0.25));
  return [x0 + m, y0 + m, ancho - 2 * m, h - 2 * m];
}
export function ventana(x0, y0, w, h, o = {}) {
  const k = o.clave ?? 'ven' + Math.round(x0), bh = Math.max(44, h * 0.09);
  relleno(aMano(cajaPts(x0 + 16, y0 + 18, w, h), k + 's', 1.2), { turquesa: 0.35, rosa: 0.3 });
  relleno(aMano(cajaPts(x0, y0, w, h), k, 1.2), o.fondo ?? {});
  relleno(aMano(cajaPts(x0, y0, w, bh), k + 'b', 1), o.barra ?? TONO.turquesa);
  [TONO.rosa, TONO.amarillo, TONO.verde].forEach((t, i) => relleno(circ(x0 + 30 + i * 32, y0 + bh / 2, 10), t));
  if (o.titulo) letras(o.titulo, x0 + w / 2, y0 + bh * 0.68, bh * 0.5, {}, { align: 'center', key: k + 't' });
  trazo(cajaPts(x0, y0, w, h), TONO.oscuro, { closed: true, w: 5, rough: 0.35, amt: 1, key: k + 'r' });
  return [x0 + 24, y0 + bh + 24, w - 48, h - bh - 48];
}
export function filas(x0, y0, w, n, o = {}) {
  const alto = o.alto ?? 22, hueco = o.hueco ?? alto * 1.9, tonos = o.tonos ?? [TONO.gris], u = o.u ?? 1, k = o.clave ?? 'fil' + Math.round(x0 + y0);
  for (let i = 0; i < n; i++) {
    const ui = clamp(u * n - i); if (ui <= 0) break;
    const largo = w * (i === n - 1 ? 0.55 : 0.72 + 0.28 * ((i * 7919) % 10) / 10) * ui;
    relleno(aMano(cajaPts(x0, y0 + i * hueco, largo, alto), k + i, 0.6), tonos[i % tonos.length]);
  }
}
export function boton(x, y, w, h, texto, o = {}) {
  const k = o.clave ?? 'bot' + texto, p = o.pulsa ?? 0, hunde = Math.sin(clamp(p) * Math.PI) * h * 0.12, t = o.tono ?? TONO.rosa;
  relleno(rred(x - w / 2 + 10, y - h / 2 + 12, w, h, h / 2), oscurece(t, 0.35));
  relleno(rred(x - w / 2 + hunde * 0.8, y - h / 2 + hunde, w, h, h / 2), t);
  if (texto) letras(texto, x + hunde * 0.8, y + h * 0.17 + hunde, h * 0.46, o.letras ?? {}, { align: 'center', key: k });
}
export function cursor(x, y, tam = 70, o = {}) {
  const P = [[0, 0], [0, 1], [0.27, 0.76], [0.45, 1.12], [0.6, 1.04], [0.43, 0.7], [0.76, 0.7]].map(([u, v]) => [x + u * tam, y + v * tam]);
  relleno(aMano(P.map(([a, b]) => [a + 7, b + 8]), 'curs', 0.4), { turquesa: 0.35, rosa: 0.3 });
  relleno(poli(P), TONO.oscuro);
  trazo(P, {}, { closed: true, w: tam * 0.07, amt: 0.3, key: 'cursb', knock: true });
  if (o.clic != null && o.clic > 0 && o.clic < 1) aro(x, y, tam * (0.3 + o.clic * 0.9), 'clic', { tones: TONO.rosa, w: 6, double: false });
}
export function burbuja(x, y, w, h, texto, o = {}) {
  const k = o.clave ?? 'bur' + Math.round(x + y), lado = o.lado ?? -1, t = o.tono ?? (lado < 0 ? TONO.melocoton : TONO.turquesa), x0 = x - w / 2, y0 = y - h / 2;
  const P = [...cajaPts(x0, y0, w, h)];
  relleno(aMano(P, k, 1), t);
  const cx = lado < 0 ? x0 + 40 : x0 + w - 40;
  relleno(aMano([[cx - 22, y0 + h - 2], [cx + 22, y0 + h - 2], [cx - lado * 34, y0 + h + 34]], k + 'p', 0.6), t);
  if (texto) letras(texto, x0 + 28, y0 + h * 0.5 + (o.tam ?? h * 0.36) * 0.36, o.tam ?? h * 0.36, lado < 0 ? TONO.oscuro : {}, { key: k + 't', frac: o.frac });
}
export function icono(x, y, r, tipo = 'check', tono = TONO.verde, o = {}) {
  const k = o.clave ?? 'ico' + tipo + Math.round(x);
  if (o.fondo !== false) { relleno(aMano(elipsePts(x, y, r, r, 0, 28), k + 'f', 0.8), tono); aro(x, y, r, k + 'a', { tones: oscurece(tono, 0.35), w: Math.max(4, r * 0.08), double: false, amt: 1 }); }
  const fg = o.fondo === false ? tono : {}, w = r * 0.2;
  if (tipo === 'check') trazo([[x - r * 0.42, y + r * 0.02], [x - r * 0.1, y + r * 0.34], [x + r * 0.46, y - r * 0.34]], fg, { w, amt: 0.5, key: k, knock: true });
  else if (tipo === 'cruz') { trazo([[x - r * 0.38, y - r * 0.38], [x + r * 0.38, y + r * 0.38]], fg, { w, amt: 0.5, key: k, knock: true }); trazo([[x + r * 0.38, y - r * 0.38], [x - r * 0.38, y + r * 0.38]], fg, { w, amt: 0.5, key: k + '2', knock: true }); }
  else if (tipo === 'mas') { trazo([[x - r * 0.45, y], [x + r * 0.45, y]], fg, { w, amt: 0.5, key: k, knock: true }); trazo([[x, y - r * 0.45], [x, y + r * 0.45]], fg, { w, amt: 0.5, key: k + '2', knock: true }); }
  else if (tipo === 'corazon') relleno((g) => { const s = r * 0.5; g.moveTo(x, y + s); g.bezierCurveTo(x - s * 2, y - s * 0.2, x - s * 0.9, y - s * 1.6, x, y - s * 0.5); g.bezierCurveTo(x + s * 0.9, y - s * 1.6, x + s * 2, y - s * 0.2, x, y + s); }, fg);
  else if (tipo === 'estrella') { const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.3 : r * 0.68; P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } relleno(poli(P), fg); }
  else if (tipo === 'alerta') { trazo([[x, y - r * 0.5], [x, y + r * 0.12]], fg, { w, amt: 0.4, key: k, knock: true }); relleno(circ(x, y + r * 0.42, w * 0.6), fg); }
  else if (tipo === 'campana') { relleno((g) => { g.moveTo(x - r * 0.5, y + r * 0.3); g.quadraticCurveTo(x - r * 0.45, y - r * 0.6, x, y - r * 0.58); g.quadraticCurveTo(x + r * 0.45, y - r * 0.6, x + r * 0.5, y + r * 0.3); g.closePath(); }, fg); relleno(circ(x, y + r * 0.45, r * 0.12), fg); }
  else if (tipo === 'lupa') { trazo(arcoPts(x - r * 0.1, y - r * 0.1, r * 0.35, 0, TAU, 20), fg, { w: w * 0.8, amt: 0.4, key: k, knock: true }); trazo([[x + r * 0.15, y + r * 0.15], [x + r * 0.48, y + r * 0.48]], fg, { w, amt: 0.4, key: k + 'm', knock: true }); }
  else if (tipo === 'carpeta') { relleno(poli([[x - r * 0.5, y - r * 0.3], [x - r * 0.15, y - r * 0.3], [x - r * 0.05, y - r * 0.18], [x + r * 0.5, y - r * 0.18], [x + r * 0.5, y + r * 0.38], [x - r * 0.5, y + r * 0.38]]), fg); }
}
export function carga(x0, y0, w, h, u, tono = TONO.verde, o = {}) {
  const k = o.clave ?? 'carga' + Math.round(x0 + y0);
  relleno(rred(x0, y0, w, h, h / 2), o.fondo ?? aclara(TONO.gris, 0.2));
  if (u > 0.01) relleno(rred(x0, y0, Math.max(h, w * clamp(u)), h, h / 2), tono);
  trazo(cajaPts(x0, y0, w, h), TONO.oscuro, { closed: true, w: 4, rough: 0.3, amt: 0.8, key: k });
}
export function codigo(x0, y0, lineas, o = {}) {
  const tam = o.tam ?? 34, u = o.u ?? 1, tonos = o.tonos ?? [TONO.verde, {}, TONO.amarillo], total = lineas.reduce((a, l) => a + l.length, 0);
  let hecho = u * total;
  lineas.forEach((l, i) => {
    const f = clamp(hecho / Math.max(1, l.length)); hecho -= l.length;
    if (f > 0) letras(l, x0, y0 + i * tam * 1.45, tam, tonos[i % tonos.length], { letra: LETRA_MONO, frac: f, key: 'cod' + i });
  });
}

// una tecla en 2,5D: (x, y) el centro de su cara, tam el lado. forma 'cuadrada' | 'ancha' (1,8) | 'espacio' (6) | 'intro'
// (la L de dos filas, que baja hacia abajo a la izquierda). hunde de 0 a 1: se aplasta y pierde su canto.
export function tecla(x, y, tam, o = {}) {
  const k = o.clave ?? 'tecla' + Math.round(x) + Math.round(y), t = o.tono ?? { amarillo: 0.22, rosa: 0.1 }, hd = clamp(o.hunde ?? 0), canto = tam * 0.16 * (1 - hd * 0.75), fm = o.forma ?? 'cuadrada';
  const w = tam * (fm === 'ancha' ? 1.8 : fm === 'espacio' ? 6 : 1), h = tam, x0 = x - w / 2, y0 = y - h / 2 + tam * 0.1 * hd;
  const cara = fm === 'intro'
    ? [[x0 - tam * 0.45, y0], [x0 + w, y0], [x0 + w, y0 + h * 2.1], [x0, y0 + h * 2.1], [x0, y0 + h * 0.95], [x0 - tam * 0.45, y0 + h * 0.95]]
    : [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
  const abajo = cara.map(([a, b]) => [a, b + canto]);
  relleno(aMano(abajo, k + 'c', 0.6), oscurece(t, 0.35));
  relleno(aMano(cara, k, 0.6), hd > 0.3 ? oscurece(t, 0.1) : t);
  trazo(cara, oscurece(t, 0.5), { closed: true, w: Math.max(2.5, tam * 0.035), amt: 0.5, rough: 0.3, key: k + 'b' });
  trazo([[x0 + tam * 0.14, y0 + tam * 0.16], [x0 + Math.min(w, tam) * 0.55, y0 + tam * 0.16]], {}, { w: Math.max(3, tam * 0.05), taper: 0.4, knock: true, amt: 0.3, key: k + 'br' });
  if (o.letra) letras(o.letra, x0 + (fm === 'intro' ? w / 2 : w / 2), y0 + (fm === 'intro' ? h * 1.25 : h * 0.68), tam * (o.letra.length > 1 ? 0.34 : 0.5), o.tonoLetra ?? TONO.oscuro, { align: 'center', key: k + 'l', letra: o.letra.length > 2 ? LETRA : LETRA_MONO });
}
// un teclado entero visto de frente y algo desde arriba: (x, y) el centro de su borde de delante, ancho. o.pulsa: la
// tecla que se pulsa ('intro', 'espacio' o una letra de la fila de arriba: q w e r t y u i o p) y o.hunde (0 a 1)
export function teclado(x, y, ancho, o = {}) {
  const k = o.clave ?? 'teclado', cols = 12, paso = ancho / (cols + 0.9), tam = paso * 0.82, x0 = x - ancho / 2, alto = paso * 4.6, y0 = y - alto;
  relleno(aMano([[x0 - 14, y0 + 10], [x0 + ancho + 14, y0 + 10], [x0 + ancho + 26, y + 20], [x0 - 26, y + 20]], k + 's', 1), { turquesa: 0.35, rosa: 0.3 });
  relleno(aMano(cajaPts(x0 - 20, y0 - 10, ancho + 40, alto + 20), k + 'f', 1), o.tono ?? TONO.gris);
  relleno(aMano(cajaPts(x0 - 20, y - 14, ancho + 40, 26), k + 'fc', 0.8), oscurece(o.tono ?? TONO.gris, 0.25));
  const filas = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'], tl = o.tonoTecla;
  filas.forEach((f, j) => {
    const yy = y0 + paso * (j + 0.6), dx = j * paso * 0.28;
    for (let i = 0; i < f.length; i++) { const l = f[i]; tecla(x0 + paso * (0.6 + i) + dx, yy, tam, { letra: o.letras === false ? '' : l, hunde: o.pulsa === l ? o.hunde : 0, tono: o.pulsa === l && (o.hunde ?? 0) > 0 ? TONO.amarillo : tl, clave: k + l }); }
  });
  tecla(x0 + paso * 11.05, y0 + paso * 1.6, tam, { forma: 'intro', hunde: o.pulsa === 'intro' ? o.hunde : 0, tono: o.pulsa === 'intro' ? (o.tonoPulsa ?? TONO.coral) : tl, letra: o.letras === false ? '' : 'intro', clave: k + 'intro' });
  tecla(x0 + paso * 5.4, y0 + paso * 4.6, tam, { forma: 'espacio', hunde: o.pulsa === 'espacio' ? o.hunde : 0, tono: tl, clave: k + 'esp' });
}
// la ventana de un terminal: placa oscura con su barra, el prompt verde y la orden en letra mono que se escribe con u
// (0 a 1). lineas: [orden, respuesta...]: la primera es la orden (lleva prompt), las demás son lo que contesta el
// programa y salen con o.respuesta (0 a 1). El cursor parpadea con o.lt (el segundo del plano). Devuelve dónde acaba
// el cursor [x, y] (para que algo salga de ahí).
export function terminal(x0, y0, w, h, o = {}) {
  const k = o.clave ?? 'term', bh = Math.max(46, h * 0.08), tam = o.tam ?? Math.min(58, w / 15), pr = o.prompt ?? '$', lineas = o.lineas ?? [''], u = clamp(o.u ?? 1);
  relleno(aMano(cajaPts(x0 + 18, y0 + 22, w, h), k + 's', 1.2), { turquesa: 0.35, rosa: 0.3 });
  relleno(aMano(cajaPts(x0, y0, w, h), k, 1.2), o.fondo ?? TONO.marino);
  relleno(aMano(cajaPts(x0, y0, w, bh), k + 'b', 1), o.barra ?? TONO.gris);
  [TONO.rosa, TONO.amarillo, TONO.verde].forEach((t, i) => relleno(circ(x0 + 30 + i * 32, y0 + bh / 2, 10), t));
  if (o.titulo) letras(o.titulo, x0 + w / 2, y0 + bh * 0.7, bh * 0.46, TONO.oscuro, { align: 'center', key: k + 't', letra: LETRA_MONO });
  const lx = x0 + tam * 0.9, ly = y0 + bh + tam * 1.6;
  letras(pr, lx, ly, tam, TONO.verde, { letra: LETRA_MONO, key: k + 'p' });
  const px = lx + anchoLetras(pr + ' ', tam, 500, LETRA_MONO), orden = lineas[0] || '', n = Math.round(orden.length * u), vis = orden.slice(0, n);
  if (vis) letras(vis, px, ly, tam, {}, { letra: LETRA_MONO, key: k + 'o' });
  let cx = px + anchoLetras(vis, tam, 500, LETRA_MONO) + 4, cy = ly;
  const r = clamp(o.respuesta ?? 0);
  lineas.slice(1).forEach((l, i) => {
    const f = clamp(r * (lineas.length - 1) - i); if (f <= 0) return;
    letras(l, lx, ly + (i + 1) * tam * 1.5, tam * 0.85, i % 2 ? TONO.amarillo : TONO.cielo, { letra: LETRA_MONO, frac: f, key: k + 'r' + i });
    if (f < 1 || i === lineas.length - 2) { cx = lx + anchoLetras(l, tam * 0.85, 500, LETRA_MONO) * f + 4; cy = ly + (i + 1) * tam * 1.5; }
  });
  if (o.cursor !== false && (u < 1 || Math.floor((o.lt ?? 0) * 2.4) % 2 === 0)) relleno(rect(cx, cy - tam * 0.82, tam * 0.55, tam * 0.98), TONO.rosa);
  trazo(cajaPts(x0, y0, w, h), TONO.oscuro, { closed: true, w: 5, rough: 0.35, amt: 1, key: k + 'r' });
  return [cx, cy];
}
void elip; void LETRA; void anchoLetras;
