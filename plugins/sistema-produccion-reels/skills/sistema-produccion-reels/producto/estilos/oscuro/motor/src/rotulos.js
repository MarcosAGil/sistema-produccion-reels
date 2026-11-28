// rotulos.js: la letra y las marcas del look oscuro. Texto con la letra de los subtítulos (Open Sans 800) pasado por el
// mismo temblor que el lápiz, cifras grandes, rótulos de papel con cinta, etiquetas con su hilo, flechas a mano, el
// círculo rojo que rodea lo importante, tachones, ticks, una gráfica de barras, los pasos de un proceso y la lupa.
// Todo lo que pone texto lo pone en MAYÚSCULAS si no dices otra cosa (mayus: false): a lápiz se leen mejor.
import { C, LETRA, f, id, trazo, linea, elipse, rect, redondo, poligono, curva, curvaD, grupo, poner, recorta } from "./trazo.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// un texto en (x, y) (la línea de abajo de las letras). o: { tam (64), color (tinta), borde (sin borde; un color: el
// contorno grueso, para que se lea encima de lo que sea), ancla: 'middle' | 'start' | 'end', mayus (true), rot,
// opacidad, espacio (entre letras) }
export function texto(t, x, y, o = {}) {
  const tam = o.tam || 64, s = o.mayus === false ? String(t) : String(t).toUpperCase();
  const comun = `x="${f(x)}" y="${f(y)}" font-family="${LETRA}" font-weight="800" font-size="${f(tam)}" text-anchor="${o.ancla || "middle"}"${o.espacio ? ` letter-spacing="${o.espacio}"` : ""}`;
  let out = "";
  if (o.borde) out += `<text ${comun} fill="${o.borde}" stroke="${o.borde}" stroke-width="${f(tam * 0.16)}" stroke-linejoin="round" filter="url(#roughT)">${esc(s)}</text>`;
  out += `<text ${comun} fill="${o.color || C.tinta}" filter="url(#roughT)">${esc(s)}</text>`;
  const g = o.rot ? grupo(out, `rotate(${f(o.rot)} ${f(x)} ${f(y)})`) : out;
  return o.opacidad != null ? `<g opacity="${o.opacidad}">${g}</g>` : g;
}
// una cifra enorme a lápiz: el número con contorno de tinta, una copia de tinta desplazada (el volumen) y un subrayado
// hecho a mano. tam (260), color (blanco; acento: rojo), entra: 0..1 (sube y crece un poco al llegar), sub: el texto
// pequeño de debajo («al año», «de cada 10»...)
export function cifra(t, x, y, o = {}) {
  const tam = o.tam || 260, u = o.entra == null ? 1 : Math.max(0, Math.min(1, o.entra));
  const k = 0.7 + 0.3 * (1 - Math.pow(1 - u, 3)) + 0.06 * Math.sin(Math.PI * u), op = Math.min(1, u * 3);
  const color = o.acento ? C.acento : o.color || C.blanco;
  let s = texto(t, 14, 16, { tam, color: C.tinta, mayus: false });
  s += texto(t, 0, 0, { tam, color, borde: C.tinta, mayus: false });
  const ancho = tam * 0.56 * String(t).length;
  if (o.subraya !== false) s += curva([[-ancho * 0.5, tam * 0.16], [0, tam * 0.2], [ancho * 0.5, tam * 0.12]], { grosor: 7, color: o.acento ? C.tinta : C.acento, dibuja: o.subraya == null ? u : o.subraya, boceto: false });
  if (o.sub) s += texto(o.sub, 0, tam * 0.16 + 90, { tam: o.tamSub || 58, color: C.blanco, borde: C.tinta });
  return `<g opacity="${f(op)}">${grupo(s, `translate(${f(x)},${f(y + (1 - u) * 40)}) rotate(${f(o.rot || 0)}) scale(${f(k)})`)}</g>`;
}
// un rótulo de papel (un trozo de papel claro algo torcido, con cinta arriba) con un texto; centrado en (x, y).
// tam (56), ancho (lo que mide el texto, o el que digas), rot (-3), acento: papel rojizo y letra roja; cinta (true)
export function rotulo(t, x, y, o = {}) {
  const tam = o.tam || 56, txt = o.mayus === false ? String(t) : String(t).toUpperCase();
  const w = o.ancho || Math.max(160, txt.length * tam * 0.66 + tam * 0.9), h = tam * 1.7;
  let s = `<rect x="${f(-w / 2 + 12)}" y="${f(-h / 2 + 14)}" width="${f(w)}" height="${f(h)}" fill="#000" opacity="0.3"/>`;
  s += trazo(`M${f(-w / 2)},${f(-h / 2)} L${f(w / 2)},${f(-h / 2 + 4)} L${f(w / 2 - 4)},${f(h / 2)} L${f(-w / 2 + 3)},${f(h / 2 - 3)} Z`, { relleno: o.acento ? C.acentoPapel : o.papel || C.blanco, grosor: 3.6 });
  s += texto(txt, 0, tam * 0.36, { tam, color: o.acento ? C.acento : C.tinta, mayus: false });
  if (o.cinta !== false) s += `<g transform="rotate(${f(-8 + (o.rot || -3))})"><rect x="-56" y="${f(-h / 2 - 20)}" width="112" height="40" fill="${C.palido}" opacity="0.75"/></g>`;
  return poner(s, { x, y, rot: o.rot == null ? -3 : o.rot, s: o.s || 1 });
}
// una etiqueta: un rótulo en (x, y) con un hilo hasta el punto (px, py) que señala, rematado con un punto.
// o: lo de rotulo(); dibuja: 0..1 el hilo que se dibuja
export function etiqueta(t, x, y, px, py, o = {}) {
  const s = curva([[x, y], [(x + px) / 2 + (o.comba || 30), (y + py) / 2 - 20], [px, py]], { grosor: 3.4, dibuja: o.dibuja, boceto: false, color: o.acento ? C.acento : C.tinta });
  const punto = o.dibuja == null || o.dibuja > 0.9 ? elipse(px, py, 12, 12, { relleno: o.acento ? C.acento : C.blanco, grosor: 3 }) : "";
  return s + punto + rotulo(t, x, y, o);
}
// una flecha a mano de (x1, y1) a (x2, y2): curva (-1..1, cuánto se comba y hacia qué lado), grosor (7), acento: roja,
// dibuja: 0..1 (se dibuja sola; la punta sale al final), punta: 'abierta' | 'llena'
export function flecha(x1, y1, x2, y2, o = {}) {
  const cv = o.curva == null ? 0.2 : o.curva, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / L, ny = (x2 - x1) / L, cx = mx + nx * L * cv * 0.5, cy = my + ny * L * cv * 0.5;
  const color = o.acento ? C.acento : o.color || C.tinta, gr = o.grosor || 7, dib = o.dibuja;
  let s = trazo(`M${f(x1)},${f(y1)} Q${f(cx)},${f(cy)} ${f(x2)},${f(y2)}`, { grosor: gr, color, dibuja: dib, boceto: false });
  if (dib == null || dib > 0.88) {
    const a = Math.atan2(y2 - cy, x2 - cx), p = gr * 6, ab = 0.5;
    const A = [x2 - Math.cos(a - ab) * p, y2 - Math.sin(a - ab) * p], B = [x2 - Math.cos(a + ab) * p, y2 - Math.sin(a + ab) * p];
    s += o.punta === "llena" ? poligono([A, [x2 + Math.cos(a) * 6, y2 + Math.sin(a) * 6], B], { relleno: color, grosor: 3, color }) :
      trazo(`M${f(A[0])},${f(A[1])} L${f(x2)},${f(y2)} L${f(B[0])},${f(B[1])}`, { grosor: gr, color, boceto: false });
  }
  return s;
}
// el círculo rojo de rotulador que rodea lo importante: una vuelta y un poco más, algo torcida. (x, y) el centro,
// rx, ry; dibuja: 0..1 (se dibuja sola); color (acento)
export function rodea(x, y, rx, ry, o = {}) {
  const pts = [];
  for (let i = 0; i <= 26; i++) { const a = -2.2 + i / 22 * 2 * Math.PI, k = 1 + 0.08 * Math.sin(i * 1.7) + (i > 22 ? 0.07 : 0); pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k * (1 - 0.04 * i / 26)]); }
  return trazo(curvaD(pts), { grosor: o.grosor || 8, color: o.color || C.acento, dibuja: o.dibuja, boceto: false });
}
// tachar: dos rayas en aspa sobre un rectángulo (x, y, w, h); dibuja: 0..1
export function tacha(x, y, w, h, o = {}) {
  const d = o.dibuja == null ? 1 : o.dibuja, c = o.color || C.acento;
  return trazo(`M${f(x)},${f(y)} L${f(x + w)},${f(y + h)}`, { grosor: o.grosor || 10, color: c, dibuja: Math.min(1, d * 2), boceto: false }) +
    (d > 0.5 ? trazo(`M${f(x + w)},${f(y)} L${f(x)},${f(y + h)}`, { grosor: o.grosor || 10, color: c, dibuja: (d - 0.5) * 2, boceto: false }) : "");
}
// subrayar de (x1, y) a (x2, y) con una raya de rotulador algo ondulada; dibuja: 0..1
export function subraya(x1, x2, y, o = {}) {
  return curva([[x1, y + 4], [(x1 * 2 + x2) / 3, y - 4], [(x1 + x2 * 2) / 3, y + 6], [x2, y - 2]], { grosor: o.grosor || 9, color: o.color || C.acento, dibuja: o.dibuja, boceto: false });
}
// un tick (bien) o una cruz (mal) en (x, y); s = 1 mide 120; dibuja: 0..1; acento: rojo (si no, tinta)
export function tick(x, y, o = {}) {
  const s = o.s || 1;
  return poner(trazo("M-56,4 L-14,46 L60,-54", { grosor: 12, color: o.acento ? C.acento : o.color || C.tinta, dibuja: o.dibuja, boceto: false }), { x, y, s });
}
export function cruz(x, y, o = {}) { const s = (o.s || 1) * 100; return tacha(x - s / 2, y - s / 2, s, s, { ...o, grosor: 12 * (o.s || 1) }); }
// una gráfica de barras a lápiz: base en (x, y), ancho w, alto máximo h; valores (los altos, en la escala que quieras);
// marcada: el número de barra en rojo; crece: 0..1 (suben una detrás de otra); rotulos: textos de debajo; cifras: true
// pone el valor encima de cada barra
export function barras(x, y, w, h, valores, o = {}) {
  const n = valores.length, max = o.max || Math.max(...valores), hueco = w / n, bw = hueco * 0.62, cr = o.crece == null ? 1 : o.crece;
  let s = "";
  valores.forEach((v, i) => {
    const u = Math.max(0, Math.min(1, cr * (n * 0.6 + 1) - i * 0.6)), e = 1 - Math.pow(1 - u, 3), bh = h * v / max * e, bx = x + i * hueco + (hueco - bw) / 2, roja = i === o.marcada;
    if (bh > 2) {
      s += `<rect x="${f(bx + 12)}" y="${f(y - bh + 12)}" width="${f(bw)}" height="${f(bh - 12)}" fill="#000" opacity="0.3"/>`;
      s += rect(bx, y - bh, bw, bh, { relleno: roja ? C.acento : C.claro, grosor: 4.2 });
      if (!roja) for (let k = 1; k < bh / 40; k++) s += linea(bx + 8, y - bh + k * 40, bx + 30, y - bh + k * 40 - 18, { grosor: 2, pasa: 0, boceto: false, color: C.medio });
      if (o.cifras && u > 0.95) s += texto(o.formato ? o.formato(v) : String(v), bx + bw / 2, y - bh - 22, { tam: o.tamCifra || 48, color: roja ? C.acento : C.blanco, borde: C.tinta });
    }
    if (o.rotulos) s += texto(o.rotulos[i], bx + bw / 2, y + 66, { tam: o.tamRotulo || 40, color: C.blanco, borde: C.tinta });
  });
  return s + linea(x - 10, y, x + w + 10, y, { grosor: 5 });
}
// los pasos de un proceso: un círculo de papel por punto ([[x, y], ...]) unidos por flechas. r (90), hecho: cuántos
// pasos se han dado (0..n, con decimales: la flecha que va se está dibujando), activo: el paso en rojo,
// dentro(i, x, y, r): lo que se dibuja en cada círculo (una cosa pequeña, un número con texto())
export function pasos(puntos, o = {}) {
  const r = o.r || 90, hecho = o.hecho == null ? puntos.length : o.hecho;
  let s = "";
  for (let i = 0; i < puntos.length - 1; i++) {
    const [ax, ay] = puntos[i], [bx, by] = puntos[i + 1], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    const d = Math.max(0, Math.min(1, hecho - i));
    if (d > 0) s += flecha(ax + ux * (r + 18), ay + uy * (r + 18), bx - ux * (r + 22), by - uy * (r + 22), { curva: o.curva == null ? 0.18 : o.curva, dibuja: d, acento: o.activo === i + 1 && d < 1 });
  }
  puntos.forEach(([x, y], i) => {
    const visto = i <= hecho + 0.01, act = i === o.activo;
    s += `<circle cx="${f(x + 12)}" cy="${f(y + 14)}" r="${r}" fill="#000" opacity="0.28"/>`;
    s += elipse(x, y, r, r, { relleno: act ? C.acentoPapel : visto ? C.blanco : C.claro, grosor: act ? 6 : 4.2, color: act ? C.acento : C.tinta });
    if (o.dentro) s += o.dentro(i, x, y, r);
  });
  return s;
}
// la lupa: el cristal de radio r centrado en (x, y) enseña lo de dentro AUMENTADO (zoom veces, alrededor de (x, y));
// dentro: el svg que se ve a través (dibújalo en coordenadas del dibujo); mango: el ángulo (grados, 45 abajo derecha)
export function lupa(x, y, r, o = {}) {
  const z = o.zoom || 2, a = (o.mango == null ? 45 : o.mango) * Math.PI / 180, cid = id("lupa");
  const mx = x + Math.cos(a) * r, my = y + Math.sin(a) * r, ex = x + Math.cos(a) * (r + 240), ey = y + Math.sin(a) * (r + 240);
  let s = `<line x1="${f(mx)}" y1="${f(my)}" x2="${f(ex)}" y2="${f(ey)}" stroke="${C.tinta}" stroke-width="64" stroke-linecap="round" filter="url(#rough)"/>`;
  s += `<line x1="${f(mx)}" y1="${f(my)}" x2="${f(ex)}" y2="${f(ey)}" stroke="${C.oscuro}" stroke-width="50" stroke-linecap="round" filter="url(#rough)"/>`;
  s += `<clipPath id="${cid}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/></clipPath>`;
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${o.fondo || C.palido}"/>`;
  if (o.dentro) s += `<g clip-path="url(#${cid})"><g transform="translate(${f(x)},${f(y)}) scale(${z}) translate(${f(-x)},${f(-y)})">${o.dentro}</g></g>`;
  s += `<g clip-path="url(#${cid})" opacity="0.35">${curva([[x - r * 0.6, y - r * 0.2], [x - r * 0.4, y - r * 0.55], [x - r * 0.05, y - r * 0.7]], { grosor: 14, color: C.blanco, boceto: false })}</g>`;
  s += elipse(x, y, r, r, { grosor: 14 }) + elipse(x, y, r + 14, r + 14, { grosor: 4, color: C.medio, boceto: false });
  return s;
}
