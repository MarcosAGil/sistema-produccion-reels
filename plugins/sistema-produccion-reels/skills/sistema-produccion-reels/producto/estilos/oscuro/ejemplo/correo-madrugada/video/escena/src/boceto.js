// boceto.js: el kit de dibujo del estilo oscuro. Bocetos en grises con trazo de lápiz (una línea de tinta temblona y,
// encima, un trazo fino de construcción desplazado), tres o cuatro grises planos, sombra plana y un solo color de
// acento (rojo). Cada dibujo mide 1024 × 1536 (2:3, en vertical); la cámara del plano saca de él el encuadre 9:16.
//
// Lleva código con licencia MIT (estilos/oscuro/LICENCIA-dark-story-reels.txt).
//
// Unidades: y crece hacia abajo. Una cabeza se coloca por la línea de los ojos: K.cabeza({ x, y, s }) pone el punto
// entre los ojos en (x, y); s = 1 es una cabeza de unos 300 px de ancho y 440 de alto. Casi todo acepta `rot` (grados).
// Todo devuelve texto SVG: un dibujo es K.escena(parte, parte, ...), y las partes se suman como texto.

export const C = {                 // la paleta: tinta, los grises, el papel y el acento
  tinta: "#151515", oscuro: "#2f2f2f", sombra: "#9e9e9e", fondo: "#4d4d4d", medio: "#6f6f6f", tela: "#8a8a8a",
  claro: "#a9a9a9", piel: "#c9c9c9", palido: "#dadada", blanco: "#efefef", acento: "#d01818", acentoClaro: "#ff8a7a",
};

let uid = 0;
export const id = (p) => p + (++uid);
export const f = (n) => (Math.round(n * 10) / 10).toString();

// los filtros de tinta: rough tiembla poco, rough2 (el trazo de construcción) tiembla más; glow es el brillo del acento
const DEFS = `<defs>
  <filter id="rough" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000">
    <feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="2" seed="4" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="rough2" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000">
    <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="11" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="G" yChannelSelector="R"/></filter>
  <filter id="glow" x="-200%" y="-200%" width="500%" height="500%">
    <feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="halo" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="22"/></filter>
</defs>`;

/* ---------- las primitivas: cada forma = relleno plano + línea de tinta temblona + un trazo fino de construcción ---------- */
// o: { relleno, grosor (4), color (tinta), opacidad, boceto (true: el trazo de construcción), sx, sy }
export function trazo(d, o = {}) {
  const fill = o.relleno || "none", w = (o.grosor == null ? 4 : o.grosor) * 1.3, st = o.color || C.tinta;
  let s = `<path d="${d}" fill="${fill}" stroke="${w ? st : "none"}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)"${o.opacidad != null ? ` opacity="${o.opacidad}"` : ""}/>`;
  if (w && o.boceto !== false)
    s += `<path d="${d}" fill="none" stroke="${st}" stroke-width="${Math.max(1.4, w * 0.42)}" stroke-linecap="round" opacity="0.75" filter="url(#rough2)" transform="translate(${o.sx || 4},${o.sy || -3})"/>`;
  return s;
}
// una raya que se pasa un poco de los dos extremos, como una línea rápida a boli
export function linea(x1, y1, x2, y2, o = {}) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, e = o.pasa == null ? 6 : o.pasa;
  const ux = dx / L * e, uy = dy / L * e;
  return trazo(`M${f(x1 - ux)},${f(y1 - uy)} L${f(x2 + ux)},${f(y2 + uy)}`, Object.assign({ grosor: 3.5 }, o));
}
export const elipseD = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 1,0 ${f(cx + rx)},${f(cy)} A${f(rx)},${f(ry)} 0 1,0 ${f(cx - rx)},${f(cy)} Z`;
export const elipse = (cx, cy, rx, ry, o = {}) => trazo(elipseD(cx, cy, rx, ry), o);
export const rectD = (x, y, w, h) => `M${f(x)},${f(y)} L${f(x + w)},${f(y)} L${f(x + w)},${f(y + h)} L${f(x)},${f(y + h)} Z`;
export const rect = (x, y, w, h, o = {}) => trazo(rectD(x, y, w, h), o);
// un rectángulo con las esquinas redondeadas (r): pantallas, móviles, teclas
export function redondoD(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return `M${f(x + r)},${f(y)} L${f(x + w - r)},${f(y)} Q${f(x + w)},${f(y)} ${f(x + w)},${f(y + r)} L${f(x + w)},${f(y + h - r)} Q${f(x + w)},${f(y + h)} ${f(x + w - r)},${f(y + h)} L${f(x + r)},${f(y + h)} Q${f(x)},${f(y + h)} ${f(x)},${f(y + h - r)} L${f(x)},${f(y + r)} Q${f(x)},${f(y)} ${f(x + r)},${f(y)} Z`;
}
export const redondo = (x, y, w, h, r, o = {}) => trazo(redondoD(x, y, w, h, r), o);
export function poligono(pts, o = {}, cerrado = true) {
  return trazo("M" + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" L") + (cerrado ? " Z" : ""), o);
}
// el camino de una línea suave por unos puntos (Catmull-Rom pasado a Bézier)
export function curvaD(pts, cerrado = false) {
  const P = cerrado ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${f(P[1][0])},${f(P[1][1])}`;
  for (let i = 1; i < P.length - 2; i++) {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], [x2, y2] = P[i + 1], [x3, y3] = P[i + 2];
    d += ` C${f(x1 + (x2 - x0) / 6)},${f(y1 + (y2 - y0) / 6)} ${f(x2 - (x3 - x1) / 6)},${f(y2 - (y3 - y1) / 6)} ${f(x2)},${f(y2)}`;
  }
  return d + (cerrado ? " Z" : "");
}
export const curva = (pts, o = {}, cerrado = false) => trazo(curvaD(pts, cerrado), o);
// sombra plana de dibujo animado: la parte de la forma que no tapa una copia movida (dx, dy)
export function sombreado(d, relleno, dx, dy, o = {}) {
  const m = id("m");
  return trazo(d, { relleno, grosor: 0 }) +
    `<mask id="${m}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${f(dx)},${f(dy)})"/></mask>` +
    `<path d="${d}" fill="${o.sombra || C.sombra}" mask="url(#${m})"/>` + trazo(d, { grosor: o.grosor == null ? 4.4 : o.grosor });
}
export const grupo = (dentro, t = "") => `<g${t ? ` transform="${t}"` : ""}>${dentro}</g>`;
// colocar algo dibujado alrededor de (0, 0): en (x, y), girado rot grados, a escala s (espejo: da la vuelta)
export const poner = (dentro, o = {}) => grupo(dentro, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f((o.s || 1) * (o.espejo ? -1 : 1))},${f(o.s || 1)})`);
// rayitas paralelas: rubor, sombras a mano
export function rayado(x, y, largo, n, hueco, ang = -60, o = {}) {
  const a = ang * Math.PI / 180;
  let s = "";
  for (let i = 0; i < n; i++) {
    const cx = x + i * hueco, cy = y;
    s += linea(cx - Math.cos(a) * largo / 2, cy - Math.sin(a) * largo / 2, cx + Math.cos(a) * largo / 2, cy + Math.sin(a) * largo / 2, Object.assign({ grosor: 2.6, pasa: 0, boceto: false }, o));
  }
  return s;
}
// una gota de sudor o una lágrima
export function gota(x, y, s = 1, o = {}) {
  return trazo(`M${f(x)},${f(y - 22 * s)} C${f(x + 4 * s)},${f(y - 8 * s)} ${f(x + 12 * s)},${f(y)} ${f(x + 11 * s)},${f(y + 8 * s)} C${f(x + 10 * s)},${f(y + 16 * s)} ${f(x - 10 * s)},${f(y + 16 * s)} ${f(x - 11 * s)},${f(y + 8 * s)} C${f(x - 12 * s)},${f(y)} ${f(x - 4 * s)},${f(y - 8 * s)} ${f(x)},${f(y - 22 * s)} Z`,
    Object.assign({ relleno: C.blanco, grosor: 2.6 }, o));
}
const simetrico = (mitad) => mitad.concat(mitad.slice(0, -1).reverse().map(([x, y]) => [-x, y]));

/* ---------- la cabeza ---------- */
// cejas (dentro y fuera, cuánto suben), cuánto se abren los ojos, la pupila y la boca
export const GESTOS = {
  neutral: { bi: 0, bo: 0, abre: 1, pup: 10, boca: "recta" },
  cansado: { bi: 6, bo: -6, abre: 0.45, pup: 10, boca: "caida" },
  asustado: { bi: 26, bo: -6, abre: 1.12, pup: 7, boca: "mueca" },
  terror: { bi: 30, bo: -4, abre: 1.2, pup: 6, boca: "grito" },
  enfadado: { bi: -22, bo: 14, abre: 0.9, pup: 9, boca: "mueca" },
  sonrisa: { bi: 12, bo: 14, abre: 1.05, pup: 8, boca: "sonrisa" },          // una sonrisa forzada, demasiado ancha
  siniestro: { bi: -6, bo: 18, abre: 1.15, pup: 6, boca: "sonrisota" },      // la sonrisa del doble
  susurro: { bi: -14, bo: 8, abre: 0.95, pup: 8, boca: "pequena" },
  contento: { bi: 10, bo: 6, abre: 0.8, pup: 10, boca: "risa" },
  sorpresa: { bi: 22, bo: 8, abre: 1.18, pup: 6, boca: "o" },               // la boca en O: algo que no cuadra
  sonrisa_triste: { bi: 28, bo: -8, abre: 1.1, pup: 7, boca: "tiembla" },    // sonriendo a la fuerza, muerto de miedo
};

// o: { x, y, s, gesto, mira: [dx, dy] (-1..1), espejo, rot, pelo: 'raya' | 'calvo' | 'media', forma: 'larga' | 'redonda'
//      | 'suave', lunar, bigote, sudor: 0-4, lagrimas, brillo (pupilas de acento), arrugas, rubor, pupila (escala),
//      piel, sombra, ojos (escala), demacrado, barba, boca (ancho), g: { ...cambios al gesto } }
export function cabeza(o = {}) {
  const e = Object.assign({}, GESTOS[o.gesto || "neutral"], o.g || {});
  const s = o.s || 1, esp = o.espejo ? -1 : 1, forma = o.forma || "larga", piel = o.piel || C.piel;
  let out = "";
  const mitades = {
    larga: [[0, -248], [92, -238], [150, -178], [166, -80], [160, 20], [146, 92], [118, 150], [78, 196], [34, 216], [0, 220]],
    redonda: [[0, -232], [110, -222], [172, -160], [188, -60], [184, 40], [168, 116], [130, 172], [72, 206], [0, 216]],
    suave: [[0, -240], [96, -228], [150, -168], [160, -70], [154, 26], [136, 102], [104, 160], [60, 196], [0, 206]],
  };
  const H = simetrico(mitades[forma]);
  if (o.pelo === "media") out += curva([[-200, -60], [-190, -220], [-90, -300], [60, -300], [180, -230], [205, -60], [200, 110], [150, 120], [150, 0], [-150, 0], [-150, 120], [-200, 110]], { relleno: C.oscuro, grosor: 4 }, true);
  for (const sx of [-1, 1]) {   // las orejas
    const ex = sx * (mitades[forma][4][0] - 4);
    out += curva([[ex, -36], [ex + sx * 32, -52], [ex + sx * 40, 4], [ex + sx * 20, 52], [ex, 46]], { relleno: piel, grosor: 3.6 });
    out += curva([[ex + sx * 8, -18], [ex + sx * 24, -16], [ex + sx * 16, 18]], { grosor: 2.4, boceto: false });
  }
  out += sombreado(curvaD(H, true), piel, -52, -18, { sombra: o.sombra || C.sombra });
  if (o.demacrado !== false) for (const sx of [-1, 1]) out += curva([[sx * 118, 40], [sx * 100, 88], [sx * 92, 128]], { grosor: 2.4, boceto: false });
  if (o.barba !== false && forma !== "suave") {
    for (let i = 0; i < 26; i++) {
      const u = i / 25, ang = Math.PI * (0.12 + 0.76 * u), r = 150 + 10 * Math.sin(i * 7.3);
      out += `<circle cx="${f(Math.cos(ang) * r * 0.82)}" cy="${f(120 + Math.sin(ang) * 80)}" r="2.2" fill="${C.tinta}" opacity="0.55"/>`;
    }
  }
  if (e.bi > 15 || o.arrugas) out += curva([[-60, -150], [0, -160], [60, -150]], { grosor: 2.4, boceto: false }) + curva([[-46, -180], [0, -188], [46, -180]], { grosor: 2.2, boceto: false });
  // los ojos
  const ex = 74, rx0 = 50 * (o.ojos || 1), ry0 = 58 * (o.ojos || 1), mira = o.mira || [0, 0];
  for (const sx of [-1, 1]) {
    const gr = sx > 0 ? 1.08 : 1, cx = sx * ex, ry = ry0 * gr * Math.min(1.2, e.abre), rx = rx0 * gr, ey = sx > 0 ? -5 : 0;
    out += trazo(`M${f(cx - rx * 0.9)},${f(ey + ry * 0.75)} Q${f(cx)},${f(ey + ry * 1.55)} ${f(cx + rx * 0.9)},${f(ey + ry * 0.75)}`, { relleno: C.claro, grosor: 2.8 });
    out += trazo(`M${f(cx - rx * 0.7)},${f(ey + ry * 1.25)} Q${f(cx)},${f(ey + ry * 1.75)} ${f(cx + rx * 0.7)},${f(ey + ry * 1.25)}`, { grosor: 2.2, boceto: false });
    out += elipse(cx, ey, rx, ry0 * Math.min(1.2, Math.max(e.abre, 0.95)), { relleno: C.blanco, grosor: 4 });
    const px = cx + mira[0] * rx * 0.5, py = ey + mira[1] * ry * 0.5, pr = e.pup * (o.pupila || 1);
    if (o.brillo) {
      out += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr * 2.2)}" fill="${C.acento}" filter="url(#glow)" opacity="0.95"/>`;
      out += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr * 0.9)}" fill="${C.acentoClaro}"/>`;
    } else out += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="${C.tinta}"/>`;
    if (o.reflejo) {   // el reflejo de una pantalla en el ojo: un rectángulo de luz y, encima, la raya del color que brilla
      out += `<rect x="${f(cx - rx * 0.62)}" y="${f(ey - ry * 0.5)}" width="${f(rx * 1.24)}" height="${f(ry * 0.62)}" rx="6" fill="${C.palido}" opacity="0.9"/>`;
      out += `<rect x="${f(cx - rx * 0.56)}" y="${f(ey - ry * 0.26)}" width="${f(rx * 1.12)}" height="${f(ry * 0.14)}" fill="${o.reflejo}" filter="url(#glow)"/>`;
      out += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="${C.tinta}"/>`;
    }
    if (e.abre < 0.95) {   // un párpado pesado: cansancio, enfado
      const ly = ey - ry0 + 2 * ry0 * (0.95 - e.abre) * 1.05;
      out += trazo(`M${f(cx - rx - 3)},${f(ey)} A${f(rx + 3)},${f(ry0 + 3)} 0 0,1 ${f(cx + rx + 3)},${f(ey)} L${f(cx + rx)},${f(ly)} Q${f(cx)},${f(ly + 10)} ${f(cx - rx)},${f(ly)} Z`, { relleno: piel, grosor: 3.6 });
    }
    const bin = -88 - e.bi, bout = -86 - e.bo;
    out += trazo(`M${f(sx * 26)},${f(bin)} Q${f(sx * 70)},${f((bin + bout) / 2 - 16)} ${f(sx * 128)},${f(bout)}`, { grosor: 13, boceto: false });
    if (o.lagrimas) out += curva([[cx - sx * 10, ey + ry * 0.9], [cx - sx * 4, ey + ry * 1.8], [cx - sx * 12, ey + ry * 2.6]], { grosor: 3, color: C.blanco, boceto: false }) + gota(cx - sx * 12, ey + ry * 2.8, 0.9);
  }
  // la nariz
  out += trazo("M10,-30 C22,20 46,62 50,88 C52,104 36,112 18,110 C30,96 30,80 22,64 C16,40 12,10 10,-30 Z", { relleno: C.sombra, grosor: 0 });
  out += curva([[8, -36], [20, 26], [46, 72], [44, 100], [20, 112], [-4, 104]], { grosor: 4 });
  out += curva([[-30, 90], [-18, 106], [-4, 106]], { grosor: 2.8, boceto: false }) + curva([[14, 96], [22, 104]], { grosor: 2.4, boceto: false });
  if (o.lunar) out += `<circle cx="${f(o.lunarX || -84)}" cy="${f(o.lunarY || 96)}" r="7" fill="${C.tinta}"/>`;
  if (o.rubor !== false && /sonri|siniestro|asustado|terror|enfadado/.test(o.gesto || "")) for (const sx of [-1, 1]) out += rayado(sx * 104 - 20, 98, 30, 4, 12, -62);
  out += boca(e.boca, o.boca || 1);
  if (o.bigote) out += curva([[-70, 132], [-40, 112], [0, 118], [40, 112], [70, 132], [40, 128], [0, 134], [-40, 128]], { relleno: C.oscuro, grosor: 3.4 }, true);
  if (o.gafas) for (const sx of [-1, 1]) out += redondo(sx * 74 - 66, -48, 132, 96, 30, { grosor: 5 }) + (sx > 0 ? linea(-8, -20, 8, -20, { grosor: 5, pasa: 0 }) : "");
  out += pelo(o.pelo || "raya");
  const n = o.sudor || 0, sitios = [[128, -150, 1.2], [-138, -96, 1], [150, -40, 0.9], [-30, -200, 0.9]];
  for (let i = 0; i < n; i++) out += gota(sitios[i][0], sitios[i][1], sitios[i][2] * 1.3);
  return grupo(out, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f(s * esp)},${f(s)})`);
}

function boca(tipo, k) {
  const my = 150, W = 92 * k;
  switch (tipo) {
    case "sonrisa": case "sonrisota": {
      const w = tipo === "sonrisota" ? W * 1.35 : W * 1.12, up = tipo === "sonrisota" ? 34 : 22, low = tipo === "sonrisota" ? 76 : 56;
      const arriba = `M${f(-w)},${f(my - up)} Q0,${f(my - 2)} ${f(w)},${f(my - up)}`;
      let s = trazo(`${arriba} Q${f(w * 0.6)},${f(my + low)} 0,${f(my + low)} Q${f(-w * 0.6)},${f(my + low)} ${f(-w)},${f(my - up)} Z`, { relleno: C.blanco, grosor: 4 });
      s += curva([[-w * 0.92, my - up * 0.55], [0, my + low * 0.42], [w * 0.92, my - up * 0.55]], { grosor: 2.6, boceto: false });
      for (let i = -4; i <= 4; i++) {
        const x = i * w / 5.2, yt = my - up + (1 - Math.cos(i / 5 * Math.PI / 2)) * up * 0.2 + up * 0.75 * (1 - Math.abs(i) / 5);
        s += linea(x, yt, x * 0.96, my + low * 0.9 - Math.abs(i) * 8, { grosor: 2.4, pasa: 0, boceto: false });
      }
      s += curva([[-w - 8, my - up - 18], [-w - 16, my - up + 6], [-w - 6, my - up + 26]], { grosor: 2.6, boceto: false });
      s += curva([[w + 8, my - up - 18], [w + 16, my - up + 6], [w + 6, my - up + 26]], { grosor: 2.6, boceto: false });
      return s;
    }
    case "mueca": {
      let s = trazo(`M${f(-W * 0.82)},${f(my + 8)} Q${f(-W * 0.8)},${f(my - 22)} ${f(-W * 0.4)},${f(my - 20)} L${f(W * 0.4)},${f(my - 20)} Q${f(W * 0.8)},${f(my - 22)} ${f(W * 0.82)},${f(my + 8)} Q${f(W * 0.8)},${f(my + 40)} ${f(W * 0.4)},${f(my + 36)} L${f(-W * 0.4)},${f(my + 36)} Q${f(-W * 0.8)},${f(my + 40)} ${f(-W * 0.82)},${f(my + 8)} Z`, { relleno: C.blanco, grosor: 4 });
      s += linea(-W * 0.8, my + 8, W * 0.8, my + 8, { grosor: 2.6, pasa: 0, boceto: false });
      for (let i = -3; i <= 3; i++) s += linea(i * W * 0.2, my - 18, i * W * 0.2, my + 34, { grosor: 2.2, pasa: 0, boceto: false });
      return s;
    }
    case "grito": {
      let s = trazo(`M${f(-W * 0.55)},${f(my - 12)} Q0,${f(my - 34)} ${f(W * 0.55)},${f(my - 12)} Q${f(W * 0.7)},${f(my + 70)} 0,${f(my + 108)} Q${f(-W * 0.7)},${f(my + 70)} ${f(-W * 0.55)},${f(my - 12)} Z`, { relleno: C.oscuro, grosor: 4 });
      s += trazo(`M${f(-W * 0.5)},${f(my - 10)} Q0,${f(my - 30)} ${f(W * 0.5)},${f(my - 10)} L${f(W * 0.46)},${f(my + 8)} Q0,${f(my - 8)} ${f(-W * 0.46)},${f(my + 8)} Z`, { relleno: C.blanco, grosor: 2.4, boceto: false });
      s += curva([[-W * 0.3, my + 86], [0, my + 62], [W * 0.3, my + 86]], { relleno: C.medio, grosor: 2.4, boceto: false });
      return s;
    }
    case "o": return elipse(2, my + 14, 26 * k, 34, { relleno: C.oscuro, grosor: 4 });
    case "pequena": return elipse(4, my + 4, 18 * k, 13, { relleno: C.oscuro, grosor: 3.4 });
    case "caida": return curva([[-W * 0.55, my + 12], [0, my + 2], [W * 0.55, my + 14]], { grosor: 4 });
    case "risa": return curva([[-W * 0.6, my - 6], [0, my + 26], [W * 0.6, my - 6]], { grosor: 4.2 });
    case "tiembla": {
      const pts = [];
      for (let i = 0; i <= 12; i++) { const x = -W * 0.7 + i * W * 1.4 / 12; pts.push([x, my + 8 - 12 * Math.cos(x / W * 1.6) + (i % 2 ? 5 : -5)]); }
      let s = curva(pts, { grosor: 4 });
      s += trazo(`M${f(-W * 0.4)},${f(my + 4)} L${f(W * 0.4)},${f(my + 4)} L${f(W * 0.36)},${f(my + 20)} L${f(-W * 0.36)},${f(my + 20)} Z`, { relleno: C.blanco, grosor: 2.6, boceto: false });
      return s;
    }
    default: return curva([[-W * 0.5, my + 4], [0, my + 8], [W * 0.5, my + 2]], { grosor: 4 });
  }
}

function pelo(tipo) {
  switch (tipo) {
    case "raya": {   // pelo oscuro peinado con raya a la izquierda de quien mira (en un espejo, a la derecha)
      let s = trazo("M-168,-70 C-178,-190 -110,-272 -10,-276 C100,-280 178,-214 172,-80 C160,-130 140,-160 112,-176 C70,-150 20,-168 -18,-196 C-52,-170 -70,-150 -96,-150 C-128,-146 -150,-112 -168,-70 Z", { relleno: C.oscuro, grosor: 4 });
      s += curva([[-60, -268], [-40, -232], [-22, -198]], { grosor: 3, color: C.medio, boceto: false });
      s += curva([[-10, -262], [40, -230], [100, -184]], { grosor: 2.2, color: C.medio, boceto: false }) + curva([[-8, -242], [60, -214], [130, -150]], { grosor: 2.2, color: C.medio, boceto: false });
      s += curva([[-70, -250], [-110, -220], [-140, -150]], { grosor: 2.2, color: C.medio, boceto: false });
      for (const [x, y, dx, dy] of [[-156, -150, -30, 6], [118, -236, 34, -14], [158, -140, 26, 22], [44, -176, 30, 52], [96, -168, 22, 50]])
        s += trazo(`M${x - 18},${y} Q${x + dx * 0.2 - 6},${y + dy * 0.8} ${x + dx},${y + dy} Q${x + dx * 0.5 + 10},${y + dy * 0.3} ${x + 18},${y} Z`, { relleno: C.oscuro, grosor: 2.6 });
      return s;
    }
    case "calvo": return curva([[-170, -60], [-178, -110], [-150, -120]], { relleno: C.oscuro, grosor: 3 }) + curva([[170, -60], [178, -110], [150, -120]], { relleno: C.oscuro, grosor: 3 }) + curva([[-40, -200], [0, -214], [40, -200]], { grosor: 2.2, color: C.claro, boceto: false });
    case "media": return trazo("M-168,-40 C-180,-200 -100,-270 0,-272 C110,-272 180,-200 168,-40 C150,-120 110,-170 40,-176 C10,-150 -40,-140 -90,-150 C-130,-140 -158,-100 -168,-40 Z", { relleno: C.oscuro, grosor: 4 });
    default: return "";
  }
}

/* ---------- cuerpos y manos ---------- */
// el torso y la cabeza, los dos colocados por la línea de los ojos (x, y) y la escala s.
// o: lo de cabeza() y { camisa, chaqueta, corbata (true), rebeca, giroCuerpo }
export function persona(o = {}) {
  return torso(Object.assign({}, o, { rot: o.giroCuerpo || 0 })) + cabeza(o);
}
export function torso(o = {}) {
  const s = o.s || 1, camisa = o.camisa || C.palido;
  let out = trazo("M-64,150 L-70,300 L70,300 L64,150", { relleno: o.piel || C.piel, grosor: 3.6 });
  out += trazo("M-64,200 Q0,250 64,200 L66,270 Q0,300 -66,270 Z", { relleno: C.sombra, grosor: 0 });
  out += trazo("M-70,262 C-160,276 -300,300 -330,380 L-370,820 L370,820 L330,380 C300,300 160,276 70,262 L0,320 Z", { relleno: o.chaqueta || camisa, grosor: 4.2 });
  if (o.corbata !== false) {
    out += poligono([[-74, 256], [0, 330], [-30, 372], [-104, 300]], { relleno: C.blanco, grosor: 3.4 }) + poligono([[74, 256], [0, 330], [30, 372], [104, 300]], { relleno: C.blanco, grosor: 3.4 });
    out += poligono([[-20, 330], [20, 330], [34, 360], [44, 640], [0, 700], [-44, 640], [-34, 360]], { relleno: C.oscuro, grosor: 3.6 });
  } else {
    out += poligono([[-80, 256], [0, 336], [-60, 360], [-120, 300]], { relleno: camisa, grosor: 3.4 }) + poligono([[80, 256], [0, 336], [60, 360], [120, 300]], { relleno: camisa, grosor: 3.4 });
  }
  if (o.rebeca) out += linea(-80, 330, -120, 820, { grosor: 3 }) + linea(80, 330, 120, 820, { grosor: 3 });
  out += trazo("M90,300 C200,300 310,330 330,400 L370,820 L190,820 C210,640 200,450 90,300 Z", { relleno: "#000", grosor: 0, opacidad: 0.16 });
  out += curva([[-200, 380], [-210, 520], [-190, 700]], { grosor: 2.4, boceto: false }) + curva([[220, 400], [232, 560], [210, 720]], { grosor: 2.4, boceto: false });
  return grupo(out, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f(s * (o.espejo ? -1 : 1))},${f(s)})`);
}
// una mano abierta, la palma hacia quien mira (los dedos hacia arriba con rot 0); dorso: true, el dorso con nudillos.
// dedos: [d1..d4] de 0 (estirado) a 1 (doblado), para una mano que teclea o señala
export function mano(o = {}) {
  const s = o.s || 1, piel = o.piel || C.piel, dob = o.dedos || [0, 0, 0, 0];
  let out = trazo("M-70,40 C-80,-20 -70,-70 -40,-80 L50,-82 C80,-70 88,-20 78,40 C70,110 40,140 0,142 C-40,140 -66,100 -70,40 Z", { relleno: piel, grosor: 4 });
  const dedos = [[-58, -78, -10, 92], [-22, -86, -3, 112], [16, -86, 3, 116], [52, -78, 9, 100]];
  dedos.forEach(([x, y, a, L], i) => {
    const Lr = L * (1 - 0.55 * dob[i]);
    out += grupo(trazo(`M-14,0 L-15,${-Lr} Q0,${-Lr - 18} 15,${-Lr} L14,0 Z`, { relleno: piel, grosor: 3.6 }) +
      linea(-10, -Lr * 0.45, 10, -Lr * 0.45, { grosor: 2, pasa: 0, boceto: false }) +
      (o.dorso ? trazo(`M-8,${f(-Lr + 14)} Q0,${f(-Lr + 4)} 8,${f(-Lr + 14)}`, { grosor: 2, boceto: false }) : ""), `translate(${x},${y}) rotate(${a})`);
  });
  out += grupo(trazo("M-14,0 L-15,-74 Q0,-90 15,-74 L14,0 Z", { relleno: piel, grosor: 3.6 }), "translate(-74,24) rotate(-48)");
  if (o.dorso) for (const x of [-48, -16, 18, 50]) out += curva([[x - 8, -64], [x, -70], [x + 8, -64]], { grosor: 2.2, boceto: false });
  else out += curva([[-40, 20], [0, 40], [40, 18]], { grosor: 2.2, boceto: false });
  if (o.manga) {   // la manga de la camisa o de la chaqueta: el puño y la tela que se ensancha hacia el codo
    out += trazo("M-96,170 C-110,260 -128,360 -140,460 L150,460 C136,360 116,260 100,170 Z", { relleno: o.manga, grosor: 4 });
    out += curva([[-60, 230], [-74, 330], [-96, 420]], { grosor: 2.4, boceto: false }) + curva([[40, 250], [58, 340], [70, 430]], { grosor: 2.2, boceto: false });
    out += trazo("M-78,104 Q0,128 82,104 L100,176 Q0,204 -96,176 Z", { relleno: o.puno || C.blanco, grosor: 3.8 });
  }
  return grupo(out, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f(s * (o.espejo ? -1 : 1))},${f(s)})`);
}
// la nuca y los hombros, para los planos por encima del hombro
export function nuca(o = {}) {
  const s = o.s || 1;
  let out = trazo("M-330,520 C-300,340 -170,300 -80,286 L80,286 C170,300 300,340 330,520 L340,900 L-340,900 Z", { relleno: o.camisa || C.palido, grosor: 4.2 });
  out += trazo("M-60,200 L-64,300 L64,300 L60,200 Z", { relleno: C.piel, grosor: 3.6 });
  out += elipse(-166, 20, 34, 52, { relleno: C.piel, grosor: 3.6 }) + elipse(166, 20, 34, 52, { relleno: C.piel, grosor: 3.6 });
  out += trazo("M-170,40 C-190,-160 -100,-270 0,-272 C100,-270 190,-160 170,40 C150,150 80,220 0,224 C-80,220 -150,150 -170,40 Z", { relleno: o.pelo || C.oscuro, grosor: 4.2 });
  out += curva([[-40, -250], [-30, -120], [-50, 60]], { grosor: 2.2, color: C.medio, boceto: false }) + curva([[40, -250], [60, -100], [50, 80]], { grosor: 2.2, color: C.medio, boceto: false });
  return grupo(out, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f(s * (o.espejo ? -1 : 1))},${f(s)})`);
}

/* ---------- efectos ---------- */
// rayas de velocidad: n rayas de largo `largo` en el ángulo `ang`, separadas `hueco`
export function rayas(x, y, largo, ang, n = 3, hueco = 30, color) {
  const a = ang * Math.PI / 180;
  let s = "";
  for (let i = 0; i < n; i++) {
    const ox = -Math.sin(a) * hueco * (i - (n - 1) / 2), oy = Math.cos(a) * hueco * (i - (n - 1) / 2);
    s += linea(x + ox, y + oy, x + ox + Math.cos(a) * largo, y + oy + Math.sin(a) * largo, { grosor: 4, pasa: 0, boceto: false, color: color || C.tinta });
  }
  return s;
}
// oscurece todo lo de dentro (de noche); k: cuánto
export const noche = (dentro, k = 0.42) => dentro + `<rect x="-60" y="-60" width="1144" height="1656" fill="#000" opacity="${k}"/>`;
// el brillo rojo del acento: un halo difuso de radio r en (x, y)
export const resplandor = (x, y, r, k = 0.6) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${C.acento}" opacity="${k}" filter="url(#halo)"/>`;
// la luz de una pantalla sobre una cara o una mesa, en la oscuridad: un cono gris claro
export const luzPantalla = (x, y, w, h, k = 0.22) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(h)}" fill="${C.blanco}" opacity="${k}" filter="url(#halo)"/>`;

// un dibujo entero: junta las partes y pone los filtros de tinta. Siempre la llamada de fuera.
export function escena(...partes) { uid = 0; return DEFS + partes.join(""); }
