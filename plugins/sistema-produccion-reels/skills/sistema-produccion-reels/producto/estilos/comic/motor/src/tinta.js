/* tinta.js: la base del look Cómic. Crea window.Comic (el kit entero: const C = window.Comic) y pone lo que usan todas
   las demás piezas: la tinta y su grosor, la paleta, las utilidades, la textura de papel, las tramas y las formas con
   contorno. Todo es SVG en texto: cada pieza devuelve una cadena y el plano las junta.

   Se carga la primera (index.html): luego camara.js, figuras.js, efectos.js, marcas.js, texto.js, fondos.js,
   objetos.js e interfaz.js, cada una añade sus piezas a window.Comic.

   Parte del código viene de moment-reel (licencia MIT, estilos/comic/LICENCIA-moment-reel.txt), adaptado.

   Las unidades del mundo son los píxeles de un fotograma de 1080 x 1920 con zoom 1; la y crece hacia abajo. */
(function () {
  "use strict";
  const K = (window.Comic = window.Comic || {});
  const W = 1080, H = 1920;                    // el tamaño del vídeo (escena.json)
  const INK = "#221c18";                       // el color del contorno (tinta)
  K.OW = 6.5;                                  // el grueso del contorno, en unidades del mundo (lo pone frame según el zoom)

  /* La paleta: colores planos y vivos. Un plano usa el fondo, dos o tres colores de cosas y un acento (naranja o
     amarillo). Las pieles y los pelos, para la gente. */
  const COL = {
    tinta: INK, papel: "#fbf6ea", blanco: "#fbfaf4", crema: "#f4efe0",
    amarillo: "#ffcf3a", rayos: ["#ffd84f", "#ffb12a"], naranja: "#ff7a1a",
    rojo: "#d8342c", azul: "#2f6fc0", celeste: "#9fd6ee", cielo: "#5fb4e6", verde: "#5bab3f", menta: "#7fd1b0",
    morado: "#7a3fb0", rosa: "#f0a8a0", gris: "#7c8693", oscuro: "#3a3f4a", noche: "#1c2230",
    madera: "#b0794a", maderaOscura: "#7a4a26", carton: "#d9a866", pared: "#e9d6a8", suelo: "#a4744a",
    pieles: ["#f0c4a2", "#e9b48e", "#d6a07a", "#c68a5e", "#8a5a3c", "#6e4630"],
    pelos: ["#2a1d14", "#5a3a22", "#8a5a30", "#c98a3a", "#1a1410", "#9a9a9a"],
    ropa: ["#d8342c", "#2f6fc0", "#f2c230", "#5bab3f", "#7a3fb0", "#f4f4f0", "#3a3f4a", "#ff7a1a", "#7fd1b0", "#f0a8a0"],
  };

  // ---------------------------------------------------------------- utilidades
  const f2 = (v) => (Math.round(v * 100) / 100).toString();
  const attrs = (a) => Object.entries(a).filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${k}="${typeof v === "number" ? f2(v) : v}"`).join(" ");
  const el = (tag, a, inner) => inner === undefined ? `<${tag} ${attrs(a || {})}/>` : `<${tag} ${attrs(a || {})}>${inner}</${tag}>`;
  const g = (inner, a) => el("g", a || {}, Array.isArray(inner) ? inner.join("") : inner);
  const pts = (p) => p.map((q) => f2(q[0]) + "," + f2(q[1])).join(" ");
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const ease = { in: (x) => clamp(x) ** 2, out: (x) => 1 - (1 - clamp(x)) ** 2, inout: sm };
  function rng(seed) {                         // números al azar con semilla (siempre los mismos)
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  const shade = (hex, k) => {                  // k < 0 más oscuro, k > 0 más claro
    const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const m = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
    return "#" + ((1 << 24) + (m(r) << 16) + (m(gg) << 8) + m(b)).toString(16).slice(1);
  };
  /** La mezcla de dos colores #rrggbb: k = 0 da a, k = 1 da b (algo que cambia de color con el tiempo: el agua que se
      hace hielo, una luz que se enciende, una cara que se pone roja). */
  const mezcla = (a, b, k) => {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b), u = clamp(k);
    return "#" + A.map((x, i) => Math.round(x + (B[i] - x) * u).toString(16).padStart(2, "0")).join("");
  };
  const dir = (deg) => [Math.sin(deg * Math.PI / 180), Math.cos(deg * Math.PI / 180)];  // 0 = hacia abajo
  const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
  const unico = (() => { let n = 0; return (p) => p + (n = (n + 1) % 1e6); })();   // ids de clipPath y máscaras

  // ---------------------------------------------------------------- la textura de papel (se hace una vez)
  let PAPER = null;
  /** La textura de papel como imagen PNG; la página la pone encima de cada fotograma (multiplicar, 55 %). */
  function paperURL() {
    if (PAPER === null) {
      const cv = document.createElement("canvas"); cv.width = 540; cv.height = 960;
      const x = cv.getContext("2d"), r = rng(7), im = x.createImageData(540, 960);
      for (let i = 0; i < im.data.length; i += 4) {
        const v = 236 + r() * 19;
        im.data[i] = v; im.data[i + 1] = v - 6; im.data[i + 2] = v - 16; im.data[i + 3] = 255;
      }
      x.putImageData(im, 0, 0);
      x.globalAlpha = 0.09; x.strokeStyle = "#7a6a50";
      for (let k = 0; k < 260; k++) {           // fibras
        const a = r() * 6.28, l = 6 + r() * 26, px = r() * 540, py = r() * 960;
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
      }
      PAPER = cv.toDataURL("image/png");
    }
    return PAPER;
  }
  const DEFS = `<defs>
    <radialGradient id="vignette" cx="50%" cy="48%" r="75%"><stop offset="62%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#1a1008" stop-opacity="0.32"/></radialGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4e6"/><stop offset="1" stop-color="#bfe6f4"/></linearGradient>
    <linearGradient id="tvglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.22"/>
      <stop offset="0.45" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="tvvig" cx="50%" cy="50%" r="70%"><stop offset="55%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.65"/></radialGradient>
    <pattern id="trama" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="8" cy="8" r="3.2" fill="#221c18"/></pattern>
    <pattern id="tramaClara" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="8" cy="8" r="3.6" fill="#fff"/></pattern>
    <pattern id="tramaFina" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="5" cy="5" r="1.6" fill="#221c18"/></pattern>
    <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="3" fill="#000" opacity="0.22"/></pattern>
  </defs>`;
  // ---------------------------------------------------------------- formas con contorno
  const fillo = (shape, a, fill) => el(shape, Object.assign({ fill, stroke: INK, "stroke-width": K.OW, "stroke-linejoin": "round" }, a));
  const poly = (p, fill, extra) => el("polygon", Object.assign({ points: pts(p), fill, stroke: INK, "stroke-width": K.OW, "stroke-linejoin": "round" }, extra || {}));
  const path = (d, fill, extra) => el("path", Object.assign({ d, fill, stroke: INK, "stroke-width": K.OW, "stroke-linejoin": "round", "stroke-linecap": "round" }, extra || {}));
  const circ = (x, y, r, fill, extra) => el("circle", Object.assign({ cx: x, cy: y, r, fill, stroke: INK, "stroke-width": K.OW }, extra || {}));
  /** Un brazo o una pierna por los puntos p, de grueso th: primero el contorno, luego los tramos de color [[desde 0..1, hasta, color]]. */
  function limb(p, th, runs) {
    const d = "M" + p.map((q) => f2(q[0]) + " " + f2(q[1])).join(" L");
    let out = el("path", { d, fill: "none", stroke: INK, "stroke-width": th + 2 * K.OW, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const tot = L[L.length - 1] || 1;
    const at = (u) => {
      const s = u * tot; let i = 1; while (i < p.length - 1 && L[i] < s) i++;
      const k = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
      return [lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)];
    };
    for (const [u0, u1, col, cap] of runs) {
      const q = [at(u0)]; for (let i = 1; i < p.length - 1; i++) if (L[i] / tot > u0 && L[i] / tot < u1) q.push(p[i]);
      q.push(at(u1));
      out += el("path", { d: "M" + q.map((z) => f2(z[0]) + " " + f2(z[1])).join(" L"), fill: "none", stroke: col, "stroke-width": th,
        "stroke-linecap": cap || "round", "stroke-linejoin": "round" });
    }
    return out;
  }

  // ---------------------------------------------------------------- formas base: así se construye un objeto nuevo
  /* Un objeto del look es: una forma plana con contorno de tinta, su cara de sombra (el mismo color más oscuro, por
     abajo y a la derecha: la luz viene de arriba a la izquierda) y un brillo blanco arriba a la izquierda. Estas tres
     piezas lo hacen solas. */

  /** Un rectángulo redondeado con contorno, su sombra plana y su brillo. o: { r: radio de esquina, sombra: true,
      brillo: true, rot: grados, op: opacidad }. (x, y) es la esquina de arriba a la izquierda. */
  function caja(x, y, w, h, fill, o = {}) {
    const r = o.r === undefined ? Math.min(w, h) * 0.12 : o.r;
    let s = el("rect", { x, y, width: w, height: h, rx: r, fill, stroke: INK, "stroke-width": K.OW, "stroke-linejoin": "round" });
    if (o.sombra !== false) {
      const id = unico("cj");
      s += `<clipPath id="${id}"><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(r)}"/></clipPath>`;
      const d = Math.min(w, h) * 0.16;
      s += el("path", { d: `M${f2(x + w - d)} ${f2(y - 10)} L${f2(x + w + 10)} ${f2(y - 10)} L${f2(x + w + 10)} ${f2(y + h + 10)} L${f2(x - 10)} ${f2(y + h + 10)} L${f2(x - 10)} ${f2(y + h - d)} L${f2(x + w - d)} ${f2(y + h - d)} Z`,
        fill: shade(fill, -0.18), "clip-path": `url(#${id})` });
      s += el("rect", { x, y, width: w, height: h, rx: r, fill: "none", stroke: INK, "stroke-width": K.OW });
    }
    if (o.brillo !== false && w > 30 && h > 30) s += brillo(x + Math.min(w, h) * 0.14, y + Math.min(w, h) * 0.14, Math.min(w * 0.35, 120), 0, Math.max(4, Math.min(w, h) * 0.05));
    return o.rot ? g(s, { transform: `rotate(${f2(o.rot)} ${f2(x + w / 2)} ${f2(y + h / 2)})`, opacity: o.op }) : (o.op !== undefined ? g(s, { opacity: o.op }) : s);
  }
  /** Un bloque con volumen (el truco 2,5D del cómic): la cara de delante (x, y, w, h), la de arriba más clara y la del
      lado más oscura, con fondo d hacia arriba a la derecha. Sirve para cajas, muebles, edificios, electrodomésticos. */
  function bloque(x, y, w, h, d, fill, o = {}) {
    const dx = d * 0.7, dy = -d * 0.55;
    let s = poly([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]], o.arriba || shade(fill, 0.22));
    s += poly([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]], o.lado || shade(fill, -0.22));
    s += el("rect", { x, y, width: w, height: h, fill, stroke: INK, "stroke-width": K.OW, "stroke-linejoin": "round" });
    if (o.brillo !== false) s += brillo(x + w * 0.08, y + h * 0.1, Math.min(w * 0.3, 100), 0, Math.max(4, Math.min(w, h) * 0.04));
    return s;
  }
  /** Un óvalo con contorno y su media luna de sombra abajo a la derecha (botes, cabezas de cosas, frutas, piedras). */
  function ovalo(x, y, rx, ry, fill, o = {}) {
    const id = unico("ov");
    let s = el("ellipse", { cx: x, cy: y, rx, ry, fill });
    s += `<clipPath id="${id}"><ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(rx)}" ry="${f2(ry)}"/></clipPath>`;
    if (o.sombra !== false) s += el("ellipse", { cx: x - rx * 0.28, cy: y - ry * 0.28, rx: rx * 1.05, ry: ry * 1.05, fill: "none", stroke: shade(fill, -0.2), "stroke-width": Math.min(rx, ry) * 0.5, "clip-path": `url(#${id})` });
    s += el("ellipse", { cx: x, cy: y, rx, ry, fill: "none", stroke: INK, "stroke-width": K.OW });
    if (o.brillo !== false) s += el("path", { d: `M${f2(x - rx * 0.55)} ${f2(y - ry * 0.25)} Q${f2(x - rx * 0.5)} ${f2(y - ry * 0.62)} ${f2(x - rx * 0.12)} ${f2(y - ry * 0.68)}`,
      fill: "none", stroke: "#fff", "stroke-width": Math.max(4, Math.min(rx, ry) * 0.12), "stroke-linecap": "round", opacity: 0.85 });
    return s;
  }
  /** El brillo: un trazo blanco corto (largo l, girado a grados) arriba a la izquierda de algo. */
  const brillo = (x, y, l, a = 0, w = 6) => el("path", { d: `M${f2(x)} ${f2(y + l * 0.28)} Q${f2(x)} ${f2(y)} ${f2(x + l * 0.35)} ${f2(y)} M${f2(x + l * 0.52)} ${f2(y)} L${f2(x + l * 0.62)} ${f2(y)}`,
    fill: "none", stroke: "#fff", "stroke-width": w, "stroke-linecap": "round", opacity: 0.85, transform: a ? `rotate(${f2(a)} ${f2(x)} ${f2(y)})` : undefined });
  /** La sombra plana en el suelo debajo de algo (más grande y suave cuanto más alto está). */
  const shadow = (x, y, w, lift = 0) => el("ellipse", { cx: x, cy: y, rx: w * (1 + lift / 400), ry: w * 0.22 * (1 + lift / 400), fill: INK, opacity: clamp(0.28 - lift / 1400, 0.06, 0.28) });
  /** Una trama de puntos de imprenta (lo más cómic que hay) sobre la forma d (un path) o un rectángulo; clara = puntos blancos. */
  function trama(x, y, w, h, op = 0.18, clara = false, d) {
    const id = unico("tr");
    const clip = d ? `<clipPath id="${id}"><path d="${d}"/></clipPath>` : "";
    return clip + el("rect", { x, y, width: w, height: h, fill: clara ? "url(#tramaClara)" : "url(#trama)", opacity: op, "clip-path": d ? `url(#${id})` : undefined });
  }
  /** Mueve, gira y escala lo que le pases: pon(svg, x, y, s, rot). Un objeto se dibuja alrededor de (0, 0) y se pone. */
  const pon = (svg, x, y, s = 1, rot = 0) => g(svg, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)}) scale(${f2(s)})` });
  /** Recorta lo que le pases a la caja (x, y, w, h), con esquinas de radio r: lo que se desplaza dentro de una ventana,
      una pantalla o un recipiente (renglones que suben, agua dentro de un vaso) no se sale de ella. */
  function recorte(x, y, w, h, svg, r = 0) {
    const id = unico("rc");
    return `<clipPath id="${id}"><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(r)}"/></clipPath>`
      + g(Array.isArray(svg) ? svg.flat(Infinity).join("") : svg, { "clip-path": `url(#${id})` });
  }
  /** Un trazo SIN contorno de tinta (C.path y C.poly siempre lo llevan): una raya blanca, un brillo, una ola, un vapor.
      o: { w: grueso (8), op: opacidad, fill: relleno ("none") }. */
  const raya = (d, color = "#fff", o = {}) => el("path", { d, fill: o.fill || "none", stroke: color, "stroke-width": o.w || 8, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: o.op });

  Object.assign(K, { W, H, INK, COL, DEFS, f2, pts, attrs, el, g, fillo, poly, path, circ, limb, rng, shade, mezcla, clamp, lerp, sm, ease, dir, add, unico,
    paperURL, caja, bloque, ovalo, brillo, shadow, trama, pon, recorte, raya });
})();
