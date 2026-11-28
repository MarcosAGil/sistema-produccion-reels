/* fondos.js: dónde pasa la cosa. Un interior (pared, rodapié y suelo), un exterior (la calle con edificios o el campo
   con colinas), el cielo con nubes y sol, una ventana, un cuadro y el fondo liso. Todos se dibujan desde una línea de
   suelo y (los pies de la gente van ahí) y se salen de la pantalla por los lados para que la cámara pueda moverse.

     C.interior(1450, { pared: C.COL.pared })            // una habitación; el suelo empieza en y 1450
     C.exterior(1500, { tipo: "ciudad", semilla: 4 })      // la calle: edificios, acera y calzada
     C.liso("#ffcf3a", true)                              // un color con trama de puntos (para un objeto solo) */
(function () {
  "use strict";
  const K = window.Comic;
  const { INK, COL, f2, pts, el, g, poly, path, circ, rng, shade, clamp, lerp } = K;

  /** Una nube plana en (x, y), escala s. */
  const cloud = (x, y, s) => g([circ(x, y, 40 * s, "#fff"), circ(x + 45 * s, y - 18 * s, 52 * s, "#fff"), circ(x + 100 * s, y, 42 * s, "#fff"),
    el("rect", { x: x - 10 * s, y: y, width: 120 * s, height: 38 * s, fill: "#fff" }), el("line", { x1: x - 38 * s, y1: y + 36 * s, x2: x + 140 * s, y2: y + 36 * s, stroke: INK, "stroke-width": K.OW })]);
  /** El cielo de día, de y hacia arriba (uno solo por escena). */
  const sky = (y = 1150) => el("rect", { x: -4000, y: y - 6000, width: 9000, height: 6000, fill: "url(#sky)" });
  /** Unas nubes que se mueven con dx. */
  const clouds = (dx = 0) => [cloud(-260 + dx, 330, 1.1), cloud(380 + dx * 0.7, 190, 0.8), cloud(860 + dx * 0.5, 420, 1.0), cloud(1500 + dx, 260, 1.2)];
  /** El sol con su halo. */
  const sun = (x, y, r) => el("circle", { cx: x, cy: y, r: r * 1.9, fill: "#fff3b0", opacity: 0.35 }) + circ(x, y, r, "#ffe680");
  /** Una sala sencilla: pared de rayas y suelo liso desde y (interior es la completa). */
  function room(y, wall = "#e9d6a8", floor = "#a4744a", stripe = "#dcc490") {
    let s = el("rect", { x: -3000, y: -3000, width: 7000, height: 3000 + y, fill: wall });
    for (let xx = -3000; xx < 4000; xx += 90) s += el("rect", { x: xx, y: -3000, width: 34, height: 3000 + y, fill: stripe, opacity: 0.6 });
    s += el("rect", { x: -3000, y, width: 7000, height: 4000, fill: floor }) + el("line", { x1: -3000, y1: y, x2: 4000, y2: y, stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: -3000, y: y - 30, width: 7000, height: 30, fill: shade(wall, -0.25), stroke: INK, "stroke-width": K.OW * 0.7 });
    return s;
  }

  /** Un fondo liso de color (con trama de puntos si trama = true): para enseñar un objeto solo, como en una viñeta. */
  const liso = (color = COL.celeste, trama = false) => el("rect", { x: -4000, y: -4000, width: 9000, height: 10000, fill: color })
    + (trama ? el("rect", { x: -4000, y: -4000, width: 9000, height: 10000, fill: "url(#trama)", opacity: 0.1 }) : "");
  /** Un interior: pared hasta y, rodapié y suelo de tablas. o = { pared, suelo, rayas (true: papel pintado de rayas),
      trama (puntos en la pared), tablas (true) }. */
  function interior(y, o = {}) {
    const wall = o.pared || COL.pared, floor = o.suelo || COL.suelo;
    let s = el("rect", { x: -3000, y: -3000, width: 7000, height: 3000 + y, fill: wall });
    if (o.rayas) for (let xx = -3000; xx < 4000; xx += 90) s += el("rect", { x: xx, y: -3000, width: 34, height: 3000 + y, fill: shade(wall, -0.06), opacity: 0.7 });
    if (o.trama !== false) s += el("rect", { x: -3000, y: -3000, width: 7000, height: 3000 + y, fill: "url(#tramaFina)", opacity: 0.08 });
    s += el("rect", { x: -3000, y, width: 7000, height: 4000, fill: floor });
    if (o.tablas !== false) {
      let yy = y + 26, hh = 26;
      while (yy < y + 3000) { s += el("line", { x1: -3000, y1: yy, x2: 4000, y2: yy, stroke: shade(floor, -0.18), "stroke-width": 3 }); hh *= 1.22; yy += hh; }
    }
    s += el("rect", { x: -3000, y: y - 34, width: 7000, height: 34, fill: shade(wall, -0.3), stroke: INK, "stroke-width": K.OW * 0.8 });
    return s + el("line", { x1: -3000, y1: y, x2: 4000, y2: y, stroke: INK, "stroke-width": K.OW });
  }
  /** El suelo de fuera desde y: un color con su línea de horizonte (hierba, arena, asfalto). */
  const suelo = (y, color = COL.verde) => el("rect", { x: -4000, y, width: 9000, height: 6000, fill: color })
    + el("rect", { x: -4000, y, width: 9000, height: 40, fill: shade(color, -0.1) }) + el("line", { x1: -4000, y1: y, x2: 5000, y2: y, stroke: INK, "stroke-width": K.OW * 0.8 });
  /** Un exterior con su cielo. tipo "ciudad": edificios de colores con ventanas, acera y calzada (la acera de y a y + 110).
      tipo "campo": colinas, árboles y un camino. o = { semilla, cielo: true, nubes: dx }. */
  function exterior(y, o = {}) {
    const r = rng(o.semilla || 4), tipo = o.tipo || "ciudad";
    let s = o.cielo === false ? "" : sky(y) + (o.nubes === null ? "" : clouds(o.nubes || 0).join(""));
    if (tipo === "campo") {
      s += el("ellipse", { cx: 120, cy: y + 60, rx: 900, ry: 330, fill: "#8cc66a", stroke: INK, "stroke-width": K.OW });
      s += el("ellipse", { cx: 1050, cy: y + 90, rx: 800, ry: 280, fill: "#79b85a", stroke: INK, "stroke-width": K.OW });
      s += suelo(y, COL.verde);
      for (let k = 0; k < 6; k++) { const ax = -500 + k * 420 + r() * 160; if (K.arbol) s += K.arbol(ax, y + 8, 0.55 + r() * 0.3, Math.floor(r() * 9)); }
      s += el("polygon", { points: pts([[480, y], [600, y], [900, y + 3000], [-200, y + 3000]]), fill: "#d9b77e" });
      return s;
    }
    const cols = ["#f2c230", "#e7735b", "#7fd1b0", "#9fb6e8", "#f0a8a0", "#c9a2e0", "#f4efe0"];
    for (let xx = -1400; xx < 2500; xx += 210) s += el("rect", { x: xx, y: y - 520 - r() * 380, width: 200, height: 1000, fill: "#b9c9de" });   // los de lejos, sin detalle
    for (let xx = -1500; xx < 2600;) {
      const w = 260 + r() * 200, h = 360 + r() * 420, c = cols[Math.floor(r() * cols.length)];
      s += K.bloque(xx, y - h, w, h, 34, c, { brillo: false });
      for (let wy = y - h + 50; wy < y - 120; wy += 110) for (let wx = xx + 34; wx < xx + w - 70; wx += 90)
        s += el("rect", { x: wx, y: wy, width: 50, height: 66, rx: 6, fill: r() < 0.25 ? "#ffe680" : "#5d7ea8", stroke: INK, "stroke-width": K.OW * 0.7 });
      s += el("rect", { x: xx + w / 2 - 40, y: y - 120, width: 80, height: 120, fill: shade(c, -0.35), stroke: INK, "stroke-width": K.OW * 0.8 });
      xx += w + 30 + r() * 40;
    }
    s += el("rect", { x: -4000, y, width: 9000, height: 110, fill: "#cfc8bb" });
    for (let xx = -4000; xx < 5000; xx += 160) s += el("line", { x1: xx, y1: y, x2: xx - 40, y2: y + 110, stroke: "#b2ab9e", "stroke-width": 3 });
    s += el("rect", { x: -4000, y: y + 110, width: 9000, height: 24, fill: "#e8e2d4", stroke: INK, "stroke-width": K.OW * 0.8 });
    s += el("rect", { x: -4000, y: y + 134, width: 9000, height: 6000, fill: "#5a5f6a" });
    for (let xx = -4000; xx < 5000; xx += 300) s += el("rect", { x: xx, y: y + 300, width: 160, height: 22, fill: "#f4efe0" });
    return s + el("line", { x1: -4000, y1: y, x2: 5000, y2: y, stroke: INK, "stroke-width": K.OW * 0.8 });
  }
  /** Una ventana en la pared: (x, y) su esquina de arriba a la izquierda. Se ve el cielo (o de noche con noche = true). */
  function ventana(x, y, w = 300, h = 360, o = {}) {
    let s = el("rect", { x: x - 18, y: y - 18, width: w + 36, height: h + 36, rx: 8, fill: o.marco || "#f4efe0", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x, y, width: w, height: h, fill: o.noche ? COL.noche : COL.celeste, stroke: INK, "stroke-width": K.OW * 0.8 });
    if (!o.noche) s += circ(x + w * 0.3, y + h * 0.7, w * 0.16, "#fff", { "stroke-width": K.OW * 0.5 }) + circ(x + w * 0.45, y + h * 0.66, w * 0.18, "#fff", { "stroke-width": K.OW * 0.5 });
    else s += circ(x + w * 0.7, y + h * 0.28, w * 0.1, "#ffe680");
    s += el("polygon", { points: pts([[x + w * 0.55, y], [x + w * 0.75, y], [x + w * 0.2, y + h], [x, y + h]]), fill: "#fff", opacity: 0.25 });
    s += el("rect", { x: x + w / 2 - 9, y, width: 18, height: h, fill: o.marco || "#f4efe0", stroke: INK, "stroke-width": K.OW * 0.7 });
    s += el("rect", { x, y: y + h / 2 - 9, width: w, height: 18, fill: o.marco || "#f4efe0", stroke: INK, "stroke-width": K.OW * 0.7 });
    return s + el("rect", { x: x - 34, y: y + h + 10, width: w + 68, height: 26, rx: 6, fill: o.marco || "#f4efe0", stroke: INK, "stroke-width": K.OW });
  }
  /** Un cuadro colgado: marco de madera y un paisajito de dos colores. */
  function cuadro(x, y, w = 220, h = 170, fill = "#7fd1b0") {
    let s = el("rect", { x, y, width: w, height: h, rx: 6, fill: COL.madera, stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x + 16, y: y + 16, width: w - 32, height: h - 32, fill, stroke: INK, "stroke-width": K.OW * 0.6 });
    s += el("polygon", { points: pts([[x + 16, y + h - 16], [x + w * 0.4, y + h * 0.4], [x + w * 0.62, y + h * 0.65], [x + w * 0.75, y + h * 0.5], [x + w - 16, y + h - 16]]), fill: shade(fill, -0.3) });
    return s + circ(x + w * 0.72, y + h * 0.32, h * 0.09, "#ffe680", { "stroke-width": K.OW * 0.5 });
  }

  Object.assign(K, { sky, clouds, cloud, sun, room, liso, interior, suelo, exterior, ventana, cuadro });
})();
