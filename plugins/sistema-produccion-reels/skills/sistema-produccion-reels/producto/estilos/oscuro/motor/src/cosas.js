// cosas.js: objetos muy comunes dibujados con las formas de trazo.js. No son un catálogo: son el MODELO de cómo se
// dibuja una cosa en este look (volumen con dos o tres grises, sombra plana abajo a la derecha, línea de tinta, un
// brillo, sin letras ni marcas). Lo que no está aquí se dibuja igual en el proyecto (GUIA.md, «Cómo se dibuja algo nuevo»).
// Cada pieza devuelve texto SVG. Las que se colocan alrededor de un punto aceptan { x, y, s, rot }.
//   cosas de casa: mesa, taza, vaso, relojPared, ventana, puerta, bombilla
//   pantallas: monitor, portatil, movil (lo de dentro, con interfaz.js)
//   cosas para explicar: caja, moneda, monedas, billete, casa, arbol, engranaje
import { C, f, id, trazo, linea, elipse, elipseD, rect, redondo, redondoD, poligono, poligonoD, curva, curvaD, sombreado, rayado, poner, recorta } from "./trazo.js";

/* ---------- cosas de casa ---------- */
// el borde de una mesa de lado a lado, desde y hacia abajo
export function mesa(o = {}) {
  const y = o.y;
  return rect(-60, y, 1144, 1660 - y, { relleno: o.relleno || C.medio, grosor: 4.4 }) + linea(-60, y + 46, 1084, y + 50, { grosor: 2.4, color: C.oscuro, pasa: 0, boceto: false });
}
// una taza con su asa, centrada en (x, y); vapor: la fase (que suba con el tiempo: vapor: t)
export function taza(o = {}) {
  let s = trazo("M-80,-90 L80,-90 L70,80 Q66,104 40,104 L-40,104 Q-66,104 -70,80 Z", { relleno: o.relleno || C.blanco, grosor: 4.2 });
  s += curva([[78, -50], [130, -48], [134, 10], [74, 40]], { grosor: 9 }) + curva([[78, -50], [130, -48], [134, 10], [74, 40]], { grosor: 4, color: o.relleno || C.blanco, boceto: false });
  s += elipse(0, -90, 80, 16, { relleno: C.oscuro, grosor: 3.6 });
  s += trazo("M40,-80 L34,90", { grosor: 2.2, color: C.claro, boceto: false });
  if (o.vapor != null) {
    for (const dx of [-30, 10, 44]) {
      const pts = [];
      for (let i = 0; i <= 5; i++) pts.push([dx + 14 * Math.sin(i * 1.3 + o.vapor * 6 + dx), -110 - i * 34]);
      s += curva(pts, { grosor: 3, color: C.claro, boceto: false });
    }
  }
  return poner(s, o);
}
// un vaso de cristal, centrado en la base (x, y); s = 1 mide 200 × 300. nivel: 0..1 de líquido; liquido: su color;
// dentro: (cx, cy) => svg, lo que flota dentro (se recorta al vaso)
export function vaso(o = {}) {
  const forma = "M-100,-300 L100,-300 L80,0 L-80,0 Z", nivel = o.nivel == null ? 0.6 : o.nivel, ly = -300 * nivel;
  let s = `<path d="${forma}" fill="${C.palido}" opacity="0.35"/>`;
  if (nivel > 0) {
    const w = 80 + 20 * nivel;
    s += recorta(forma, rect(-120, ly, 240, -ly + 10, { relleno: o.liquido || C.claro, grosor: 0 }) + (o.dentro ? o.dentro(0, ly / 2) : ""));
    s += elipse(0, ly, w, 14, { relleno: C.palido, grosor: 2.8, boceto: false });
  } else if (o.dentro) s += recorta(forma, o.dentro(0, -150));
  s += trazo(forma, { grosor: 4.2 }) + elipse(0, -300, 100, 16, { grosor: 3.4 });
  s += linea(-62, -260, -50, -40, { grosor: 7, color: C.blanco, pasa: 0, boceto: false }) + linea(-40, -270, -36, -200, { grosor: 3, color: C.blanco, pasa: 0, boceto: false });
  return poner(s, o);
}
// un reloj de pared con sus marcas (sin números), centrado en (x, y) y de radio r; hora (0-12) y min (0-60), segundos
export function relojPared(o = {}) {
  const { x, y } = o, r = o.r || 120, hora = o.hora == null ? 3 : o.hora, min = o.min == null ? 0 : o.min;
  let s = elipse(x, y, r * 1.12, r * 1.12, { relleno: o.marco || C.oscuro, grosor: 4.4 }) + elipse(x, y, r, r, { relleno: C.blanco, grosor: 3.6 });
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * 2 * Math.PI, L = i % 5 ? 0.07 : 0.16;
    s += linea(x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, x + Math.sin(a) * r * (0.9 - L), y - Math.cos(a) * r * (0.9 - L), { grosor: i % 5 ? 1.6 : 4.4, pasa: 0, boceto: false });
  }
  const aguja = (v, largo, gr, color) => { const a = v * 2 * Math.PI; return linea(x, y, x + Math.sin(a) * r * largo, y - Math.cos(a) * r * largo, { grosor: gr, pasa: 0, color }); };
  s += aguja((hora % 12 + min / 60) / 12, 0.5, 9) + aguja(min / 60, 0.76, 5.5);
  if (o.segundos != null) s += aguja(o.segundos / 60, 0.84, 2.6, o.acento ? C.acento : C.tinta);
  return s + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.06)}" fill="${C.tinta}"/>`;
}
// una ventana con persiana de lamas (x, y, w, h); noche: el cristal oscuro; abierta: 0..1 entre las lamas; persiana: false
export function ventana(o = {}) {
  const { x, y, w, h } = o, cid = id("vent");
  let s = rect(x - 18, y - 18, w + 36, h + 36, { relleno: C.claro, grosor: 4.2 });
  s += rect(x, y, w, h, { relleno: o.noche ? C.tinta : C.blanco, grosor: 3.6 });
  s += `<clipPath id="${cid}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></clipPath><g clip-path="url(#${cid})">`;
  if (o.dentro) s += o.dentro;
  if (o.noche && o.luna !== false) s += elipse(x + w * 0.72, y + h * 0.26, w * 0.09, w * 0.09, { relleno: C.palido, grosor: 2.6 });
  const n = Math.round(h / 34), ab = o.abierta == null ? 0.35 : o.abierta;
  if (o.persiana !== false) for (let i = 0; i < n; i++) s += rect(x - 4, y + i * h / n, w + 8, (h / n) * (1 - ab), { relleno: o.noche ? C.oscuro : C.palido, grosor: 2, boceto: false });
  s += "</g>" + linea(x + w / 2, y, x + w / 2, y + h, { grosor: 5, color: C.claro, pasa: 0 });
  return s;
}
// una puerta (x, y, w, h) con su pomo; abierta: 0..1 el hueco oscuro que deja
export function puerta(o = {}) {
  const { x, y, w, h } = o, ab = o.abierta || 0;
  let s = rect(x - 22, y - 22, w + 44, h + 22, { relleno: C.claro, grosor: 4 });
  s += rect(x, y, w, h, { relleno: C.tinta, grosor: 3.6 });
  s += rect(x, y, w * (1 - ab), h, { relleno: o.relleno || C.tela, grosor: 4 });
  s += rect(x + 40, y + 50, w * (1 - ab) - 80, h * 0.34, { grosor: 2.4, color: C.oscuro, boceto: false }) + rect(x + 40, y + h * 0.5, w * (1 - ab) - 80, h * 0.42, { grosor: 2.4, color: C.oscuro, boceto: false });
  s += elipse(x + w * (1 - ab) - 40, y + h * 0.52, 14, 14, { relleno: C.palido, grosor: 3 });
  return s;
}
// una bombilla, centrada en el cristal (x, y); s = 1 mide 200 × 330. encendida: true (luz blanca) o "acento" (roja)
export function bombilla(o = {}) {
  const enc = o.encendida, cristal = "M0,-150 C84,-150 110,-80 104,-30 C98,20 54,50 46,96 L-46,96 C-54,50 -98,20 -104,-30 C-110,-80 -84,-150 0,-150 Z";
  let s = "";
  if (enc) s += `<circle cx="0" cy="-40" r="190" fill="${enc === "acento" ? C.acento : C.blanco}" opacity="${enc === "acento" ? 0.5 : 0.45}" filter="url(#halo)"/>`;
  s += sombreado(cristal, enc ? C.blanco : C.palido, -30, -14, { sombra: enc ? C.palido : C.claro });
  s += curva([[-26, 90], [-22, 0], [-40, -40], [-14, -60], [0, -36], [14, -60], [40, -40], [22, 0], [26, 90]], { grosor: 3, color: enc === "acento" ? C.acento : C.oscuro, boceto: false });
  s += linea(-60, -100, -78, -40, { grosor: 7, color: C.blanco, pasa: 0, boceto: false });
  for (let i = 0; i < 3; i++) s += redondo(-52, 96 + i * 26, 104, 26, 10, { relleno: i % 2 ? C.medio : C.claro, grosor: 3.4 });
  s += trazo("M-30,174 L30,174 L14,200 L-14,200 Z", { relleno: C.oscuro, grosor: 3.4 });
  if (enc) for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.1 + i / 6 * 0.8); s += linea(Math.cos(a) * 150, -40 + Math.sin(a) * 150 * 1.05, Math.cos(a) * 205, -40 + Math.sin(a) * 205 * 1.05, { grosor: 5, pasa: 0, color: enc === "acento" ? C.acento : C.blanco, boceto: false }); }
  return poner(s, o);
}

/* ---------- pantallas ---------- */
// un monitor de marco fino (x, y, w, h): de frente (pantalla: lo que se ve dentro, recortado) o por detrás (detras: true).
// luz: un halo claro alrededor (de noche); fondo: el color de la pantalla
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
  return s + `<circle cx="${f(x + w / 2)}" cy="${f(y + h - 8)}" r="3" fill="${C.medio}"/>`;
}
// un portátil abierto de frente: la pantalla (como monitor, ancho w) y la base
export function portatil(o = {}) {
  const { x, y, w } = o, h = w * 0.62;
  let s = redondo(x - w * 0.08, y + h - 4, w * 1.16, w * 0.09, 14, { relleno: C.claro, grosor: 4 });
  s += linea(x + w * 0.38, y + h + w * 0.045, x + w * 0.62, y + h + w * 0.045, { grosor: 3, color: C.medio, pasa: 0, boceto: false });
  return s + monitor({ ...o, x, y, w, h, marco: 14, pie: false });
}
// un móvil de pantalla de borde a borde, centrado en (x, y); s = 1 mide 300 × 620. pantalla(px, py, pw, ph): lo de
// dentro; dorso: true, por detrás con sus cámaras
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

/* ---------- cosas para explicar ---------- */
// una caja de cartón en tres cuartos, apoyada en (x, y) (el centro de la arista de abajo); s = 1 mide unos 480 × 400.
// abierta: 0..1 las solapas; cinta: la cinta de arriba; etiqueta: el papel del frente; acento: la etiqueta en rojo
export function caja(o = {}) {
  const w = 360, h = 260, dx = 120, dy = -90, ab = o.abierta || 0;
  const frente = `M${-w / 2},${-h} L${w / 2},${-h} L${w / 2},0 L${-w / 2},0 Z`;
  const lado = poligonoD([[w / 2, -h], [w / 2 + dx, -h + dy], [w / 2 + dx, dy], [w / 2, 0]]);
  const tapa = [[-w / 2, -h], [-w / 2 + dx, -h + dy], [w / 2 + dx, -h + dy], [w / 2, -h]];
  let s = `<ellipse cx="${dx / 2}" cy="${dy / 2 + 14}" rx="${w * 0.72}" ry="40" fill="#000" opacity="0.28"/>`;
  if (ab > 0) {   // las solapas de atrás y de la derecha, levantadas hacia fuera
    s += poligono([[-w / 2 + dx, -h + dy], [w / 2 + dx, -h + dy], [w / 2 + dx + 30 * ab, -h + dy - 130 * ab], [-w / 2 + dx + 30 * ab, -h + dy - 130 * ab]], { relleno: C.tela, grosor: 3.8 });
  }
  s += trazo(lado, { relleno: C.tela, grosor: 4.2 }) + rayado(w / 2 + 26, -h * 0.45, 60, 4, 22, -55, { color: C.medio });
  s += trazo(frente, { relleno: o.relleno || C.claro, grosor: 4.4 });
  if (ab > 0) {   // abierta: el hueco oscuro, la pared de dentro, la solapa de la derecha y la de delante que cuelga
    s += poligono(tapa, { relleno: C.tinta, grosor: 4 });
    s += poligono([[-w / 2 + dx, -h + dy], [w / 2 + dx, -h + dy], [w / 2 + dx - 10, -h + dy + 50], [-w / 2 + dx + 10, -h + dy + 50]], { relleno: C.oscuro, grosor: 0 });
    s += poligono([[w / 2, -h], [w / 2 + dx, -h + dy], [w / 2 + dx + 110 * ab, -h + dy - 10 * ab], [w / 2 + 110 * ab, -h + 10 * ab]], { relleno: C.claro, grosor: 3.8 });
    s += poligono([[-w / 2, -h], [w / 2, -h], [w / 2 + 14, -h + 90 * ab], [-w / 2 - 14, -h + 90 * ab]], { relleno: C.palido, grosor: 3.8 });
  } else s += poligono(tapa, { relleno: C.palido, grosor: 4 });
  if (!ab && o.cinta !== false) {
    s += poligono([[-20, -h], [-20 + dx, -h + dy], [20 + dx, -h + dy], [20, -h]], { relleno: C.sombra, grosor: 2.4, boceto: false });
    s += rect(-20, -h, 40, 70, { relleno: C.sombra, grosor: 2.4, boceto: false });
  }
  if (o.etiqueta !== false) {
    s += rect(-w / 2 + 40, -h * 0.55, 140, 96, { relleno: o.acento ? C.acentoPapel : C.blanco, grosor: 3 });
    for (let i = 0; i < 3; i++) s += `<rect x="${-w / 2 + 56}" y="${f(-h * 0.55 + 20 + i * 24)}" width="${[100, 76, 90][i]}" height="9" rx="4" fill="${o.acento && i === 0 ? C.acento : C.medio}"/>`;
  }
  s += curva([[-w / 2 + 20, -h * 0.25], [-w / 2 + 120, -h * 0.22]], { grosor: 2.2, color: C.medio, boceto: false });
  return poner(s, o);
}
// una moneda de frente o de canto, centrada en (x, y); s = 1 mide 200 de diámetro. canto: 0..1 lo tumbada que está
// (0 de frente, 1 de canto); signo: un texto corto en el centro (con rotulos.texto, lo pones tú); acento: roja
export function moneda(o = {}) {
  const r = 100, k = o.canto == null ? 0 : o.canto, ry = r * (1 - 0.86 * k), gr = 26 * k;
  const cara = o.acento ? C.acentoClaro : C.palido, canto = o.acento ? C.acento : C.claro;
  let s = "";
  if (gr > 1) s += trazo(`M${-r},0 L${-r},${f(gr)} A${r},${f(ry)} 0 0,0 ${r},${f(gr)} L${r},0 Z`, { relleno: canto, grosor: 4 });
  s += sombreado(elipseD(0, 0, r, ry), cara, -18, -10, { sombra: canto });
  s += elipse(0, 0, r * 0.78, ry * 0.78, { grosor: 2.6, color: C.oscuro, boceto: false });
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI; s += linea(Math.cos(a) * r * 0.86, Math.sin(a) * ry * 0.86, Math.cos(a) * r * 0.96, Math.sin(a) * ry * 0.96, { grosor: 1.6, pasa: 0, boceto: false, color: C.medio }); }
  s += linea(-r * 0.5, -ry * 0.55, -r * 0.2, -ry * 0.75, { grosor: 5, color: C.blanco, pasa: 0, boceto: false });
  if (o.signo) s += o.signo;
  return poner(s, o);
}
// una pila de n monedas de canto, apoyada en (x, y); s = 1 cada moneda mide 200 × 26
export function monedas(o = {}) {
  const n = o.n || 5, r = 100, ry = 26, g = 22;
  let s = `<ellipse cx="10" cy="14" rx="130" ry="30" fill="#000" opacity="0.3"/>`;
  for (let i = 0; i < n; i++) {
    const y = -i * g, dx = 6 * Math.sin(i * 2.3), ac = o.acento && i === n - 1;
    s += trazo(`M${f(dx - r)},${f(y - g)} L${f(dx - r)},${f(y)} A${r},${ry} 0 0,0 ${f(dx + r)},${f(y)} L${f(dx + r)},${f(y - g)} Z`, { relleno: ac ? C.acento : C.claro, grosor: 3.6 });
    for (let k = -4; k <= 4; k++) s += linea(dx + k * 22, y - g + 4 + Math.sqrt(1 - (k / 4.6) ** 2) * ry * 0.9, dx + k * 22, y + Math.sqrt(1 - (k / 4.6) ** 2) * ry * 0.9 - 2, { grosor: 1.6, pasa: 0, boceto: false, color: C.oscuro });
  }
  const top = -n * g, dx = 6 * Math.sin((n - 1) * 2.3);
  s += elipse(dx, top, r, ry, { relleno: o.acento ? C.acentoClaro : C.palido, grosor: 3.6 }) + elipse(dx, top, r * 0.74, ry * 0.7, { grosor: 2.2, boceto: false, color: C.oscuro });
  return poner(s, o);
}
// un billete (sin marcas reales), centrado en (x, y); s = 1 mide 360 × 180; acento: rojo; texto: lo de la esquina
export function billete(o = {}) {
  const w = 360, h = 180, fondo = o.acento ? C.acentoPapel : C.palido;
  let s = rect(-w / 2, -h / 2, w, h, { relleno: fondo, grosor: 4 });
  s += rect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, { grosor: 2.4, boceto: false, color: o.acento ? C.acento : C.medio });
  s += elipse(0, 0, 50, 56, { relleno: o.acento ? C.acentoClaro : C.claro, grosor: 3 });
  s += curva([[-26, 30], [0, -8], [26, 30]], { grosor: 2.4, boceto: false }) + elipse(0, -18, 16, 18, { grosor: 2.4, boceto: false });
  for (let i = 0; i < 4; i++) s += linea(-w / 2 + 40, -30 + i * 20, -80, -30 + i * 20, { grosor: 2, pasa: 0, boceto: false, color: C.medio });
  s += elipse(w / 2 - 70, h / 2 - 54, 24, 24, { relleno: o.acento ? C.acento : C.claro, grosor: 2.6, boceto: false });
  if (o.texto) s += o.texto;
  return poner(s, o);
}
// una casa de frente, apoyada en (x, y) (el centro del suelo); s = 1 mide 560 × 640. luz: las ventanas encendidas
// (true, o "acento" para la que importa)
export function casa(o = {}) {
  let s = `<ellipse cx="20" cy="10" rx="330" ry="34" fill="#000" opacity="0.25"/>`;
  s += rect(120, -600, 70, 150, { relleno: C.medio, grosor: 3.8 });
  s += sombreado("M-250,-380 L250,-380 L250,0 L-250,0 Z", o.relleno || C.palido, -70, 0, { sombra: C.claro });
  s += poligono([[-300, -370], [0, -630], [300, -370]], { relleno: C.oscuro, grosor: 4.4 });
  for (let i = 0; i < 5; i++) s += linea(-240 + i * 30, -390 - i * 26, 240 - i * 30, -390 - i * 26, { grosor: 2, pasa: 0, boceto: false, color: C.medio });
  s += rect(-60, -220, 120, 220, { relleno: C.tela, grosor: 4 }) + elipse(36, -110, 9, 9, { relleno: C.palido, grosor: 2.4 });
  for (const [vx, i] of [[-200, 0], [90, 1]]) {
    const lz = o.luz === true || (o.luz === "acento" && i === 1) || (Array.isArray(o.luz) && o.luz[i]);
    const roja = o.luz === "acento" && i === 1;
    if (lz) s += `<rect x="${vx - 20}" y="-320" width="150" height="140" fill="${roja ? C.acento : C.blanco}" opacity="0.5" filter="url(#halo)"/>`;
    s += rect(vx, -300, 110, 100, { relleno: lz ? (roja ? C.acentoClaro : C.blanco) : C.tinta, grosor: 4 });
    s += linea(vx + 55, -300, vx + 55, -200, { grosor: 3, pasa: 0, boceto: false }) + linea(vx, -250, vx + 110, -250, { grosor: 3, pasa: 0, boceto: false });
  }
  return poner(s, o);
}
// un árbol, apoyado en (x, y); s = 1 mide 440 × 700; hojas: el color de la copa
export function arbol(o = {}) {
  let s = `<ellipse cx="20" cy="8" rx="200" ry="26" fill="#000" opacity="0.25"/>`;
  s += trazo("M-40,0 L-30,-260 L-90,-360 L-60,-370 L-14,-300 L-10,-420 L20,-420 L24,-300 L80,-380 L100,-360 L36,-250 L44,0 Z", { relleno: C.tela, grosor: 4 });
  s += curva([[-10, -40], [-4, -180]], { grosor: 2.2, boceto: false }) + curva([[20, -80], [16, -200]], { grosor: 2.2, boceto: false });
  // la copa: una nube de cinco bultos con su sombra plana abajo a la derecha
  const pts = [];
  for (let i = 0; i < 21; i++) { const a = i / 21 * 2 * Math.PI, r = 210 * (1 + 0.1 * Math.abs(Math.cos(a * 3.5))); pts.push([Math.cos(a) * r * 1.08, -500 + Math.sin(a) * r * 0.88]); }
  s += sombreado(curvaD(pts, true), o.hojas || C.claro, -70, -46, { sombra: C.tela });
  for (const [x, y] of [[-90, -540], [40, -580], [100, -450], [-40, -420]]) s += curva([[x - 24, y + 8], [x, y - 10], [x + 24, y + 6]], { grosor: 2.4, color: C.oscuro, boceto: false });
  return poner(s, o);
}
// una rueda dentada, centrada en (x, y) de radio r; dientes; gira: grados (gira: t * 40 para que gire); acento: roja
export function engranaje(o = {}) {
  const r = o.r || 150, n = o.dientes || 10, pts = [];
  for (let i = 0; i < n; i++) {
    const a0 = i / n * 2 * Math.PI, d = Math.PI / n;
    pts.push([a0 - d * 0.5, r * 0.84], [a0 - d * 0.32, r], [a0 + d * 0.32, r], [a0 + d * 0.5, r * 0.84]);
  }
  const d = "M" + pts.map(([a, rr]) => f(Math.cos(a) * rr) + "," + f(Math.sin(a) * rr)).join(" L") + " Z";
  let s = sombreado(d, o.acento ? C.acento : C.claro, -r * 0.16, -r * 0.1, { sombra: o.acento ? "#8e0f0f" : C.tela });
  s += elipse(0, 0, r * 0.58, r * 0.58, { grosor: 2.6, boceto: false, color: C.oscuro });
  s += elipse(0, 0, r * 0.24, r * 0.24, { relleno: C.oscuro, grosor: 3.6 });
  return poner(s, { ...o, rot: (o.rot || 0) + (o.gira || 0) });
}
