// interfaz.js: lo que se ve dentro de una pantalla, a lápiz: ventanas de programa, renglones de texto, botones, barras
// de progreso, el puntero, avisos y la consola. Sin letras reales salvo las que pongas con rotulos.texto: un renglón
// gris es un texto. El rojo marca LA fila, EL botón o EL aviso del que habla la voz.
// Todo va en coordenadas del dibujo; dentro de monitor/movil se usa su pantalla(px, py, pw, ph).
import { C, f, id, trazo, linea, elipse, rect, redondo, poligono, azar } from "./trazo.js";

// una ventana de programa (x, y, w, h): la barra de arriba con sus tres puntos grises y lo de dentro.
// oscura: fondo oscuro (una consola, un editor); dentro: (x, y, w, h) => svg, el contenido (recortado)
export function ventanaApp(x, y, w, h, o = {}) {
  const barra = Math.max(44, h * 0.08), cid = id("app");
  let s = `<rect x="${f(x + 14)}" y="${f(y + 18)}" width="${f(w)}" height="${f(h)}" rx="18" fill="#000" opacity="0.3"/>`;
  s += redondo(x, y, w, h, 18, { relleno: o.oscura ? C.oscuro : C.blanco, grosor: 4.2 });
  s += trazo(`M${f(x)},${f(y + barra)} L${f(x)},${f(y + 18)} Q${f(x)},${f(y)} ${f(x + 18)},${f(y)} L${f(x + w - 18)},${f(y)} Q${f(x + w)},${f(y)} ${f(x + w)},${f(y + 18)} L${f(x + w)},${f(y + barra)} Z`, { relleno: o.oscura ? C.tinta : C.claro, grosor: 3.4, boceto: false });
  for (let i = 0; i < 3; i++) s += `<circle cx="${f(x + 30 + i * 30)}" cy="${f(y + barra / 2)}" r="9" fill="${o.oscura ? C.medio : C.oscuro}"/>`;
  if (o.titulo !== false) s += `<rect x="${f(x + w * 0.36)}" y="${f(y + barra / 2 - 6)}" width="${f(w * 0.28)}" height="12" rx="6" fill="${o.oscura ? C.medio : C.medio}"/>`;
  if (o.dentro) s += `<clipPath id="${cid}"><rect x="${f(x)}" y="${f(y + barra)}" width="${f(w)}" height="${f(h - barra)}"/></clipPath><g clip-path="url(#${cid})">${o.dentro(x, y + barra, w, h - barra)}</g>`;
  return s;
}
// n renglones de texto de mentira desde (x, y), de ancho w: largos con semilla, el último más corto.
// alto (16), hueco (34), color, marcada: el número de renglón en rojo, escribe: 0..1 cuánto texto se ha escrito ya
export function renglones(x, y, w, n, o = {}) {
  const r = azar(o.semilla || "renglones"), alto = o.alto || 16, hueco = o.hueco || 34;
  let s = "", total = 0;
  const largos = [];
  for (let i = 0; i < n; i++) { const l = w * (i === n - 1 ? 0.35 + 0.2 * r() : 0.62 + 0.38 * r()); largos.push(l); total += l; }
  let queda = o.escribe == null ? Infinity : total * o.escribe;
  for (let i = 0; i < n; i++) {
    const l = Math.min(largos[i], Math.max(0, queda)); queda -= largos[i];
    if (l <= 0) break;
    const roja = i === o.marcada;
    s += `<rect x="${f(x)}" y="${f(y + i * hueco)}" width="${f(l)}" height="${alto}" rx="${alto / 2}" fill="${roja ? C.acento : o.color || C.medio}"/>`;
  }
  return s;
}
// un botón redondeado (x, y, w, h); acento: rojo; pulsado: 0..1 (se hunde); texto: el svg de dentro (rotulos.texto)
export function boton(x, y, w, h, o = {}) {
  const p = o.pulsado || 0, dy = 8 * p;
  let s = redondo(x, y + 10, w, h, h / 2, { relleno: C.tinta, grosor: 0 });
  s += redondo(x, y + dy, w, h, h / 2, { relleno: o.acento ? C.acento : C.claro, grosor: 4 });
  if (!p) s += `<rect x="${f(x + h * 0.4)}" y="${f(y + h * 0.16)}" width="${f(w - h * 0.8)}" height="${f(h * 0.22)}" rx="${f(h * 0.11)}" fill="#fff" opacity="0.3"/>`;
  if (o.texto) s += `<g transform="translate(0,${f(dy)})">${o.texto}</g>`;
  else s += `<rect x="${f(x + w * 0.25)}" y="${f(y + dy + h / 2 - 8)}" width="${f(w * 0.5)}" height="16" rx="8" fill="${o.acento ? C.blanco : C.oscuro}"/>`;
  return s;
}
// una barra de progreso (x, y, w, h) llena hasta u (0..1); acento: el relleno en rojo
export function progreso(x, y, w, h, u, o = {}) {
  let s = redondo(x, y, w, h, h / 2, { relleno: C.oscuro, grosor: 4 });
  const lw = Math.max(0, Math.min(1, u)) * (w - 12);
  if (lw > h * 0.3) s += redondo(x + 6, y + 6, lw, h - 12, (h - 12) / 2, { relleno: o.acento ? C.acento : C.palido, grosor: 2.4, boceto: false });
  return s;
}
// el puntero del ratón (la flecha) con la punta en (x, y); s = 1 mide 60 × 90; pulsa: 0..1 un anillo que se abre
export function cursor(x, y, o = {}) {
  const s = o.s || 1;
  let out = "";
  if (o.pulsa) out += elipse(x, y, 30 + 60 * o.pulsa, 30 + 60 * o.pulsa, { grosor: 4 * (1 - o.pulsa), color: C.acento, boceto: false });
  const P = [[0, 0], [0, 78], [20, 60], [34, 92], [48, 86], [34, 54], [60, 54]].map(([a, b]) => [x + a * s, y + b * s]);
  return out + poligono(P, { relleno: C.blanco, grosor: 4 });
}
// un aviso (notificación) en lo alto de una pantalla: la tarjeta con su icono y dos renglones, que baja con u (0..1)
export function aviso(x, y, w, u = 1, o = {}) {
  const h = w * 0.24, dy = (1 - u) * -(h + 40);
  let s = redondo(x, y + dy, w, h, h * 0.28, { relleno: C.blanco, grosor: 3.6 });
  s += redondo(x + h * 0.2, y + dy + h * 0.2, h * 0.6, h * 0.6, h * 0.16, { relleno: o.acento ? C.acento : C.medio, grosor: 2.6, boceto: false });
  s += `<rect x="${f(x + h)}" y="${f(y + dy + h * 0.26)}" width="${f(w * 0.36)}" height="${f(h * 0.14)}" rx="4" fill="${C.oscuro}"/>`;
  s += `<rect x="${f(x + h)}" y="${f(y + dy + h * 0.56)}" width="${f(w * 0.56)}" height="${f(h * 0.12)}" rx="4" fill="${C.claro}"/>`;
  return s;
}
// una lista de filas (x, y, w): un círculo, dos renglones y una marca a la derecha por fila (correos, pedidos, tareas,
// contactos...). filas, alto (92), marcada: la fila en rojo, baja: cuánto se ha desplazado (en filas)
export function lista(x, y, w, h, o = {}) {
  const fh = o.alto || 92, filas = o.filas || Math.ceil(h / fh), baja = o.baja || 0, primera = Math.floor(baja), desp = (baja - primera) * fh, cid = id("lista");
  let s = `<clipPath id="${cid}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></clipPath><g clip-path="url(#${cid})">`;
  for (let k = 0; k < filas + 2; k++) {
    const i = primera + k, ry = y + k * fh - desp, marc = i === o.marcada, sem = (i * 7919) % 97 / 97;
    if (marc) s += rect(x, ry, w, fh, { relleno: C.acentoPapel, grosor: 0 }) + `<rect x="${f(x)}" y="${f(ry)}" width="10" height="${f(fh)}" fill="${C.acento}"/>`;
    s += `<circle cx="${f(x + 44)}" cy="${f(ry + fh / 2)}" r="${f(fh * 0.24)}" fill="${marc ? C.acento : C.claro}" stroke="${C.tinta}" stroke-width="2"/>`;
    s += `<rect x="${f(x + 84)}" y="${f(ry + fh * 0.26)}" width="${f(w * (0.22 + 0.12 * sem))}" height="${f(fh * 0.15)}" rx="4" fill="${marc ? C.acento : C.oscuro}"/>`;
    s += `<rect x="${f(x + 84)}" y="${f(ry + fh * 0.56)}" width="${f(w * (0.42 + 0.2 * ((sem * 3) % 1)))}" height="${f(fh * 0.11)}" rx="4" fill="${C.claro}"/>`;
    s += `<rect x="${f(x + w - 90)}" y="${f(ry + fh * 0.28)}" width="56" height="${f(fh * 0.12)}" rx="4" fill="${marc ? C.acento : C.claro}"/>`;
    s += linea(x, ry + fh, x + w, ry + fh, { grosor: 1.6, color: C.palido, pasa: 0, boceto: false });
  }
  return s + "</g>";
}
// la consola: un fondo oscuro con renglones de código claros sangrados, el símbolo de la línea y el cursor que parpadea.
// n renglones; escribe: 0..1; t: el segundo (para el parpadeo); marcada: el renglón en rojo (un error, el resultado)
export function consola(x, y, w, h, o = {}) {
  const n = o.n || 8, hueco = Math.min(52, (h - 40) / n), r = azar(o.semilla || "consola");
  let s = rect(x, y, w, h, { relleno: C.tinta, grosor: 0 });
  const total = n, hechas = o.escribe == null ? n : o.escribe * n;
  let ultimo = [x + 30, y + 30];
  for (let i = 0; i < Math.min(n, Math.ceil(hechas)); i++) {
    const ry = y + 30 + i * hueco, sang = (i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2) * 30, frac = Math.min(1, hechas - i);
    s += poligono([[x + 24, ry], [x + 38, ry + 9], [x + 24, ry + 18]], { grosor: 2.6, color: C.claro, boceto: false }, false);
    let cx = x + 56 + sang;
    const trozos = 1 + Math.floor(r() * 3);
    for (let k = 0; k < trozos; k++) {
      const lw = (40 + r() * 140) * frac, col = i === o.marcada ? C.acento : k === 0 ? C.palido : k === 1 ? C.claro : C.sombra;
      if (cx + lw > x + w - 30) break;
      s += `<rect x="${f(cx)}" y="${f(ry)}" width="${f(lw)}" height="18" rx="4" fill="${col}"/>`;
      cx += lw + 14;
    }
    ultimo = [cx, ry];
  }
  if (((o.t || 0) * 2) % 2 < 1.2) s += `<rect x="${f(ultimo[0])}" y="${f(ultimo[1] - 2)}" width="16" height="24" fill="${C.palido}"/>`;
  return s;
}
