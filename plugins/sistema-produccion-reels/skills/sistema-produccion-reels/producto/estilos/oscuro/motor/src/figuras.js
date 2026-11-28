// figuras.js: cómo se hace una persona en el look oscuro. Una cabeza grande de caricatura (ojos enormes, cejas gruesas,
// nariz larga, sombra plana), sus gestos, la mano, el busto, la nuca y el cuerpo entero con poses. Con estas piezas se
// hace a cualquiera: quien explica, quien compra, quien espera, quien se asusta. Cambian el pelo, la forma de la cara,
// la ropa y el gesto; el trazo es siempre el mismo.
//
// Lleva código adaptado con licencia MIT (estilos/oscuro/LICENCIA-dark-story-reels.txt).
//
// Una cabeza se coloca por la línea de los ojos: cabeza({ x, y, s }) pone el punto entre los ojos en (x, y); s = 1 es
// una cabeza de unos 330 px de ancho y 500 de alto. El cuerpo entero se coloca por los pies: cuerpo({ x, suelo, s }).
import { C, f, trazo, linea, elipse, redondo, poligono, curva, curvaD, sombreado, grupo, rayado, gota } from "./trazo.js";

const simetrico = (mitad) => mitad.concat(mitad.slice(0, -1).reverse().map(([x, y]) => [-x, y]));

/* ---------- la cabeza ---------- */
// cejas (dentro y fuera: cuánto suben), cuánto se abren los ojos, la pupila, la boca y hacia dónde mira
export const GESTOS = {
  neutral: { bi: 0, bo: 0, abre: 1, pup: 10, boca: "recta" },
  explica: { bi: 12, bo: 10, abre: 1, pup: 10, boca: "habla" },                // contando algo, tranquilo
  contento: { bi: 10, bo: 6, abre: 0.8, pup: 10, boca: "risa" },
  seguro: { bi: -4, bo: 8, abre: 0.82, pup: 9, boca: "ladeada" },              // «ya lo sé»: media sonrisa
  piensa: { bi: 16, bo: -6, abre: 0.95, pup: 9, boca: "pequena", mira: [0.55, -0.75] },
  sorpresa: { bi: 22, bo: 8, abre: 1.18, pup: 6, boca: "o" },                  // la boca en O: algo que no cuadra
  cansado: { bi: 6, bo: -6, abre: 0.45, pup: 10, boca: "caida" },
  enfadado: { bi: -22, bo: 14, abre: 0.9, pup: 9, boca: "mueca" },
  asustado: { bi: 26, bo: -6, abre: 1.12, pup: 7, boca: "mueca" },
  terror: { bi: 30, bo: -4, abre: 1.2, pup: 6, boca: "grito" },
  sonrisa: { bi: 12, bo: 14, abre: 1.05, pup: 8, boca: "sonrisa" },            // demasiado ancha: forzada
  siniestro: { bi: -6, bo: 18, abre: 1.15, pup: 6, boca: "sonrisota" },
  sonrisa_triste: { bi: 28, bo: -8, abre: 1.1, pup: 7, boca: "tiembla" },
  susurro: { bi: -14, bo: 8, abre: 0.95, pup: 8, boca: "pequena" },
};
// los gestos que inquietan (para un explicativo, mejor los de arriba)
export const INQUIETAN = ["asustado", "terror", "sonrisa", "siniestro", "sonrisa_triste", "susurro"];

// o: { x, y, s, gesto, mira: [dx, dy] (-1..1), espejo, rot, pelo: 'raya' | 'calvo' | 'media' | 'largo' | 'rizado' |
//      'mono' | 'ninguno', colorPelo, forma: 'larga' | 'redonda' | 'suave', lunar, bigote, gafas, sudor: 0-4, lagrimas,
//      brillo (pupilas rojas), reflejo (color de una pantalla en los ojos), arrugas, rubor, pupila (escala), piel, sombra,
//      ojos (escala), demacrado (true: las líneas de las mejillas), barba (true: los puntitos), boca (ancho),
//      g: { ...cambios al gesto } }
export function cabeza(o = {}) {
  const e = Object.assign({}, GESTOS[o.gesto || "neutral"], o.g || {});
  const s = o.s || 1, esp = o.espejo ? -1 : 1, forma = o.forma || "larga", piel = o.piel || C.piel, pel = o.colorPelo || C.oscuro;
  let out = "";
  const mitades = {
    larga: [[0, -248], [92, -238], [150, -178], [166, -80], [160, 20], [146, 92], [118, 150], [78, 196], [34, 216], [0, 220]],
    redonda: [[0, -232], [110, -222], [172, -160], [188, -60], [184, 40], [168, 116], [130, 172], [72, 206], [0, 216]],
    suave: [[0, -240], [96, -228], [150, -168], [160, -70], [154, 26], [136, 102], [104, 160], [60, 196], [0, 206]],
  };
  const H = simetrico(mitades[forma]);
  const tipoPelo = o.pelo || "raya";
  out += peloDetras(tipoPelo, pel);
  for (const sx of [-1, 1]) {   // las orejas
    const ex = sx * (mitades[forma][4][0] - 4);
    out += curva([[ex, -36], [ex + sx * 32, -52], [ex + sx * 40, 4], [ex + sx * 20, 52], [ex, 46]], { relleno: piel, grosor: 3.6 });
    out += curva([[ex + sx * 8, -18], [ex + sx * 24, -16], [ex + sx * 16, 18]], { grosor: 2.4, boceto: false });
  }
  out += sombreado(curvaD(H, true), piel, -52, -18, { sombra: o.sombra || C.sombra });
  if (o.demacrado) for (const sx of [-1, 1]) out += curva([[sx * 118, 40], [sx * 100, 88], [sx * 92, 128]], { grosor: 2.4, boceto: false });
  if (o.barba && forma !== "suave") {
    for (let i = 0; i < 26; i++) {
      const u = i / 25, ang = Math.PI * (0.12 + 0.76 * u), r = 150 + 10 * Math.sin(i * 7.3);
      out += `<circle cx="${f(Math.cos(ang) * r * 0.82)}" cy="${f(120 + Math.sin(ang) * 80)}" r="2.2" fill="${C.tinta}" opacity="0.55"/>`;
    }
  }
  if (e.bi > 15 || o.arrugas) out += curva([[-60, -150], [0, -160], [60, -150]], { grosor: 2.4, boceto: false }) + curva([[-46, -180], [0, -188], [46, -180]], { grosor: 2.2, boceto: false });
  // los ojos
  const ex = 74, rx0 = 50 * (o.ojos || 1), ry0 = 58 * (o.ojos || 1), mira = o.mira || e.mira || [0, 0];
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
    if (o.reflejo) {   // el reflejo de una pantalla en el ojo: un rectángulo de luz y la raya del color que brilla
      out += `<rect x="${f(cx - rx * 0.62)}" y="${f(ey - ry * 0.5)}" width="${f(rx * 1.24)}" height="${f(ry * 0.62)}" rx="6" fill="${C.palido}" opacity="0.9"/>`;
      out += `<rect x="${f(cx - rx * 0.56)}" y="${f(ey - ry * 0.26)}" width="${f(rx * 1.12)}" height="${f(ry * 0.14)}" fill="${o.reflejo}" filter="url(#glow)"/>`;
      out += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="${C.tinta}"/>`;
    }
    if (e.abre < 0.95) {   // un párpado pesado: cansancio, enfado, media sonrisa
      const ly = ey - ry0 + 2 * ry0 * (0.95 - e.abre) * 1.05;
      out += trazo(`M${f(cx - rx - 3)},${f(ey)} A${f(rx + 3)},${f(ry0 + 3)} 0 0,1 ${f(cx + rx + 3)},${f(ey)} L${f(cx + rx)},${f(ly)} Q${f(cx)},${f(ly + 10)} ${f(cx - rx)},${f(ly)} Z`, { relleno: piel, grosor: 3.6 });
    }
    const bin = -88 - e.bi, bout = -86 - e.bo;
    out += trazo(`M${f(sx * 26)},${f(bin)} Q${f(sx * 70)},${f((bin + bout) / 2 - 16)} ${f(sx * 128)},${f(bout)}`, { grosor: 13, boceto: false, color: o.colorCejas || C.tinta });
    if (o.lagrimas) out += curva([[cx - sx * 10, ey + ry * 0.9], [cx - sx * 4, ey + ry * 1.8], [cx - sx * 12, ey + ry * 2.6]], { grosor: 3, color: C.blanco, boceto: false }) + gota(cx - sx * 12, ey + ry * 2.8, 0.9);
  }
  // la nariz
  out += trazo("M10,-30 C22,20 46,62 50,88 C52,104 36,112 18,110 C30,96 30,80 22,64 C16,40 12,10 10,-30 Z", { relleno: C.sombra, grosor: 0 });
  out += curva([[8, -36], [20, 26], [46, 72], [44, 100], [20, 112], [-4, 104]], { grosor: 4 });
  out += curva([[-30, 90], [-18, 106], [-4, 106]], { grosor: 2.8, boceto: false }) + curva([[14, 96], [22, 104]], { grosor: 2.4, boceto: false });
  if (o.lunar) out += `<circle cx="${f(o.lunarX || -84)}" cy="${f(o.lunarY || 96)}" r="7" fill="${C.tinta}"/>`;
  if (o.rubor || (o.rubor !== false && /sonri|siniestro|asustado|terror|enfadado/.test(o.gesto || ""))) for (const sx of [-1, 1]) out += rayado(sx * 104 - 20, 98, 30, 4, 12, -62);
  out += boca(e.boca, o.boca || 1);
  if (o.bigote) out += curva([[-70, 132], [-40, 112], [0, 118], [40, 112], [70, 132], [40, 128], [0, 134], [-40, 128]], { relleno: pel, grosor: 3.4 }, true);
  if (o.gafas) for (const sx of [-1, 1]) out += redondo(sx * 74 - 66, -48, 132, 96, 30, { grosor: 5 }) + (sx > 0 ? linea(-8, -20, 8, -20, { grosor: 5, pasa: 0 }) : "");
  out += pelo(tipoPelo, pel);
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
    case "habla": {   // la boca abierta a medias, con los dientes de arriba: alguien que cuenta algo
      let s = trazo(`M${f(-W * 0.62)},${f(my - 4)} Q0,${f(my - 14)} ${f(W * 0.62)},${f(my - 4)} Q${f(W * 0.5)},${f(my + 52)} 0,${f(my + 56)} Q${f(-W * 0.5)},${f(my + 52)} ${f(-W * 0.62)},${f(my - 4)} Z`, { relleno: C.oscuro, grosor: 4 });
      s += trazo(`M${f(-W * 0.56)},${f(my - 2)} Q0,${f(my - 12)} ${f(W * 0.56)},${f(my - 2)} L${f(W * 0.5)},${f(my + 12)} Q0,${f(my + 4)} ${f(-W * 0.5)},${f(my + 12)} Z`, { relleno: C.blanco, grosor: 2.2, boceto: false });
      s += curva([[-W * 0.28, my + 44], [0, my + 30], [W * 0.28, my + 44]], { relleno: C.medio, grosor: 2.2, boceto: false });
      return s;
    }
    case "ladeada": return curva([[-W * 0.55, my + 10], [0, my + 14], [W * 0.45, my + 2], [W * 0.66, my - 14]], { grosor: 4.2 }) + curva([[W * 0.62, my - 22], [W * 0.72, my - 8]], { grosor: 2.4, boceto: false });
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

// el pelo que va detrás de la cara (melena)
function peloDetras(tipo, pel) {
  if (tipo === "media") return curva([[-200, -60], [-190, -220], [-90, -300], [60, -300], [180, -230], [205, -60], [200, 110], [150, 120], [150, 0], [-150, 0], [-150, 120], [-200, 110]], { relleno: pel, grosor: 4 }, true);
  if (tipo === "largo") return curva([[-196, -40], [-200, -200], [-100, -300], [80, -300], [196, -200], [204, -20], [214, 200], [236, 330], [150, 360], [130, 200], [120, 40], [-120, 40], [-130, 200], [-150, 360], [-236, 330], [-214, 200]], { relleno: pel, grosor: 4 }, true);
  return "";
}
function pelo(tipo, pel) {
  const mechas = (pts) => curva(pts, { grosor: 2.2, color: C.medio, boceto: false });
  switch (tipo) {
    case "raya": {   // corto, peinado con raya a un lado
      let s = trazo("M-168,-70 C-178,-190 -110,-272 -10,-276 C100,-280 178,-214 172,-80 C160,-130 140,-160 112,-176 C70,-150 20,-168 -18,-196 C-52,-170 -70,-150 -96,-150 C-128,-146 -150,-112 -168,-70 Z", { relleno: pel, grosor: 4 });
      s += curva([[-60, -268], [-40, -232], [-22, -198]], { grosor: 3, color: C.medio, boceto: false });
      s += mechas([[-10, -262], [40, -230], [100, -184]]) + mechas([[-8, -242], [60, -214], [130, -150]]) + mechas([[-70, -250], [-110, -220], [-140, -150]]);
      for (const [x, y, dx, dy] of [[-156, -150, -30, 6], [118, -236, 34, -14], [158, -140, 26, 22], [44, -176, 30, 52], [96, -168, 22, 50]])
        s += trazo(`M${x - 18},${y} Q${x + dx * 0.2 - 6},${y + dy * 0.8} ${x + dx},${y + dy} Q${x + dx * 0.5 + 10},${y + dy * 0.3} ${x + 18},${y} Z`, { relleno: pel, grosor: 2.6 });
      return s;
    }
    case "calvo": return curva([[-170, -60], [-178, -110], [-150, -120]], { relleno: pel, grosor: 3 }) + curva([[170, -60], [178, -110], [150, -120]], { relleno: pel, grosor: 3 }) + curva([[-40, -200], [0, -214], [40, -200]], { grosor: 2.2, color: C.claro, boceto: false });
    case "media": return trazo("M-168,-40 C-180,-200 -100,-270 0,-272 C110,-272 180,-200 168,-40 C150,-120 110,-170 40,-176 C10,-150 -40,-140 -90,-150 C-130,-140 -158,-100 -168,-40 Z", { relleno: pel, grosor: 4 });
    case "largo": {  // melena: el casco de arriba con la raya al medio (lo de detrás lo pone peloDetras)
      let s = trazo("M-176,-30 C-190,-210 -100,-284 0,-284 C100,-284 190,-210 176,-30 C160,-120 120,-170 20,-190 L0,-160 L-20,-190 C-120,-170 -160,-120 -176,-30 Z", { relleno: pel, grosor: 4 });
      return s + mechas([[0, -270], [-60, -230], [-130, -150]]) + mechas([[0, -270], [60, -230], [130, -150]]);
    }
    case "rizado": {  // rizos: un casco de bultos
      const pts = [];
      for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.02 + i / 16 * 0.96), r = 250 + (i % 2 ? 26 : -4); pts.push([Math.cos(a) * r * 0.78, -40 + Math.sin(a) * r * 0.98]); }
      let s = curva([[-176, -20], ...pts, [176, -20], [140, -130], [60, -170], [-60, -170], [-140, -130]], { relleno: pel, grosor: 4 }, true);
      for (const [x, y] of [[-110, -210], [-30, -250], [60, -238], [130, -180], [-150, -120]]) s += curva([[x - 16, y + 6], [x, y - 12], [x + 16, y + 4]], { grosor: 2.4, color: C.medio, boceto: false });
      return s;
    }
    case "mono": {  // recogido en un moño
      return elipse(0, -300, 74, 56, { relleno: pel, grosor: 4 }) + trazo("M-168,-50 C-176,-200 -100,-272 0,-272 C100,-272 176,-200 168,-50 C150,-150 90,-190 0,-196 C-90,-190 -150,-150 -168,-50 Z", { relleno: pel, grosor: 4 }) + mechas([[-30, -262], [-100, -220], [-150, -130]]) + mechas([[30, -262], [100, -220], [150, -130]]);
    }
    default: return "";
  }
}

/* ---------- el busto (de cintura para arriba) ---------- */
// el torso y la cabeza, colocados por la línea de los ojos (x, y) y la escala s.
// o: lo de cabeza() y { camisa, chaqueta, cuello: 'camisa' | 'redondo', corbata, rebeca, giroCuerpo }
export function persona(o = {}) {
  return torso(Object.assign({}, o, { rot: o.giroCuerpo || 0 })) + cabeza(o);
}
export function torso(o = {}) {
  const s = o.s || 1, camisa = o.camisa || C.palido;
  let out = trazo("M-64,150 L-70,300 L70,300 L64,150", { relleno: o.piel || C.piel, grosor: 3.6 });
  out += trazo("M-64,200 Q0,250 64,200 L66,270 Q0,300 -66,270 Z", { relleno: C.sombra, grosor: 0 });
  out += trazo("M-70,262 C-160,276 -300,300 -330,380 L-370,820 L370,820 L330,380 C300,300 160,276 70,262 L0,320 Z", { relleno: o.chaqueta || camisa, grosor: 4.2 });
  out += cuello(o, camisa);
  if (o.rebeca) out += linea(-80, 330, -120, 820, { grosor: 3 }) + linea(80, 330, 120, 820, { grosor: 3 });
  out += trazo("M90,300 C200,300 310,330 330,400 L370,820 L190,820 C210,640 200,450 90,300 Z", { relleno: "#000", grosor: 0, opacidad: 0.16 });
  out += curva([[-200, 380], [-210, 520], [-190, 700]], { grosor: 2.4, boceto: false }) + curva([[220, 400], [232, 560], [210, 720]], { grosor: 2.4, boceto: false });
  return grupo(out, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f(s * (o.espejo ? -1 : 1))},${f(s)})`);
}
function cuello(o, camisa) {
  if (o.corbata) return poligono([[-74, 256], [0, 330], [-30, 372], [-104, 300]], { relleno: C.blanco, grosor: 3.4 }) + poligono([[74, 256], [0, 330], [30, 372], [104, 300]], { relleno: C.blanco, grosor: 3.4 }) +
    poligono([[-20, 330], [20, 330], [34, 360], [44, 640], [0, 700], [-44, 640], [-34, 360]], { relleno: o.corbata === true ? C.oscuro : o.corbata, grosor: 3.6 });
  if (o.cuello === "redondo") return curva([[-84, 262], [0, 318], [84, 262]], { grosor: 4 }) + curva([[-70, 276], [0, 326], [70, 276]], { grosor: 2.2, boceto: false });
  return poligono([[-80, 256], [0, 336], [-60, 360], [-120, 300]], { relleno: camisa, grosor: 3.4 }) + poligono([[80, 256], [0, 336], [60, 360], [120, 300]], { relleno: camisa, grosor: 3.4 });
}

/* ---------- la mano ---------- */
// una mano abierta, la palma hacia quien mira (dedos hacia arriba con rot 0); dorso: true, el dorso con nudillos.
// dedos: [índice, corazón, anular, meñique] de 0 (estirado) a 1 (doblado): [0, 1, 1, 1] señala.
// manga: el color de la manga (puño y tela que se ensancha hacia el codo)
export function mano(o = {}) {
  const s = o.s || 1, piel = o.piel || C.piel, dob = o.dedos || [0, 0, 0, 0];
  let out = trazo("M-70,40 C-80,-20 -70,-70 -40,-80 L50,-82 C80,-70 88,-20 78,40 C70,110 40,140 0,142 C-40,140 -66,100 -70,40 Z", { relleno: piel, grosor: 4 });
  const dedos = [[-58, -78, -10, 92], [-22, -86, -3, 112], [16, -86, 3, 116], [52, -78, 9, 100]];
  dedos.forEach(([x, y, a, L], i) => {
    const Lr = L * (1 - 0.62 * dob[i]);
    out += grupo(trazo(`M-14,0 L-15,${-Lr} Q0,${-Lr - 18} 15,${-Lr} L14,0 Z`, { relleno: piel, grosor: 3.6 }) +
      linea(-10, -Lr * 0.45, 10, -Lr * 0.45, { grosor: 2, pasa: 0, boceto: false }) +
      (o.dorso ? trazo(`M-8,${f(-Lr + 14)} Q0,${f(-Lr + 4)} 8,${f(-Lr + 14)}`, { grosor: 2, boceto: false }) : ""), `translate(${x},${y}) rotate(${a})`);
  });
  out += grupo(trazo("M-14,0 L-15,-74 Q0,-90 15,-74 L14,0 Z", { relleno: piel, grosor: 3.6 }), "translate(-74,24) rotate(-48)");
  if (o.dorso) for (const x of [-48, -16, 18, 50]) out += curva([[x - 8, -64], [x, -70], [x + 8, -64]], { grosor: 2.2, boceto: false });
  else out += curva([[-40, 20], [0, 40], [40, 18]], { grosor: 2.2, boceto: false });
  if (o.manga) {
    out += trazo("M-96,170 C-110,260 -128,360 -140,460 L150,460 C136,360 116,260 100,170 Z", { relleno: o.manga, grosor: 4 });
    out += curva([[-60, 230], [-74, 330], [-96, 420]], { grosor: 2.4, boceto: false }) + curva([[40, 250], [58, 340], [70, 430]], { grosor: 2.2, boceto: false });
    out += trazo("M-78,104 Q0,128 82,104 L100,176 Q0,204 -96,176 Z", { relleno: o.puno || C.blanco, grosor: 3.8 });
  }
  return grupo(out, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f(s * (o.espejo ? -1 : 1))},${f(s)})`);
}
// la nuca y los hombros, para los planos por encima del hombro (lo que mira esa persona va delante)
export function nuca(o = {}) {
  const s = o.s || 1;
  let out = trazo("M-330,520 C-300,340 -170,300 -80,286 L80,286 C170,300 300,340 330,520 L340,900 L-340,900 Z", { relleno: o.camisa || C.palido, grosor: 4.2 });
  out += trazo("M-60,200 L-64,300 L64,300 L60,200 Z", { relleno: C.piel, grosor: 3.6 });
  out += elipse(-166, 20, 34, 52, { relleno: C.piel, grosor: 3.6 }) + elipse(166, 20, 34, 52, { relleno: C.piel, grosor: 3.6 });
  out += trazo("M-170,40 C-190,-160 -100,-270 0,-272 C100,-270 190,-160 170,40 C150,150 80,220 0,224 C-80,220 -150,150 -170,40 Z", { relleno: o.pelo || C.oscuro, grosor: 4.2 });
  out += curva([[-40, -250], [-30, -120], [-50, 60]], { grosor: 2.2, color: C.medio, boceto: false }) + curva([[40, -250], [60, -100], [50, 80]], { grosor: 2.2, color: C.medio, boceto: false });
  return grupo(out, `translate(${f(o.x || 0)},${f(o.y || 0)}) rotate(${f(o.rot || 0)}) scale(${f(s * (o.espejo ? -1 : 1))},${f(s)})`);
}

/* ---------- el cuerpo entero ---------- */
// Un brazo o una pierna: un tubo con contorno de tinta por unos puntos (una sola línea gruesa encima de otra más gruesa).
export function miembro(pts, ancho, relleno, o = {}) {
  const d = curvaD(pts);
  return `<path d="${d}" fill="none" stroke="${C.tinta}" stroke-width="${f(ancho + 11)}" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)"/>` +
    `<path d="${d}" fill="none" stroke="${relleno}" stroke-width="${f(ancho)}" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)"/>` +
    (o.raya !== false ? `<path d="${d}" fill="none" stroke="${C.tinta}" stroke-width="2" opacity="0.5" transform="translate(${f(ancho * 0.22)},0)" filter="url(#rough2)"/>` : "");
}
// las poses: [hombro, codo] de cada brazo (grados; 0 = colgando, más = hacia fuera y arriba; el codo se suma al
// hombro, y negativo dobla hacia el cuerpo) y [cadera] de cada pierna. iz y de son los lados de la pantalla.
export const POSES = {
  quieto: { iz: [8, 0], de: [8, 0], piernas: [3, 3] },
  explica: { iz: [14, -10], de: [40, 100], piernas: [4, 3] },          // una mano abierta a la altura del hombro
  senala: { iz: [8, -6], de: [88, 0], piernas: [4, 6], dedos: "de" },  // el brazo de la derecha señala
  senalaIz: { iz: [88, 0], de: [8, -6], piernas: [6, 4], dedos: "iz" },
  celebra: { iz: [150, 18], de: [150, 18], piernas: [8, 8] },
  duda: { iz: [52, 105], de: [52, 105], piernas: [4, 4] },               // encoge los hombros, las palmas arriba
  camina: { iz: [-16, -18], de: [24, -34], piernas: [12, 4] },
  espera: { iz: [-6, -80], de: [-6, -80], piernas: [2, 2] },             // las manos juntas delante
};
// o: lo de cabeza() y { x, suelo (la y de los pies), s (0,55 cabe entero en el dibujo con aire), pose, camisa,
//    pantalon, zapatos, falda, cuello, corbata, cosaEnMano: (x, y) => svg (algo en la mano de la derecha) }
export function cuerpo(o = {}) {
  const s = o.s || 0.55, P = typeof o.pose === "object" ? o.pose : POSES[o.pose || "quieto"];
  const camisa = o.camisa || C.palido, pant = o.pantalon || C.fondo, zap = o.zapatos || C.tinta;
  const piel = o.piel || C.piel;
  let out = "";
  // las piernas: de la cadera (±78, 760) al suelo (1290)
  const piernas = [];
  for (const [lado, ang] of [[-1, P.piernas[0]], [1, P.piernas[1]]]) {
    const a = ang * Math.PI / 180, hx = lado * 78, hy = 760, L = 500;
    const px = hx + lado * Math.sin(a) * L, py = hy + Math.cos(a) * L;
    piernas.push([hx, hy, px, py, lado]);
    out += miembro([[hx, hy], [(hx + px) / 2 + lado * 6, (hy + py) / 2], [px, py - 30]], 104, pant);
    out += trazo(`M${f(px - 60 * (lado < 0 ? 1 : 0.5))},${f(py - 30)} L${f(px + 60 * (lado < 0 ? 0.5 : 1))},${f(py - 30)} Q${f(px + lado * 90)},${f(py - 20)} ${f(px + lado * 86)},${f(py + 4)} L${f(px - lado * 66)},${f(py + 4)} Z`, { relleno: zap, grosor: 3.6 });
  }
  if (o.falda) out += trazo("M-170,700 L170,700 L250,1010 Q0,1040 -250,1010 Z", { relleno: o.falda === true ? C.fondo : o.falda, grosor: 4.2 });
  // el cuello y el tronco
  out += trazo("M-56,150 L-60,300 L60,300 L56,150", { relleno: piel, grosor: 3.6 });
  out += trazo("M-56,200 Q0,250 56,200 L58,270 Q0,296 -58,270 Z", { relleno: C.sombra, grosor: 0 });
  const tronco = "M-66,262 C-150,272 -228,292 -236,370 L-196,790 Q0,812 196,790 L236,370 C228,292 150,272 66,262 L0,318 Z";
  out += sombreado(tronco, o.chaqueta || camisa, -60, 0, { sombra: C.claro, opacidadSombra: 0.9 });
  out += cuello(o, camisa);
  if (!o.falda) out += linea(-196, 770, 196, 770, { grosor: 3, pasa: 0 });
  // los brazos (del hombro a la muñeca) y las manos
  const brazo = (lado, [h, c], senala) => {
    const a1 = h * Math.PI / 180, a2 = (h + c) * Math.PI / 180, x0 = lado * 214, y0 = 330;
    const x1 = x0 + lado * Math.sin(a1) * 236, y1 = y0 + Math.cos(a1) * 236;
    const x2 = x1 + lado * Math.sin(a2) * 214, y2 = y1 + Math.cos(a2) * 214;
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const rot = Math.atan2(dx, -dy) * 180 / Math.PI;
    let b = miembro([[x0, y0], [x1, y1], [x2, y2]], 92, o.chaqueta || camisa);
    b += mano({ x: x2 + dx / L * 64, y: y2 + dy / L * 64, s: 0.58, rot, espejo: lado < 0, piel, dedos: senala ? [0, 1, 1, 1] : [0.15, 0.1, 0.1, 0.2] });
    return { svg: b, mano: [x2 + dx / L * 110, y2 + dy / L * 110] };
  };
  const bi = brazo(-1, P.iz, P.dedos === "iz"), bd = brazo(1, P.de, P.dedos === "de");
  out += bi.svg + bd.svg;
  if (o.cosaEnMano) out += o.cosaEnMano(bd.mano[0], bd.mano[1]);
  out += cabeza(Object.assign({}, o, { x: 0, y: 0, s: 1, rot: o.giroCabeza || 0, espejo: false }));
  const sombraSuelo = `<ellipse cx="0" cy="1296" rx="300" ry="34" fill="#000" opacity="0.28"/>`;
  return grupo(sombraSuelo + out, `translate(${f(o.x || 512)},${f((o.suelo || 1400) - 1294 * s)}) scale(${f(s * (o.espejo ? -1 : 1))},${f(s)})`);
}
