/* marcas.js: lo que lleva la mirada. Todo se dibuja con k de 0 a 1 (se ve trazarse), en naranja (el color que señala)
   o en blanco sobre fondos oscuros. Una o dos marcas por plano, en la palabra que lo cuenta.

     C.arrow([[300, 1100], [420, 980], [560, 960]], k)     // la flecha de rotulador, por puntos
     C.ring(560, 960, 90, k)                                // el círculo alrededor de lo importante
     C.dashed(puntos, k)                                    // un recorrido a rayas (una trayectoria, un camino)
     C.flechaGorda(200, 900, 880, 900, k)                   // la flecha de tebeo, gorda y con volumen (un paso, un cambio)
     C.pasos([[220, 900], [540, 900], [860, 900]], k)       // un proceso: pasos numerados unidos que se encienden */
(function () {
  "use strict";
  const K = window.Comic;
  const { INK, COL, f2, pts, el, g, poly, path, circ, shade, clamp, lerp, ease, unico } = K;

  /** Una flecha a mano por los puntos (rotulador naranja), dibujada hasta la fracción k. */
  function arrow(p, k = 1, color = "#ff7a1a", w = 16) {
    if (!(k > 0)) return "";
    const d = "M" + p.map((q) => f2(q[0]) + " " + f2(q[1])).join(" L");
    const n = p.length, end = p[n - 1], pre = p[n - 2];
    const a = Math.atan2(end[1] - pre[1], end[0] - pre[0]);
    let L = 0; for (let i = 1; i < n; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    let s = el("path", { d, fill: "none", stroke: color, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": `${f2(L * k)} ${f2(L + 10)}` });
    if (k > 0.98) {
      const hl = w * 2.6;
      s += el("polygon", { points: pts([[end[0] + Math.cos(a) * w * 0.6, end[1] + Math.sin(a) * w * 0.6], [end[0] - Math.cos(a - 0.5) * hl, end[1] - Math.sin(a - 0.5) * hl], [end[0] - Math.cos(a + 0.5) * hl, end[1] - Math.sin(a + 0.5) * hl]]), fill: color, "stroke-linejoin": "round", stroke: color, "stroke-width": w * 0.4 });
    }
    return s;
  }
  /** Un círculo que se dibuja alrededor de (x, y). */
  const ring = (x, y, r, k = 1, color = "#ff7a1a", w = 12) => !(k > 0) ? "" : el("circle", { cx: x, cy: y, r, fill: "none", stroke: color, "stroke-width": w, "stroke-dasharray": `${f2(2 * Math.PI * r * k)} ${f2(2 * Math.PI * r + 10)}`, transform: `rotate(-90 ${f2(x)} ${f2(y)})`, "stroke-linecap": "round" });
  /** Una trayectoria discontinua (el vuelo del balón, un recorrido) dibujada hasta la fracción k. */
  function dashed(p, k = 1, color = "#fff", w = 6, dash = 18) {
    let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const d = "M" + p.map((q) => f2(q[0]) + " " + f2(q[1])).join(" L");
    if (!(k > 0)) return "";
    const id = unico("ds"), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), m = w * 3 + 20;
    // la máscara en unidades del mundo y con su caja holgada: con la caja del trazo, una línea vertical u horizontal
    // mide 0 de ancho o de alto y no se pintaba
    const caja = { x: Math.min(...xs) - m, y: Math.min(...ys) - m, width: Math.max(...xs) - Math.min(...xs) + 2 * m, height: Math.max(...ys) - Math.min(...ys) + 2 * m };
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${f2(caja.x)}" y="${f2(caja.y)}" width="${f2(caja.width)}" height="${f2(caja.height)}"><path d="${d}" fill="none" stroke="#fff" stroke-width="${f2(w * 2)}" stroke-dasharray="${f2(L * k)} ${f2(L + 10)}" stroke-linecap="round"/></mask>`
      + el("path", { d, fill: "none", stroke: color, "stroke-width": w, "stroke-dasharray": `${dash} ${dash * 0.8}`, "stroke-linecap": "round", mask: `url(#${id})` });
  }

  /** La flecha gorda de tebeo de (x1, y1) a (x2, y2): cuerpo ancho w, punta grande, contorno de tinta y sombra dura.
      k de 0 a 1 la hace crecer desde su cola (con un pequeño rebote al llegar). */
  function flechaGorda(x1, y1, x2, y2, k = 1, fill = COL.naranja, w = 70) {
    if (k <= 0) return "";
    const e = k >= 1 ? 1 : ease.out(k) * (1 + 0.06 * Math.sin(k * Math.PI)), L = Math.hypot(x2 - x1, y2 - y1) * e;
    const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, hl = Math.min(w * 1.3, L * 0.6), hw = w * 1.05;
    const q = [[0, -w / 2], [L - hl, -w / 2], [L - hl, -hw], [L, 0], [L - hl, hw], [L - hl, w / 2], [0, w / 2]];
    const forma = (dx, dy, f, st) => el("polygon", { points: pts(q.map(([px, py]) => [px + dx, py + dy])), fill: f, stroke: st ? INK : "none", "stroke-width": K.OW * 1.1, "stroke-linejoin": "round" });
    const s = forma(10, 12, INK, false) + forma(0, 0, fill, true)
      + el("line", { x1: 8, y1: w / 2 - 8, x2: Math.max(8, L - hl - 4), y2: w / 2 - 8, stroke: shade(fill, -0.22), "stroke-width": 12, "stroke-linecap": "round" })
      + el("line", { x1: 18, y1: -w / 2 + 12, x2: Math.max(18, (L - hl) * 0.55), y2: -w / 2 + 12, stroke: "#fff", "stroke-width": 8, "stroke-linecap": "round", opacity: 0.8 });
    return g(s, { transform: `translate(${f2(x1)} ${f2(y1)}) rotate(${f2(a)})` });
  }
  /** Un proceso: círculos numerados en los puntos p, unidos por flechas gordas. k va de 0 a p.length: cada paso se
      enciende (de gris a color, con un bote) cuando k pasa por su número. o: { r: radio (95), colores: [...],
      apagado: color, numeros: true }. */
  function pasos(p, k = 99, o = {}) {
    const r = o.r || 95, cols = o.colores || [COL.azul, COL.verde, COL.naranja, COL.morado, COL.rojo];
    let s = "";
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
      s += flechaGorda(ax + ux * (r + 14), ay + uy * (r + 14), bx - ux * (r + 18), by - uy * (r + 18), clamp((k - i - 0.6) / 0.5), o.flecha || COL.amarillo, r * 0.55);
    }
    p.forEach(([x, y], i) => {
      const u = clamp((k - i) / 0.35), on = u > 0, rr = r * (on ? 1 + 0.18 * Math.sin(Math.PI * u) : 0.92);
      const fill = on ? cols[i % cols.length] : (o.apagado || "#c9c3b4");
      s += el("circle", { cx: x + 8, cy: y + 10, r: rr, fill: INK }) + circ(x, y, rr, fill);
      s += el("path", { d: `M${f2(x - rr * 0.6)} ${f2(y - rr * 0.2)} Q${f2(x - rr * 0.55)} ${f2(y - rr * 0.62)} ${f2(x - rr * 0.15)} ${f2(y - rr * 0.68)}`, fill: "none", stroke: "#fff", "stroke-width": rr * 0.1, "stroke-linecap": "round", opacity: 0.8 });
      if (o.numeros !== false) s += el("text", { x, y: y + rr * 0.04, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": rr * 1.05, "text-anchor": "middle", "dominant-baseline": "central",
        fill: "#fff", stroke: INK, "stroke-width": rr * 0.1, "paint-order": "stroke", "stroke-linejoin": "round" }, String(i + 1));
    });
    return s;
  }
  /** Una marca de «sí» (verde) en (x, y), de tamaño s (unos 100 a 1); k de 0 a 1 la traza. */
  function tick(x, y, s = 1, k = 1, color = COL.verde) {
    const d = `M${f2(x - 48 * s)} ${f2(y)} L${f2(x - 12 * s)} ${f2(y + 38 * s)} L${f2(x + 56 * s)} ${f2(y - 44 * s)}`, L = 170 * s;
    return el("path", { d, fill: "none", stroke: INK, "stroke-width": 34 * s, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": `${f2(L * k)} ${f2(L + 20)}` })
      + el("path", { d, fill: "none", stroke: color, "stroke-width": 20 * s, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": `${f2(L * k)} ${f2(L + 20)}` });
  }
  /** Una marca de «no» (una equis roja) en (x, y); k de 0 a 1 la traza (primero un palo y luego el otro). */
  function cruz(x, y, s = 1, k = 1, color = COL.rojo) {
    const palo = (a, b, u) => u <= 0 ? "" : el("line", { x1: x + a[0] * s, y1: y + a[1] * s, x2: x + lerp(a[0], b[0], u) * s, y2: y + lerp(a[1], b[1], u) * s, stroke: INK, "stroke-width": 34 * s, "stroke-linecap": "round" })
      + el("line", { x1: x + a[0] * s, y1: y + a[1] * s, x2: x + lerp(a[0], b[0], u) * s, y2: y + lerp(a[1], b[1], u) * s, stroke: color, "stroke-width": 20 * s, "stroke-linecap": "round" });
    return palo([-42, -42], [42, 42], clamp(k * 2)) + palo([42, -42], [-42, 42], clamp(k * 2 - 1));
  }
  /** Un subrayado de rotulador bajo algo, de x1 a x2 en y, un poco torcido; k de 0 a 1 lo traza. */
  const subraya = (x1, x2, y, k = 1, color = COL.naranja, w = 16) => {
    const d = `M${f2(x1)} ${f2(y + 4)} Q${f2((x1 + x2) / 2)} ${f2(y - 8)} ${f2(x2)} ${f2(y + 2)}`, L = Math.abs(x2 - x1) * 1.02;
    return el("path", { d, fill: "none", stroke: color, "stroke-width": w, "stroke-linecap": "round", "stroke-dasharray": `${f2(L * k)} ${f2(L + 10)}` });
  };

  Object.assign(K, { arrow, ring, dashed, flechaGorda, pasos, tick, cruz, subraya });
})();
