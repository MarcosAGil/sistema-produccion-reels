/* deportes.js: las piezas de UN tema (el deporte), fuera del kit del look Cómic. Es el ejemplo de cómo un tema
   añade sus dibujos encima del kit sin tocarlo: se carga después de los archivos del kit (index.html) y añade sus
   piezas a window.Comic. También deja window.Cartoon (el nombre del motor viejo del estilo jugada) para los planos
   escritos con él, como los de ejemplo/penalti-panenka.

   Fútbol: ball, goal, boot, pitch, stadium, line, topPitch, token. Otros: arena, court, hoop, tennisCourt, tennisNet,
   boxingRing, boxingRingFront, track, finishLine, topCourt, topTennis, topTrack. La tele del partido: pressTable,
   board. Parte del código viene de moment-reel (MIT, estilos/comic/LICENCIA-moment-reel.txt). */
(function () {
  "use strict";
  const K = window.Comic;
  const { W, H, INK, f2, pts, el, g, fillo, poly, path, circ, rng, shade, clamp, lerp, dir, add, rays } = K;

  // ---------------------------------------------------------------- el balón, la portería, el campo y el estadio
  /** Una pelota: "football" (balón de fútbol, lo normal), "basketball" o "tennis". */
  function ball(x, y, r, spin = 0, kind = "football") {
    if (kind === "basketball" || kind === "tennis") {
      const col = kind === "basketball" ? "#e2702a" : "#d7e84a", seam = kind === "basketball" ? INK : "#fff";
      const rot = `rotate(${f2(spin)} ${f2(x)} ${f2(y)})`;
      let b = circ(x, y, r, col);
      if (kind === "basketball") b += g([el("line", { x1: x - r, y1: y, x2: x + r, y2: y, stroke: seam, "stroke-width": K.OW * 0.6 }), el("line", { x1: x, y1: y - r, x2: x, y2: y + r, stroke: seam, "stroke-width": K.OW * 0.6 }),
        el("path", { d: `M${f2(x - r * 0.7)} ${f2(y - r * 0.7)} Q${f2(x - r * 0.25)} ${f2(y)} ${f2(x - r * 0.7)} ${f2(y + r * 0.7)}`, fill: "none", stroke: seam, "stroke-width": K.OW * 0.6 }),
        el("path", { d: `M${f2(x + r * 0.7)} ${f2(y - r * 0.7)} Q${f2(x + r * 0.25)} ${f2(y)} ${f2(x + r * 0.7)} ${f2(y + r * 0.7)}`, fill: "none", stroke: seam, "stroke-width": K.OW * 0.6 })], { transform: rot });
      else b += g([el("path", { d: `M${f2(x - r * 0.85)} ${f2(y - r * 0.4)} Q${f2(x)} ${f2(y + r * 0.2)} ${f2(x + r * 0.85)} ${f2(y - r * 0.4)}`, fill: "none", stroke: seam, "stroke-width": r * 0.12 }),
        el("path", { d: `M${f2(x - r * 0.85)} ${f2(y + r * 0.45)} Q${f2(x)} ${f2(y - r * 0.15)} ${f2(x + r * 0.85)} ${f2(y + r * 0.45)}`, fill: "none", stroke: seam, "stroke-width": r * 0.12 })], { transform: rot });
      return b + el("circle", { cx: x, cy: y, r, fill: "none", stroke: INK, "stroke-width": K.OW });
    }
    const pent = (cx, cy, rr, a) => { const q = []; for (let k = 0; k < 5; k++) { const t = a + k * 72; q.push([cx + rr * Math.sin(t * Math.PI / 180), cy - rr * Math.cos(t * Math.PI / 180)]); } return q; };
    let s = circ(x, y, r, "#fbfaf4");
    s += el("polygon", { points: pts(pent(x, y, r * 0.32, spin)), fill: INK });
    for (let k = 0; k < 5; k++) {
      const a = (spin + 36 + k * 72) * Math.PI / 180;
      const cx = x + Math.sin(a) * r * 0.86, cy = y - Math.cos(a) * r * 0.86;
      s += el("polygon", { points: pts(pent(cx, cy, r * 0.25, spin + k * 72 + 36)), fill: INK, "clip-path": "" });
    }
    s += el("circle", { cx: x, cy: y, r: r, fill: "none", stroke: INK, "stroke-width": K.OW });
    s += el("path", { d: `M${f2(x - r * 0.55)} ${f2(y - r * 0.35)} q${f2(r * 0.2)} ${f2(-r * 0.35)} ${f2(r * 0.55)} ${f2(-r * 0.4)}`, fill: "none", stroke: "#fff", "stroke-width": r * 0.12, "stroke-linecap": "round", opacity: 0.9 });
    return el("g", { "clip-path": "none" }, s);
  }

  /** El campo desde el horizonte (y0) hacia abajo: césped con las franjas del cortacésped. */
  function pitch(y0, opts = {}) {
    const base = opts.color || "#5bab3f", stripe = shade(base, -0.1);
    let s = el("rect", { x: -4000, y: y0, width: 9000, height: 6000, fill: base });
    let yy = y0, hgt = opts.first || 26, k = 0;
    while (yy < y0 + 5000) {
      if (k % 2) s += el("rect", { x: -4000, y: yy, width: 9000, height: hgt, fill: stripe });
      yy += hgt; hgt *= opts.grow || 1.32; k++;
    }
    return s + el("line", { x1: -4000, y1: y0, x2: 5000, y2: y0, stroke: INK, "stroke-width": K.OW * 0.6 });
  }

  /** El estadio detrás del campo: la grada hasta la cubierta, llena de gente (siempre la misma). */
  function stadium(y0, opts = {}) {
    const top = y0 - (opts.height || 520), r = rng(opts.seed || 3);
    const cols = opts.colors || ["#2f6fc0", "#f2f2f0", "#9fcbe8", "#e9c94a", "#d6453a", "#3c3c46", "#f0a8a0", "#6a4a3a"];
    let s = opts.noSky ? "" : el("rect", { x: -4000, y: top - 400, width: 9000, height: 400, fill: "url(#sky)" });
    s += poly([[-4000, top + 40], [5000, top + 40], [5000, y0], [-4000, y0]], "#7c8693");
    const rows = opts.rows || 16, sz = opts.size || 15;
    for (let i = 0; i < rows; i++) {
      const yy = top + 70 + i * (y0 - top - 90) / rows, step = sz * (0.9 + i * 0.03);
      s += el("rect", { x: -4000, y: yy - step * 0.15, width: 9000, height: step * 0.55, fill: "#5d6672" });
      for (let xx = (opts.x0 || -700) + (i % 2) * step * 0.5; xx < (opts.x1 || 1800); xx += step) {
        const c = cols[Math.floor(r() * cols.length)];
        const bob = opts.bob ? Math.sin(opts.bob * 9 + xx * 0.05 + i) * 4 : 0;
        s += el("circle", { cx: xx + r() * 4, cy: yy - 4 + bob, r: step * 0.36, fill: c });
        if (opts.arms && r() < opts.arms) s += el("line", { x1: xx - step * 0.3, y1: yy - 6 + bob, x2: xx - step * 0.4, y2: yy - step * 1.1 + bob, stroke: c, "stroke-width": step * 0.18, "stroke-linecap": "round" });
      }
    }
    s += el("rect", { x: -4000, y: top + 10, width: 9000, height: 34, fill: "#4a525e", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: -4000, y: y0 - 22, width: 9000, height: 22, fill: "#e8e4d8", stroke: INK, "stroke-width": K.OW });   // la valla, en blanco (sin publicidad)
    return s;
  }

  /** Una portería de frente: postes, larguero y red, con la línea de gol en y (a la altura de los pies), centro x, ancho w. */
  function goal(x, y, w = 760, h = 250, depth = 70) {
    let s = "";
    const net = [], step = 26;
    for (let xx = x - w / 2 + 14; xx < x + w / 2 - 10; xx += step) net.push(el("line", { x1: xx, y1: y - h, x2: xx + (xx - x) * 0.06, y2: y - depth * 0.2, stroke: "#f4f4f0", "stroke-width": 2.2, opacity: 0.8 }));
    for (let yy = y - h + 14; yy < y; yy += step) net.push(el("line", { x1: x - w / 2, y1: yy, x2: x + w / 2, y2: yy, stroke: "#f4f4f0", "stroke-width": 2.2, opacity: 0.8 }));
    s += el("rect", { x: x - w / 2, y: y - h, width: w, height: h, fill: "#3a6d2e", opacity: 0.35 });
    s += net.join("");
    s += el("rect", { x: x - w / 2 - 9, y: y - h - 9, width: w + 18, height: 18, fill: "#fbfbf8", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x - w / 2 - 9, y: y - h - 9, width: 18, height: h + 9, fill: "#fbfbf8", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x + w / 2 - 9, y: y - h - 9, width: 18, height: h + 9, fill: "#fbfbf8", stroke: INK, "stroke-width": K.OW });
    return s;
  }
  const line = (x1, y1, x2, y2, w = 8) => el("line", { x1, y1, x2, y2, stroke: "#f4f6ee", "stroke-width": w, "stroke-linecap": "round", opacity: 0.92 });
  /** Una bota de fútbol de lado, la puntera hacia la derecha (flip -1, hacia la izquierda): (x, y) es el centro de la
      suela en el suelo; mide unos 150 de largo a escala 1. Como las de siempre: empeine liso, cordones, contrafuerte de
      otro color y tacos debajo. Sin rayas, sin logotipo. Con sock, la media y el principio de la pierna. */
  function boot(x, y, s = 1, rot = 0, o = {}) {
    const col = o.color || "#1b1b1f", heel = o.heel || "#f2f2ee", sole = o.sole || "#e8e3d4", sock = o.sock;
    let b = "";
    if (sock) b += path("M-38 -52 L-30 -230 L36 -230 L28 -60 Z", sock);
    // los tacos: seis debajo de la suela
    for (const tx of [-58, -36, 2, 26, 50, 70]) b += path(`M${tx - 7} 2 L${tx + 7} 2 L${tx + 5} 16 L${tx - 5} 16 Z`, sole, { "stroke-width": K.OW * 0.7 });
    b += path("M-74 2 L84 2 Q92 0 88 -8 L-70 -8 Q-80 -6 -74 2 Z", sole);
    // el cuerpo: talón alto, empeine que baja hasta la puntera redonda
    b += path("M-72 -6 Q-80 -40 -66 -64 L-36 -70 Q-10 -60 18 -42 Q52 -30 74 -26 Q94 -22 90 -8 L-70 -6 Z", col);
    b += path("M-72 -6 Q-80 -40 -66 -64 L-46 -68 Q-40 -34 -44 -6 Z", heel, { "stroke-width": K.OW * 0.8 });
    // la lengüeta y los cordones
    b += path("M-36 -70 Q-8 -78 22 -46", "none", { "stroke-width": K.OW * 0.8 });
    for (let k = 0; k < 4; k++) { const cx = -26 + k * 13, cy = -66 + k * 6.5; b += el("line", { x1: cx - 6, y1: cy - 4, x2: cx + 6, y2: cy + 4, stroke: "#f4f4f0", "stroke-width": 4.5, "stroke-linecap": "round" }); }
    b += el("path", { d: "M-60 -28 Q0 -20 80 -16", fill: "none", stroke: shade(col, 0.25), "stroke-width": 3, opacity: 0.8 });
    return g(b, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)}) scale(${f2(s * (o.flip || 1))} ${f2(s)})` });
  }
  /** La mesa de la rueda de prensa: mantel y micrófonos apuntando a (aimX, aimY). */
  function pressTable(x, y, w, mics = 7, aimX, aimY, seed = 4) {
    const r = rng(seed);
    let s = "";
    const cols = ["#2a2a2e", "#c8c8cc", "#d6453a", "#2f6fc0", "#e9c94a", "#3c3c46", "#f2f2f0"];
    for (let k = 0; k < mics; k++) {
      const bx = x - w * 0.18 + (k / (mics - 1)) * w * 0.36, by = y - 6;
      const tx = aimX + (r() - 0.5) * 70, ty = aimY + (r() - 0.5) * 40;
      const a = Math.atan2(ty - by, tx - bx), L = Math.hypot(tx - bx, ty - by) * (0.55 + r() * 0.15);
      const ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L;
      s += el("line", { x1: bx, y1: by, x2: ex, y2: ey, stroke: INK, "stroke-width": 9 }) + el("line", { x1: bx, y1: by, x2: ex, y2: ey, stroke: "#55555c", "stroke-width": 5 });
      s += el("ellipse", { cx: ex, cy: ey, rx: 26, ry: 18, transform: `rotate(${f2(a * 180 / Math.PI)} ${f2(ex)} ${f2(ey)})`, fill: cols[k % cols.length], stroke: INK, "stroke-width": K.OW });
    }
    s += poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2 + 20, y + 300], [x - w / 2 - 20, y + 300]], "#2c4f8a");
    s += el("rect", { x: x - w / 2 - 10, y: y - 14, width: w + 20, height: 22, fill: "#3a64a8", stroke: INK, "stroke-width": K.OW });
    return s;
  }
  /** El marcador viejo del estadio: panel oscuro con números de bombillas. */
  function board(x, y, w, txt, opts = {}) {
    const h = w * 0.5;
    let s = el("rect", { x: x - w / 2 - 14, y: y - h / 2 - 14, width: w + 28, height: h + 28, rx: 10, fill: "#55606e", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 6, fill: "#151618", stroke: INK, "stroke-width": K.OW * 0.7 });
    s += el("text", { x, y: y + h * 0.04, "font-family": "Nunito, Arial Black, sans-serif", "font-weight": 900, "font-size": h * 0.72, "text-anchor": "middle", "dominant-baseline": "central",
      fill: opts.color || "#ffb43a", style: `filter:drop-shadow(0 0 ${f2(h * 0.06)}px ${opts.color || "#ffb43a"})` }, txt);
    s += el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, fill: "url(#scan)", opacity: 0.6 });
    s += el("rect", { x: x - 20, y: y + h / 2 + 14, width: 40, height: 260, fill: "#55606e", stroke: INK, "stroke-width": K.OW });
    return s;
  }
  // ---------------------------------------------------------------- el fútbol desde arriba
  /** El campo visto desde arriba, una portería arriba. scale = píxeles por metro; (cx, top) = el centro de la línea de gol de arriba. */
  function topPitch(cx, top, scale = 13, opts = {}) {
    const m = (v) => v * scale, L = (x1, y1, x2, y2) => el("line", { x1, y1, x2, y2, stroke: "#f4f6ee", "stroke-width": m(0.25), opacity: 0.9 });
    const wid = m(68), len = m(105), x0 = cx - wid / 2;
    let s = el("rect", { x: x0 - m(30), y: top - m(30), width: wid + m(60), height: len + m(60), fill: opts.color || "#5bab3f" });
    for (let k = 0; k < 18; k += 2) s += el("rect", { x: x0 - m(30), y: top + k * m(105 / 18), width: wid + m(60), height: m(105 / 18), fill: shade(opts.color || "#5bab3f", -0.08) });
    s += el("rect", { x: x0, y: top, width: wid, height: len, fill: "none", stroke: "#f4f6ee", "stroke-width": m(0.25), opacity: 0.9 });
    s += L(x0, top + len / 2, x0 + wid, top + len / 2);
    s += el("circle", { cx, cy: top + len / 2, r: m(9.15), fill: "none", stroke: "#f4f6ee", "stroke-width": m(0.25), opacity: 0.9 });
    for (const [gy, sg] of [[top, 1], [top + len, -1]]) {
      s += el("rect", { x: cx - m(20.15), y: sg > 0 ? gy : gy - m(16.5), width: m(40.3), height: m(16.5), fill: "none", stroke: "#f4f6ee", "stroke-width": m(0.25), opacity: 0.9 });
      s += el("rect", { x: cx - m(9.16), y: sg > 0 ? gy : gy - m(5.5), width: m(18.32), height: m(5.5), fill: "none", stroke: "#f4f6ee", "stroke-width": m(0.25), opacity: 0.9 });
      s += el("rect", { x: cx - m(3.66), y: sg > 0 ? gy - m(2) : gy, width: m(7.32), height: m(2), fill: "#e8e8e2", stroke: INK, "stroke-width": K.OW * 0.6 });
    }
    return s;
  }
  /** Un jugador desde arriba: los hombros del color de la camiseta, la cabeza del color del pelo. */
  function token(x, y, sp, s = 1, ang = 0) {
    return el("ellipse", { cx: x + 5 * s, cy: y + 6 * s, rx: 17 * s, ry: 11 * s, fill: "#1a3a10", opacity: 0.3 })
      + g([el("ellipse", { cx: 0, cy: 0, rx: 17 * s, ry: 10 * s, fill: sp.shirt, stroke: INK, "stroke-width": K.OW * 0.8 }),
        el("circle", { cx: 0, cy: 0, r: 8 * s, fill: sp.hair === "bald" ? sp.skin : sp.hairColor, stroke: INK, "stroke-width": K.OW * 0.8 })], { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(ang)})` });
  }


  // ---------------------------------------------------------------- otros deportes (de lado, a la altura de los ojos)
  /** Un pabellón: la grada con el techo oscuro y focos (baloncesto, boxeo, tenis de noche). */
  function arena(y0, opts = {}) {
    const top = y0 - (opts.height || 560);
    let s = el("rect", { x: -4000, y: top - 1600, width: 9000, height: 1700, fill: opts.roof || "#1c2230" });
    for (let k = 0; k < 7; k++) s += el("ellipse", { cx: -400 + k * 330, cy: top - 120, rx: 26, ry: 12, fill: "#fff7d6", opacity: 0.9 });
    s += rays(540, top - 400, 900, 5, 50, "#fff7d6", 0.08);
    return s + stadium(y0, Object.assign({ noSky: true, colors: ["#d6453a", "#f2f2f0", "#2f6fc0", "#3c3c46", "#e9c94a", "#7a5a3a", "#9fcbe8"] }, opts));
  }
  /** El parqué de baloncesto desde y0; paint = el color de la zona. */
  function court(y0, opts = {}) {
    const wood = opts.wood || "#d9a066";
    let s = el("rect", { x: -4000, y: y0, width: 9000, height: 6000, fill: wood });
    let yy = y0, h = 10;
    while (yy < y0 + 4000) { s += el("line", { x1: -4000, y1: yy, x2: 5000, y2: yy, stroke: shade(wood, -0.12), "stroke-width": 2 }); yy += h; h *= 1.18; }
    const cx = opts.x || 540, w = opts.keyW || 420;
    s += el("polygon", { points: pts([[cx - w * 0.42, y0 + 30], [cx + w * 0.42, y0 + 30], [cx + w * 0.6, y0 + 420], [cx - w * 0.6, y0 + 420]]), fill: opts.paint || "#b8402e", opacity: 0.85 });
    s += el("ellipse", { cx, cy: y0 + 420, rx: w * 0.6, ry: 70, fill: "none", stroke: "#fff", "stroke-width": 7, opacity: 0.9 });
    s += el("path", { d: `M${f2(cx - 1300)} ${f2(y0 + 30)} Q${f2(cx)} ${f2(y0 + 900)} ${f2(cx + 1300)} ${f2(y0 + 30)}`, fill: "none", stroke: "#fff", "stroke-width": 7, opacity: 0.9 });
    return s + el("line", { x1: -4000, y1: y0 + 30, x2: 5000, y2: y0 + 30, stroke: "#fff", "stroke-width": 7, opacity: 0.9 })
      + el("line", { x1: -4000, y1: y0, x2: 5000, y2: y0, stroke: INK, "stroke-width": K.OW * 0.6 });
  }
  /** Una canasta con su soporte: el centro del aro en (x, y), el pie del soporte en el suelo en fy. */
  function hoop(x, y, fy, s = 1) {
    let o = el("rect", { x: x - 14 * s, y: y - 150 * s, width: 28 * s, height: fy - y + 150 * s, fill: "#3a3f4a", stroke: INK, "stroke-width": K.OW });
    o += el("rect", { x: x - 150 * s, y: y - 200 * s, width: 300 * s, height: 180 * s, fill: "#f4f6f8", stroke: INK, "stroke-width": K.OW, opacity: 0.95 });
    o += el("rect", { x: x - 52 * s, y: y - 110 * s, width: 104 * s, height: 78 * s, fill: "none", stroke: "#c33", "stroke-width": 7 * s });
    for (let k = 0; k <= 6; k++) o += el("line", { x1: x - 60 * s + k * 20 * s, y1: y, x2: x - 38 * s + k * 12.7 * s, y2: y + 90 * s, stroke: "#fff", "stroke-width": 3 * s });
    o += el("line", { x1: x - 50 * s, y1: y + 45 * s, x2: x + 50 * s, y2: y + 45 * s, stroke: "#fff", "stroke-width": 3 * s });
    o += el("ellipse", { cx: x, cy: y, rx: 62 * s, ry: 14 * s, fill: "none", stroke: "#e2581b", "stroke-width": 9 * s });
    return o;
  }
  /** Una pista de tenis desde la línea de fondo en y0 (la del otro lado en y0 - depth): "hard" | "grass" | "clay". */
  function tennisCourt(y0, opts = {}) {
    const surf = { hard: ["#3f78bf", "#4f8f54"], grass: ["#6aa84f", "#5c9645"], clay: ["#c86a3e", "#b85f37"] }[opts.surface || "hard"];
    const cx = opts.x || 540, depth = opts.depth || 520, wNear = opts.w || 1500, wFar = wNear * 0.45;
    let s = el("rect", { x: -4000, y: y0 - depth - 60, width: 9000, height: 6000, fill: surf[1] });
    const q = (u, side) => [cx + side * lerp(wFar, wNear, u) / 2, lerp(y0 - depth, y0, u)];
    s += el("polygon", { points: pts([q(0, -1), q(0, 1), q(1, 1), q(1, -1)]), fill: surf[0] });
    const L = (a, b) => el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#fff", "stroke-width": 6, "stroke-linecap": "round" });
    s += L(q(0, -1), q(0, 1)) + L(q(1, -1), q(1, 1)) + L(q(0, -1), q(1, -1)) + L(q(0, 1), q(1, 1));
    const si = (u, side) => [cx + side * lerp(wFar, wNear, u) / 2 * 0.75, lerp(y0 - depth, y0, u)];
    s += L(si(0, -1), si(1, -1)) + L(si(0, 1), si(1, 1));
    for (const u of [0.25, 0.75]) s += L(si(u, -1), si(u, 1));
    s += L([cx, lerp(y0 - depth, y0, 0.25)], [cx, lerp(y0 - depth, y0, 0.75)]);
    return s;
  }
  /** La red de tenis cruzando la pista en y (su base), ancho w. */
  function tennisNet(x, y, w, h = 90) {
    let s = el("rect", { x: x - w / 2, y: y - h, width: w, height: h, fill: "#1d1d22", opacity: 0.55 });
    for (let xx = x - w / 2; xx < x + w / 2; xx += 16) s += el("line", { x1: xx, y1: y - h, x2: xx, y2: y, stroke: "#eee", "stroke-width": 1.5, opacity: 0.6 });
    for (let yy = y - h; yy < y; yy += 16) s += el("line", { x1: x - w / 2, y1: yy, x2: x + w / 2, y2: yy, stroke: "#eee", "stroke-width": 1.5, opacity: 0.6 });
    s += el("rect", { x: x - w / 2, y: y - h - 8, width: w, height: 12, fill: "#fff", stroke: INK, "stroke-width": K.OW * 0.6 });
    for (const px of [x - w / 2, x + w / 2]) s += el("rect", { x: px - 8, y: y - h - 20, width: 16, height: h + 20, fill: "#2c4d2a", stroke: INK, "stroke-width": K.OW });
    return s;
  }
  /** Un ring de boxeo de frente: la lona en y, ancho w; ropes = tres colores. */
  function boxingRing(x, y, w, opts = {}) {
    const d = w * 0.32, back = w * 0.7, ropes = opts.ropes || ["#d23a2e", "#f4f4f0", "#2f5fc0"];
    let s = el("rect", { x: -4000, y: y - d - 40, width: 9000, height: 6000, fill: opts.floor || "#2b2d36" });
    s += el("polygon", { points: pts([[x - back / 2, y - d], [x + back / 2, y - d], [x + w / 2, y], [x - w / 2, y]]), fill: opts.canvas || "#d9dde4", stroke: INK, "stroke-width": K.OW });
    s += el("rect", { x: x - w / 2, y, width: w, height: w * 0.16, fill: opts.apron || "#22324f", stroke: INK, "stroke-width": K.OW });
    const post = (px, py, h, sc) => el("rect", { x: px - 9 * sc, y: py - h, width: 18 * sc, height: h, fill: "#d8d8dc", stroke: INK, "stroke-width": K.OW });
    s += post(x - back / 2, y - d, 170, 0.7) + post(x + back / 2, y - d, 170, 0.7);
    for (let k = 0; k < 3; k++) s += el("line", { x1: x - back / 2, y1: y - d - 50 - k * 45, x2: x + back / 2, y2: y - d - 50 - k * 45, stroke: ropes[k], "stroke-width": 6 });
    return s;
  }
  /** Las cuerdas y postes de delante del ring, que se dibujan después de los boxeadores. */
  function boxingRingFront(x, y, w, opts = {}) {
    const ropes = opts.ropes || ["#d23a2e", "#f4f4f0", "#2f5fc0"];
    let s = "";
    for (let k = 0; k < 3; k++) s += el("line", { x1: x - w / 2, y1: y - 70 - k * 62, x2: x + w / 2, y2: y - 70 - k * 62, stroke: INK, "stroke-width": 13 })
      + el("line", { x1: x - w / 2, y1: y - 70 - k * 62, x2: x + w / 2, y2: y - 70 - k * 62, stroke: ropes[k], "stroke-width": 8 });
    for (const px of [x - w / 2, x + w / 2]) s += el("rect", { x: px - 13, y: y - 250, width: 26, height: 250, fill: "#d8d8dc", stroke: INK, "stroke-width": K.OW });
    return s;
  }
  /** Una pista de atletismo de lado: las calles desde y0 hacia abajo (la del fondo primero), el césped encima. */
  function track(y0, lanes = 8, opts = {}) {
    const col = opts.color || "#b8473b";
    const ih = opts.infieldH === undefined ? 70 : opts.infieldH;
    let s = el("rect", { x: -4000, y: y0 - ih, width: 9000, height: ih, fill: opts.infield || "#5bab3f" });
    let yy = y0, h = opts.first || 34;
    s += el("rect", { x: -4000, y: y0, width: 9000, height: 6000, fill: col });
    for (let k = 0; k <= lanes; k++) { s += el("line", { x1: -4000, y1: yy, x2: 5000, y2: yy, stroke: "#fff", "stroke-width": 3 + k * 0.8, opacity: 0.95 }); yy += h; h *= opts.grow || 1.16; }
    return s;
  }
  /** La línea de meta cruzando las calles en x (de y0 a y1). */
  const finishLine = (x, y0, y1) => el("line", { x1: x, y1: y0, x2: x + (y1 - y0) * 0.08, y2: y1, stroke: "#fff", "stroke-width": 12 });

  // ---------------------------------------------------------------- otros deportes desde arriba
  const tline = (x1, y1, x2, y2, w) => el("line", { x1, y1, x2, y2, stroke: "#f4f6ee", "stroke-width": w, opacity: 0.95 });
  /** Una cancha de baloncesto desde arriba (28 x 15 m); (cx, top) = el centro de la línea de fondo de arriba. */
  function topCourt(cx, top, sc = 34, opts = {}) {
    const m = (v) => v * sc, wid = m(15), len = m(28), x0 = cx - wid / 2, wl = m(0.08);
    let s = el("rect", { x: x0 - m(3), y: top - m(3), width: wid + m(6), height: len + m(6), fill: opts.outside || "#3a3f4a" });
    s += el("rect", { x: x0, y: top, width: wid, height: len, fill: opts.wood || "#d9a066", stroke: "#fff", "stroke-width": wl });
    s += tline(x0, top + len / 2, x0 + wid, top + len / 2, wl) + el("circle", { cx, cy: top + len / 2, r: m(1.8), fill: "none", stroke: "#fff", "stroke-width": wl });
    for (const [by, sg] of [[top, 1], [top + len, -1]]) {
      s += el("rect", { x: cx - m(2.45), y: sg > 0 ? by : by - m(5.8), width: m(4.9), height: m(5.8), fill: opts.paint || "#b8402e", stroke: "#fff", "stroke-width": wl });
      const ry = by + sg * m(1.575);
      s += el("path", { d: `M${f2(cx - m(6.6))} ${f2(by)} L${f2(cx - m(6.6))} ${f2(by + sg * m(1.4))} A${f2(m(6.75))} ${f2(m(6.75))} 0 0 ${sg > 0 ? 0 : 1} ${f2(cx + m(6.6))} ${f2(by + sg * m(1.4))} L${f2(cx + m(6.6))} ${f2(by)}`, fill: "none", stroke: "#fff", "stroke-width": wl });
      s += el("circle", { cx, cy: ry, r: m(0.23), fill: "none", stroke: "#e2581b", "stroke-width": wl * 1.5 });
    }
    return s;
  }
  /** Una pista de tenis desde arriba (23,77 x 10,97 m), con la red en medio. */
  function topTennis(cx, top, sc = 40, opts = {}) {
    const m = (v) => v * sc, len = m(23.77), wd = m(10.97), sw = m(8.23), x0 = cx - wd / 2, wl = m(0.06);
    const surf = { hard: "#3f78bf", grass: "#6aa84f", clay: "#c86a3e" }[opts.surface || "hard"];
    let s = el("rect", { x: x0 - m(5), y: top - m(6), width: wd + m(10), height: len + m(12), fill: shade(surf, -0.12) });
    s += el("rect", { x: x0, y: top, width: wd, height: len, fill: surf, stroke: "#fff", "stroke-width": wl });
    s += tline(cx - sw / 2, top, cx - sw / 2, top + len, wl) + tline(cx + sw / 2, top, cx + sw / 2, top + len, wl);
    for (const u of [len / 2 - m(6.4), len / 2 + m(6.4)]) s += tline(cx - sw / 2, top + u, cx + sw / 2, top + u, wl);
    s += tline(cx, top + len / 2 - m(6.4), cx, top + len / 2 + m(6.4), wl);
    return s + el("line", { x1: x0 - m(0.9), y1: top + len / 2, x2: x0 + wd + m(0.9), y2: top + len / 2, stroke: "#222", "stroke-width": m(0.12) });
  }
  /** Una pista de 400 m desde arriba, centrada en (cx, cy): rectas de 84,39 m, curvas de 36,5 m de radio, calles de 1,22 m. */
  function topTrack(cx, cy, sc = 3, lanes = 8, opts = {}) {
    const m = (v) => v * sc, st = m(84.39) / 2, r0 = m(36.5), lw = m(1.22);
    const oval = (r) => `M${f2(cx - st)} ${f2(cy - r)} L${f2(cx + st)} ${f2(cy - r)} A${f2(r)} ${f2(r)} 0 0 1 ${f2(cx + st)} ${f2(cy + r)} L${f2(cx - st)} ${f2(cy + r)} A${f2(r)} ${f2(r)} 0 0 1 ${f2(cx - st)} ${f2(cy - r)} Z`;
    let s = el("path", { d: oval(r0 + lanes * lw + m(1)), fill: opts.color || "#b8473b" }) + el("path", { d: oval(r0), fill: opts.infield || "#5bab3f" });
    for (let k = 0; k <= lanes; k++) s += el("path", { d: oval(r0 + k * lw), fill: "none", stroke: "#fff", "stroke-width": Math.max(1, m(0.05)) });
    return s;
  }

  Object.assign(K, { ball, pitch, stadium, goal, line, boot, pressTable, board, topPitch, token,
    arena, court, hoop, tennisCourt, tennisNet, boxingRing, boxingRingFront, track, finishLine, topCourt, topTennis, topTrack });
  window.Cartoon = K;
})();
