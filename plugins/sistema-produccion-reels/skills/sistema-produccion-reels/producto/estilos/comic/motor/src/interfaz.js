/* interfaz.js: pantallas, aplicaciones y datos dibujados como en un tebeo: tarjetas con contorno de tinta y sombra
   dura, colores planos, iconos gordos. Sirven solas, grandes, en mitad de la pantalla, o dentro de un móvil, un portátil
   o un monitor (objetos.js), dibujadas con (0, 0) arriba a la izquierda de la pantalla.

     C.app(140, 520, 800, 640, { titulo: C.COL.azul, contenido: (w, h) => C.lineas(40, 60, w - 80, 4) })
     C.aviso(160, 600, 760, "campana", 1)                   // una notificación que entra
     C.grafica(180, 700, 720, 520, [3, 5, 8], k)             // barras que crecen
     C.cursor(620, 880, 1, clic)                            // la flecha del ratón, que hace clic con clic de 0 a 1 */
(function () {
  "use strict";
  const K = window.Comic;
  const { INK, COL, f2, pts, el, g, poly, path, circ, rng, shade, clamp, lerp, ease, unico, caja, brillo } = K;
  const sombraDura = (x, y, w, h, r = 18) => el("rect", { x: x + 12, y: y + 14, width: w, height: h, rx: r, fill: INK });

  /** Una ventana de aplicación: barra de título de color con sus tres botones y el contenido (w, h) => svg debajo. */
  function app(x, y, w, h, o = {}) {
    const bar = o.barra || 70, id = unico("ap");
    let s = sombraDura(x, y, w, h) + el("rect", { x, y, width: w, height: h, rx: 18, fill: o.fondo || "#fbfaf4", stroke: INK, "stroke-width": K.OW });
    s += `<clipPath id="${id}"><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="18"/></clipPath>`;
    s += g([el("rect", { x, y, width: w, height: bar, fill: o.titulo || COL.azul }), el("line", { x1: x, y1: y + bar, x2: x + w, y2: y + bar, stroke: INK, "stroke-width": K.OW })], { "clip-path": `url(#${id})` });
    [COL.rojo, COL.amarillo, COL.verde].forEach((c, i) => { s += circ(x + 40 + i * 44, y + bar / 2, bar * 0.18, c, { "stroke-width": K.OW * 0.6 }); });
    // el contenido, recortado a la ventana: lo que se desplaza (renglones que suben) no se sale
    if (o.contenido) s += g(K.recorte(0, 0, w, h - bar, typeof o.contenido === "function" ? o.contenido(w, h - bar) : o.contenido, 14), { transform: `translate(${f2(x)} ${f2(y + bar)})` });
    return s;
  }
  /** Una ventana de terminal oscura (la consola de un ordenador): barra gris, fondo noche y renglones de «código» que
      se escriben y suben sin salirse. o: { renglones: n (14), semilla, sube: px que se han desplazado hacia arriba,
      escribe: { fila, k } el renglón que se está escribiendo ahora (k de 0 a 1) con el cursor PEGADO a su final (no
      parpadea: lo que se mueve es la línea que crece), colores: [...], alto: alto de renglón (52) }.
      Lo que se escribe a mano (una frase) va como la barra clara de su renglón; nunca letras de verdad. */
  function terminal(x, y, w, h, o = {}) {
    const n = o.renglones || 14, r = rng(o.semilla || 7), al = o.alto || 52, sube = o.sube || 0;
    const cols = o.colores || ["#7be07b", "#9fb6c8", "#ffcf3a", "#9fb6c8", "#7be07b"];
    const prompt = (px, py, c) => el("path", { d: `M${f2(px)} ${f2(py)} l${f2(al * 0.36)} ${f2(al * 0.26)} l${f2(-al * 0.36)} ${f2(al * 0.26)}`, fill: "none", stroke: c, "stroke-width": al * 0.14, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const contenido = (cw, ch) => {
      let s = el("rect", { x: 0, y: 0, width: cw, height: ch, fill: "#1c2230" });
      for (let i = 0; i < n; i++) {
        const py = 30 + i * al - sube, lw = (cw - 140) * (0.3 + r() * 0.65), c = cols[Math.floor(r() * cols.length)];
        if (py < -al || py > ch + al) continue;
        const esc = o.escribe && o.escribe.fila === i ? clamp(o.escribe.k) : (o.escribe && i > o.escribe.fila ? 0 : 1);
        if (esc <= 0 && !(o.escribe && o.escribe.fila === i)) continue;
        s += prompt(26, py, "#5d6b80");
        const largo = lw * esc;
        if (largo > 1) s += el("rect", { x: 74, y: py + al * 0.06, width: largo, height: al * 0.44, rx: al * 0.22, fill: c });
        if (o.escribe && o.escribe.fila === i) s += el("rect", { x: 84 + largo, y: py - al * 0.04, width: al * 0.34, height: al * 0.64, fill: "#fbfaf4" });
      }
      return s;
    };
    return app(x, y, w, h, { titulo: o.titulo || "#3a3f4a", fondo: "#1c2230", barra: o.barra, contenido });
  }
  /** Renglones de texto falso (barras redondeadas) desde (x, y), de ancho w: n renglones; k de 0 a 1 los escribe. */
  function lineas(x, y, w, n = 4, k = 1, color = "#c9c3b4", alto = 22, seed = 1) {
    const r = rng(seed);
    let s = "";
    for (let i = 0; i < n; i++) {
      const lw = w * (i === n - 1 ? 0.55 : 0.78 + r() * 0.22), u = clamp(k * n - i);
      if (u > 0) s += el("rect", { x, y: y + i * alto * 2, width: lw * u, height: alto, rx: alto / 2, fill: color });
    }
    return s;
  }
  /** Un botón gordo con texto (o sin él); pulsado de 0 a 1 lo hunde (se come su sombra). */
  function boton(x, y, w, h, txt = "", color = COL.verde, pulsado = 0) {
    const p = clamp(pulsado) * 10;
    let s = el("rect", { x: x + 4, y: y + 12, width: w, height: h, rx: h / 2, fill: shade(color, -0.4), stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x + p * 0.4, y: y + p, width: w, height: h, rx: h / 2, fill: color, stroke: INK, "stroke-width": K.OW });
    s += el("path", { d: `M${f2(x + h * 0.4 + p * 0.4)} ${f2(y + h * 0.3 + p)} L${f2(x + w * 0.45 + p * 0.4)} ${f2(y + h * 0.3 + p)}`, stroke: "#fff", "stroke-width": h * 0.1, "stroke-linecap": "round", opacity: 0.6 });
    if (txt) s += el("text", { x: x + w / 2 + p * 0.4, y: y + h / 2 + p + h * 0.02, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": h * 0.46, "text-anchor": "middle", "dominant-baseline": "central", fill: "#fff", stroke: INK, "stroke-width": h * 0.05, "paint-order": "stroke" }, txt);
    return s;
  }
  /** Una barra de progreso de ancho w: k de 0 a 1 la llena (con rayas que corren si t). */
  function barra(x, y, w, h = 60, k = 1, color = COL.verde, t = 0) {
    const id = unico("ba"), lw = Math.max(0, (w - 12) * clamp(k));
    let s = el("rect", { x, y, width: w, height: h, rx: h / 2, fill: "#e8e2d4", stroke: INK, "stroke-width": K.OW });
    if (lw > 2) {
      s += `<clipPath id="${id}"><rect x="${f2(x + 6)}" y="${f2(y + 6)}" width="${f2(lw)}" height="${f2(h - 12)}" rx="${f2((h - 12) / 2)}"/></clipPath>`;
      let rayas = el("rect", { x: x + 6, y: y + 6, width: lw, height: h - 12, fill: color });
      for (let xx = x - h + ((t * 120) % (h * 0.9)); xx < x + w; xx += h * 0.9) rayas += el("polygon", { points: pts([[xx, y + h], [xx + h * 0.4, y + h], [xx + h * 0.9, y], [xx + h * 0.5, y]]), fill: shade(color, 0.2) });
      s += g(rayas, { "clip-path": `url(#${id})` });
    }
    return s;
  }
  /** Un icono gordo centrado en (x, y), de tamaño s (a 1 mide unos 100): "campana", "sobre", "corazon", "euro",
      "usuario", "candado", "carrito", "estrella", "rayo", "ajustes", "nube", "casa". */
  function icono(tipo, x, y, s = 1, color = COL.amarillo) {
    const S = (v) => f2(v * s);
    let o = "";
    switch (tipo) {
      case "campana": o = path(`M${S(-40)} ${S(28)} Q${S(-40)} ${S(-44)} 0 ${S(-46)} Q${S(40)} ${S(-44)} ${S(40)} ${S(28)} L${S(52)} ${S(40)} L${S(-52)} ${S(40)} Z`, color) + circ(0, 52 * s, 13 * s, color) + circ(0, -50 * s, 8 * s, color); break;
      case "sobre": o = el("rect", { x: -55 * s, y: -38 * s, width: 110 * s, height: 76 * s, rx: 8 * s, fill: color, stroke: INK, "stroke-width": K.OW }) + path(`M${S(-52)} ${S(-34)} L0 ${S(8)} L${S(52)} ${S(-34)}`, "none"); break;
      case "corazon": o = path(`M0 ${S(48)} C${S(-90)} ${S(-10)} ${S(-40)} ${S(-75)} 0 ${S(-30)} C${S(40)} ${S(-75)} ${S(90)} ${S(-10)} 0 ${S(48)} Z`, color); break;
      case "euro": o = circ(0, 0, 55 * s, color) + el("text", { x: 0, y: 4 * s, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 78 * s, "text-anchor": "middle", "dominant-baseline": "central", fill: shade(color, -0.45) }, "€"); break;
      case "usuario": o = circ(0, -18 * s, 26 * s, color) + path(`M${S(-48)} ${S(52)} Q${S(-46)} ${S(10)} 0 ${S(10)} Q${S(46)} ${S(10)} ${S(48)} ${S(52)} Z`, color); break;
      case "candado": o = path(`M${S(-28)} ${S(-6)} L${S(-28)} ${S(-30)} A${S(28)} ${S(28)} 0 0 1 ${S(28)} ${S(-30)} L${S(28)} ${S(-6)}`, "none", { "stroke-width": 16 * s }) + el("rect", { x: -46 * s, y: -10 * s, width: 92 * s, height: 66 * s, rx: 10 * s, fill: color, stroke: INK, "stroke-width": K.OW }) + circ(0, 20 * s, 9 * s, INK); break;
      case "carrito": o = path(`M${S(-60)} ${S(-40)} L${S(-40)} ${S(-40)} L${S(-24)} ${S(22)} L${S(44)} ${S(22)} L${S(56)} ${S(-22)} L${S(-34)} ${S(-22)}`, "none", { "stroke-width": 10 * s }) + el("polygon", { points: pts([[-30 * s, -16 * s], [50 * s, -16 * s], [40 * s, 16 * s], [-22 * s, 16 * s]]), fill: color }) + circ(-16 * s, 42 * s, 11 * s, INK) + circ(36 * s, 42 * s, 11 * s, INK); break;
      case "estrella": { const q = []; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, d = (k % 2 ? 24 : 58) * s; q.push([Math.sin(a) * d, -Math.cos(a) * d]); } o = poly(q, color); break; }
      case "rayo": o = poly([[12 * s, -60 * s], [-36 * s, 8 * s], [-4 * s, 8 * s], [-14 * s, 60 * s], [36 * s, -10 * s], [4 * s, -10 * s]], color); break;
      case "ajustes": { for (let k = 0; k < 8; k++) o += el("rect", { x: -11 * s, y: -60 * s, width: 22 * s, height: 30 * s, rx: 5 * s, fill: color, stroke: INK, "stroke-width": K.OW * 0.8, transform: `rotate(${k * 45})` }); o += circ(0, 0, 40 * s, color) + circ(0, 0, 15 * s, "#fbfaf4"); break; }
      case "nube": o = circ(-28 * s, 8 * s, 28 * s, color) + circ(8 * s, -12 * s, 36 * s, color) + circ(38 * s, 10 * s, 24 * s, color) + el("rect", { x: -28 * s, y: 8 * s, width: 66 * s, height: 26 * s, fill: color }) + el("line", { x1: -56 * s, y1: 34 * s, x2: 62 * s, y2: 34 * s, stroke: INK, "stroke-width": K.OW }); break;
      case "casa": o = poly([[-56 * s, -4 * s], [0, -56 * s], [56 * s, -4 * s]], COL.rojo) + el("rect", { x: -40 * s, y: -6 * s, width: 80 * s, height: 60 * s, fill: color, stroke: INK, "stroke-width": K.OW }) + el("rect", { x: -12 * s, y: 18 * s, width: 24 * s, height: 36 * s, fill: INK }); break;
      default: o = circ(0, 0, 50 * s, color);
    }
    return g(o, { transform: `translate(${f2(x)} ${f2(y)})` });
  }
  /** Una notificación: tarjeta redondeada con su icono a la izquierda y dos renglones; k de 0 a 1 la hace entrar desde
      arriba con un bote. */
  function aviso(x, y, w, tipo = "campana", k = 1, color = COL.amarillo) {
    if (k <= 0) return "";
    const h = w * 0.24, e = k >= 1 ? 1 : ease.out(k), dy = -(1 - e) * 220 + Math.sin(Math.PI * clamp(k * 1.2)) * 18 * (k < 1 ? 1 : 0);
    let s = sombraDura(x, y, w, h, h * 0.3) + el("rect", { x, y, width: w, height: h, rx: h * 0.3, fill: "#fbfaf4", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x + h * 0.18, y: y + h * 0.18, width: h * 0.64, height: h * 0.64, rx: h * 0.16, fill: shade(color, 0.35), stroke: INK, "stroke-width": K.OW * 0.8 });
    s += icono(tipo, x + h * 0.5, y + h * 0.5, h * 0.0048, color);
    s += lineas(x + h * 1.05, y + h * 0.28, w - h * 1.4, 2, 1, "#c9c3b4", h * 0.14, 3);
    return g(s, { transform: `translate(0 ${f2(dy)})`, opacity: k < 0.2 ? k / 0.2 : undefined });
  }
  /** Un cursor de ratón (la flecha) con la punta en (x, y); clic de 0 a 1 hace un clic (se hunde y salen rayitas). */
  function cursor(x, y, s = 1, clic = 0) {
    const c = clamp(clic), hund = Math.sin(Math.PI * c) * 0.12;
    let o = poly([[0, 0], [0, 92], [24, 70], [42, 108], [60, 100], [42, 64], [74, 62]], "#fbfaf4", { "stroke-width": 7 });
    if (c > 0 && c < 1) for (const a of [200, 240, 280]) { const r = a * Math.PI / 180, d0 = 30 + c * 20, d1 = 55 + c * 40;
      o += el("line", { x1: Math.cos(r) * d0, y1: Math.sin(r) * d0, x2: Math.cos(r) * d1, y2: Math.sin(r) * d1, stroke: INK, "stroke-width": 8, "stroke-linecap": "round" }); }
    return g(o, { transform: `translate(${f2(x)} ${f2(y)}) scale(${f2(s * (1 - hund))})` });
  }
  /** Una gráfica de barras gordas en la caja (x, y, w, h): valores (la más alta llena la caja), k de 0 a 1 las hace
      crecer una detrás de otra, colores por barra. Sin ejes ni letras: las cifras van aparte (texto.js). */
  function grafica(x, y, w, h, valores, k = 1, colores) {
    const n = valores.length, max = Math.max(...valores), bw = w / (n * 1.45), gap = (w - bw * n) / (n + 1);
    const cols = colores || [COL.azul, COL.verde, COL.naranja, COL.morado, COL.rojo];
    let s = el("line", { x1: x - 20, y1: y + h, x2: x + w + 20, y2: y + h, stroke: INK, "stroke-width": K.OW * 1.4, "stroke-linecap": "round" });
    valores.forEach((v, i) => {
      const u = ease.out(clamp(k * n - i * 0.8)), bh = (v / max) * h * u;
      if (bh > 2) s += K.bloque(x + gap + i * (bw + gap), y + h - bh, bw, bh, bw * 0.35, cols[i % cols.length]);
    });
    return s;
  }

  Object.assign(K, { app, terminal, lineas, boton, barra, icono, aviso, cursor, grafica });
})();
