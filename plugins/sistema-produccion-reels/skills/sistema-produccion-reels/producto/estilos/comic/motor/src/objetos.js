/* objetos.js: cosas de todos los días hechas con las formas base (caja, bloque, ovalo, brillo): son el modelo de cómo
   se dibuja cualquier objeto nuevo en este look. Contorno de tinta, colores planos, la cara de sombra abajo a la
   derecha y el brillo arriba a la izquierda.

   Los muebles y lo que está de pie (mesa, silla, puerta, planta, árbol, casa, paquete) se ponen con la base en el
   suelo: (x, y) es el centro de abajo. Lo que se coge con la mano (móvil, moneda, taza, bombilla) va centrado en (x, y).
   Lo que sale en una pantalla (móvil, portátil, monitor, tele) se pasa como una función (w, h) => svg, que dibuja en
   la pantalla con (0, 0) arriba a la izquierda. */
(function () {
  "use strict";
  const K = window.Comic;
  const { INK, COL, f2, pts, el, g, poly, path, circ, rng, shade, clamp, lerp, ease, unico, caja, bloque, ovalo, brillo, mezcla, pon } = K;
  const enPantalla = (x, y, w, h, contenido, r = 10) => {
    const id = unico("pa");
    const dentro = typeof contenido === "function" ? contenido(w, h) : (contenido || "");
    return `<clipPath id="${id}"><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(r)}"/></clipPath>`
      + g([el("rect", { x, y, width: w, height: h, rx: r, fill: "#eaf6fb" }), g(dentro, { transform: `translate(${f2(x)} ${f2(y)})` }),
        el("polygon", { points: pts([[x + w * 0.62, y], [x + w * 0.8, y], [x + w * 0.25, y + h], [x + w * 0.07, y + h]]), fill: "#fff", opacity: 0.18 })], { "clip-path": `url(#${id})` })
      + el("rect", { x, y, width: w, height: h, rx: r, fill: "none", stroke: INK, "stroke-width": K.OW * 0.8 });
  };

  // ---------------------------------------------------------------- salas y pantallas
  /** Una tele de los 80 sobre su mueble; screenSvg se dibuja en la pantalla (en 640x480), con líneas y cristal. */
  function tv(x, y, w, screenSvg, opts = {}) {
    const h = w * 0.78, sw = w * 0.74, sh = sw * 0.75, sx = x - w / 2 + w * 0.06, sy = y - h + h * 0.1;
    let s = "";
    s += el("rect", { x: x - w / 2, y: y - h, width: w, height: h, rx: w * 0.05, fill: opts.wood || "#7a4a26", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x - w / 2 + w * 0.025, y: y - h + w * 0.025, width: w * 0.95, height: h - w * 0.05, rx: w * 0.035, fill: "none", stroke: shade(opts.wood || "#7a4a26", 0.2), "stroke-width": K.OW * 0.6 });
    const id = "scr" + Math.round(x) + "_" + Math.round(y);
    s += `<clipPath id="${id}"><rect x="${f2(sx)}" y="${f2(sy)}" width="${f2(sw)}" height="${f2(sh)}" rx="${f2(sw * 0.07)}"/></clipPath>`;
    s += el("rect", { x: sx, y: sy, width: sw, height: sh, rx: sw * 0.07, fill: "#111" });
    s += g([g(screenSvg, { transform: `translate(${f2(sx)} ${f2(sy)}) scale(${f2(sw / 640)})`, style: "filter:saturate(0.85) contrast(1.1)" }),
      el("rect", { x: sx, y: sy, width: sw, height: sh, fill: "url(#scan)" }),
      el("rect", { x: sx, y: sy, width: sw, height: sh, fill: "url(#tvvig)" }),
      el("rect", { x: sx, y: sy, width: sw, height: sh, fill: "url(#tvglass)" })], { "clip-path": `url(#${id})` });
    s += el("rect", { x: sx, y: sy, width: sw, height: sh, rx: sw * 0.07, fill: "none", stroke: INK, "stroke-width": K.OW * 1.4 });
    const px = x + w / 2 - w * 0.11;            // los mandos: dos ruedas y el altavoz
    s += circ(px, sy + sh * 0.18, w * 0.045, "#d8c8a0") + circ(px, sy + sh * 0.42, w * 0.045, "#d8c8a0");
    for (let k = 0; k < 5; k++) s += el("line", { x1: px - w * 0.05, y1: sy + sh * 0.62 + k * w * 0.025, x2: px + w * 0.05, y2: sy + sh * 0.62 + k * w * 0.025, stroke: INK, "stroke-width": K.OW * 0.6 });
    const cb = opts.cabinet || "#5a3a22", cw = w * 1.24, ch = w * 0.42, cx0 = x - cw / 2;
    s += el("rect", { x: cx0, y: y, width: cw, height: ch, fill: cb, stroke: INK, "stroke-width": K.OW });
    for (const k of [0, 1]) {                     // dos puertas con tirador
      const dx = cx0 + cw * (0.05 + k * 0.475);
      s += el("rect", { x: dx, y: y + ch * 0.12, width: cw * 0.425, height: ch * 0.76, rx: 6, fill: shade(cb, 0.08), stroke: INK, "stroke-width": K.OW * 0.7 });
      s += circ(dx + (k ? cw * 0.05 : cw * 0.375), y + ch * 0.5, w * 0.018, "#d8c8a0");
    }
    return s;
  }

  /** Una mesa vista de frente: el tablero (con su cara de arriba) a la altura h, de ancho w. Lo que va encima se apoya en
      y - h - 10. */
  function mesa(x, y, w = 560, h = 300, color = COL.madera) {
    const pata = (px) => el("rect", { x: px, y: y - h + 30, width: 30, height: h - 30, fill: shade(color, -0.25), stroke: INK, "stroke-width": K.OW });
    return pata(x - w / 2 + 24) + pata(x + w / 2 - 54) + bloque(x - w / 2, y - h, w, 38, 80, color);
  }
  /** Una silla de frente, el asiento a 95 * s del suelo (la altura de una persona sentada a escala s). flip -1 la gira. */
  function silla(x, y, s = 1, color = COL.rojo) {
    const sy = y - 95 * s, w = 210 * s;
    let o = el("rect", { x: x - w * 0.42, y: sy - 230 * s, width: w * 0.84, height: 210 * s, rx: 26 * s, fill: color, stroke: INK, "stroke-width": K.OW });
    o += el("rect", { x: x - w * 0.42 + 16 * s, y: sy - 214 * s, width: w * 0.84 - 32 * s, height: 30 * s, rx: 12 * s, fill: shade(color, 0.2) });
    for (const px of [x - w / 2 + 10 * s, x + w / 2 - 30 * s]) o += el("rect", { x: px, y: sy, width: 20 * s, height: 95 * s, fill: shade(color, -0.35), stroke: INK, "stroke-width": K.OW });
    return o + caja(x - w / 2, sy - 26 * s, w, 36 * s, color, { r: 10 * s, brillo: false });
  }
  /** Un paquete de cartón (o cualquier caja) con su cinta: ancho w, alto h, fondo d. o = { color, cinta: true, flechas: true }. */
  function paquete(x, y, w = 300, h = 220, d = 120, o = {}) {
    const c = o.color || COL.carton, x0 = x - w / 2, y0 = y - h, dx = d * 0.7, dy = -d * 0.55;
    let s = bloque(x0, y0, w, h, d, c, { brillo: false });
    if (o.cinta !== false) {
      s += el("polygon", { points: pts([[x0 + w * 0.42, y0], [x0 + w * 0.42 + dx, y0 + dy], [x0 + w * 0.58 + dx, y0 + dy], [x0 + w * 0.58, y0]]), fill: "#e8d9a8", stroke: INK, "stroke-width": K.OW * 0.6 });
      s += el("rect", { x: x0 + w * 0.42, y: y0, width: w * 0.16, height: h * 0.32, fill: "#e8d9a8", stroke: INK, "stroke-width": K.OW * 0.6 });
    }
    if (o.flechas !== false) for (const fx of [0.18, 0.3]) s += el("path", { d: `M${f2(x0 + w * fx)} ${f2(y - h * 0.18)} L${f2(x0 + w * fx)} ${f2(y - h * 0.42)} M${f2(x0 + w * fx - 12)} ${f2(y - h * 0.34)} L${f2(x0 + w * fx)} ${f2(y - h * 0.44)} L${f2(x0 + w * fx + 12)} ${f2(y - h * 0.34)}`,
      fill: "none", stroke: shade(c, -0.45), "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" });
    return s;
  }
  /** Un móvil de alto h centrado en (x, y), girado rot; pantalla = (w, h) => svg. */
  function movil(x, y, h = 380, pantalla, rot = 0, color = "#2a2d36") {
    const w = h * 0.5, sw = w * 0.86, sh = h * 0.86;
    let s = el("rect", { x: -w / 2 + 12, y: -h / 2 + 14, width: w, height: h, rx: w * 0.16, fill: INK, opacity: 0.25 });
    s += el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: w * 0.16, fill: color, stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: w / 2 - 2, y: -h * 0.22, width: 8, height: h * 0.12, rx: 3, fill: color, stroke: INK, "stroke-width": K.OW * 0.6 });
    s += enPantalla(-sw / 2, -sh / 2, sw, sh, pantalla, w * 0.1);
    s += el("rect", { x: -w * 0.14, y: -sh / 2 + 10, width: w * 0.28, height: h * 0.035, rx: h * 0.018, fill: color });
    return g(s, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})` });
  }
  /** Un portátil abierto de ancho w apoyado en (x, y) (el borde de delante de la base); pantalla = (w, h) => svg. */
  function portatil(x, y, w = 560, pantalla, color = "#b9c2cf") {
    const lh = w * 0.62, sw = w * 0.88, sh = lh * 0.84;
    let s = el("rect", { x: x - w / 2, y: y - 40 - lh, width: w, height: lh, rx: 18, fill: color, stroke: INK, "stroke-width": K.OW });
    s += enPantalla(x - sw / 2, y - 40 - lh + (lh - sh) / 2, sw, sh, pantalla, 6);
    s += poly([[x - w / 2, y - 40], [x + w / 2, y - 40], [x + w / 2 + 50, y], [x - w / 2 - 50, y]], shade(color, 0.12));
    s += el("rect", { x: x - w / 2 - 50, y: y - 4, width: w + 100, height: 18, rx: 8, fill: shade(color, -0.2), stroke: INK, "stroke-width": K.OW });
    for (let k = 0; k < 3; k++) s += el("line", { x1: x - w * 0.4 + k * 6, y1: y - 30 + k * 9, x2: x + w * 0.4 - k * 6, y2: y - 30 + k * 9, stroke: shade(color, -0.3), "stroke-width": 4, "stroke-dasharray": "14 6" });
    return s;
  }
  /** Una pantalla plana con su pie, base en (x, y), ancho w; pantalla = (w, h) => svg. */
  function monitor(x, y, w = 620, pantalla, color = "#2a2d36") {
    const h = w * 0.62;
    let s = poly([[x - 90, y], [x + 90, y], [x + 60, y - 30], [x - 60, y - 30]], shade(color, 0.15)) + el("rect", { x: x - 22, y: y - 110, width: 44, height: 90, fill: color, stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x - w / 2, y: y - 100 - h, width: w, height: h, rx: 16, fill: color, stroke: INK, "stroke-width": K.OW });
    return s + enPantalla(x - w / 2 + 18, y - 100 - h + 18, w - 36, h - 36, pantalla, 6);
  }
  /** Una moneda en (x, y), radio r; giro (grados) la hace dar vueltas (de canto a 90). simbolo: "€" o lo que quieras. */
  function moneda(x, y, r = 80, giro = 0, simbolo = "€", color = "#f2c230") {
    const c = Math.cos(giro * Math.PI / 180), rx = Math.max(r * 0.08, r * Math.abs(c));
    let s = el("ellipse", { cx: x + r * 0.12 * Math.sign(c || 1), cy: y, rx: rx, ry: r, fill: shade(color, -0.3), stroke: INK, "stroke-width": K.OW });
    s += el("ellipse", { cx: x, cy: y, rx, ry: r, fill: color, stroke: INK, "stroke-width": K.OW });
    if (Math.abs(c) > 0.3) {
      s += el("ellipse", { cx: x, cy: y, rx: rx * 0.78, ry: r * 0.78, fill: "none", stroke: shade(color, -0.25), "stroke-width": r * 0.06 });
      s += el("text", { x, y: y + r * 0.04, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": r, "text-anchor": "middle", "dominant-baseline": "central", fill: shade(color, -0.35),
        transform: `translate(${f2(x)} ${f2(y)}) scale(${f2(Math.abs(c))} 1) translate(${f2(-x)} ${f2(-y)})` }, simbolo);
      s += el("path", { d: `M${f2(x - rx * 0.6)} ${f2(y - r * 0.35)} Q${f2(x - rx * 0.5)} ${f2(y - r * 0.68)} ${f2(x - rx * 0.1)} ${f2(y - r * 0.72)}`, fill: "none", stroke: "#fff", "stroke-width": r * 0.1, "stroke-linecap": "round", opacity: 0.8 });
    }
    return s;
  }
  /** Un billete de ancho w centrado en (x, y), girado rot. Sin diseño de verdad: un valor y un óvalo. */
  function billete(x, y, w = 360, rot = 0, valor = "50", color = "#9ccf8a") {
    const h = w * 0.5;
    let s = el("rect", { x: -w / 2 + 10, y: -h / 2 + 10, width: w, height: h, rx: 8, fill: INK, opacity: 0.25 });
    s += el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 8, fill: color, stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: -w / 2 + 14, y: -h / 2 + 14, width: w - 28, height: h - 28, rx: 4, fill: "none", stroke: shade(color, -0.3), "stroke-width": 4 });
    s += el("ellipse", { cx: w * 0.12, cy: 0, rx: h * 0.3, ry: h * 0.3, fill: shade(color, 0.3), stroke: shade(color, -0.3), "stroke-width": 4 });
    s += el("text", { x: -w * 0.24, y: 2, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": h * 0.42, "text-anchor": "middle", "dominant-baseline": "central", fill: shade(color, -0.45) }, valor);
    return g(s, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})` });
  }
  /** Una taza centrada en (x, y), escala s; t hace subir el vapor (null: sin vapor). */
  function taza(x, y, s = 1, color = COL.azul, t = null) {
    let o = path(`M${f2(x + 60 * s)} ${f2(y - 50 * s)} Q${f2(x + 120 * s)} ${f2(y - 50 * s)} ${f2(x + 112 * s)} ${f2(y)} Q${f2(x + 104 * s)} ${f2(y + 40 * s)} ${f2(x + 56 * s)} ${f2(y + 34 * s)}`, "none", { "stroke-width": 26 * s, stroke: INK })
      + path(`M${f2(x + 60 * s)} ${f2(y - 50 * s)} Q${f2(x + 120 * s)} ${f2(y - 50 * s)} ${f2(x + 112 * s)} ${f2(y)} Q${f2(x + 104 * s)} ${f2(y + 40 * s)} ${f2(x + 56 * s)} ${f2(y + 34 * s)}`, "none", { "stroke-width": 14 * s, stroke: color });
    o += caja(x - 75 * s, y - 80 * s, 150 * s, 170 * s, color, { r: 22 * s });
    o += el("ellipse", { cx: x, cy: y - 80 * s, rx: 70 * s, ry: 14 * s, fill: "#6a3f22", stroke: INK, "stroke-width": K.OW * 0.8 });
    if (t !== null) for (let k = 0; k < 3; k++) {
      const u = (t * 0.6 + k / 3) % 1, vx = x + (k - 1) * 34 * s, vy = y - 110 * s - u * 120 * s;
      o += el("path", { d: `M${f2(vx)} ${f2(vy)} q${f2(14 * s)} ${f2(-20 * s)} 0 ${f2(-40 * s)} q${f2(-14 * s)} ${f2(-20 * s)} 0 ${f2(-40 * s)}`, fill: "none", stroke: "#fff", "stroke-width": 9 * s, "stroke-linecap": "round", opacity: Math.sin(Math.PI * u) * 0.9 });
    }
    return o;
  }
  /** Una bombilla centrada en (x, y) (el cristal), escala s; luz de 0 a 1 la enciende con sus rayos (una idea). */
  function bombilla(x, y, s = 1, luz = 1) {
    let o = "";
    if (luz > 0) {
      o += el("circle", { cx: x, cy: y, r: 170 * s, fill: "#fff3b0", opacity: 0.45 * luz });
      for (let k = 0; k < 9; k++) { const a = -Math.PI * 0.95 + k * Math.PI * 0.95 / 4; const d0 = 120 * s, d1 = (150 + 50 * luz) * s;
        o += el("line", { x1: x + Math.cos(a) * d0, y1: y + Math.sin(a) * d0, x2: x + Math.cos(a) * d1, y2: y + Math.sin(a) * d1, stroke: INK, "stroke-width": 12 * s, "stroke-linecap": "round", opacity: luz }); }
    }
    o += el("rect", { x: x - 34 * s, y: y + 70 * s, width: 68 * s, height: 70 * s, rx: 10 * s, fill: "#aeb6c2", stroke: INK, "stroke-width": K.OW });
    for (let k = 0; k < 3; k++) o += el("line", { x1: x - 34 * s, y1: y + (88 + k * 18) * s, x2: x + 34 * s, y2: y + (82 + k * 18) * s, stroke: INK, "stroke-width": K.OW * 0.6 });
    o += path(`M${f2(x - 38 * s)} ${f2(y + 72 * s)} Q${f2(x - 40 * s)} ${f2(y + 30 * s)} ${f2(x - 70 * s)} ${f2(y)} A${f2(100 * s)} ${f2(100 * s)} 0 1 1 ${f2(x + 70 * s)} ${f2(y)} Q${f2(x + 40 * s)} ${f2(y + 30 * s)} ${f2(x + 38 * s)} ${f2(y + 72 * s)} Z`, luz > 0 ? "#ffe066" : "#e8eef2");
    o += el("path", { d: `M${f2(x - 20 * s)} ${f2(y + 64 * s)} L${f2(x - 20 * s)} ${f2(y + 10 * s)} L${f2(x)} ${f2(y + 30 * s)} L${f2(x + 20 * s)} ${f2(y + 10 * s)} L${f2(x + 20 * s)} ${f2(y + 64 * s)}`, fill: "none", stroke: shade("#ffe066", -0.5), "stroke-width": 5 * s, "stroke-linejoin": "round" });
    return o + brillo(x - 52 * s, y - 50 * s, 60 * s, -20, 9 * s);
  }
  /** Una puerta en la pared, base en (x, y): abierta de 0 (cerrada) a 1 (de par en par, se ve lo oscuro de dentro). */
  function puerta(x, y, w = 300, h = 620, abierta = 0, color = "#c9744a") {
    let s = el("rect", { x: x - w / 2 - 22, y: y - h - 22, width: w + 44, height: h + 22, fill: "#f4efe0", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x - w / 2, y: y - h, width: w, height: h, fill: "#2b2236", stroke: INK, "stroke-width": K.OW });
    const pw = w * Math.cos(clamp(abierta) * Math.PI * 0.45);
    if (pw > 4) {
      const x0 = x - w / 2, sk = (w - pw) * 0.12;
      s += el("polygon", { points: pts([[x0, y - h], [x0 + pw, y - h - sk], [x0 + pw, y + sk * 0.3], [x0, y]]), fill: color, stroke: INK, "stroke-width": K.OW, "stroke-linejoin": "round" });
      for (const [a, b] of [[0.08, 0.45], [0.55, 0.92]]) s += el("polygon", { points: pts([[x0 + pw * 0.15, y - h * (1 - a)], [x0 + pw * 0.85, y - h * (1 - a) - sk * 0.7], [x0 + pw * 0.85, y - h * (1 - b) - sk * 0.3], [x0 + pw * 0.15, y - h * (1 - b)]]), fill: shade(color, -0.12), stroke: INK, "stroke-width": K.OW * 0.6 });
      s += circ(x0 + pw * 0.86, y - h * 0.48 - sk * 0.4, 14, "#f2c230");
    }
    return s;
  }
  /** Un reloj de pared centrado en (x, y), radio r, marcando la hora h (con decimales: 3,5 son las tres y media). */
  function reloj(x, y, r = 120, h = 3, color = COL.rojo) {
    let s = circ(x + 8, y + 10, r * 1.12, INK) + circ(x, y, r * 1.12, color) + circ(x, y, r * 0.92, "#fbfaf4");
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += el("line", { x1: x + Math.sin(a) * r * 0.72, y1: y - Math.cos(a) * r * 0.72, x2: x + Math.sin(a) * r * 0.84, y2: y - Math.cos(a) * r * 0.84, stroke: INK, "stroke-width": k % 3 ? 5 : 10, "stroke-linecap": "round" }); }
    const ah = (h % 12) * Math.PI / 6, am = (h % 1) * Math.PI * 2;
    s += el("line", { x1: x, y1: y, x2: x + Math.sin(ah) * r * 0.45, y2: y - Math.cos(ah) * r * 0.45, stroke: INK, "stroke-width": 14, "stroke-linecap": "round" });
    s += el("line", { x1: x, y1: y, x2: x + Math.sin(am) * r * 0.68, y2: y - Math.cos(am) * r * 0.68, stroke: INK, "stroke-width": 9, "stroke-linecap": "round" });
    return s + circ(x, y, 12, COL.naranja) + brillo(x - r * 0.75, y - r * 0.55, r * 0.5, -30, 10);
  }
  /** Una planta en su maceta, base en (x, y), escala s. */
  function planta(x, y, s = 1, color = "#c9744a") {
    let o = "";
    for (const [a, l] of [[-50, 210], [-22, 260], [8, 280], [36, 240], [62, 190]]) {
      const r = a * Math.PI / 180, ex = x + Math.sin(r) * l * s, ey = y - 150 * s - Math.cos(r) * l * s;
      o += path(`M${f2(x)} ${f2(y - 150 * s)} Q${f2(ex - 60 * s * Math.cos(r))} ${f2(ey + 40 * s)} ${f2(ex)} ${f2(ey)} Q${f2(ex + 50 * s * Math.cos(r))} ${f2(ey + 90 * s)} ${f2(x)} ${f2(y - 150 * s)} Z`, a % 2 ? "#5bab3f" : "#4a9a36");
    }
    return o + poly([[x - 95 * s, y - 170 * s], [x + 95 * s, y - 170 * s], [x + 72 * s, y], [x - 72 * s, y]], color)
      + el("rect", { x: x - 105 * s, y: y - 190 * s, width: 210 * s, height: 40 * s, rx: 8 * s, fill: shade(color, 0.1), stroke: INK, "stroke-width": K.OW });
  }
  /** Un árbol, base en (x, y), escala s (a 1 mide unos 520); semilla para que no sean todos iguales. */
  function arbol(x, y, s = 1, seed = 1) {
    const r = rng(seed + 11), verde = ["#5bab3f", "#4a9a36", "#6cbf4a"][seed % 3];
    let o = poly([[x - 26 * s, y], [x - 18 * s, y - 260 * s], [x + 18 * s, y - 260 * s], [x + 26 * s, y]], "#8a5a30");
    for (const [dx, dy, rr] of [[-90, -300, 120], [90, -310, 115], [0, -420, 140], [-40, -250, 100], [60, -240, 95]])
      o += circ(x + (dx + (r() - 0.5) * 30) * s, y + dy * s, rr * s, verde);
    o += el("path", { d: `M${f2(x - 60 * s)} ${f2(y - 480 * s)} q${f2(30 * s)} ${f2(-40 * s)} ${f2(80 * s)} ${f2(-30 * s)}`, fill: "none", stroke: "#fff", "stroke-width": 10 * s, "stroke-linecap": "round", opacity: 0.6 });
    return o;
  }
  /** Una casa de frente, base en (x, y), escala s (a 1 mide 500 de ancho). */
  function casa(x, y, s = 1, color = "#f2c230", tejado = COL.rojo) {
    const w = 500 * s, h = 380 * s;
    let o = bloque(x - w / 2, y - h, w, h, 90 * s, color, { brillo: false });
    o += poly([[x - w / 2 - 40 * s, y - h], [x, y - h - 260 * s], [x + w / 2 + 40 * s, y - h]], tejado);
    o += poly([[x + w / 2 + 40 * s, y - h], [x, y - h - 260 * s], [x + 63 * s, y - h - 310 * s], [x + w / 2 + 103 * s, y - h - 50 * s]], shade(tejado, -0.25));
    o += el("rect", { x: x - 55 * s, y: y - 210 * s, width: 110 * s, height: 210 * s, rx: 8 * s, fill: "#7a4a26", stroke: INK, "stroke-width": K.OW }) + circ(x + 30 * s, y - 100 * s, 9 * s, "#f2c230");
    for (const wx of [x - 190 * s, x + 90 * s]) o += el("rect", { x: wx, y: y - 300 * s, width: 100 * s, height: 100 * s, fill: "#9fd6ee", stroke: INK, "stroke-width": K.OW })
      + el("line", { x1: wx + 50 * s, y1: y - 300 * s, x2: wx + 50 * s, y2: y - 200 * s, stroke: INK, "stroke-width": K.OW * 0.7 });
    return o;
  }

  // ---------------------------------------------------------------- cristal y líquido
  /** La superficie de un líquido: el trazo d de una línea ondulada de x0 a x1 a la altura y, que se mueve con t. */
  const ola = (x0, x1, y, t = 0, amp = 9) => {
    let d = `M${f2(x0)} ${f2(y + amp * Math.sin(x0 / 45 + t * 5))}`;
    for (let x = x0 + 24; x < x1; x += 24) d += ` L${f2(x)} ${f2(y + amp * Math.sin(x / 45 + t * 5))}`;
    return d + ` L${f2(x1)} ${f2(y + amp * Math.sin(x1 / 45 + t * 5))}`;
  };
  /** El contorno (un path) de un recipiente con la base centrada en (x, y), ancho w y alto h: "vaso" (más ancho arriba),
      "tarro" (recto, con hombros y cuello para su tapa), "bote" (recto) o "jarra" (con asa: el asa la pone recipiente). */
  function formaRecipiente(x, y, w, h, forma = "vaso") {
    const r = Math.min(w, h) * 0.12;
    if (forma === "tarro") {
      const top = y - h, cu = w * 0.36;
      return `M${f2(x - cu)} ${f2(top)} L${f2(x + cu)} ${f2(top)} L${f2(x + cu)} ${f2(top + h * 0.07)} Q${f2(x + w / 2)} ${f2(top + h * 0.09)} ${f2(x + w / 2)} ${f2(top + h * 0.2)}`
        + ` L${f2(x + w / 2)} ${f2(y - r)} Q${f2(x + w / 2)} ${f2(y)} ${f2(x + w / 2 - r)} ${f2(y)} L${f2(x - w / 2 + r)} ${f2(y)} Q${f2(x - w / 2)} ${f2(y)} ${f2(x - w / 2)} ${f2(y - r)}`
        + ` L${f2(x - w / 2)} ${f2(top + h * 0.2)} Q${f2(x - w / 2)} ${f2(top + h * 0.09)} ${f2(x - cu)} ${f2(top + h * 0.07)} Z`;
    }
    const b = forma === "vaso" ? w * 0.43 : w / 2;
    return `M${f2(x - w / 2)} ${f2(y - h)} L${f2(x + w / 2)} ${f2(y - h)} L${f2(x + b)} ${f2(y - r)} Q${f2(x + b)} ${f2(y)} ${f2(x + b - r)} ${f2(y)}`
      + ` L${f2(x - b + r)} ${f2(y)} Q${f2(x - b)} ${f2(y)} ${f2(x - b)} ${f2(y - r)} Z`;
  }
  /** Un recipiente transparente (vaso, tarro, bote, jarra) con su líquido, base centrada en (x, y), ancho w, alto h.
      o: { forma: "vaso" | "tarro" | "bote" | "jarra", nivel: lo lleno que está (0 a 1; 0 = vacío), liquido: color
      (agua "#4fa3e0"), t: el segundo (la superficie se mueve), ola: lo que se mueve (9), tapa: color (solo el tarro y el
      bote; null sin tapa), dentro: svg de lo que hay dentro (un cubito, monedas, una fruta: lo que queda bajo la
      superficie se ve teñido del líquido; lo que asoma, no), burbujas: cuántas suben (0) }.
      Para que algo flote, su parte de abajo bajo la superficie y un trozo por encima; la superficie está en
      y - h * nivel (C.nivelDe(y, h, nivel)). */
  function recipiente(x, y, w, h, o = {}) {
    const forma = o.forma || "vaso", d = formaRecipiente(x, y, w, h, forma === "jarra" ? "bote" : forma), id = unico("rp");
    const liq = o.liquido || "#4fa3e0", nivel = clamp(o.nivel === undefined ? 0.6 : o.nivel), t = o.t || 0;
    const sup = y - h * nivel, x0 = x - w / 2 - 20, x1 = x + w / 2 + 20, amp = o.ola === undefined ? 9 : o.ola;
    let s = el("ellipse", { cx: x, cy: y + 4, rx: w * 0.55, ry: w * 0.08, fill: INK, opacity: 0.25 });
    if (forma === "jarra") s += path(`M${f2(x + w / 2 - 4)} ${f2(y - h * 0.78)} Q${f2(x + w * 0.85)} ${f2(y - h * 0.78)} ${f2(x + w * 0.85)} ${f2(y - h * 0.5)} Q${f2(x + w * 0.85)} ${f2(y - h * 0.25)} ${f2(x + w / 2 - 4)} ${f2(y - h * 0.25)}`, "none", { "stroke-width": w * 0.07 + K.OW * 2 })
      + el("path", { d: `M${f2(x + w / 2 - 4)} ${f2(y - h * 0.78)} Q${f2(x + w * 0.85)} ${f2(y - h * 0.78)} ${f2(x + w * 0.85)} ${f2(y - h * 0.5)} Q${f2(x + w * 0.85)} ${f2(y - h * 0.25)} ${f2(x + w / 2 - 4)} ${f2(y - h * 0.25)}`, fill: "none", stroke: "#d9f1fa", "stroke-width": w * 0.07, "stroke-linecap": "round" });
    let dentro = el("path", { d, fill: "#d9f1fa", opacity: 0.6 }) + el("path", { d, fill: "url(#tramaClara)", opacity: 0.35 });
    dentro += o.dentro ? (Array.isArray(o.dentro) ? o.dentro.flat(Infinity).join("") : o.dentro) : "";
    if (nivel > 0) {
      const agua = ola(x0, x1, sup, t, amp) + ` L${f2(x1)} ${f2(y + 20)} L${f2(x0)} ${f2(y + 20)} Z`;
      dentro += el("path", { d: agua, fill: liq, opacity: o.opacidad || 0.72 }) + el("path", { d: agua, fill: "url(#tramaClara)", opacity: 0.18 });
      dentro += el("path", { d: ola(x0, x1, sup, t, amp), fill: "none", stroke: shade(liq, -0.35), "stroke-width": K.OW * 0.8 })
        + el("path", { d: ola(x0, x1, sup + 12, t, amp), fill: "none", stroke: "#fff", "stroke-width": 7, opacity: 0.75, "stroke-dasharray": "40 26" });
      if (o.burbujas) dentro += burbujas(x - w * 0.36, sup + 30, w * 0.72, y - sup - 50, t, o.burbujas, 4);
    }
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + g(dentro, { "clip-path": `url(#${id})` });
    s += el("path", { d, fill: "none", stroke: INK, "stroke-width": K.OW, "stroke-linejoin": "round" });
    s += el("path", { d: `M${f2(x - w * 0.36)} ${f2(y - h * 0.86)} L${f2(x - w * 0.33)} ${f2(y - h * 0.16)}`, fill: "none", stroke: "#fff", "stroke-width": Math.max(8, w * 0.045), "stroke-linecap": "round", opacity: 0.85 });
    s += el("path", { d: `M${f2(x - w * 0.25)} ${f2(y - h * 0.86)} L${f2(x - w * 0.24)} ${f2(y - h * 0.7)}`, fill: "none", stroke: "#fff", "stroke-width": Math.max(5, w * 0.022), "stroke-linecap": "round", opacity: 0.85 });
    if (o.tapa && forma !== "vaso") { const cu = forma === "tarro" ? w * 0.4 : w * 0.53; s += caja(x - cu, y - h - h * 0.09, cu * 2, h * 0.11, o.tapa, { r: h * 0.03 }); }
    return s;
  }
  const nivelDe = (y, h, nivel) => y - h * nivel;
  /** Burbujas que suben en la caja (x, y, w, h): aros blancos (nunca puntos sueltos: un punto blanco en un bloque se lee
      como un pomo), siempre los mismos para cada t. */
  function burbujas(x, y, w, h, t, n = 6, seed = 3) {
    const r = rng(seed); let s = "";
    for (let i = 0; i < n; i++) {
      const px = x + r() * w, vel = 0.35 + r() * 0.4, ph = r(), rad = 7 + r() * 10, u = (t * vel + ph) % 1;
      s += el("circle", { cx: px + 8 * Math.sin(t * 4 + i), cy: y + h * (1 - u), r: rad, fill: "none", stroke: "#fff", "stroke-width": 4, opacity: f2(Math.sin(Math.PI * u)) });
    }
    return s;
  }
  /** Una salpicadura que sale de (x, y): gotas que suben y caen y una corona; k de 0 a 1 (0,6 s suele bastar).
      o: { color, n (8), alto (260), ancho (1) }. */
  function salpica(x, y, k, o = {}) {
    if (!(k > 0) || k >= 1) return "";
    const n = o.n || 8, alto = o.alto || 260, col = o.color || "#4fa3e0", an = o.ancho || 1;
    let s = "";
    const cor = Math.sin(Math.PI * clamp(k * 1.6));               // la corona: puntas que suben y bajan
    if (cor > 0.02) s += path(`M${f2(x - 120 * an)} ${f2(y)} L${f2(x - 95 * an)} ${f2(y - 70 * cor)} L${f2(x - 60 * an)} ${f2(y - 20 * cor)} L${f2(x - 25 * an)} ${f2(y - 95 * cor)} L${f2(x + 5 * an)} ${f2(y - 25 * cor)} L${f2(x + 40 * an)} ${f2(y - 90 * cor)} L${f2(x + 70 * an)} ${f2(y - 22 * cor)} L${f2(x + 100 * an)} ${f2(y - 65 * cor)} L${f2(x + 120 * an)} ${f2(y)} Z`, col);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.12 + 0.76 * i / (n - 1)), v = alto * (0.75 + 0.35 * ((i * 7) % 3) / 2);
      const px = x + Math.cos(a) * v * k * 1.1 * an, py = y + Math.sin(a) * v * k * 2 + v * 1.9 * k * k, rr = 13 + (i % 3) * 5;
      s += el("ellipse", { cx: px, cy: py, rx: rr, ry: rr * 1.3, fill: col, stroke: INK, "stroke-width": K.OW * 0.7, transform: `rotate(${f2(Math.cos(a) * 30)} ${f2(px)} ${f2(py)})` });
    }
    return s;
  }

  // ---------------------------------------------------------------- monedas tumbadas y pilas
  /** Una moneda tumbada (vista desde un poco por encima): la cara como un óvalo aplastado y su canto debajo. */
  function monedaTumbada(x, y, r = 60, color = "#f2c230") {
    const ry = r * 0.36, c = r * 0.2;
    return el("path", { d: `M${f2(x - r)} ${f2(y)} L${f2(x - r)} ${f2(y + c)} A${f2(r)} ${f2(ry)} 0 0 0 ${f2(x + r)} ${f2(y + c)} L${f2(x + r)} ${f2(y)} Z`, fill: shade(color, -0.3), stroke: INK, "stroke-width": K.OW * 0.8, "stroke-linejoin": "round" })
      + el("ellipse", { cx: x, cy: y, rx: r, ry, fill: color, stroke: INK, "stroke-width": K.OW * 0.8 })
      + el("ellipse", { cx: x, cy: y, rx: r * 0.72, ry: ry * 0.72, fill: "none", stroke: shade(color, -0.2), "stroke-width": r * 0.06 })
      + el("path", { d: `M${f2(x - r * 0.55)} ${f2(y - ry * 0.25)} Q${f2(x - r * 0.4)} ${f2(y - ry * 0.7)} ${f2(x)} ${f2(y - ry * 0.78)}`, fill: "none", stroke: "#fff", "stroke-width": r * 0.08, "stroke-linecap": "round", opacity: 0.8 });
  }
  /** Una pila de n monedas tumbadas con la de abajo en (x, y), un poco desordenada (semilla). cae de 0 a 1: la de arriba
      llega desde arriba y rebota (una moneda que se suma). */
  function pila(x, y, n, r = 60, o = {}) {
    const rr = rng(o.semilla || 5), paso = r * 0.24; let s = "";
    for (let i = 0; i < n; i++) {
      const dx = (rr() - 0.5) * r * 0.18;
      let py = y - i * paso;
      if (i === n - 1 && o.cae !== undefined && o.cae < 1) py -= (1 - ease.in(clamp(o.cae))) * (o.desde || 500);
      s += monedaTumbada(x + dx, py, r, o.color);
    }
    return s;
  }

  // ---------------------------------------------------------------- teclas y herramientas
  /** Una tecla grande (centro de su cara en (x, y), ancho w, alto h): un bloque con su hueco; hunde de 0 a 1 la baja.
      txt: una letra, "intro" (la flecha ↵ dibujada), "espacio" (vacía) o lo que quieras. */
  function tecla(x, y, w = 300, h = 140, txt = "intro", hunde = 0, color = "#fbfaf4") {
    const u = clamp(hunde), d = Math.max(8, h * 0.28), baja = d * 0.75 * u, x0 = x - w / 2, y0 = y - h / 2 + baja;
    let s = el("rect", { x: x0 - 10, y: y - h / 2 + d * 0.35, width: w + 20, height: h + d * 0.9, rx: h * 0.2, fill: "#5d6470", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x0, y: y0 + d * (1 - u * 0.75), width: w, height: h, rx: h * 0.18, fill: shade(color, -0.25), stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x0, y: y0, width: w, height: h, rx: h * 0.18, fill: color, stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x0 + w * 0.08, y: y0 + h * 0.1, width: w * 0.84, height: h * 0.72, rx: h * 0.14, fill: shade(color, 0.3), opacity: 0.6 });
    s += brillo(x0 + h * 0.18, y0 + h * 0.16, Math.min(w * 0.3, 90), 0, Math.max(4, h * 0.05));
    const cy = y0 + h * 0.48;
    if (txt === "intro") s += el("path", { d: `M${f2(x + w * 0.2)} ${f2(cy - h * 0.2)} L${f2(x + w * 0.2)} ${f2(cy + h * 0.1)} L${f2(x - w * 0.2)} ${f2(cy + h * 0.1)} M${f2(x - w * 0.1)} ${f2(cy - h * 0.06)} L${f2(x - w * 0.21)} ${f2(cy + h * 0.1)} L${f2(x - w * 0.1)} ${f2(cy + h * 0.26)}`,
      fill: "none", stroke: INK, "stroke-width": Math.max(6, h * 0.09), "stroke-linecap": "round", "stroke-linejoin": "round" });
    else if (txt && txt !== "espacio") s += el("text", { x, y: cy + h * 0.02, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": h * 0.5, "text-anchor": "middle", "dominant-baseline": "central", fill: INK }, txt);
    return s;
  }
  /** Un teclado visto un poco desde arriba, centrado en (x, y), ancho w. pulsa: la tecla que se hunde ("intro" la grande
      de la derecha, o un número de tecla), hunde de 0 a 1. */
  function teclado(x, y, w = 620, pulsa = "intro", hunde = 0, color = "#dfe3ea") {
    const h = w * 0.36, x0 = x - w / 2, y0 = y - h / 2, kw = (w - 40) / 13, kh = (h - 40) / 4;
    let s = el("rect", { x: x0 + 10, y: y0 + 14, width: w, height: h, rx: 22, fill: INK, opacity: 0.3 }) + caja(x0, y0, w, h, "#8d95a3", { r: 22, brillo: false });
    let n = 0;
    for (let f = 0; f < 4; f++) for (let c = 0; c < 12; c++) {
      if (f === 3 && c > 2 && c < 9) { if (c === 3) s += tecla(x0 + 20 + kw * 6, y0 + 20 + kh * (f + 0.45), kw * 6 - 8, kh - 12, "espacio", 0, color); continue; }
      const hh = pulsa === n ? hunde : 0;
      s += tecla(x0 + 20 + kw * (c + 0.5), y0 + 20 + kh * (f + 0.45), kw - 8, kh - 12, "", hh, color); n++;
    }
    s += tecla(x0 + 20 + kw * 12.5, y0 + 20 + kh * 1.45, kw - 8, kh * 2 - 12, pulsa === "intro" ? "" : "", pulsa === "intro" ? hunde : 0, COL.amarillo);
    return s;
  }
  /** Una herramienta con la punta en (0, 0) y el mango hacia abajo, puesta en (x, y), escala s, girada rot (0 = la punta
      arriba): "destornillador", "martillo" o "llave". En la mano de alguien: en out.hands[i], girada hacia lo que toca,
      y la punta TOCANDO la pieza (una herramienta en el aire no cuenta nada). */
  function herramienta(tipo, x, y, s = 1, rot = 0, color = COL.rojo) {
    let o;
    if (tipo === "martillo") o = caja(-12, 0, 24, 190, COL.madera, { r: 10 }) + bloque(-62, -36, 124, 50, 24, "#9aa3b0", { brillo: false }) + path("M-62 -30 Q-92 -20 -86 10 L-62 10 Z", "#9aa3b0");
    else if (tipo === "llave") o = caja(-14, 20, 28, 190, "#9aa3b0", { r: 12 }) + path("M-34 30 L-34 -10 Q-34 -40 -14 -44 L-14 -14 L14 -14 L14 -44 Q34 -40 34 -10 L34 30 Z", "#9aa3b0");
    else o = caja(-6, 0, 12, 110, "#c9ced6", { brillo: false, r: 4 }) + path("M-6 2 L0 -12 L6 2 Z", "#c9ced6") + caja(-22, 100, 44, 130, color, { r: 18 })
      + el("line", { x1: -8, y1: 125, x2: -8, y2: 205, stroke: shade(color, -0.3), "stroke-width": 5, "stroke-linecap": "round" }) + el("line", { x1: 8, y1: 125, x2: 8, y2: 205, stroke: shade(color, -0.3), "stroke-width": 5, "stroke-linecap": "round" });
    return pon(o, x, y, s, rot);
  }

  // ---------------------------------------------------------------- entorno: lo que hace de un plano un sitio
  /** Los azulejos de la pared de una cocina o un baño, de x0 a x1, con su borde de abajo en y y alto h. */
  function azulejos(x0, x1, y, h = 330, color = "#f4f1e6", lado = 66) {
    let s = el("rect", { x: x0, y: y - h, width: x1 - x0, height: h, fill: color });
    for (let yy = y - h; yy < y; yy += lado) s += el("line", { x1: x0, y1: yy, x2: x1, y2: yy, stroke: shade(color, -0.12), "stroke-width": 4 });
    for (let xx = x0; xx < x1; xx += lado) s += el("line", { x1: xx, y1: y - h, x2: xx, y2: y, stroke: shade(color, -0.12), "stroke-width": 4 });
    return s;
  }
  /** Una encimera de cocina o un mostrador de x0 a x1, con el tablero en y: armarios abajo con tiradores y, si o.zocalo,
      azulejos en la pared de encima (o: { color (armarios), tablero, azulejo, zocalo: true }). Si hay alguien DETRÁS de
      la encimera, los azulejos van antes que la persona (C.azulejos) y la encimera después, con zocalo: false. */
  function encimera(x0, x1, y, o = {}) {
    const col = o.color || "#7fb0c9", tab = o.tablero || "#e9e2d0", w = x1 - x0;
    let s = o.zocalo !== false ? azulejos(x0, x1, y, 330, o.azulejo) : "";
    s += el("rect", { x: x0, y: y + 30, width: w, height: 900, fill: col, stroke: INK, "stroke-width": K.OW });
    for (let xx = x0 + 20; xx + 200 < x1; xx += 230) {
      s += caja(xx, y + 60, 210, 420, shade(col, 0.08), { brillo: false, r: 8 });
      s += caja(xx + 160, y + 90, 22, 110, "#c9ced6", { brillo: false, r: 8 });
    }
    s += bloque(x0, y, w, 34, 40, tab, { brillo: false });
    return s;
  }
  /** Una balda de pared en (x, y) (el borde de arriba), ancho w, con sus escuadras; encima pon lo que quieras. */
  const balda = (x, y, w = 360, color = COL.madera) => poly([[x + 30, y + 24], [x + 30, y + 90], [x + 80, y + 24]], shade(color, -0.25)) + poly([[x + w - 30, y + 24], [x + w - 30, y + 90], [x + w - 80, y + 24]], shade(color, -0.25))
    + bloque(x, y, w, 24, 30, color, { brillo: false });
  /** Cosas de fondo sobre una superficie (una balda, una encimera, una mesa) de x a x + w con la base en y: libros, botes,
      una planta, un marco y una caja, elegidos con semilla y APAGADOS hacia el color de fondo (apagado de 0 a 1, 0,35):
      llenan el sitio sin quitar la vista a lo que importa. o.tipos: cuáles salen (0 libros, 1 botes, 2 planta,
      3 marco, 4 caja): en un congelador o una despensa, [1, 4]. */
  function atrezo(x, y, w, semilla = 1, o = {}) {
    const r = rng(semilla), fondo = o.fondo || "#e9d6a8", ap = o.apagado === undefined ? 0.35 : o.apagado, s0 = o.escala || 1;
    const c = (col) => mezcla(col, fondo, ap);
    let s = "", px = x + 10 * s0;
    while (px < x + w - 60 * s0) {
      const tipos = o.tipos || [0, 1, 2, 3, 4], tipo = tipos[Math.floor(r() * tipos.length) % tipos.length];
      if (tipo === 0) { const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const bh = (90 + r() * 50) * s0, bw = (26 + r() * 12) * s0; s += caja(px, y - bh, bw, bh, c(COL.ropa[Math.floor(r() * 8)]), { r: 4, brillo: false }); px += bw + 3; } px += 22 * s0; }
      else if (tipo === 1) { const bw = 70 * s0, bh = 90 * s0; s += caja(px, y - bh, bw, bh, c("#cfe8f2"), { r: 14 * s0, brillo: false }) + caja(px - 4, y - bh - 18 * s0, bw + 8, 22 * s0, c([COL.rojo, COL.verde, COL.amarillo][Math.floor(r() * 3)]), { r: 6, brillo: false }); px += bw + 30 * s0; }
      else if (tipo === 2) { s += g(planta(0, 0, 0.45 * s0, c("#c9744a")), { transform: `translate(${f2(px + 45 * s0)} ${f2(y)})`, opacity: f2(1 - ap * 0.4) }); px += 110 * s0; }
      else if (tipo === 3) { const bw = 80 * s0, bh = 100 * s0; s += caja(px, y - bh, bw, bh, c(COL.madera), { r: 4, brillo: false }) + el("rect", { x: px + 12 * s0, y: y - bh + 12 * s0, width: bw - 24 * s0, height: bh - 24 * s0, fill: c(COL.menta) }); px += bw + 30 * s0; }
      else { const bw = 110 * s0, bh = 70 * s0; s += bloque(px, y - bh, bw, bh, 30 * s0, c(COL.carton), { brillo: false }); px += bw + 40 * s0; }
    }
    return s;
  }

  Object.assign(K, { tv, mesa, silla, paquete, movil, portatil, monitor, moneda, billete, taza, bombilla, puerta, reloj, planta, arbol, casa, enPantalla,
    ola, formaRecipiente, recipiente, nivelDe, burbujas, salpica, monedaTumbada, pila, tecla, teclado, herramienta, azulejos, encimera, balda, atrezo });
})();
