// lamina.js: lo que tiene la hoja como documento: el marco, el número de figura (que se tacha y se reescribe para
// pasar de una idea a la siguiente), el cajetín con sus campos, la columna de notas, una tabla (lista de piezas o de
// datos) y el sello de goma, que es lo único de otro color (LOOK.acento) y sale una vez por vídeo como mucho.
//
//   marco(g, x, y, w, h, o)           el recuadro doble de la lámina, con marcas de centrado
//   figura(g, x, y, n, titulo, o)     «FIG. 2» con su subrayado y «VISTA EN ALZADO» debajo; o.antes tacha el número viejo
//   cajetin(g, x, y, w, campos, o)    el cajetín: filas de { etiqueta, valor, ancho (fracción) }
//   notas(g, x, y, w, lineas, o)      «NOTAS» y líneas numeradas que se escriben una a una
//   tabla(g, x, y, columnas, filas, o)   una tabla rayada: columnas [{ titulo, ancho }], filas [[...], ...]
//   sello(g, x, y, texto, o)          el sello de goma que cae y golpea (con K.sacude en la cámara)
//   pieDeLamina(g, o)                 la lámina completa por abajo (y 1480-1840): cajetín y escala gráfica, decorado
import { LOOK, limita, azar, rgba, curva } from './base.js';
import { P, traza } from './trazo.js';
import { rotulo, medida } from './letra.js';

const sub = (u, a, b) => limita((u - a) / (b - a));

/** El marco de la lámina: línea gruesa por dentro, fina por fuera, y las marcas de centrado en los cuatro lados. */
export function marco(g, x, y, w, h, o = {}) {
  const u = o.u ?? 1, c = { plumin: false, alfa: o.alfa ?? 0.9 };
  traza(g, P.rect(x - 14, y - 14, w + 28, h + 28), { ...c, peso: 'pelo', u: sub(u, 0, 0.6) });
  traza(g, P.rect(x, y, w, h), { ...c, peso: 'detalle', u: sub(u, 0.1, 0.8) });
  const k = sub(u, 0.7, 1);
  for (const [a, b] of [[[x + w / 2, y - 14], [x + w / 2, y + 22]], [[x + w / 2, y + h + 14], [x + w / 2, y + h - 22]], [[x - 14, y + h / 2], [x + 22, y + h / 2]], [[x + w + 14, y + h / 2], [x + w - 22, y + h / 2]]]) traza(g, P.linea(a, b), { ...c, peso: 'fina', u: k });
}

/** «FIG. n» grande con su subrayado doble y un título debajo («VISTA EN ALZADO», «DETALLE A»...).
 *  o: { tam (64), u, antes (el número que había: se escribe, se tacha y se escribe n al lado), cambio (0 a 1: el
 *  tachado y el número nuevo), borra (0 a 1: el número viejo tachado se borra y el nuevo se corre a su sitio; ponlo
 *  0,6-1 s después del cambio, o en miniatura se lee «FIG. 12»), alinea ('left' | 'center') } */
export function figura(g, x, y, n, titulo = '', o = {}) {
  const u = o.u ?? 1, tam = o.tam ?? 64, al = o.alinea || 'left';
  const base = 'FIG.', wBase = medida(base, tam).w + tam * 0.5;
  const borra = o.antes != null && (o.cambio ?? 0) >= 1 ? curva.suave(limita(o.borra ?? 0)) : 0;
  if (borra >= 1) return figura(g, x, y, n, titulo, { ...o, antes: null, cambio: 0, borra: 0 });
  const viejo = o.antes != null ? String(o.antes) : null, cambio = o.cambio ?? 0;
  const wv = viejo ? medida(viejo, tam).w : 0, wn = medida(String(n), tam).w;
  const total = wBase + (viejo ? wv + tam * 0.55 * limita(cambio * 3) : 0) + (!viejo || cambio > 0 ? wn : 0);
  const x0 = al === 'center' ? x - total / 2 : x;
  rotulo(g, base, x0, y, { tam, u: sub(u, 0, 0.45) });
  let cx = x0 + wBase;
  if (viejo) {
    g.save(); g.globalAlpha *= 1 - borra;
    rotulo(g, viejo, cx, y, { tam, u: sub(u, 0.4, 0.6) });
    if (cambio > 0) traza(g, P.linea([cx - 8, y + tam * 0.35], [cx + wv + 8, y - tam * 0.35]), { peso: 'detalle', u: sub(cambio, 0, 0.35) });
    g.restore();
    if (cambio > 0) {
      cx += (wv + tam * 0.55) * (1 - borra);
      rotulo(g, String(n), cx, y, { tam, u: sub(cambio, 0.35, 1) });
    }
  } else rotulo(g, String(n), cx, y, { tam, u: sub(u, 0.4, 0.6) });
  const yl = y + tam * 0.78, ancho = Math.max(total, medida(titulo, tam * 0.42).w);
  traza(g, P.linea([x0 - 6, yl], [x0 + ancho + 10, yl]), { peso: 'detalle', u: sub(u, 0.5, 0.75), plumin: false });
  // el título de la figura, nunca diminuto: 26 de mayúscula como mínimo (se lee en el móvil)
  const tt = Math.max(26, tam * 0.5);
  if (titulo) rotulo(g, titulo, x0, yl + tt * 1.1, { tam: tt, u: sub(u, 0.65, 1), espacio: 1.6 });
}

/** El cajetín: filas de campos con su valor grande y, solo si la fila es alta (110 px o más), su etiqueta arriba a la
 *  izquierda, a 24 de mayúscula. Nada de rótulos de 13 px: en el móvil eran manchas (ver GUIA, «lo que ya ha fallado»).
 *  campos: [[{ etiqueta, valor, ancho }], ...] (cada fila, sus celdas; ancho en fracción de w). o: { alto (fila, 74), u } */
export function cajetin(g, x, y, w, filas, o = {}) {
  const u = o.u ?? 1, alto = o.alto ?? 74, H = filas.length * alto;
  traza(g, P.rect(x, y, w, H), { peso: 'detalle', u: sub(u, 0, 0.3), plumin: false });
  filas.forEach((fila, i) => {
    const yy = y + i * alto, k = sub(u, 0.2 + (i / filas.length) * 0.6, 0.35 + ((i + 1) / filas.length) * 0.6);
    if (i) traza(g, P.linea([x, yy], [x + w, yy]), { peso: 'fina', u: k, plumin: false });
    let xx = x;
    fila.forEach((c, j) => {
      const cw = (c.ancho ?? 1 / fila.length) * w;
      if (j) traza(g, P.linea([xx, yy], [xx, yy + alto]), { peso: 'fina', u: k, plumin: false });
      const conEtiqueta = c.etiqueta && alto >= 110;
      if (conEtiqueta) rotulo(g, c.etiqueta, xx + 12, yy + 24, { tam: 24, u: k, alfa: 0.85, espacio: 1.4 });
      if (c.valor != null) rotulo(g, String(c.valor), xx + 14, conEtiqueta ? yy + alto * 0.68 : yy + alto / 2, { tam: c.tam ?? Math.max(30, Math.min(40, alto * 0.42)), u: k, max: cw - 24 });
      xx += cw;
    });
  });
}

/** La columna de notas: «NOTAS» subrayado y líneas numeradas «1. ...». Cada una se escribe a su tiempo.
 *  o: { tam (26), u (0 a 1 para todas), titulo ('NOTAS') } */
export function notas(g, x, y, w, lineas, o = {}) {
  const u = o.u ?? 1, tam = o.tam ?? 26;
  rotulo(g, o.titulo ?? 'NOTAS', x, y, { tam: tam * 1.2, u: sub(u, 0, 0.15), espacio: 1.7 });
  traza(g, P.linea([x, y + tam * 0.95], [x + w, y + tam * 0.95]), { peso: 'fina', u: sub(u, 0.05, 0.2), plumin: false });
  let yy = y + tam * 2.4;
  lineas.forEach((l, i) => {
    const a = 0.18 + (i / lineas.length) * 0.82, k = sub(u, a, a + 0.82 / lineas.length);
    rotulo(g, `${i + 1}.`, x, yy, { tam, u: k });
    const r = rotulo(g, l, x + tam * 1.6, yy, { tam, u: k, max: w - tam * 1.6 });
    yy += r.h + tam * 1.1;
  });
}

/** Una tabla rayada (lista de piezas, de datos, de pasos): cabecera y filas que se escriben de arriba abajo.
 *  columnas: [{ titulo, ancho (px), alinea }]; filas: [[celda, ...], ...]. o: { alto (fila, 46), tam (22), u, marca
 *  (índice de la fila que se resalta con un velo blanco) } */
export function tabla(g, x, y, columnas, filas, o = {}) {
  const u = o.u ?? 1, alto = o.alto ?? 46, tam = o.tam ?? 22, W = columnas.reduce((s, c) => s + c.ancho, 0), H = (filas.length + 1) * alto;
  traza(g, P.rect(x, y, W, H), { peso: 'detalle', u: sub(u, 0, 0.25), plumin: false });
  let xx = x;
  columnas.forEach((c, j) => {
    if (j) traza(g, P.linea([xx, y], [xx, y + H]), { peso: 'pelo', u: sub(u, 0.1, 0.3), plumin: false });
    rotulo(g, c.titulo, c.alinea === 'right' ? xx + c.ancho - 10 : xx + 10, y + alto / 2, { tam: tam * 0.72, alinea: c.alinea === 'right' ? 'right' : 'left', u: sub(u, 0.15, 0.3), espacio: 1.6, alfa: 0.85 });
    xx += c.ancho;
  });
  filas.forEach((f, i) => {
    const yy = y + (i + 1) * alto, a = 0.3 + (i / filas.length) * 0.7, k = sub(u, a, a + 0.7 / filas.length);
    traza(g, P.linea([x, yy], [x + W, yy]), { peso: i ? 'pelo' : 'fina', u: k, plumin: false });
    if (o.marca === i && k >= 1) { g.save(); g.fillStyle = LOOK.tinte; g.fillRect(x, yy, W, alto); g.restore(); }
    let cx = x;
    f.forEach((celda, j) => {
      const c = columnas[j];
      rotulo(g, String(celda), c.alinea === 'right' ? cx + c.ancho - 10 : cx + 10, yy + alto / 2, { tam, alinea: c.alinea === 'right' ? 'right' : 'left', u: k, max: c.ancho - 16 });
      cx += c.ancho;
    });
  });
}

/** El sello de goma: el único color que no es azul, una vez por vídeo, para el veredicto («APROBADO», «REVISAR»).
 *  Cae desde un poco más grande, golpea en t0 y se queda con la tinta irregular de la goma.
 *  o: { t, t0 (cuándo golpea), giro (-0.12 rad), tam (60), color (LOOK.acento), sub (texto pequeño debajo) } */
export function sello(g, x, y, texto, o = {}) {
  const t = o.t ?? 1, t0 = o.t0 ?? 0;
  if (t < t0 - 0.12) return;
  const k = limita((t - (t0 - 0.12)) / 0.12), esc = t < t0 ? 1.35 - 0.35 * curva.entra(k) : 1, a = t < t0 ? 0.25 * k : 0.92;
  const tam = o.tam ?? 60, m = medida(texto, tam), w = m.w + tam * 1.1, h = tam * (o.sub ? 2.5 : 1.9), color = o.color || LOOK.acento;
  g.save(); g.translate(x, y); g.rotate(o.giro ?? -0.12); g.scale(esc, esc);
  const capa = document.createElement('canvas'), pad = 30;
  capa.width = Math.ceil(w + pad * 2); capa.height = Math.ceil(h + pad * 2);
  const c = capa.getContext('2d');
  c.translate(pad + w / 2, pad + h / 2);
  c.strokeStyle = color; c.lineJoin = 'round';
  c.lineWidth = tam * 0.11; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, tam * 0.18); c.stroke();
  c.lineWidth = tam * 0.04; c.beginPath(); c.roundRect(-w / 2 + tam * 0.16, -h / 2 + tam * 0.16, w - tam * 0.32, h - tam * 0.32, tam * 0.1); c.stroke();
  rotulo(c, texto, 0, o.sub ? -tam * 0.32 : 0, { tam, alinea: 'center', color, peso: tam * 0.16, sangrado: 0, plumin: false });
  if (o.sub) rotulo(c, o.sub, 0, tam * 0.62, { tam: tam * 0.36, alinea: 'center', color, peso: tam * 0.06, sangrado: 0, plumin: false, espacio: 1.8 });
  // la goma no carga tinta igual en todas partes: se borran motas con semilla
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out';
  const r = azar(Math.round(x * 7 + y));
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(0,0,0,${0.35 + r() * 0.65})`; c.beginPath(); c.arc(r() * capa.width, r() * capa.height, 0.6 + r() * r() * 4.5, 0, Math.PI * 2); c.fill(); }
  for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(0,0,0,0.35)'; const yy = r() * capa.height; c.fillRect(0, yy, capa.width, 1 + r() * 3); }
  g.globalAlpha *= a; g.globalCompositeOperation = 'source-over';
  g.shadowColor = rgba(color, 0.35); g.shadowBlur = 6;
  g.drawImage(capa, -capa.width / 2, -capa.height / 2);
  g.restore();
}

/** El pie de la lámina: el cajetín y la escala gráfica en la franja de abajo (y 1480 a 1840 de la hoja), la que tapa
 *  Instagram. Es decorado: no dice nada que haga falta leer, pero hace que la hoja se vea entera y no a medio usar.
 *  Una sola fila con lo que se lee de verdad: el título de lo dibujado y el número de plano, a 34 de mayúscula. Sin
 *  etiquetas pequeñas («TÍTULO», «ESCALA», «REV.») ni números diminutos en la escala gráfica.
 *  Va dentro de conCamara, lo último antes del acabado. o: { u, titulo (lo dibujado, en pocas palabras), plano ('A-01'),
 *  x (90), y (1500), w (900) } (hoja, escala y unidad se aceptan y no se dibujan) */
export function pieDeLamina(g, o = {}) {
  const u = o.u ?? 1, x = o.x ?? 90, y = o.y ?? 1500, w = o.w ?? 900, alto = 84;
  if (u <= 0) return;
  cajetin(g, x, y, w, [
    [{ valor: o.titulo ?? '', ancho: 0.66, tam: 34 }, { valor: o.plano ?? 'A-01', ancho: 0.34, tam: 34 }],
  ], { u: sub(u, 0, 0.8), alto });
  const yE = y + alto + 40, n = 4, L = 380, h = 14, k = sub(u, 0.5, 1);
  for (let i = 0; i < n; i++) {
    const r = P.rect(x + i * (L / n), yE, L / n, h);
    traza(g, r, { peso: 'fina', u: k, plumin: false });
    if (i % 2 === 0 && k >= 1) { g.save(); g.globalAlpha *= 0.8; g.fillStyle = LOOK.tinta; g.fillRect(x + i * (L / n), yE, L / n, h); g.restore(); }
  }
}
