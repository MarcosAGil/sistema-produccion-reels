// Las pantallas: un rectángulo que brilla con un dibujo 2D dentro (una app, un programa, un chat, una gráfica), para
// el móvil, el portátil, el monitor o una pantalla suelta. En la maqueta todo es blanco y la pantalla es lo único que
// tiene interfaz: limpia, plana, con el acento en lo que se toca. Se repinta en cada fotograma desde t.
//
//   const s = pantalla(0.6, 0.38); objeto.add(s);       ancho y alto en metros; mira a +z
//   s.pintar((g, W, H) => { cabecera(g, W, 'Pedidos'); filas(g, W, 140, [...], u); });   en update(lt)
//
// Dentro de pintar, W y H son los píxeles del lienzo de la pantalla (W = 640 por defecto). Piezas de interfaz:
//   cabecera(g, W, titulo)                        la barra de arriba
//   filas(g, W, y, [{ texto, sub, marca }], u)    una lista que entra fila a fila (marca: true = punto de acento)
//   boton(g, x, y, w, h, texto, { pulsado })      un botón; pulsado de 0 a 1 lo hunde y lo pinta de acento
//   progreso(g, x, y, w, k)                       una barra que se llena (k de 0 a 1)
//   grafica(g, x, y, w, h, valores, u, { destaca }) columnas que crecen
//   codigo(g, x, y, lineas, u, { tam })           texto de máquina que se escribe letra a letra, con su cursor
//   burbuja(g, x, y, w, texto, { mio, u })        un mensaje de chat
//   puntero(g, x, y, { clic })                    la flecha del ratón (o el dedo, con clic, un círculo que late)
//   terminal(g, W, H, lineas, { titulo, tam })    el modo terminal: fondo tinta, barra de ventana y letra mono grande.
//       lineas: [{ texto, tipo, k, hecho }]; tipo 'orden' (se escribe letra a letra con k, con su «>» y el cursor),
//       'salida' (entra con k), 'tarea' (entra con k y se marca con hecho de 0 a 1), 'barra' (se llena con k).
//       Para un terminal, pantalla(..., { fondo: '#16181b' }). Va bien en el estudio blanco: la pantalla oscura dentro
//       del mundo blanco (no hace falta el fondo noche).
import * as THREE from 'three';
import { CSS } from './materiales.js';
import { back, clamp, easeOut } from './anim.js';

export function pantalla(ancho, alto, { px = 640, fondo = '#ffffff', marco = 0 } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * alto / ancho);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  m.position.z = 0.0015; m.userData.fijo = true;
  m.lienzo = c;
  m.pintar = (fn) => {
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
    g.save(); fn(g, c.width, c.height); g.restore();
    if (marco) { g.strokeStyle = CSS.gris; g.lineWidth = marco; g.strokeRect(0, 0, c.width, c.height); }
    tex.needsUpdate = true;
  };
  m.pintar(() => {});
  return m;
}

export function redondo(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export function cabecera(g, W, titulo, { color = CSS.tinta, alto = 92, icono = true } = {}) {
  g.fillStyle = '#f5f6f8'; g.fillRect(0, 0, W, alto);
  g.fillStyle = '#e6e8ec'; g.fillRect(0, alto - 2, W, 2);
  if (icono) { g.fillStyle = CSS.acento; redondo(g, 26, alto / 2 - 20, 40, 40, 11); g.fill(); }
  g.fillStyle = color; g.font = `700 ${Math.round(alto * 0.38)}px Inter`; g.textBaseline = 'middle';
  g.fillText(titulo, icono ? 84 : 26, alto / 2 + 1);
}

export function filas(g, W, y, items, u = 1, { alto = 96, margen = 26 } = {}) {
  items.forEach((it, k) => {
    const e = easeOut(clamp(u * items.length - k)); if (e <= 0) return;
    const yy = y + k * alto + (1 - e) * 24;
    g.globalAlpha = e;
    g.fillStyle = it.marca ? '#eaf2fe' : '#ffffff'; redondo(g, margen, yy, W - margen * 2, alto - 14, 16); g.fill();
    g.strokeStyle = it.marca ? CSS.acento : '#e3e6ea'; g.lineWidth = 2; g.stroke();
    g.fillStyle = it.marca ? CSS.acento : CSS.gris; g.beginPath(); g.arc(margen + 36, yy + (alto - 14) / 2, 16, 0, Math.PI * 2); g.fill();
    g.fillStyle = CSS.tinta; g.font = '600 30px Inter'; g.textBaseline = 'alphabetic';
    g.fillText(it.texto || '', margen + 70, yy + (it.sub ? 38 : 50));
    if (it.sub) { g.fillStyle = '#7b818a'; g.font = '500 23px Inter'; g.fillText(it.sub, margen + 70, yy + 68); }
    g.globalAlpha = 1;
  });
}

export function boton(g, x, y, w, h, texto, { pulsado = 0 } = {}) {
  const p = clamp(pulsado), s = 1 - 0.06 * Math.sin(Math.PI * Math.min(1, p * 2));
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(s, s); g.translate(-(x + w / 2), -(y + h / 2));
  g.fillStyle = p > 0.5 ? CSS.acento : '#ffffff'; redondo(g, x, y, w, h, h / 2); g.fill();
  g.strokeStyle = CSS.acento; g.lineWidth = 4; g.stroke();
  g.fillStyle = p > 0.5 ? '#ffffff' : CSS.acento; g.font = `700 ${Math.round(h * 0.4)}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(texto, x + w / 2, y + h / 2 + 1);
  g.restore();
}

export function progreso(g, x, y, w, k, { alto = 22, color = CSS.acento } = {}) {
  g.fillStyle = '#e8ebef'; redondo(g, x, y, w, alto, alto / 2); g.fill();
  if (k > 0) { g.fillStyle = color; redondo(g, x, y, Math.max(alto, w * clamp(k)), alto, alto / 2); g.fill(); }
}

export function grafica(g, x, y, w, h, valores, u = 1, { destaca = -1, color = CSS.acento } = {}) {
  const n = valores.length, max = Math.max(...valores), paso = w / n, ancho = paso * 0.62;
  g.fillStyle = '#e8ebef'; g.fillRect(x, y + h, w, 3);
  valores.forEach((v, k) => {
    const e = easeOut(clamp(u * n * 0.7 - k * 0.7 + 0.3)), alto = (v / max) * h * e;
    g.fillStyle = k === destaca ? color : '#cfd5dd';
    redondo(g, x + k * paso + (paso - ancho) / 2, y + h - alto, ancho, alto, 8); g.fill();
  });
}

export function codigo(g, x, y, lineas, u = 1, { tam = 28, color = CSS.tinta, tinta2 = CSS.acento } = {}) {
  g.font = `500 ${tam}px Mono, monospace`; g.textBaseline = 'alphabetic';
  const total = lineas.reduce((a, l) => a + l.length, 0); let quedan = Math.floor(total * clamp(u)), cx = x, cy = y;
  lineas.forEach((l, k) => {
    if (quedan <= 0 && k > 0) return;
    const ver = l.slice(0, Math.max(0, quedan)); quedan -= l.length;
    const yy = y + k * tam * 1.45;
    g.fillStyle = l.startsWith('$') || l.startsWith('>') ? tinta2 : color;
    g.fillText(ver, x, yy); cx = x + g.measureText(ver).width; cy = yy;
  });
  // el cursor, que parpadea con t (u) solo si ya está todo escrito
  g.fillStyle = tinta2; g.fillRect(cx + 4, cy - tam * 0.8, tam * 0.55, tam * 0.95);
}

export function burbuja(g, x, y, w, texto, { mio = false, u = 1, tam = 28 } = {}) {
  const e = back(clamp(u), 1.8); if (u <= 0) return 0;
  g.font = `500 ${tam}px Inter`;
  // corta en líneas que quepan en w
  const pal = texto.split(' '), lin = []; let l = '';
  for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (g.measureText(prueba).width > w - 44 && l) { lin.push(l); l = p; } else l = prueba; }
  if (l) lin.push(l);
  const bw = Math.min(w, Math.max(...lin.map((s) => g.measureText(s).width)) + 44), bh = lin.length * tam * 1.3 + 30;
  const bx = mio ? x + w - bw : x;
  g.save(); g.globalAlpha = clamp(u * 3); g.translate(bx + (mio ? bw : 0), y + bh); g.scale(e, e); g.translate(-(bx + (mio ? bw : 0)), -(y + bh));
  g.fillStyle = mio ? CSS.acento : '#eef0f3'; redondo(g, bx, y, bw, bh, 24); g.fill();
  g.fillStyle = mio ? '#ffffff' : CSS.tinta; g.textBaseline = 'alphabetic';
  lin.forEach((s, k) => g.fillText(s, bx + 22, y + 15 + tam + k * tam * 1.3 - 4));
  g.restore();
  return bh;
}

export function puntero(g, x, y, { clic = 0, tam = 1 } = {}) {
  if (clic > 0 && clic < 1) { g.strokeStyle = CSS.acento; g.globalAlpha = 1 - clic; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 12 + clic * 40, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
  g.save(); g.translate(x, y); g.scale(tam, tam);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 44); g.lineTo(11, 33); g.lineTo(20, 52); g.lineTo(28, 48); g.lineTo(19, 30); g.lineTo(34, 30); g.closePath();
  g.fillStyle = CSS.tinta; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
  g.restore();
}

// el modo terminal (ver arriba): devuelve la y donde acaba la última línea
export function terminal(g, W, H, lineas, { titulo = '', tam, barra = true } = {}) {
  let T = tam ?? Math.round(W * 0.06);
  const n = Math.max(1, lineas.length), cabe = (t) => (barra ? t * 1.1 : 0) + t * 1.55 * n + t * 0.3;
  if (cabe(T) > H) T = Math.floor(T * H / cabe(T));   // si no caben todas las líneas, la letra baja hasta que quepan
  const bh = barra ? Math.round(T * 1.1) : 0, lh = Math.round(T * 1.55), x0 = Math.round(T * 0.8);
  g.fillStyle = '#16181b'; g.fillRect(0, 0, W, H);
  if (barra) {
    g.fillStyle = '#2a2e36'; g.fillRect(0, 0, W, bh);
    ['#5b616b', '#5b616b', CSS.acento].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(bh * 0.55 + i * bh * 0.5, bh / 2, bh * 0.15, 0, Math.PI * 2); g.fill(); });
    if (titulo) { g.fillStyle = '#9aa1ab'; g.font = `600 ${Math.round(bh * 0.42)}px Mono, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(titulo, W / 2, bh / 2 + 1); g.textAlign = 'left'; }
  }
  let y = bh + lh;
  const ultimaOrden = lineas.map((l) => l.tipo || 'orden').lastIndexOf('orden');
  lineas.forEach((l, i) => {
    const tipo = l.tipo || 'orden', k = clamp(l.k ?? 1);
    if (k <= 0) return;
    g.textBaseline = 'alphabetic'; g.font = `500 ${T}px Mono, monospace`;
    if (tipo === 'orden') {
      g.fillStyle = '#7fb0ff'; g.fillText('>', x0, y);
      const px = x0 + T * 1.2, ver = (l.texto || '').slice(0, Math.floor((l.texto || '').length * k));
      g.fillStyle = '#ffffff'; g.fillText(ver, px, y);
      if (i === ultimaOrden) { g.fillStyle = CSS.acento; g.fillRect(px + g.measureText(ver).width + 6, y - T * 0.82, T * 0.56, T * 0.98); }
    } else if (tipo === 'salida') {
      g.globalAlpha = easeOut(k); g.fillStyle = '#b9c0ca'; g.fillText(l.texto || '', x0, y + (1 - easeOut(k)) * T * 0.5); g.globalAlpha = 1;
    } else if (tipo === 'tarea') {
      const e = easeOut(k), h = clamp(l.hecho ?? 0), r = T * 0.36, cx = x0 + r, cy = y - T * 0.34;
      g.globalAlpha = e;
      g.fillStyle = h > 0.5 ? CSS.acento : '#3a3f48'; g.beginPath(); g.arc(cx, cy, r * (h > 0.5 ? 1 + 0.25 * Math.sin(Math.PI * clamp((h - 0.5) * 2)) : 1), 0, Math.PI * 2); g.fill();
      if (h > 0.5) { g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(3, T * 0.09); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - r * 0.45, cy); g.lineTo(cx - r * 0.1, cy + r * 0.38); g.lineTo(cx + r * 0.5, cy - r * 0.38); g.stroke(); }
      g.fillStyle = h > 0.5 ? '#ffffff' : '#9aa1ab'; g.fillText(l.texto || '', x0 + r * 2 + T * 0.5, y);
      g.globalAlpha = 1;
    } else if (tipo === 'barra') {
      progreso(g, x0, y - T * 0.55, W - x0 * 2, k, { alto: Math.round(T * 0.42) });
    }
    y += lh;
  });
  return y;
}
