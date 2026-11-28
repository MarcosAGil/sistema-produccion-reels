// objetos.js: las cosas de los dibujos del estilo oscuro, con el mismo trazo de lápiz que las personas (boceto.js).
// Cosas de casa y de oficina que se reconocen a la primera: la pantalla, el teclado, el móvil, la taza, el sobre del
// correo, la bandeja de entrada, el reloj de pared, la ventana con persiana... Sin letras ni números dentro: una línea
// gris es un texto, unas marcas son un reloj.
// Cada pieza devuelve texto SVG. Las que van colocadas alrededor de un punto aceptan { x, y, s, rot }.
import { C, f, id, trazo, linea, elipse, rect, redondo, redondoD, poligono, curva, grupo, poner } from "./boceto.js";

/* ---------- la mesa y la pantalla ---------- */
// el borde de una mesa de lado a lado, desde y hacia abajo
export function mesa(o = {}) {
  const y = o.y;
  return rect(-60, y, 1144, 1660 - y, { relleno: o.relleno || C.medio, grosor: 4.4 }) + linea(-60, y + 46, 1084, y + 50, { grosor: 2.4, color: C.oscuro, pasa: 0, boceto: false });
}
// un monitor de ordenador de marco fino: de frente (pantalla: lo que se ve dentro, recortado) o por detrás (detras: true).
// luz: un halo claro alrededor (de noche)
export function monitor(o = {}) {
  const { x, y, w, h } = o, cid = id("pant");
  let s = o.luz ? `<rect x="${f(x - 40)}" y="${f(y - 40)}" width="${f(w + 80)}" height="${f(h + 80)}" fill="${C.blanco}" opacity="${o.luz}" filter="url(#halo)"/>` : "";
  if (o.pie !== false) {
    s += trazo(`M${f(x + w / 2 - 30)},${f(y + h - 6)} L${f(x + w / 2 - 40)},${f(y + h + 80)} L${f(x + w / 2 + 40)},${f(y + h + 80)} L${f(x + w / 2 + 30)},${f(y + h - 6)} Z`, { relleno: C.oscuro, grosor: 3.6 });
    s += redondo(x + w / 2 - 130, y + h + 72, 260, 24, 10, { relleno: C.oscuro, grosor: 3.6 });
  }
  s += redondo(x, y, w, h, 14, { relleno: o.detras ? C.tela : C.tinta, grosor: 4.4 });
  if (o.detras) return s + curva([[x + w * 0.3, y + h * 0.3], [x + w * 0.5, y + h * 0.26], [x + w * 0.7, y + h * 0.3]], { grosor: 2.4, color: C.oscuro, boceto: false });
  const b = o.marco == null ? 16 : o.marco, px = x + b, py = y + b, pw = w - 2 * b, ph = h - 2 * b - 10;
  s += `<clipPath id="${cid}"><rect x="${f(px)}" y="${f(py)}" width="${f(pw)}" height="${f(ph)}"/></clipPath>`;
  s += rect(px, py, pw, ph, { relleno: o.fondo || C.palido, grosor: 2.6, boceto: false });
  if (o.pantalla) s += `<g clip-path="url(#${cid})">${typeof o.pantalla === "function" ? o.pantalla(px, py, pw, ph) : o.pantalla}</g>`;
  s += `<g clip-path="url(#${cid})" opacity="0.28">${linea(px + pw * 0.7, py, px + pw * 0.35, py + ph, { grosor: 9, color: C.blanco, boceto: false })}</g>`;
  s += `<circle cx="${f(x + w / 2)}" cy="${f(y + h - 8)}" r="3" fill="${C.medio}"/>`;
  return s;
}
// un portátil abierto visto de frente: la pantalla (como monitor) y la base con su teclado en perspectiva
export function portatil(o = {}) {
  const { x, y, w } = o, h = w * 0.62;
  let s = redondo(x - w * 0.08, y + h - 4, w * 1.16, w * 0.09, 14, { relleno: C.claro, grosor: 4 });
  s += linea(x + w * 0.38, y + h + w * 0.045, x + w * 0.62, y + h + w * 0.045, { grosor: 3, color: C.medio, pasa: 0, boceto: false });
  s += monitor({ ...o, x, y, w, h, marco: 14, pie: false });
  return s;
}

/* ---------- el correo ---------- */
// el sobre de un correo, centrado en (x, y); s = 1 mide 220 × 150. abierto: la solapa levantada
export function sobre(o = {}) {
  const w = 220, h = 150;
  let s = rect(-w / 2, -h / 2, w, h, { relleno: o.relleno || C.blanco, grosor: 4 });
  if (o.abierto) s += poligono([[-w / 2, -h / 2], [0, -h / 2 - 90], [w / 2, -h / 2]], { relleno: C.palido, grosor: 3.6 });
  else s += trazo(`M${-w / 2},${-h / 2} L0,${h * 0.12} L${w / 2},${-h / 2}`, { grosor: 3.6 });
  s += trazo(`M${-w / 2},${h / 2} L${-w * 0.14},${-h * 0.02} M${w / 2},${h / 2} L${w * 0.14},${-h * 0.02}`, { grosor: 2.4, boceto: false });
  if (o.acento) s += `<circle cx="${f(w / 2 - 6)}" cy="${f(-h / 2 + 6)}" r="22" fill="${C.acento}"/>`;
  return poner(s, o);
}
// la bandeja del correo dentro de una pantalla (x, y, w, h): la barra de arriba, las carpetas y la lista.
// filas: cuántos correos; marcada: el número de fila en rojo (el acento) o -1; leidas: cuántas arriba van en gris claro;
// baja: cuánto se ha desplazado la lista (en filas, para que corra); carpeta: la que está elegida (0 recibidos, 1 enviados)
export function bandeja(x, y, w, h, o = {}) {
  const filas = o.filas || 8, fh = o.alto || 92, iz = Math.round(w * 0.24), barra = Math.max(54, h * 0.09);
  let s = rect(x, y, w, h, { relleno: C.blanco, grosor: 0 });
  s += rect(x, y, w, barra, { relleno: C.oscuro, grosor: 0 });
  s += redondo(x + iz + 16, y + barra * 0.24, w * 0.46, barra * 0.52, barra * 0.26, { relleno: C.medio, grosor: 2.4, boceto: false });
  s += `<circle cx="${f(x + w - barra * 0.6)}" cy="${f(y + barra / 2)}" r="${f(barra * 0.26)}" fill="${C.claro}"/>`;
  s += rect(x, y + barra, iz, h - barra, { relleno: C.palido, grosor: 0 });
  s += linea(x + iz, y + barra, x + iz, y + h, { grosor: 2.4, color: C.claro, pasa: 0, boceto: false });
  s += redondo(x + 14, y + barra + 18, iz - 28, 46, 23, { relleno: C.claro, grosor: 2.6, boceto: false });   // el botón de redactar
  for (let i = 0; i < 5; i++) {
    const cy = y + barra + 100 + i * 52, sel = i === (o.carpeta || 0);
    if (sel) s += redondo(x + 6, cy - 20, iz - 12, 40, 20, { relleno: C.sombra, grosor: 0 });
    s += `<rect x="${f(x + 22)}" y="${f(cy - 9)}" width="18" height="18" rx="3" fill="${C.medio}"/>`;
    s += `<rect x="${f(x + 50)}" y="${f(cy - 5)}" width="${f((iz - 80) * (0.5 + 0.4 * ((i * 37) % 10) / 10))}" height="10" rx="5" fill="${sel ? C.oscuro : C.medio}"/>`;
  }
  const lx = x + iz, lw = w - iz, top = y + barra;
  const baja = o.baja || 0, primera = Math.floor(baja), desp = (baja - primera) * fh;
  const cid = id("lista");
  s += `<clipPath id="${cid}"><rect x="${f(lx)}" y="${f(top)}" width="${f(lw)}" height="${f(h - barra)}"/></clipPath><g clip-path="url(#${cid})">`;
  for (let k = 0; k < filas + 2; k++) {
    const i = primera + k, ry = top + k * fh - desp, marc = i === o.marcada, leida = i < (o.leidas || 0);
    const sem = (i * 7919) % 97 / 97;
    if (marc) s += rect(lx, ry, lw, fh, { relleno: "#f3d4d0", grosor: 0 }) + `<rect x="${f(lx)}" y="${f(ry)}" width="10" height="${f(fh)}" fill="${C.acento}"/>`;
    s += `<circle cx="${f(lx + 44)}" cy="${f(ry + fh / 2)}" r="${f(fh * 0.24)}" fill="${marc ? C.acento : leida ? C.palido : C.claro}" stroke="${C.tinta}" stroke-width="2"/>`;
    const tono = leida ? C.claro : C.oscuro;
    s += `<rect x="${f(lx + 84)}" y="${f(ry + fh * 0.26)}" width="${f(lw * (0.22 + 0.12 * sem))}" height="${f(fh * 0.15)}" rx="4" fill="${marc ? C.acento : tono}"/>`;
    s += `<rect x="${f(lx + 84)}" y="${f(ry + fh * 0.56)}" width="${f(lw * (0.42 + 0.2 * ((sem * 3) % 1)))}" height="${f(fh * 0.11)}" rx="4" fill="${C.claro}"/>`;
    s += `<rect x="${f(lx + lw - 90)}" y="${f(ry + fh * 0.28)}" width="56" height="${f(fh * 0.12)}" rx="4" fill="${marc ? C.acento : C.claro}"/>`;
    s += linea(lx, ry + fh, lx + lw, ry + fh, { grosor: 1.6, color: C.palido, pasa: 0, boceto: false });
  }
  s += "</g>";
  return s;
}
// un aviso en lo alto de una pantalla (móvil o monitor): la tarjeta con el sobre y dos líneas, que baja con u (0..1)
export function aviso(x, y, w, u = 1, o = {}) {
  const h = w * 0.24, dy = (1 - u) * -(h + 40);
  let s = redondo(x, y + dy, w, h, h * 0.28, { relleno: C.blanco, grosor: 3.6 });
  s += redondo(x + h * 0.2, y + dy + h * 0.2, h * 0.6, h * 0.6, h * 0.16, { relleno: o.acento ? C.acento : C.medio, grosor: 2.6, boceto: false });
  s += `<rect x="${f(x + h)}" y="${f(y + dy + h * 0.26)}" width="${f(w * 0.36)}" height="${f(h * 0.14)}" rx="4" fill="${C.oscuro}"/>`;
  s += `<rect x="${f(x + h)}" y="${f(y + dy + h * 0.56)}" width="${f(w * 0.56)}" height="${f(h * 0.12)}" rx="4" fill="${C.claro}"/>`;
  return s;
}

/* ---------- lo de encima de la mesa ---------- */
// un teclado de ordenador visto desde arriba, centrado en (x, y), ancho w; pulsadas: los números de las teclas hundidas
// (0 a 63, por filas); tecla(i) da el centro de la tecla i, para poner encima un dedo
export function teclado(o = {}) {
  const w = o.w || 800, u = w / 16.2, x0 = -w / 2 + u * 0.35, y0 = -u * 2.75;
  const filas = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2],
    [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.7],
    [1.2, 1.2, 1.4, 6.6, 1.4, 1.2, 1, 1, 1],
  ];
  const pul = new Set(o.pulsadas || []);
  let s = redondo(-w / 2, -u * 3.1, w, u * 6.2, u * 0.5, { relleno: o.cuerpo || C.oscuro, grosor: 4.4 });
  let k = 0;
  filas.forEach((fila, j) => {
    let x = x0;
    for (const a of fila) {
      const kw = a * u - u * 0.14, kh = u * 0.86, ky = y0 + j * u, abajo = pul.has(k);
      s += `<rect x="${f(x + 2)}" y="${f(ky + 7)}" width="${f(kw)}" height="${f(kh)}" rx="${f(u * 0.14)}" fill="${C.tinta}"/>`;
      s += redondo(x, ky + (abajo ? 6 : 0), kw, kh, u * 0.14, { relleno: abajo ? (o.acento ? C.acento : C.claro) : C.palido, grosor: 2.4, boceto: false });
      if (!abajo) s += `<rect x="${f(x + kw * 0.12)}" y="${f(ky + kh * 0.12)}" width="${f(kw * 0.76)}" height="${f(kh * 0.62)}" rx="${f(u * 0.1)}" fill="${C.blanco}" opacity="0.55"/>`;
      x += a * u; k++;
    }
  });
  return poner(s, o);
}
// el centro de la tecla i de un teclado(o), en coordenadas del dibujo (sin rot)
export function tecla(o, i) {
  const w = o.w || 800, u = w / 16.2, x0 = -w / 2 + u * 0.35, y0 = -u * 2.75, s = o.s || 1;
  const filas = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2], [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5], [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2], [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.7], [1.2, 1.2, 1.4, 6.6, 1.4, 1.2, 1, 1, 1]];
  let k = 0;
  for (let j = 0; j < filas.length; j++) { let x = x0; for (const a of filas[j]) { if (k === i) return [(o.x || 0) + s * (x + a * u / 2), (o.y || 0) + s * (y0 + j * u + u * 0.43)]; x += a * u; k++; } }
  return [o.x || 0, o.y || 0];
}
// un ratón visto desde arriba, centrado en (x, y)
export function raton(o = {}) {
  let s = trazo("M0,-110 C64,-110 78,-40 76,30 C74,100 40,128 0,128 C-40,128 -74,100 -76,30 C-78,-40 -64,-110 0,-110 Z", { relleno: C.palido, grosor: 4 });
  s += linea(0, -110, 0, -24, { grosor: 2.6, pasa: 0 }) + redondo(-9, -86, 18, 40, 9, { relleno: C.medio, grosor: 2.4, boceto: false });
  s += curva([[-76, -20], [0, -24], [76, -20]], { grosor: 2.2, boceto: false });
  if (o.cable !== false) s += curva([[0, -110], [6, -170], [-20, -240], [10, -330]], { grosor: 3.4, boceto: false });
  return poner(s, o);
}
// una taza de café con su asa, centrada en (x, y); vapor: 0..1 (o la fase, para que suba)
export function taza(o = {}) {
  let s = trazo("M-80,-90 L80,-90 L70,80 Q66,104 40,104 L-40,104 Q-66,104 -70,80 Z", { relleno: o.relleno || C.blanco, grosor: 4.2 });
  s += curva([[78, -50], [130, -48], [134, 10], [74, 40]], { grosor: 9 }) + curva([[78, -50], [130, -48], [134, 10], [74, 40]], { grosor: 4, color: o.relleno || C.blanco, boceto: false });
  s += elipse(0, -90, 80, 16, { relleno: C.oscuro, grosor: 3.6 });
  s += trazo("M40,-80 L34,90", { grosor: 2.2, color: C.claro, boceto: false });
  if (o.vapor != null) {
    const fz = o.vapor;
    for (const dx of [-30, 10, 44]) {
      const pts = [];
      for (let i = 0; i <= 5; i++) pts.push([dx + 14 * Math.sin(i * 1.3 + fz * 6 + dx), -110 - i * 34]);
      s += curva(pts, { grosor: 3, color: C.claro, boceto: false });
    }
  }
  return poner(s, o);
}
// un móvil de los de ahora (pantalla de borde a borde, la isla de la cámara arriba, los botones del lado), centrado en
// (x, y); s = 1 mide 300 × 620. pantalla(px, py, pw, ph): lo que se ve dentro; dorso: true, por detrás con sus cámaras
export function movil(o = {}) {
  const w = 300, h = 620, cid = id("movil");
  let s = redondo(-w / 2 - 6, -h / 2 + 120, 8, 70, 4, { relleno: C.oscuro, grosor: 2.4, boceto: false });
  s += redondo(w / 2 - 2, -h / 2 + 150, 8, 110, 4, { relleno: C.oscuro, grosor: 2.4, boceto: false });
  s += redondo(-w / 2, -h / 2, w, h, 52, { relleno: C.tinta, grosor: 4.4 });
  if (o.dorso) {
    s += redondo(-w / 2 + 22, -h / 2 + 22, 128, 128, 34, { relleno: C.oscuro, grosor: 3, boceto: false });
    for (const [cx, cy] of [[-w / 2 + 58, -h / 2 + 58], [-w / 2 + 58, -h / 2 + 114], [-w / 2 + 112, -h / 2 + 86]]) s += elipse(cx, cy, 22, 22, { relleno: C.fondo, grosor: 3 });
    return poner(s, o);
  }
  const px = -w / 2 + 12, py = -h / 2 + 12, pw = w - 24, ph = h - 24;
  s += `<clipPath id="${cid}"><path d="${redondoD(px, py, pw, ph, 42)}"/></clipPath>`;
  s += `<path d="${redondoD(px, py, pw, ph, 42)}" fill="${o.fondo || C.palido}"/>`;
  if (o.pantalla) s += `<g clip-path="url(#${cid})">${o.pantalla(px, py, pw, ph)}</g>`;
  s += redondo(-46, -h / 2 + 26, 92, 26, 13, { relleno: C.tinta, grosor: 0 });
  s += `<g clip-path="url(#${cid})" opacity="0.22">${linea(px + pw * 0.8, py, px + pw * 0.1, py + ph * 0.7, { grosor: 10, color: C.blanco, boceto: false })}</g>`;
  return poner(s, o);
}

/* ---------- la habitación ---------- */
// un reloj de pared con sus marcas (sin números), centrado en (x, y) y de radio r; hora (0-12) y min (0-60)
export function relojPared(o = {}) {
  const { x, y } = o, r = o.r || 120, hora = o.hora == null ? 3 : o.hora, min = o.min == null ? 0 : o.min;
  let s = elipse(x, y, r * 1.12, r * 1.12, { relleno: o.marco || C.oscuro, grosor: 4.4 }) + elipse(x, y, r, r, { relleno: C.blanco, grosor: 3.6 });
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * 2 * Math.PI, L = i % 5 ? 0.07 : 0.16;
    s += linea(x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, x + Math.sin(a) * r * (0.9 - L), y - Math.cos(a) * r * (0.9 - L), { grosor: i % 5 ? 1.6 : 4.4, pasa: 0, boceto: false });
  }
  const aguja = (v, largo, gr) => { const a = v * 2 * Math.PI; return linea(x, y, x + Math.sin(a) * r * largo, y - Math.cos(a) * r * largo, { grosor: gr, pasa: 0 }); };
  s += aguja((hora % 12 + min / 60) / 12, 0.5, 9) + aguja(min / 60, 0.76, 5.5);
  if (o.segundos != null) s += aguja(o.segundos / 60, 0.84, 2.2);
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.06)}" fill="${C.tinta}"/>`;
  return s;
}
// un reloj de pulsera (sin números): hora, min y seg en minutos de esfera; correa: lo largo de la correa
export function reloj(o = {}) {
  const { x, y } = o, r = o.r || 180, L = o.correa || 2.4;
  let s = trazo(`M${f(x - r * 0.62)},${f(y - r * L)} L${f(x + r * 0.62)},${f(y - r * L)} L${f(x + r * 0.62)},${f(y + r * L)} L${f(x - r * 0.62)},${f(y + r * L)} Z`, { relleno: C.oscuro, grosor: 4 });
  s += elipse(x, y, r * 1.12, r * 1.12, { relleno: C.medio, grosor: 4.4 }) + elipse(x, y, r, r, { relleno: C.blanco, grosor: 4 });
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * 2 * Math.PI, M = i % 5 ? 0.08 : 0.17;
    s += linea(x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, x + Math.sin(a) * r * (0.9 - M), y - Math.cos(a) * r * (0.9 - M), { grosor: i % 5 ? 2 : 5, pasa: 0, boceto: false });
  }
  const aguja = (v, largo, gr) => { const a = v / 60 * 2 * Math.PI; return linea(x, y, x + Math.sin(a) * r * largo, y - Math.cos(a) * r * largo, { grosor: gr, pasa: 0 }); };
  s += aguja(o.hora == null ? 40 : o.hora, 0.5, 9) + aguja(o.min == null ? 10 : o.min, 0.74, 6) + aguja(o.seg == null ? 0 : o.seg, 0.86, 2.6);
  return s + `<circle cx="${f(x)}" cy="${f(y)}" r="9" fill="${C.tinta}"/>`;
}
// una ventana con su persiana de lamas; noche: el cristal oscuro; abierta: 0..1 cuánto se ve entre las lamas
export function ventana(o = {}) {
  const { x, y, w, h } = o, cid = id("vent");
  let s = rect(x - 18, y - 18, w + 36, h + 36, { relleno: C.claro, grosor: 4.2 });
  s += rect(x, y, w, h, { relleno: o.noche ? C.tinta : C.blanco, grosor: 3.6 });
  s += `<clipPath id="${cid}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></clipPath><g clip-path="url(#${cid})">`;
  if (o.noche && o.luna !== false) s += elipse(x + w * 0.72, y + h * 0.26, w * 0.09, w * 0.09, { relleno: C.palido, grosor: 2.6 });
  const n = Math.round(h / 34), ab = o.abierta == null ? 0.35 : o.abierta;
  if (o.persiana !== false) for (let i = 0; i < n; i++) {
    const ly = y + i * h / n;
    s += rect(x - 4, ly, w + 8, (h / n) * (1 - ab), { relleno: o.noche ? C.oscuro : C.palido, grosor: 2, boceto: false });
  }
  s += "</g>" + linea(x + w / 2, y, x + w / 2, y + h, { grosor: 5, color: C.claro, pasa: 0 });
  return s;
}
// una silla de oficina vista de frente (o por detrás con detras: true), centrada en el respaldo (x, y)
export function silla(o = {}) {
  let s = linea(0, 300, 0, 470, { grosor: 12, pasa: 0 });
  for (const a of [-1, -0.4, 0.4, 1]) s += linea(0, 470, a * 190, 520 - Math.abs(a) * 20, { grosor: 9, pasa: 0 }) + elipse(a * 190, 530 - Math.abs(a) * 20, 18, 14, { relleno: C.oscuro, grosor: 3 });
  s += redondo(-200, 230, 400, 90, 40, { relleno: C.oscuro, grosor: 4.2 });
  s += redondo(-180, -230, 360, 440, 90, { relleno: o.detras ? C.oscuro : C.fondo, grosor: 4.4 });
  if (!o.detras) s += curva([[-120, -150], [0, -170], [120, -150]], { grosor: 2.4, color: C.medio, boceto: false });
  return poner(s, o);
}
// un tubo fluorescente de techo; luz: 0..1 (encendido)
export function lampara(o = {}) {
  const { x, y, w } = o, l = o.luz == null ? 1 : o.luz;
  let s = l > 0 ? `<ellipse cx="${f(x + w / 2)}" cy="${f(y + 30)}" rx="${f(w * 0.7)}" ry="90" fill="${C.blanco}" opacity="${f(0.35 * l)}" filter="url(#halo)"/>` : "";
  s += rect(x, y, w, 34, { relleno: C.oscuro, grosor: 3.6 }) + redondo(x + 14, y + 22, w - 28, 22, 11, { relleno: l > 0.5 ? C.blanco : C.claro, grosor: 3, boceto: false });
  return s;
}
// una puerta (x, y, w, h) con su pomo; abierta: 0..1 el hueco oscuro que deja
export function puerta(o = {}) {
  const { x, y, w, h } = o, ab = o.abierta || 0;
  let s = rect(x - 22, y - 22, w + 44, h + 22, { relleno: C.claro, grosor: 4 });
  s += rect(x, y, w, h, { relleno: C.tinta, grosor: 3.6 });
  s += rect(x, y, w * (1 - ab), h, { relleno: o.relleno || C.tela, grosor: 4 });
  s += elipse(x + w * (1 - ab) - 40, y + h * 0.52, 14, 14, { relleno: C.palido, grosor: 3 });
  return s;
}
// un calendario de pared: las anillas, la rejilla de días (sin números) y cruces en los días pasados; arranca: 0..1 la
// hoja de encima que se va (para «pasó un mes»)
export function calendario(o = {}) {
  const { x, y, w } = o, h = w * 1.1, hecho = o.tachados || 0;
  const hoja = (dx, dy, rot, tach) => {
    let s = rect(0, 0, w, h, { relleno: C.blanco, grosor: 4 }) + rect(0, 0, w, h * 0.2, { relleno: C.medio, grosor: 3.4 });
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
      const cx = w * 0.06 + i * w * 0.127, cy = h * 0.26 + j * h * 0.142, n = j * 7 + i;
      s += rect(cx, cy, w * 0.11, h * 0.12, { relleno: C.palido, grosor: 1.8, boceto: false });
      if (n < tach) s += linea(cx + 6, cy + 6, cx + w * 0.11 - 6, cy + h * 0.12 - 6, { grosor: 3, pasa: 0, boceto: false }) + linea(cx + w * 0.11 - 6, cy + 6, cx + 6, cy + h * 0.12 - 6, { grosor: 3, pasa: 0, boceto: false });
    }
    return grupo(s, `translate(${f(x + dx)},${f(y + dy)}) rotate(${f(rot)} ${f(w / 2)} 0)`);
  };
  let s = hoja(0, 0, 0, hecho);
  // arranca 0..1: la hoja de encima se suelta y cae hasta salir del cuadro (al llegar a 1 ya no se ve, así no desaparece de golpe)
  if (o.arranca != null && o.arranca < 1) { const u = o.arranca; s += hoja(u * w * 1.4, u * h * 1.7, u * 70, 35); }
  for (let i = 0; i < 6; i++) s += elipse(x + w * (0.14 + i * 0.144), y, 10, 18, { relleno: C.claro, grosor: 3 });
  return s;
}

/* ---------- baño y casa ---------- */
// un espejo con su marco; dentro: lo que se ve en el cristal (recortado)
export function espejo(o = {}) {
  const { x, y, w, h } = o, fr = o.marco == null ? 26 : o.marco, cid = id("clip");
  let s = `<clipPath id="${cid}"><rect x="${f(x + fr)}" y="${f(y + fr)}" width="${f(w - 2 * fr)}" height="${f(h - 2 * fr)}"/></clipPath>`;
  s += rect(x, y, w, h, { relleno: o.relleno || C.oscuro, grosor: 4.4 });
  s += rect(x + fr, y + fr, w - 2 * fr, h - 2 * fr, { relleno: o.cristal || C.claro, grosor: 3.6 });
  if (o.dentro) s += `<g clip-path="url(#${cid})">${o.dentro}</g>`;
  if (o.brillo !== false) s += `<g clip-path="url(#${cid})" opacity="0.4">${linea(x + w * 0.62, y + fr, x + w * 0.22, y + h * 0.55, { grosor: 7, color: C.blanco, boceto: false })}${linea(x + w * 0.8, y + fr, x + w * 0.42, y + h * 0.6, { grosor: 3, color: C.blanco, boceto: false })}</g>`;
  if (o.grieta) s += curva([[x + w * 0.5, y + h * 0.3], [x + w * 0.56, y + h * 0.42], [x + w * 0.48, y + h * 0.5], [x + w * 0.6, y + h * 0.62]], { grosor: 3, color: C.blanco });
  return s;
}
// una toalla colgada; bultos: [[x, y]] yemas de dedos que empujan la tela por detrás
export function toalla(o = {}) {
  const { x, y, w, h } = o;
  let s = trazo(`M${f(x - 20)},${f(y)} L${f(x + w + 20)},${f(y)} L${f(x + w + 26)},${f(y + h)} Q${f(x + w * 0.75)},${f(y + h + 22)} ${f(x + w * 0.5)},${f(y + h + 4)} Q${f(x + w * 0.25)},${f(y + h + 24)} ${f(x - 26)},${f(y + h)} Z`, { relleno: o.relleno || C.palido, grosor: 4.2 });
  for (let i = 1; i < 6; i++) s += curva([[x + w * i / 6, y + 30], [x + w * i / 6 + (i % 2 ? 14 : -10), y + h * 0.5], [x + w * i / 6 + (i % 2 ? -6 : 12), y + h - 10]], { grosor: 2.4, color: C.medio, boceto: false });
  s += linea(x - 20, y + 40, x + w + 20, y + 44, { grosor: 2.4, color: C.medio, pasa: 0, boceto: false });
  for (const b of (o.bultos || [])) {
    const r = o.bulto || 1;
    for (const a of [-2.4, -1.6, -0.8, 0.8, 1.6, 2.4]) s += linea(b[0] + Math.sin(a) * 60 * r, b[1] + Math.cos(a) * 80 * r, b[0] + Math.sin(a) * 150 * r, b[1] + Math.cos(a) * 200 * r, { grosor: 2.4, color: C.medio, pasa: 0, boceto: false });
    s += elipse(b[0], b[1], 58 * r, 78 * r, { relleno: C.blanco, grosor: 3.4 }) + curva([[b[0] - 40 * r, b[1] + 50 * r], [b[0], b[1] + 70 * r], [b[0] + 40 * r, b[1] + 50 * r]], { grosor: 2.6, color: C.claro, boceto: false });
  }
  return s;
}
// una tira de cinta de un punto a otro
export function cinta(x1, y1, x2, y2, o = {}) {
  const w = o.ancho || 46, a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
  return poligono([[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]], { relleno: o.relleno || C.palido, grosor: 3.4 }) + linea(x1, y1, x2, y2, { grosor: 1.6, color: C.claro, pasa: -10, boceto: false });
}
// el borde de un lavabo con su grifo
export function lavabo(o = {}) {
  const { x, y, w } = o;
  let s = rect(x + w / 2 - 16, y - 90, 32, 92, { relleno: C.claro, grosor: 3.4 }) + rect(x + w / 2 - 16, y - 96, 90, 28, { relleno: C.claro, grosor: 3.4 });
  s += trazo(`M${f(x)},${f(y)} L${f(x + w)},${f(y)} Q${f(x + w - 30)},${f(y + 190)} ${f(x + w / 2)},${f(y + 200)} Q${f(x + 30)},${f(y + 190)} ${f(x)},${f(y)} Z`, { relleno: C.palido, grosor: 4.4 });
  return s + elipse(x + w / 2, y + 24, w * 0.36, 30, { relleno: C.claro, grosor: 3 });
}
// la almohada (desde arriba) detrás de una cabeza en la cama
export function cama(o = {}) {
  return grupo(trazo("M-330,-330 Q-340,-380 -280,-386 L280,-386 Q340,-380 330,-330 L340,60 Q340,110 280,112 L-280,112 Q-340,110 -340,60 Z", { relleno: C.blanco, grosor: 4.4 }) +
    curva([[-250, -300], [-120, -340], [60, -320], [240, -350]], { grosor: 2.4, color: C.claro, boceto: false }), `translate(${f(o.x)},${f(o.y)}) scale(${f(o.s || 1)})`);
}
// la manta subida hasta la barbilla
export function manta(o = {}) {
  let s = trazo("M-520,170 Q-260,120 0,150 Q260,120 520,170 L560,1300 L-560,1300 Z", { relleno: C.tela, grosor: 4.6 });
  for (const [a, b] of [[-300, 220], [-120, 200], [80, 210], [260, 230]]) s += curva([[a, b], [a + 40, b + 300], [a - 20, b + 700]], { grosor: 2.6, color: C.oscuro, boceto: false });
  s += trazo("M-520,170 Q-260,120 0,150 Q260,120 520,170 L520,240 Q260,190 0,220 Q-260,190 -520,240 Z", { relleno: C.claro, grosor: 4 });
  return grupo(s, `translate(${f(o.x)},${f(o.y)}) scale(${f(o.s || 1)})`);
}
