/* efectos.js: lo que hace que un instante parezca de tebeo. El congelado (rayos, líneas de velocidad, brillo), el
   choque, el polvo, la estela de lo que se mueve, las rayitas de sorpresa, las gotas de sudor, el fogonazo y la
   repetición de la tele. Parte del código viene de moment-reel (MIT), adaptado.

     C.congelado(600, 800, lt)          // el fondo entero del instante congelado, centrado en lo que importa
     C.estela(700, 900, 180, 260)        // líneas de movimiento detrás de algo que va hacia la derecha */
(function () {
  "use strict";
  const K = window.Comic;
  const { W, H, INK, COL, f2, pts, el, g, poly, path, circ, rng, shade, clamp, lerp, ease, dir } = K;

  // ---------------------------------------------------------------- efectos
  /** El fondo de rayos de tebeo detrás de un instante congelado: rayos alternos desde (x, y). */
  function burst(x, y, r, colors = ["#ffd24a", "#ffb02e"], n = 22, spin = 0) {
    let s = "";
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * 360 + spin, a1 = ((k + 1) / n) * 360 + spin;
      s += el("polygon", { points: pts([[x, y], [x + r * Math.sin(a0 * Math.PI / 180), y - r * Math.cos(a0 * Math.PI / 180)], [x + r * Math.sin(a1 * Math.PI / 180), y - r * Math.cos(a1 * Math.PI / 180)]]), fill: colors[k % colors.length] });
    }
    return s;
  }
  /** Líneas de velocidad hacia (x, y), desde fuera del radio r0. */
  function speedLines(x, y, r0, r1, n = 30, seed = 5, color = "#fff", w = 6) {
    const r = rng(seed);
    let s = "";
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2, a0 = r0 * (1 + r() * 0.4), a1 = r1;
      s += el("line", { x1: x + Math.cos(a) * a0, y1: y + Math.sin(a) * a0, x2: x + Math.cos(a) * a1, y2: y + Math.sin(a) * a1, stroke: color, "stroke-width": w * (0.5 + r()), "stroke-linecap": "round", opacity: 0.85 });
    }
    return s;
  }
  /** Una estrella de impacto en (x, y). */
  function star(x, y, r, fill = "#fff", n = 9, seed = 2) {
    const q = [], rr = rng(seed);
    for (let k = 0; k < n * 2; k++) { const a = k * Math.PI / n, d = k % 2 ? r * 0.45 : r * (0.8 + 0.3 * rr()); q.push([x + Math.sin(a) * d, y - Math.cos(a) * d]); }
    return poly(q, fill);
  }
  /** Un brillo suave (un puño, un balón). */
  const glow = (x, y, r, color = "#ffd24a", a = 0.6) => el("circle", { cx: x, cy: y, r, fill: color, opacity: a, style: `filter:blur(${f2(r * 0.35)}px)` });
  /** Un destello blanco sobre todo (0..1). */
  const flash = (k) => k > 0 ? el("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff", opacity: clamp(k) }) : "";
  /** Haces de luz en abanico desde (x, y): n haces, largo len, abiertos spread grados, opacidad a. */
  function rays(x, y, len, n = 7, spread = 70, color = "#fff6c8", a = 0.35, spin = 0) {
    let s = "";
    for (let k = 0; k < n; k++) {
      const c = -spread / 2 + spread * (k + 0.5) / n + spin * Math.sin(k * 1.7);
      const w = spread / n * 0.42;
      const p1 = dir(c - w), p2 = dir(c + w);
      s += el("polygon", { points: pts([[x, y], [x + p1[0] * len, y + p1[1] * len], [x + p2[0] * len, y + p2[1] * len]]), fill: color, opacity: a });
    }
    return s;
  }
  /** Flashes de fotógrafos en sitios al azar de una caja (siempre los mismos para cada t). */
  function flashes(t, x0, y0, x1, y1, n = 6, rate = 3, seed = 11) {
    const r = rng(seed);
    let s = "";
    for (let k = 0; k < n; k++) {
      const ph = r(), px = lerp(x0, x1, r()), py = lerp(y0, y1, r()), sz = 30 + r() * 30;
      const u = (t * rate + ph) % 1;
      if (u < 0.12) s += el("circle", { cx: px, cy: py, r: sz * 2.2, fill: "#fff", opacity: 0.35 }) + star(px, py, sz, "#fff", 8, k);
    }
    return s;
  }
  /** La repetición: bandas de tele que corren, una franja más clara y el color algo lavado, encima de todo (k de 0 a 1,
      t para que se muevan). Sin letras. */
  function replay(k, t) {
    if (k <= 0) return "";
    let s = el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#scan)", opacity: 0.45 * k });
    const yb = ((t * 520) % (H + 300)) - 150;
    s += el("rect", { x: 0, y: yb, width: W, height: 70, fill: "#fff", opacity: 0.12 * k });
    s += el("rect", { x: 0, y: 0, width: W, height: H, fill: "#2a5a8a", opacity: 0.08 * k, style: "mix-blend-mode:screen" });
    return s;
  }

  /** El fondo del instante congelado: amarillo, rayos que giran despacio desde (x, y) y líneas de velocidad hacia ese
      punto. t hace girar los rayos (el segundo del plano). o: { colores: [fondo, rayo1, rayo2], lineas: true }. */
  function congelado(x, y, t = 0, o = {}) {
    const c = o.colores || [COL.amarillo, ...COL.rayos];
    return el("rect", { x: -3000, y: -3000, width: 7000, height: 8000, fill: c[0] }) + burst(x, y, 2600, [c[1], c[2]], o.rayos || 24, 6 * t)
      + (o.lineas === false ? "" : speedLines(x, y, 560, 190, 26, o.semilla || 4, "#fff6d0", 7));
  }
  /** Líneas de movimiento detrás de algo que va en la dirección ang (grados: 0 derecha, 90 abajo, 180 izquierda) desde
      (x, y): n rayas de largo l, repartidas en un ancho w. */
  function estela(x, y, ang, l = 220, w = 160, n = 6, color = INK, seed = 3) {
    const r = rng(seed), a = ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
    let s = "";
    for (let k = 0; k < n; k++) {
      const off = (k / (n - 1) - 0.5) * w, back = 40 + r() * 60, len = l * (0.5 + r() * 0.5);
      const x0 = x + px * off - ux * back, y0 = y + py * off - uy * back;
      s += el("line", { x1: x0, y1: y0, x2: x0 - ux * len, y2: y0 - uy * len, stroke: color, "stroke-width": 5 + r() * 5, "stroke-linecap": "round", opacity: 0.75 });
    }
    return s;
  }
  /** Las rayitas de sorpresa alrededor de una cabeza en (x, y) de radio r; k de 0 a 1 las hace salir. */
  function sorpresa(x, y, r, k = 1, color = INK) {
    if (k <= 0) return "";
    let s = "";
    const e = ease.out(k);
    for (const a of [-58, -30, 0, 30, 58]) {
      const d = dir(180 + a), r0 = r * (1.15 + 0.1 * e), r1 = r * (1.15 + 0.45 * e);
      s += el("line", { x1: x + d[0] * r0, y1: y + d[1] * r0, x2: x + d[0] * r1, y2: y + d[1] * r1, stroke: color, "stroke-width": Math.max(6, r * 0.09), "stroke-linecap": "round" });
    }
    return s;
  }
  /** Gotas de sudor junto a una cabeza (x, y es donde sale la primera; s la escala; k de 0 a 1 las deja caer un poco). */
  function gotas(x, y, s = 1, k = 0) {
    const gota = (gx, gy, sc) => path(`M${f2(gx)} ${f2(gy - 26 * sc)} Q${f2(gx + 16 * sc)} ${f2(gy)} ${f2(gx)} ${f2(gy + 10 * sc)} Q${f2(gx - 16 * sc)} ${f2(gy)} ${f2(gx)} ${f2(gy - 26 * sc)} Z`, "#8fd3f4")
      + el("circle", { cx: gx - 4 * sc, cy: gy - 2 * sc, r: 3 * sc, fill: "#fff" });
    return gota(x, y + 30 * s * k, s) + gota(x + 34 * s, y + 30 * s + 50 * s * k, s * 0.7);
  }
  /** Una nube de polvo que sale de (x, y) (algo que cae, frena o arranca): k de 0 a 1 la abre y la deshace. */
  function polvo(x, y, k, r = 60, seed = 2, color = "#f4efe0") {
    if (k <= 0 || k >= 1) return "";
    const rr = rng(seed), n = 7;
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.05 + 0.9 * (i / (n - 1))) + (rr() - 0.5) * 0.3, d = r * (0.4 + 1.6 * ease.out(k)) * (0.7 + rr() * 0.5);
      const pr = r * (0.35 + 0.35 * rr()) * Math.sin(Math.PI * Math.min(1, k * 1.2));
      if (pr > 1) s += circ(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.45, pr, color, { opacity: 1 - k * 0.6 });
    }
    return s;
  }
  /** Cuánto se sacude algo que vibra o tiembla (un móvil que suena, alguien con frío): [dx, dy] para el segundo t. */
  const vibra = (t, amp = 8) => [amp * Math.sin(t * 63), amp * 0.6 * Math.cos(t * 47)];

  Object.assign(K, { burst, speedLines, star, glow, flash, rays, flashes, replay, congelado, estela, sorpresa, gotas, polvo, vibra });
})();
