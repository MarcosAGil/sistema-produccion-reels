/* figuras.js: la gente del look Cómic. Caricaturas de cabeza grande, cuerpo de palitos con contorno grueso y caras de
   tres o cuatro rasgos que exageran lo que pasa. Parte del código viene de moment-reel (MIT), adaptado.

     const ANA = C.gente(3, { shirt: C.COL.rojo });            // una persona con semilla (piel, pelo y ropa armonizados)
     C.person(ANA, C.pose.point({ mouth: "smile" }), 420, 1500, 1.4)     // de pie, con los pies en (420, 1500)
     C.primerPlano(ANA, C.pose.stand({ eyes: "wide", mouth: "o" }), 540, 900, 2.6)  // la cara de cerca, centrada ahí */
(function () {
  "use strict";
  const K = window.Comic;
  const { INK, COL, f2, pts, el, g, fillo, poly, path, circ, limb, rng, shade, clamp, lerp, dir, add } = K;

  // ---------------------------------------------------------------- personas
  /* Una persona, hecha de partes: {skin (piel), shirt (camiseta; null = sin camiseta), shorts, skirt (falda en lugar de
     pantalón), socks (medias), boots (botas), sleeves: "short"|"long"|"none", gloves: color (portero), boxing: color
     (guantes de boxeo), trim (cuello), hair: "mop"|"short"|"side"|"bald"|"buzz"|"afro"|"long"|"ponytail", hairColor,
     headband (cinta), beard (barba), mustache (bigote), h: altura (330), build: anchura (1 normal, 1,2 fuerte), legs:
     largo de piernas, number: dorsal (solo se ve de espaldas), numberColor, face: {brows, nose}, cheeks: true}.
   Una pose: {lean (grados, + = hacia la derecha de la pantalla), arms: [I, D] cada uno [brazo, antebrazo] en grados
     desde abajo, legs: [I, D] igual, head: inclinación, look: [dx, dy] de -1 a 1, eyes: "open"|"wide"|"angry"|"closed"|
     "squint", mouth: "smile"|"grin"|"o"|"shout"|"flat"|"grit"|"frown", fist: [I, D], facing: "front"|"back", lift: lo
     que se levanta del suelo}.
   «I» es su izquierda, que sale a la derecha de la pantalla cuando nos mira: cada pose se escribe como vista de frente,
   con ángulos positivos que abren hacia fuera sus miembros izquierdos y negativos los derechos. De espaldas
   (facing: "back") la misma pose se da la vuelta sola: «su brazo izquierdo arriba» sigue siendo el izquierdo. */
  const pose = {
    stand: (o = {}) => Object.assign({ lean: 0, arms: [[12, 6], [-12, -6]], legs: [[4, 2], [-4, -2]], head: 0, look: [0, 0], eyes: "open", mouth: "flat" }, o),
    run: (ph, o = {}) => {
      const s = Math.sin(ph * Math.PI * 2), c2 = Math.cos(ph * Math.PI * 2);
      return Object.assign({ lean: 8, arms: [[-35 * s, -35 * s - 70], [35 * s, 35 * s + 70]], legs: [[38 * s, 38 * s - 40 * Math.max(0, c2)], [-38 * s, -38 * s - 40 * Math.max(0, -c2)]],
        head: -4, look: [0.4, 0], eyes: "open", mouth: "grit", lift: 10 * Math.abs(c2) }, o);
    },
    jump: (o = {}) => Object.assign({ lean: 0, arms: [[150, 175], [-20, -40]], legs: [[45, -15], [-10, 8]], head: -6, look: [0.3, -1], eyes: "wide", mouth: "grit", fist: [true, false] }, o),
    keeperReach: (o = {}) => Object.assign({ lean: -6, arms: [[160, 170], [-175, -168]], legs: [[22, -30], [-18, 10]], head: -10, look: [-0.2, -1], eyes: "wide", mouth: "o" }, o),
    protest: (o = {}) => Object.assign({ lean: -4, arms: [[150, 168], [-35, -95]], legs: [[10, 4], [-10, -4]], head: 6, look: [-0.8, 0], eyes: "angry", mouth: "shout" }, o),
    armsUp: (o = {}) => Object.assign({ lean: 0, arms: [[150, 165], [-150, -165]], legs: [[10, 4], [-10, -4]], head: -8, look: [0, -0.6], eyes: "closed", mouth: "grin", fist: [true, true] }, o),
    sit: (o = {}) => Object.assign({ lean: 0, arms: [[25, -40], [-25, 40]], legs: [[6, 2], [-6, -2]], head: 0, look: [0, 0], eyes: "open", mouth: "smile" }, o),
    // las de todos los días
    walk: (ph, o = {}) => {                     // andar: ph de 0 a 1 es un paso doble (ph = lt * 1,6 para un paso normal)
      const s = Math.sin(ph * Math.PI * 2);
      return Object.assign({ lean: 3, arms: [[-22 * s, -22 * s - 18], [22 * s, 22 * s + 18]], legs: [[22 * s, 22 * s - 14 * Math.max(0, -s)], [-22 * s, -22 * s - 14 * Math.max(0, s)]],
        head: 0, look: [0.3, 0], eyes: "open", mouth: "smile", lift: 4 * Math.abs(Math.cos(ph * Math.PI * 2)) }, o);
    },
    point: (o = {}) => Object.assign({ lean: 3, arms: [[96, 88], [-12, -6]], legs: [[6, 2], [-6, -2]], head: 4, look: [0.9, 0], eyes: "open", mouth: "smile" }, o),
    think: (o = {}) => Object.assign({ lean: 0, arms: [[18, -40], [-28, 152]], legs: [[5, 2], [-5, -2]], head: 8, look: [0.5, -0.7], eyes: "squint", mouth: "flat" }, o),
    hold: (o = {}) => Object.assign({ lean: 0, arms: [[26, -92], [-26, 92]], legs: [[5, 2], [-5, -2]], head: 4, look: [0, 0.6], eyes: "open", mouth: "smile" }, o),
    shrug: (o = {}) => Object.assign({ lean: 0, arms: [[62, 150], [-62, -150]], legs: [[6, 2], [-6, -2]], head: 8, look: [0, 0], eyes: "open", mouth: "flat" }, o),
    seated: (o = {}) => Object.assign({ lean: 0, arms: [[22, -78], [-22, 78]], legs: [[64, 4], [-64, -4]], head: 0, look: [0, 0.3], eyes: "open", mouth: "flat", seat: true }, o),
    // en el suelo: de rodillas (su rodilla derecha en el suelo, la otra pierna doblada delante) y en cuclillas. Los
    // brazos, hacia abajo y delante, donde está lo que monta, arregla o coge del suelo (sus manos quedan a la altura de
    // la cadera, unas 0,3 de su altura sobre el suelo). Para trabajar con las manos: mueve el antebrazo con el tiempo.
    kneel: (o = {}) => Object.assign({ lean: 6, arms: [[50, 20], [-30, 40]], legs: [[85, 0], [-10, -100]], head: 10, look: [0.6, 0.6], eyes: "squint", mouth: "grit", seat: true }, o),
    squat: (o = {}) => Object.assign({ lean: 0, arms: [[40, 10], [-40, -10]], legs: [[62, -18], [-62, 18]], head: 8, look: [0, 0.7], eyes: "open", mouth: "flat", seat: true }, o),
    facepalm: (o = {}) => Object.assign({ lean: 4, arms: [[12, 6], [-18, 168]], legs: [[6, 2], [-6, -2]], head: 14, look: [0, 1], eyes: "closed", mouth: "frown" }, o),
  };
  const mixPose = (a, b, k) => {
    const out = Object.assign({}, k < 0.5 ? a : b);
    for (const key of ["lean", "head", "lift"]) out[key] = lerp(a[key] || 0, b[key] || 0, k);
    for (const key of ["arms", "legs"]) out[key] = a[key].map((s, i) => s.map((v, j) => lerp(v, b[key][i][j], k)));
    out.look = [lerp(a.look[0], b.look[0], k), lerp(a.look[1], b.look[1], k)];
    return out;
  };

  function face(sp, p, hx, hy, R) {
    if (p.facing === "back") return "";
    const lx = (p.look || [0, 0])[0], ly = (p.look || [0, 0])[1];
    const ex = R * 0.36, ey = hy - R * 0.08, er = R * 0.22;
    let s = "";
    const eye = (x) => {
      if (p.eyes === "closed") return path(`M${f2(x - er)} ${f2(ey)} Q${f2(x)} ${f2(ey + er * 0.8)} ${f2(x + er)} ${f2(ey)}`, "none", { "stroke-width": K.OW * 0.9 });
      const ry = p.eyes === "squint" ? er * 0.45 : p.eyes === "wide" ? er * 1.15 : er;
      return el("ellipse", { cx: x, cy: ey, rx: er * (p.eyes === "wide" ? 1.08 : 0.95), ry, fill: "#fff", stroke: INK, "stroke-width": K.OW * 0.8 })
        + el("circle", { cx: x + lx * er * 0.45, cy: ey + ly * ry * 0.45, r: er * (p.eyes === "wide" ? 0.38 : 0.46), fill: INK });
    };
    s += eye(hx - ex) + eye(hx + ex);
    const bw = R * 0.28, by = ey - er * (p.eyes === "wide" ? 1.75 : 1.45), ang = p.eyes === "angry" ? 1 : p.eyes === "wide" ? -0.6 : 0;
    const brow = (x, sgn) => el("path", { d: `M${f2(x - bw)} ${f2(by - sgn * ang * R * 0.06)} L${f2(x + bw)} ${f2(by + sgn * ang * R * 0.06)}`,
      stroke: sp.browColor || INK, "stroke-width": R * (sp.face && sp.face.brows || 0.11), "stroke-linecap": "round", fill: "none" });
    s += brow(hx - ex, 1) + brow(hx + ex, -1);    // angry: bajan por dentro; wide: suben
    const ny = hy + R * 0.2, nw = R * (sp.face && sp.face.nose || 0.13);
    s += path(`M${f2(hx - nw * 0.2)} ${f2(ny - nw)} Q${f2(hx + nw)} ${f2(ny + nw * 0.3)} ${f2(hx - nw * 0.4)} ${f2(ny + nw * 0.5)}`, "none", { "stroke-width": K.OW * 0.75 });
    const my = hy + R * 0.5, mw = R * 0.32;
    const m = p.mouth || "flat";
    if (m === "smile") s += path(`M${f2(hx - mw)} ${f2(my - R * 0.04)} Q${f2(hx)} ${f2(my + R * 0.18)} ${f2(hx + mw)} ${f2(my - R * 0.04)}`, "none", { "stroke-width": K.OW * 0.85 });
    else if (m === "grin") s += path(`M${f2(hx - mw)} ${f2(my - R * 0.06)} Q${f2(hx)} ${f2(my + R * 0.34)} ${f2(hx + mw)} ${f2(my - R * 0.06)} Z`, "#7a2c22", { "stroke-width": K.OW * 0.85 })
      + path(`M${f2(hx - mw * 0.8)} ${f2(my - R * 0.02)} L${f2(hx + mw * 0.8)} ${f2(my - R * 0.02)}`, "none", { stroke: "#fff", "stroke-width": R * 0.08 });
    else if (m === "o") s += el("ellipse", { cx: hx, cy: my + R * 0.04, rx: R * 0.11, ry: R * 0.14, fill: "#7a2c22", stroke: INK, "stroke-width": K.OW * 0.8 });
    else if (m === "shout") s += path(`M${f2(hx - mw * 0.9)} ${f2(my - R * 0.08)} Q${f2(hx)} ${f2(my - R * 0.14)} ${f2(hx + mw * 0.9)} ${f2(my - R * 0.08)} Q${f2(hx + mw * 0.5)} ${f2(my + R * 0.3)} ${f2(hx)} ${f2(my + R * 0.3)} Q${f2(hx - mw * 0.5)} ${f2(my + R * 0.3)} ${f2(hx - mw * 0.9)} ${f2(my - R * 0.08)} Z`, "#7a2c22", { "stroke-width": K.OW * 0.85 });
    else if (m === "grit") s += el("rect", { x: hx - mw * 0.8, y: my - R * 0.08, width: mw * 1.6, height: R * 0.17, rx: R * 0.06, fill: "#fff", stroke: INK, "stroke-width": K.OW * 0.8 })
      + path(`M${f2(hx - mw * 0.8)} ${f2(my + R * 0.005)} L${f2(hx + mw * 0.8)} ${f2(my + R * 0.005)}`, "none", { "stroke-width": K.OW * 0.5 });
    else if (m === "frown") s += path(`M${f2(hx - mw * 0.8)} ${f2(my + R * 0.1)} Q${f2(hx)} ${f2(my - R * 0.1)} ${f2(hx + mw * 0.8)} ${f2(my + R * 0.1)}`, "none", { "stroke-width": K.OW * 0.85 });
    else s += path(`M${f2(hx - mw * 0.7)} ${f2(my)} L${f2(hx + mw * 0.7)} ${f2(my)}`, "none", { "stroke-width": K.OW * 0.85 });
    if (sp.cheeks) s += el("ellipse", { cx: hx - R * 0.55, cy: hy + R * 0.3, rx: R * 0.13, ry: R * 0.08, fill: "#e0806a", opacity: 0.35 })
      + el("ellipse", { cx: hx + R * 0.55, cy: hy + R * 0.3, rx: R * 0.13, ry: R * 0.08, fill: "#e0806a", opacity: 0.35 });
    return s;
  }

  function hair(sp, p, hx, hy, R, front) {
    const col = sp.hairColor || "#2a1d14", style = sp.hair || "short";
    const back = p.facing === "back";
    if (style === "mop") {                      // una melena de rizos: rizos montados por arriba y los lados
      const r = rng(sp.seed || 10);
      let s = "";
      const curls = [];
      const n = front ? (back ? 16 : 9) : 22;
      for (let i = 0; i < n; i++) {
        const a = front ? (back ? lerp(-150, 150, i / (n - 1)) : lerp(-120, 120, i / (n - 1))) : lerp(-118, 118, i / (n - 1));
        const rad = a * Math.PI / 180;
        const dist = front ? R * (back ? 0.62 : 0.78) : R * (1.0 + 0.1 * r());
        const cy = hy - Math.cos(rad) * dist * (front && !back ? 0.95 : 1) - (front && !back ? R * 0.12 : 0);
        const cx = hx + Math.sin(rad) * dist * 1.05;
        if (front && !back && Math.cos(rad) < 0.35) continue;   // delante de la cara, solo el flequillo
        curls.push([cx, cy, R * (front ? 0.26 : 0.34) * (0.85 + 0.3 * r())]);
      }
      if (!front && !back) curls.push([hx - R * 0.95, hy + R * 0.25, R * 0.3], [hx + R * 0.95, hy + R * 0.25, R * 0.3]);
      if (front && back) s += el("ellipse", { cx: hx, cy: hy - R * 0.05, rx: R * 1.0, ry: R * 1.0, fill: col, stroke: INK, "stroke-width": K.OW });
      for (const [cx, cy, cr] of curls) s += circ(cx, cy, cr, col);
      for (const [cx, cy, cr] of curls) s += el("path", { d: `M${f2(cx - cr * 0.45)} ${f2(cy - cr * 0.1)} q${f2(cr * 0.3)} ${f2(-cr * 0.45)} ${f2(cr * 0.7)} ${f2(-cr * 0.1)}`,
        fill: "none", stroke: shade(col, 0.35), "stroke-width": cr * 0.16, "stroke-linecap": "round" });
      return s;
    }
    if (style === "afro") {                        // una corona redonda de pelo detrás y encima de la cabeza
      if (!front) return circ(hx, hy - R * 0.35, R * 1.45, col) + el("circle", { cx: hx - R * 0.5, cy: hy - R * 1.0, r: R * 0.35, fill: shade(col, 0.15), opacity: 0.5 });
      return back ? el("ellipse", { cx: hx, cy: hy - R * 0.1, rx: R * 1.02, ry: R * 1.0, fill: col, stroke: INK, "stroke-width": K.OW })
        : path(`M${f2(hx - R * 0.98)} ${f2(hy - R * 0.2)} Q${f2(hx)} ${f2(hy - R * 0.9)} ${f2(hx + R * 0.98)} ${f2(hy - R * 0.2)} L${f2(hx + R)} ${f2(hy - R * 0.9)} L${f2(hx - R)} ${f2(hy - R * 0.9)} Z`, col);
    }
    if (style === "long" || style === "ponytail") {
      if (!front) return style === "long" ? path(`M${f2(hx - R * 1.08)} ${f2(hy - R * 0.2)} Q${f2(hx - R * 1.25)} ${f2(hy + R * 1.4)} ${f2(hx - R * 0.6)} ${f2(hy + R * 1.65)} L${f2(hx + R * 0.6)} ${f2(hy + R * 1.65)} Q${f2(hx + R * 1.25)} ${f2(hy + R * 1.4)} ${f2(hx + R * 1.08)} ${f2(hy - R * 0.2)} Z`, col)
        : (back ? "" : "");
      if (back) return el("ellipse", { cx: hx, cy: hy - R * 0.08, rx: R * 0.98, ry: R * 0.96, fill: col, stroke: INK, "stroke-width": K.OW })
        + (style === "ponytail" ? path(`M${f2(hx - R * 0.25)} ${f2(hy - R * 0.1)} Q${f2(hx - R * 0.45)} ${f2(hy + R * 1.3)} ${f2(hx)} ${f2(hy + R * 1.6)} Q${f2(hx + R * 0.45)} ${f2(hy + R * 1.3)} ${f2(hx + R * 0.25)} ${f2(hy - R * 0.1)} Z`, col) : "");
      return path(`M${f2(hx - R * 1.0)} ${f2(hy + R * 0.1)} Q${f2(hx - R * 1.05)} ${f2(hy - R * 1.15)} ${f2(hx)} ${f2(hy - R * 1.1)} Q${f2(hx + R * 1.05)} ${f2(hy - R * 1.15)} ${f2(hx + R * 1.0)} ${f2(hy + R * 0.1)} Q${f2(hx + R * 0.8)} ${f2(hy - R * 0.55)} ${f2(hx + R * 0.1)} ${f2(hy - R * 0.62)} Q${f2(hx - R * 0.6)} ${f2(hy - R * 0.55)} ${f2(hx - R * 1.0)} ${f2(hy + R * 0.1)} Z`, col)
        + (style === "ponytail" ? path(`M${f2(hx + R * 0.7)} ${f2(hy - R * 0.85)} Q${f2(hx + R * 1.6)} ${f2(hy - R * 0.6)} ${f2(hx + R * 1.3)} ${f2(hy + R * 0.6)} Q${f2(hx + R * 1.2)} ${f2(hy - R * 0.2)} ${f2(hx + R * 0.85)} ${f2(hy - R * 0.5)} Z`, col) : "");
    }
    if (style === "buzz" && front) return back ? el("ellipse", { cx: hx, cy: hy - R * 0.1, rx: R * 1.0, ry: R * 0.98, fill: col, opacity: 0.85 })
      : path(`M${f2(hx - R * 0.97)} ${f2(hy - R * 0.15)} Q${f2(hx - R * 0.98)} ${f2(hy - R * 1.08)} ${f2(hx)} ${f2(hy - R * 1.04)} Q${f2(hx + R * 0.98)} ${f2(hy - R * 1.08)} ${f2(hx + R * 0.97)} ${f2(hy - R * 0.15)} Q${f2(hx)} ${f2(hy - R * 0.72)} ${f2(hx - R * 0.97)} ${f2(hy - R * 0.15)} Z`, col, { "stroke-width": K.OW * 0.6, opacity: 0.9 });
    if (front && !back) {
      if (style === "short" || style === "side") return path(`M${f2(hx - R * 0.98)} ${f2(hy - R * 0.05)} Q${f2(hx - R * 1.02)} ${f2(hy - R * 1.12)} ${f2(hx)} ${f2(hy - R * 1.08)} Q${f2(hx + R * 1.02)} ${f2(hy - R * 1.12)} ${f2(hx + R * 0.98)} ${f2(hy - R * 0.05)} Q${f2(hx + R * 0.7)} ${f2(hy - R * 0.62)} ${f2(hx + (style === "side" ? -R * 0.1 : R * 0.2))} ${f2(hy - R * 0.66)} Q${f2(hx - R * 0.6)} ${f2(hy - R * 0.62)} ${f2(hx - R * 0.98)} ${f2(hy - R * 0.05)} Z`, col);
      if (style === "bald") return path(`M${f2(hx - R * 0.99)} ${f2(hy - R * 0.05)} Q${f2(hx - R)} ${f2(hy - R * 0.45)} ${f2(hx - R * 0.8)} ${f2(hy - R * 0.55)} L${f2(hx - R * 0.78)} ${f2(hy - R * 0.1)} Z`, col)
        + path(`M${f2(hx + R * 0.99)} ${f2(hy - R * 0.05)} Q${f2(hx + R)} ${f2(hy - R * 0.45)} ${f2(hx + R * 0.8)} ${f2(hy - R * 0.55)} L${f2(hx + R * 0.78)} ${f2(hy - R * 0.1)} Z`, col);
      return "";
    }
    if (front && back && style !== "bald") return el("ellipse", { cx: hx, cy: hy - R * 0.08, rx: R * 0.98, ry: R * 0.96, fill: col, stroke: INK, "stroke-width": K.OW });
    return "";
  }

  /** Una persona con los pies en (x, y), escala s, flip -1 para darle la vuelta, rot = el cuerpo entero girado (una estirada). */
  function person(sp, p, x, y, s = 1, flip = 1, rot = 0, out = null) {
    p = Object.assign(pose.stand(), p);
    const back = p.facing === "back", mir = back ? -1 : 1;
    const Hh = sp.h || 330, bw = sp.build || 1, lf = sp.legs || 1;
    const legL = Hh * 0.36 * lf, torL = Hh * 0.29, headR = Hh * 0.15 * (sp.headScale || 1);
    const thigh = legL * 0.52, shin = legL * 0.5, up = Hh * 0.16, low = Hh * 0.15;
    const hipW = Hh * 0.1 * bw, shW = Hh * 0.17 * bw, limbT = Hh * 0.075 * Math.sqrt(bw), legT = Hh * 0.088 * bw;
    let lift = p.lift || 0;
    if (p.seat) {                                 // sentado: la cadera baja hasta que el pie más bajo toca el suelo
      const fy = (l) => thigh * Math.cos(l[0] * Math.PI / 180) + shin * Math.cos(l[1] * Math.PI / 180);
      lift += Math.max(fy(p.legs[0]), fy(p.legs[1])) - legL;
    }
    const hip = [0, -legL - lift];
    const td = dir(180 - (p.lean || 0));         // columna arriba; lean + = hacia la derecha de la pantalla
    const perp = [-td[1], td[0]];                 // derecha de la pantalla, en escuadra con la columna
    const neck = add(hip, td, torL);
    const sideSign = (i) => (i === 0 ? 1 : -1) * mir;   // i = 0 su izquierda (la derecha de la pantalla si nos mira), 1 su derecha
    const ang = (a) => a * mir;                   // de espaldas, la pose se da la vuelta: «su brazo izquierdo» sigue siendo el izquierdo
    const shoulder = (i) => add(add(neck, perp, sideSign(i) * shW * 0.5), td, -Hh * 0.03);
    const hipJ = (i) => add(hip, perp, sideSign(i) * hipW * 0.55);
    let legs = "", body = "", arms = "", top = "";
    const knee = [], hands = [];
    for (let i = 0; i < 2; i++) {                 // piernas, medias y botas
      const [a1, a2] = p.legs[i];
      const h0 = hipJ(i), kn = add(h0, dir(ang(a1)), thigh), an = add(kn, dir(ang(a2)), shin);
      knee.push(kn);
      legs += limb([h0, kn, an], legT, sp.pants ? [[0, 1, sp.pants]] : [[0, 1, sp.skin], [0.6, 1, sp.socks || sp.skin]]);
      const bx = an[0] + sideSign(i) * legT * 0.28, by = an[1] + legT * 0.12;
      legs += el("ellipse", { cx: bx, cy: by, rx: legT * 0.95, ry: legT * 0.55, transform: `rotate(${f2(-ang(a2) * 0.5)} ${f2(bx)} ${f2(by)})`,
        fill: sp.boots || sp.shoes || "#2a2a2e", stroke: INK, "stroke-width": K.OW });
    }
    const w0 = add(hip, td, torL * 0.14);         // pantalón: de la cintura a medio muslo
    const mid = (i) => add(hipJ(i), [knee[i][0] - hipJ(i)[0], knee[i][1] - hipJ(i)[1]], 0.45);
    const tl = (i) => add(mid(i), perp, sideSign(i) * legT * 0.62);
    const tr = (i) => add(mid(i), perp, -sideSign(i) * legT * 0.62);
    if (sp.skirt) body += poly([add(w0, perp, hipW * 1.05), add(add(hip, td, -thigh * 0.42), perp, hipW * 1.7), add(add(hip, td, -thigh * 0.42), perp, -hipW * 1.7), add(w0, perp, -hipW * 1.05)], sp.skirt);
    else body += poly([add(w0, perp, hipW * 1.08), tl(0), tr(0), add(hip, td, -thigh * 0.12), tr(1), tl(1), add(w0, perp, -hipW * 1.08)], sp.pants || sp.shorts || "#3a3f4a");
    const nt = add(neck, td, -Hh * 0.005);        // la camiseta
    const shirt = [add(nt, perp, shW * 0.62), add(nt, perp, -shW * 0.62), add(add(w0, perp, -hipW * 1.18), td, Hh * 0.01), add(add(w0, perp, hipW * 1.18), td, Hh * 0.01)];
    const top0 = sp.shirt || sp.skin;            // sin camiseta: el torso desnudo (un boxeador, un nadador)
    body += poly(shirt, top0);
    body += el("polygon", { points: pts([add(shirt[0], perp, -shW * 0.22), shirt[0], shirt[3], add(shirt[3], perp, -hipW * 0.4)]), fill: shade(top0, -0.15), opacity: back ? 0 : 1 });
    if (back) body += el("polygon", { points: pts([add(shirt[1], perp, shW * 0.22), shirt[1], shirt[2], add(shirt[2], perp, hipW * 0.4)]), fill: shade(top0, -0.15) });
    if (!sp.shirt && !back) {                     // pecho y ombligo
      const c0 = add(nt, td, -torL * 0.3), nv = add(w0, td, torL * 0.22);
      body += path(`M${f2(add(c0, perp, -shW * 0.32)[0])} ${f2(add(c0, perp, -shW * 0.32)[1])} Q${f2(c0[0])} ${f2(add(c0, td, -torL * 0.08)[1])} ${f2(add(c0, perp, shW * 0.32)[0])} ${f2(add(c0, perp, shW * 0.32)[1])}`, "none", { "stroke-width": K.OW * 0.6 });
      body += el("circle", { cx: nv[0], cy: nv[1], r: Hh * 0.008, fill: INK });
    }
    if (sp.sleeves === "none" && sp.shirt) {      // camiseta de tirantes: los hombros al aire
      for (const sg of [1, -1]) { const a0 = add(add(nt, perp, sg * shW * 0.62), td, -Hh * 0.005), a1 = add(add(nt, perp, sg * shW * 0.4), td, -Hh * 0.075);
        body += el("polygon", { points: pts([a0, add(a0, perp, -sg * shW * 0.08), a1, add(a1, perp, sg * shW * 0.22)]), fill: sp.skin }); }
    }
    if (sp.trim) {                                // cuello o una franja de otro color
      const c0 = add(nt, perp, shW * 0.24), c1 = add(nt, perp, -shW * 0.24), cm = add(nt, td, back ? -Hh * 0.01 : -Hh * 0.055);
      body += path(`M${f2(c0[0])} ${f2(c0[1])} Q${f2(cm[0])} ${f2(cm[1])} ${f2(c1[0])} ${f2(c1[1])}`, "none", { stroke: sp.trim, "stroke-width": Hh * 0.022 });
    }
    if (back && sp.number) {
      const c = add(neck, td, -torL * 0.44);
      body += el("text", { x: c[0], y: c[1], "font-family": "Nunito, Arial Black, sans-serif", "font-weight": 900, "font-size": Hh * 0.14,
        "text-anchor": "middle", "dominant-baseline": "central", fill: sp.numberColor || "#e8e8ea", stroke: INK, "stroke-width": Hh * 0.012,
        transform: `rotate(${f2(-(p.lean || 0))} ${f2(c[0])} ${f2(c[1])})`, "paint-order": "stroke", "stroke-linejoin": "round" }, sp.number);
    }
    for (let i = 0; i < 2; i++) {                 // brazos y manos
      const [a1, a2] = p.arms[i];
      const s0 = shoulder(i), e1 = add(s0, dir(ang(a1)), up), wr = add(e1, dir(ang(a2)), low);
      const sl = sp.sleeves === "long" ? 0.92 : sp.sleeves === "none" || !sp.shirt ? 0 : 0.42;
      const a = limb([s0, e1, wr], limbT, sl > 0 ? [[0, 1, sp.skin], [0, sl, sp.shirt]] : [[0, 1, sp.skin]]);
      const fist = p.fist && p.fist[i];
      const hr = limbT * (fist ? 0.8 : 0.7) * (sp.gloves ? 1.3 : 1);
      const hd = add(wr, dir(ang(a2)), hr * 0.35);
      hands.push(hd);
      const fd = dir(ang(a2));
      const hs = sp.boxing ? el("rect", { x: hd[0] - limbT * 0.6, y: hd[1] - limbT * 0.2, width: limbT * 1.2, height: limbT * 0.9, fill: "#f4f4f0", stroke: INK, "stroke-width": K.OW, transform: `rotate(${f2(Math.atan2(fd[0], -fd[1]) * 180 / Math.PI)} ${f2(hd[0])} ${f2(hd[1])})` })
          + circ(hd[0] + fd[0] * limbT * 0.5, hd[1] + fd[1] * limbT * 0.5, limbT * 1.25, sp.boxing)
          + el("path", { d: `M${f2(hd[0] + fd[0] * limbT * 0.5 - limbT * 0.7)} ${f2(hd[1] + fd[1] * limbT * 0.5 - limbT * 0.5)} q${f2(limbT * 0.4)} ${f2(-limbT * 0.4)} ${f2(limbT * 0.9)} ${f2(-limbT * 0.3)}`, fill: "none", stroke: "#fff", "stroke-width": limbT * 0.18, opacity: 0.6, "stroke-linecap": "round" })
        : sp.gloves ? glove(hd[0], hd[1], hr * 0.95, Math.atan2(fd[0], -fd[1]) * 180 / Math.PI, sp.gloves, sp.trim || sp.shirt) :
        circ(hd[0], hd[1], hr, sp.skin) + (fist ? path(`M${f2(hd[0] - hr * 0.55)} ${f2(hd[1] - hr * 0.15)} q${f2(hr * 0.55)} ${f2(-hr * 0.35)} ${f2(hr * 1.1)} 0`, "none", { "stroke-width": K.OW * 0.6 }) : "");
      if (Math.abs(a1) > 100) top += a + hs; else arms += a + hs;   // un brazo levantado va delante de la cabeza
    }
    const hc = add(neck, td, headR * 0.92);       // la cabeza
    let head = hair(sp, p, hc[0], hc[1], headR, false);
    head += circ(hc[0] - headR * 0.97, hc[1] + headR * 0.08, headR * 0.2, sp.skin) + circ(hc[0] + headR * 0.97, hc[1] + headR * 0.08, headR * 0.2, sp.skin);
    head += fillo("ellipse", { cx: hc[0], cy: hc[1], rx: headR, ry: headR * 1.04 }, sp.skin);
    if (!back) head += el("path", { d: `M${f2(hc[0] + headR * 0.55)} ${f2(hc[1] - headR * 0.75)} A${f2(headR)} ${f2(headR * 1.04)} 0 0 1 ${f2(hc[0] + headR * 0.4)} ${f2(hc[1] + headR * 0.92)} A${f2(headR * 1.4)} ${f2(headR * 1.4)} 0 0 0 ${f2(hc[0] + headR * 0.55)} ${f2(hc[1] - headR * 0.75)} Z`, fill: shade(sp.skin, -0.12) });
    head += face(sp, p, hc[0] + (p.look ? p.look[0] * headR * 0.08 : 0), hc[1], headR);
    if (!back && sp.beard) head += path(`M${f2(hc[0] - headR * 0.92)} ${f2(hc[1] + headR * 0.05)} Q${f2(hc[0] - headR * 0.8)} ${f2(hc[1] + headR * 1.1)} ${f2(hc[0])} ${f2(hc[1] + headR * 1.12)} Q${f2(hc[0] + headR * 0.8)} ${f2(hc[1] + headR * 1.1)} ${f2(hc[0] + headR * 0.92)} ${f2(hc[1] + headR * 0.05)} Q${f2(hc[0] + headR * 0.6)} ${f2(hc[1] + headR * 0.75)} ${f2(hc[0])} ${f2(hc[1] + headR * 0.72)} Q${f2(hc[0] - headR * 0.6)} ${f2(hc[1] + headR * 0.75)} ${f2(hc[0] - headR * 0.92)} ${f2(hc[1] + headR * 0.05)} Z`, sp.beard);
    if (!back && sp.mustache) {                   // bigote de los setenta: poblado, encima de la boca, se ve con la boca abierta
      const mx = hc[0] + (p.look ? p.look[0] * headR * 0.08 : 0), mq = (x, y) => `${f2(mx + headR * x)} ${f2(hc[1] + headR * y)}`;
      head += path(`M${mq(-0.46, 0.44)} Q${mq(-0.32, 0.16)} ${mq(0, 0.23)} Q${mq(0.32, 0.16)} ${mq(0.46, 0.44)} Q${mq(0.24, 0.35)} ${mq(0, 0.39)} Q${mq(-0.24, 0.35)} ${mq(-0.46, 0.44)} Z`, sp.mustache, { "stroke-width": K.OW * 0.6 });
    }
    head += hair(sp, p, hc[0], hc[1], headR, true);
    if (sp.headband) head += el("path", { d: `M${f2(hc[0] - headR * 0.99)} ${f2(hc[1] - headR * 0.38)} Q${f2(hc[0])} ${f2(hc[1] - headR * 0.6)} ${f2(hc[0] + headR * 0.99)} ${f2(hc[1] - headR * 0.38)}`, fill: "none", stroke: INK, "stroke-width": headR * 0.26 + K.OW * 2, "stroke-linecap": "round" })
      + el("path", { d: `M${f2(hc[0] - headR * 0.99)} ${f2(hc[1] - headR * 0.38)} Q${f2(hc[0])} ${f2(hc[1] - headR * 0.6)} ${f2(hc[0] + headR * 0.99)} ${f2(hc[1] - headR * 0.38)}`, fill: "none", stroke: sp.headband, "stroke-width": headR * 0.26, "stroke-linecap": "round" });
    const headG = g(head, { transform: `rotate(${f2(p.head || 0)} ${f2(neck[0])} ${f2(neck[1])})` });
    if (out) {                                    // dónde han quedado sus manos y su cabeza, en el mundo
      const cr = Math.cos(rot * Math.PI / 180), sr = Math.sin(rot * Math.PI / 180);
      const W2 = (q) => { const ax = q[0] * s * flip, ay = q[1] * s; return [x + ax * cr - ay * sr, y + ax * sr + ay * cr]; };
      out.hands = hands.map(W2); out.head = W2(hc); out.headR = headR * s; out.hip = W2(hip); out.neck = W2(neck);
    }
    return g(legs + body + arms + headG + top, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)}) scale(${f2(s * flip)} ${f2(s)})` });
  }
  /** El guante de un portero (manopla con pulgar) en (x, y), los dedos hacia el ángulo a (grados, 0 = arriba). */
  function glove(x, y, r, a = 0, fill = "#e8e3d4", cuff = "#2b4f9e") {
    const sh = `M${f2(-r * 0.8)} ${f2(r * 0.7)} L${f2(-r * 0.85)} ${f2(-r * 0.5)} Q${f2(-r * 0.8)} ${f2(-r * 1.35)} ${f2(0)} ${f2(-r * 1.35)} Q${f2(r * 0.8)} ${f2(-r * 1.35)} ${f2(r * 0.85)} ${f2(-r * 0.5)} L${f2(r * 0.8)} ${f2(r * 0.7)} Z`;
    const th = `M${f2(r * 0.7)} ${f2(r * 0.1)} Q${f2(r * 1.5)} ${f2(-r * 0.2)} ${f2(r * 1.3)} ${f2(-r * 0.75)} Q${f2(r * 1.0)} ${f2(-r * 0.95)} ${f2(r * 0.65)} ${f2(-r * 0.45)} Z`;
    let s = path(th, fill) + path(sh, fill);
    for (const fx of [-0.42, 0, 0.42]) s += el("line", { x1: fx * r, y1: -r * 1.2, x2: fx * r, y2: -r * 0.55, stroke: INK, "stroke-width": K.OW * 0.6, "stroke-linecap": "round" });
    s += el("rect", { x: -r * 0.9, y: r * 0.55, width: r * 1.8, height: r * 0.55, rx: r * 0.15, fill: cuff, stroke: INK, "stroke-width": K.OW });
    return g(s, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(a)})` });
  }
  /** Un puño de frente (nudillos arriba) en (x, y), radio r, girado a grados. */
  function fist(x, y, r, a = 0, skin = "#c68a5e") {
    let s = el("rect", { x: -r, y: -r * 0.75, width: r * 2, height: r * 1.6, rx: r * 0.45, fill: skin, stroke: INK, "stroke-width": K.OW });
    for (let k = 0; k < 4; k++) s += circ(-r * 0.72 + k * r * 0.48, -r * 0.72, r * 0.27, skin);
    for (let k = 1; k < 4; k++) s += el("line", { x1: -r * 0.96 + k * r * 0.48, y1: -r * 0.55, x2: -r * 0.96 + k * r * 0.48, y2: r * 0.05, stroke: INK, "stroke-width": K.OW * 0.6, "stroke-linecap": "round" });
    s += path(`M${f2(-r * 0.95)} ${f2(r * 0.1)} Q${f2(-r * 0.2)} ${f2(-r * 0.1)} ${f2(r * 0.45)} ${f2(r * 0.25)}`, "none", { "stroke-width": K.OW * 0.8 });
    s += el("rect", { x: -r * 0.55, y: r * 0.75, width: r * 1.1, height: r * 0.9, fill: skin, stroke: INK, "stroke-width": K.OW });
    return g(s, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(a)})` });
  }
  /** La sombra plana debajo de alguien (más grande y más suave cuanto más alto está). */
  pose.reach = pose.keeperReach;                // estirarse en el aire hacia un lado (un portero, alguien que coge algo al vuelo)
  pose.celebrate = pose.armsUp;

  /* Una persona cualquiera, con semilla: piel, pelo, ropa y altura armonizados con la paleta. o cambia lo que quieras
     ({ shirt, pants, hair, hairColor, h, ... }). La misma semilla da siempre la misma persona. */
  function gente(seed = 1, o = {}) {
    const r = rng(seed * 7 + 3), pick = (a) => a[Math.floor(r() * a.length) % a.length];
    const pelo = pick(["short", "side", "long", "ponytail", "afro", "buzz", "bald", "mop", "short", "long"]);
    const largo = pelo === "long" || pelo === "ponytail";
    const sp = {
      skin: pick(COL.pieles), hair: pelo, hairColor: pick(COL.pelos), shirt: pick(COL.ropa), pants: pick(["#2f3e66", "#3a3f4a", "#5a4632", "#2a2a2e", "#6a7280", "#2f55b8"]),
      shoes: pick(["#2a2a2e", "#f4f4f0", "#7a4a26", "#d8342c"]), sleeves: r() < 0.55 ? "short" : "long", h: 310 + r() * 40, build: 0.95 + r() * 0.15,
      seed: Math.floor(r() * 100), cheeks: r() < 0.4,
    };
    if (!largo && r() < 0.18) sp.beard = sp.hairColor; else if (!largo && r() < 0.12) sp.mustache = sp.hairColor;
    if (sp.shirt === sp.pants) sp.pants = "#3a3f4a";
    return Object.assign(sp, o);
  }
  /** La misma persona con la cabeza centrada en (cx, cy), para una cara de cerca (la escala s de 2 a 4; las piernas
      quedan fuera de la pantalla). */
  function primerPlano(sp, p, cx, cy, s = 3, flip = 1, rot = 0, out = null) {
    const Hh = sp.h || 330, alto = Hh * 0.36 * (sp.legs || 1) + Hh * 0.29 + Hh * 0.15 * (sp.headScale || 1) * 0.92;
    return person(sp, p, cx, cy + alto * s, s, flip, rot, out);
  }
  /** Una mano suelta en (x, y), grande, para los planos de detalle: "señala" (el índice estirado), "abierta" o "puño".
      rot en grados (0 = los dedos hacia arriba). */
  function mano(x, y, r, tipo = "señala", rot = 0, skin = "#f0c4a2") {
    let s = path(`M${f2(-r * 0.55)} ${f2(r * 1.6)} L${f2(-r * 0.5)} ${f2(r * 0.6)} L${f2(r * 0.5)} ${f2(r * 0.6)} L${f2(r * 0.55)} ${f2(r * 1.6)} Z`, shade(skin, -0.05));
    if (tipo === "puño") return g(s + fist(0, 0, r * 0.75, 0, skin), { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})` });
    const dedo = (dx, l, a) => g(el("rect", { x: -r * 0.17, y: -l, width: r * 0.34, height: l + r * 0.2, rx: r * 0.17, fill: skin, stroke: INK, "stroke-width": K.OW }), { transform: `translate(${f2(dx)} ${f2(-r * 0.35)}) rotate(${f2(a)})` });
    if (tipo === "abierta") s += dedo(-r * 0.5, r * 0.75, -12) + dedo(-r * 0.17, r * 0.95, -4) + dedo(r * 0.17, r * 0.92, 4) + dedo(r * 0.5, r * 0.75, 12);
    else s += dedo(-r * 0.15, r * 1.15, 0);
    s += el("rect", { x: -r * 0.68, y: -r * 0.55, width: r * 1.36, height: r * 1.25, rx: r * 0.42, fill: skin, stroke: INK, "stroke-width": K.OW });
    if (tipo === "señala") for (let k = 0; k < 3; k++) s += el("path", { d: `M${f2(r * 0.05 + k * r * 0.2)} ${f2(-r * 0.5)} q${f2(r * 0.1)} ${f2(-r * 0.12)} ${f2(r * 0.18)} 0`, fill: "none", stroke: INK, "stroke-width": K.OW * 0.6 });
    s += path(`M${f2(-r * 0.68)} ${f2(-r * 0.05)} Q${f2(-r * 1.05)} ${f2(-r * 0.3)} ${f2(-r * 0.92)} ${f2(-r * 0.62)} Q${f2(-r * 0.75)} ${f2(-r * 0.7)} ${f2(-r * 0.5)} ${f2(-r * 0.25)}`, skin);
    s += el("path", { d: `M${f2(-r * 0.4)} ${f2(-r * 0.3)} q${f2(r * 0.2)} ${f2(-r * 0.15)} ${f2(r * 0.4)} ${f2(-r * 0.12)}`, fill: "none", stroke: "#fff", "stroke-width": r * 0.08, "stroke-linecap": "round", opacity: 0.6 });
    return g(s, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})` });
  }

  /** Un brazo con su mano, de un hombro fuera de cuadro (x0, y0) a la mano en (x, y): para un plano de detalle de alguien
      que ya ha salido (un dedo que pulsa, una mano que coge). La mano mira hacia donde va el brazo. o: { tipo: "señala"
      (o "abierta", "puño"), piel, manga: el color de su ropa (el mismo que en el plano general), larga: hasta dónde
      llega la manga (0 a 1, 0,8), codo: cuánto se dobla (px, + a un lado, - al otro) }. Con la gente: piel y manga de
      C.gente (sp.skin, sp.shirt), y el hombro por fuera del borde del lado donde está la persona en el plano general. */
  function brazo(x0, y0, x, y, r, o = {}) {
    const L = Math.hypot(x - x0, y - y0) || 1, d = [(x - x0) / L, (y - y0) / L], skin = o.piel || "#f0c4a2";
    const mu = [x - d[0] * r * 1.45, y - d[1] * r * 1.45];          // la muñeca
    const mid = [(x0 + mu[0]) / 2 - d[1] * (o.codo || 0), (y0 + mu[1]) / 2 + d[0] * (o.codo || 0)];
    const runs = [[0, 1, skin]];
    if (o.manga) runs.push([0, o.larga === undefined ? 0.8 : o.larga, o.manga, "butt"]);
    const rot = Math.atan2(d[0], -d[1]) * 180 / Math.PI;
    return limb([[x0, y0], mid, mu], r * 1.05, runs) + mano(x, y, r, o.tipo || "señala", rot, skin);
  }

  Object.assign(K, { person, pose, mixPose, face, hair, glove, fist, gente, primerPlano, mano, brazo });
})();
