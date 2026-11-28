// Las figuras: las cosas más comunes, hechas con la pluma y las formas base. Son modelos de cómo se dibuja algo en
// este look (contorno de tinta, colores planos con su luz, partes grandes y pocas); lo que no esté aquí se construye
// igual (GUIA.md, «Cómo se dibuja algo nuevo»). Todas tienen el PIE en (0, 0) y crecen hacia arriba: listas para
// dePie, que les pone el recorte de cartón.
//
//   persona(g, alto, { pose, camina, mira, piel, pelo, peinado, ropa, pantalon, gesto, t, mano })
//   movil(g, alto, { dentro, pantalla })     pantalla(g, ancho, { dentro })     documento(g, alto, { lineas, sello })
//   casa(g, ancho, { color, tejado, luz })   arbol(g, alto, { color })          caja(g, ancho, { color, abierta })
//   moneda(g, tam, { simbolo })              monedas(g, n, tam)                 reloj(g, tam, { aguja })
//   bombilla(g, alto, { encendida })         check(g, tam, u) y cruz(g, tam, u): marcas, CENTRADAS en (0, 0)
import * as k from "#kit";
import { col, pelo as tonoPelo, piel as tonoPiel } from "./paleta.js";
import { bloque, cilindro } from "./formas.js";
import { linea, pluma, poli, relleno, sinSombra, sombra, tono } from "./recorte.js";

// ---------------------------------------------------------------- la persona
// Una persona de papel recortado: cabeza redonda, cuerpo de trapecio, brazos y piernas de tira gruesa con su contorno.
// Mide «alto» del pie a lo alto de la cabeza (340 es una persona normal en un plano de frente).
//   pose      "quieta", "saluda", "senala" (el brazo derecho estirado hacia donde mira), "celebra" (los dos arriba),
//             "piensa" (la mano a la barbilla), "lleva" (los dos brazos delante, sujetando algo), "hombros" (no sé)
//   camina    la fase del paso (sube con t: camina: t * 1.6); 0 o null, quieta
//   mira      1 hacia la derecha (lo normal), -1 hacia la izquierda
//   piel      0 a 3 (los tonos de la paleta) o un color; pelo: 0 a 2 o un color
//   peinado   "corto", "largo", "mono" (moño), "rizo", "calvo"
//   ropa, pantalon   colores de la paleta ("azul", "rojo", "tinta"...)
//   gesto     "feliz", "serio", "sorpresa", "triste"
//   t         el segundo (para que la mano salude o la cabeza se mueva un poco)
//   mano      (g) => ...: algo que lleva en la mano derecha, dibujado con el pie en la mano (un móvil, una taza)
export function persona(g, alto = 340, { pose = "quieta", camina = 0, mira = 1, piel = 0, pelo = 0, peinado = "corto", ropa = "azul", pantalon = "tinta", gesto = "feliz", t = 0, mano = null, al = 1 } = {}) {
  const s = alto / 400, lw = 9;
  g.save(); g.globalAlpha *= al; g.scale(s * mira, s);
  const P = tonoPiel(piel), PE = tonoPelo(pelo), R = col(ropa), PA = col(pantalon), TI = col("tinta");
  const fase = camina ? camina * Math.PI * 2 : 0, paso = camina ? Math.sin(fase) : 0, bota = camina ? Math.abs(Math.cos(fase)) * 8 : 0;
  g.translate(0, -bota);
  // una tira gruesa con contorno: primero la tinta más ancha, luego el color
  const tira = (pts, ancho, c) => {
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = TI; g.lineWidth = ancho + lw * 2; linea(g, pts);
    g.strokeStyle = c; g.lineWidth = ancho; linea(g, pts);
  };
  // piernas (de la cadera al pie), con el zapato
  const cad = -170;
  for (const [lado, fa] of [[-1, paso], [1, -paso]]) {
    const ang = fa * 0.38, x0 = lado * 22, pie = [x0 + Math.sin(ang) * 165, cad + Math.cos(ang) * 165];
    tira([[x0, cad], pie], 40, PA);
    g.beginPath(); g.ellipse(pie[0] + 12, pie[1] + 4, 28, 14, 0, 0, Math.PI * 2); g.fillStyle = TI; g.fill();
  }
  // brazos: [ángulo del hombro, ángulo del codo] (0 = colgando; positivo, hacia fuera del cuerpo)
  const ola = Math.sin(t * 9) * 0.35;
  const POSES = {
    quieta: [[0.18, 0.12], [0.18, 0.12]],
    saluda: [[0.18, 0.12], [2.55, 0.35 + ola]],
    senala: [[0.18, 0.12], [1.5, 0.05]],
    celebra: [[2.6, 0.25 + ola * 0.4], [2.6, 0.25 - ola * 0.4]],
    piensa: [[0.18, 0.12], [0.35, 2.55]],
    lleva: [[-0.15, -1.35], [-0.15, -1.35]],
    hombros: [[0.75, -1.6], [0.75, -1.6]],
  };
  const [bi, bd] = POSES[pose] || POSES.quieta;
  const brazo = (lado, [a1, a2], mano0) => {
    const h = [lado * 58, -282], u1 = 74, u2 = 72;
    // con camina, los brazos se balancean al revés que las piernas
    const bal = camina && pose === "quieta" ? -paso * lado * 0.3 : 0;
    const A = lado * a1 + bal, B = A + lado * a2;
    const c = [h[0] + Math.sin(A) * u1, h[1] + Math.cos(A) * u1], m = [c[0] + Math.sin(B) * u2, c[1] + Math.cos(B) * u2];
    tira([h, c, m], 32, R);
    g.beginPath(); g.arc(m[0], m[1], 19, 0, Math.PI * 2); g.fillStyle = P; g.fill(); pluma(g, lw); g.stroke();
    if (mano0) { g.save(); g.translate(m[0], m[1] + 14); g.scale(mira, 1); mano0(g); g.restore(); }
  };
  // el brazo de atrás (izquierdo) antes del cuerpo cuando cruza por delante no hace falta: el cuerpo va en medio
  brazo(-1, bi, null);
  // el cuerpo: un trapecio redondeado
  g.beginPath(); g.moveTo(-60, -300); g.quadraticCurveTo(0, -312, 60, -300); g.lineTo(54, -160); g.quadraticCurveTo(0, -150, -54, -160); g.closePath();
  relleno(g, R, { y0: -310, y1: -150 }); pluma(g, lw); g.stroke();
  // el cuello y la cabeza
  g.beginPath(); g.roundRect(-14, -322, 28, 26, 6); g.fillStyle = P; g.fill(); g.stroke();
  const cab = [0, -352], rc = 50, mueve = Math.sin(t * 2.1) * 0.04;
  g.save(); g.translate(cab[0], cab[1]); g.rotate(mueve);
  if (peinado === "largo") { g.beginPath(); g.roundRect(-58, -40, 116, 118, 40); g.fillStyle = PE; g.fill(); g.stroke(); }
  g.beginPath(); g.arc(0, 0, rc, 0, Math.PI * 2); relleno(g, P, { y0: -rc, y1: rc, luz: 0.15 }); g.stroke();
  // el pelo por encima
  g.fillStyle = PE;
  if (peinado === "corto" || peinado === "largo") { g.beginPath(); g.arc(0, 0, rc + 2, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(20, -18, -rc - 2, -6); g.closePath(); g.fill(); g.stroke(); }
  if (peinado === "mono") { g.beginPath(); g.arc(0, 0, rc + 2, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(0, -24, -rc, -10); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(-8, -rc - 18, 22, 0, Math.PI * 2); g.fill(); g.stroke(); }
  if (peinado === "rizo") for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * 0.15); g.beginPath(); g.arc(Math.cos(a) * rc * 0.92, Math.sin(a) * rc * 0.92, 17, 0, Math.PI * 2); g.fill(); g.stroke(); }
  // la cara: mira un poco hacia donde mira el cuerpo
  g.fillStyle = TI;
  for (const x of [-4, 22]) { g.beginPath(); g.arc(x, 2, gesto === "sorpresa" ? 6.5 : 5.5, 0, Math.PI * 2); g.fill(); }
  pluma(g, 5);
  if (gesto === "feliz") { g.beginPath(); g.arc(10, 14, 13, 0.2, Math.PI - 0.2); g.stroke(); }
  else if (gesto === "triste") { g.beginPath(); g.arc(10, 32, 12, Math.PI + 0.35, -0.35); g.stroke(); }
  else if (gesto === "sorpresa") { g.beginPath(); g.ellipse(10, 24, 6, 9, 0, 0, Math.PI * 2); g.fill(); }
  else linea(g, [[0, 24], [20, 24]]);
  g.fillStyle = col("rosa"); g.globalAlpha *= 0.35; g.beginPath(); g.arc(34, 16, 8, 0, Math.PI * 2); g.fill();
  g.restore();
  brazo(1, bd, mano);
  g.restore();
}

// ---------------------------------------------------------------- pantallas
// Un móvil de pie. dentro(g, w, h): lo que sale en la pantalla, con (0, 0) en su esquina de arriba a la izquierda
// (con interfaz.js: renglones, boton, casilla...). pantalla: el color de fondo de la pantalla.
export function movil(g, alto = 300, { dentro = null, pantalla: fondoP = "tarjeta", carcasa = "tinta", al = 1 } = {}) {
  const w = alto * 0.5, h = alto, r = w * 0.18, s = alto / 300;
  g.save(); g.globalAlpha *= al;
  g.beginPath(); g.roundRect(-w / 2, -h, w, h, r); relleno(g, carcasa, { y0: -h, y1: 0, luz: 0.12 });
  pluma(g, 8 * s); g.stroke();
  const m = 9 * s, sw = w - 2 * m, sh = h - 2 * m - 10 * s;
  g.save(); g.beginPath(); g.roundRect(-w / 2 + m, -h + m + 6 * s, sw, sh, r * 0.6); g.fillStyle = col(fondoP); g.fill(); g.clip();
  if (dentro) { g.translate(-w / 2 + m, -h + m + 6 * s); dentro(g, sw, sh); }
  g.restore();
  g.fillStyle = col(carcasa); g.beginPath(); g.roundRect(-w * 0.14, -h + m - 1 * s, w * 0.28, 9 * s, 4 * s); g.fill();
  g.restore();
}

// Un monitor (un ordenador, una tele, un panel) con su pie. dentro(g, w, h) como en movil. oscura: la pantalla negra.
export function pantalla(g, ancho = 420, { dentro = null, oscura = false, al = 1 } = {}) {
  const w = ancho, h = ancho * 0.62, s = ancho / 420, pie = 70 * s;
  g.save(); g.globalAlpha *= al;
  poli(g, [[-34 * s, -pie], [34 * s, -pie], [52 * s, -8 * s], [-52 * s, -8 * s]]); relleno(g, "gris", { y0: -pie, y1: 0 }); pluma(g, 8 * s); g.stroke();
  g.beginPath(); g.roundRect(-90 * s, -14 * s, 180 * s, 14 * s, 6 * s); relleno(g, "gris", { luz: 0 }); g.stroke();
  g.beginPath(); g.roundRect(-w / 2, -pie - h, w, h, 18 * s); relleno(g, "tinta", { luz: 0.1 }); g.stroke();
  const m = 14 * s;
  g.save(); g.beginPath(); g.roundRect(-w / 2 + m, -pie - h + m, w - 2 * m, h - 2 * m, 8 * s); g.fillStyle = oscura ? "#1b1d22" : col("tarjeta"); g.fill(); g.clip();
  if (dentro) { g.translate(-w / 2 + m, -pie - h + m); dentro(g, w - 2 * m, h - 2 * m); }
  g.restore();
  g.restore();
}

// Un papel de pie (un contrato, una receta, un informe, un archivo): renglones y, si sello, un sello de color.
export function documento(g, alto = 280, { lineas = 6, sello = null, color: c = "tarjeta", titulo = "azul", al = 1 } = {}) {
  const s = alto / 280, w = 210 * s, h = alto, d = 46 * s;
  g.save(); g.globalAlpha *= al;
  poli(g, [[-w / 2, -h], [w / 2 - d, -h], [w / 2, -h + d], [w / 2, 0], [-w / 2, 0]]); relleno(g, c, { y0: -h, y1: 0, luz: 0.1 }); pluma(g, 8 * s); g.stroke();
  poli(g, [[w / 2 - d, -h], [w / 2 - d, -h + d], [w / 2, -h + d]]); g.fillStyle = tono(c, -0.08); g.fill(); g.stroke();
  g.fillStyle = col(titulo); g.beginPath(); g.roundRect(-w / 2 + 24 * s, -h + 30 * s, 100 * s, 18 * s, 9 * s); g.fill();
  pluma(g, 7 * s, "suave");
  for (let i = 0; i < lineas; i++) linea(g, [[-w / 2 + 24 * s, -h + (78 + i * 30) * s], [w / 2 - (i % 3 === 2 ? 80 : 26) * s, -h + (78 + i * 30) * s]]);
  if (sello) {
    g.save(); g.translate(w * 0.18, -h * 0.2); g.rotate(-0.25);
    pluma(g, 7 * s, sello); g.beginPath(); g.arc(0, 0, 38 * s, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, 28 * s, 0, Math.PI * 2); g.stroke();
    g.restore();
  }
  g.restore();
}

// ---------------------------------------------------------------- casa, árbol, caja
export function casa(g, ancho = 300, { color: c = "tarjeta", tejado = "rojo", puerta = "azul", luz = 0, al = 1 } = {}) {
  const s = ancho / 300, w = ancho, h = 190 * s;
  g.save(); g.globalAlpha *= al;
  // la chimenea, detrás del tejado
  g.beginPath(); g.rect(w * 0.18, -h - 140 * s, 38 * s, 80 * s); relleno(g, "gris", { luz: 0.1 }); pluma(g, 9 * s); g.stroke();
  poli(g, [[-w / 2 - 22 * s, -h], [0, -h - 150 * s], [w / 2 + 22 * s, -h]]); relleno(g, tejado, { y0: -h - 150 * s, y1: -h }); g.stroke();
  g.beginPath(); g.rect(-w / 2, -h, w, h); relleno(g, c, { y0: -h, y1: 0 }); g.stroke();
  g.beginPath(); g.roundRect(-36 * s, -116 * s, 72 * s, 116 * s, [20 * s, 20 * s, 0, 0]); relleno(g, puerta, { y0: -116 * s, y1: 0 }); g.stroke();
  g.fillStyle = col("tinta"); g.beginPath(); g.arc(20 * s, -56 * s, 5 * s, 0, Math.PI * 2); g.fill();
  for (const x of [-w / 2 + 34 * s, w / 2 - 94 * s]) {
    g.beginPath(); g.rect(x, -150 * s, 60 * s, 60 * s); g.fillStyle = luz > 0 ? k.mezColor(col("cielo"), col("ambar"), luz) : col("cielo"); g.fill(); g.stroke();
    linea(g, [[x + 30 * s, -150 * s], [x + 30 * s, -90 * s]]); linea(g, [[x, -120 * s], [x + 60 * s, -120 * s]]);
  }
  g.restore();
}

export function arbol(g, alto = 320, { color: c = "verde", tronco = "canto", al = 1 } = {}) {
  const s = alto / 320;
  g.save(); g.globalAlpha *= al;
  g.beginPath(); g.moveTo(-18 * s, 0); g.lineTo(-12 * s, -150 * s); g.lineTo(12 * s, -150 * s); g.lineTo(18 * s, 0); g.closePath(); relleno(g, tronco, { luz: 0.1 }); pluma(g, 9 * s); g.stroke();
  const copa = () => { g.beginPath(); for (const [x, y, r] of [[0, -250, 70], [-58, -195, 55], [58, -195, 55], [0, -175, 60]]) { g.moveTo(x * s + r * s, y * s); g.arc(x * s, y * s, r * s, 0, Math.PI * 2); } };
  copa(); g.stroke(); copa(); relleno(g, c, { y0: -320 * s, y1: -120 * s });
  g.restore();
}

// Una caja de cartón (un paquete, una mudanza, un envío, un almacén). abierta: de 0 a 1, las solapas se abren.
export function caja(g, ancho = 220, { color: c = "carton", cinta = true, abierta = 0, al = 1 } = {}) {
  const w = ancho, h = ancho * 0.72, s = ancho / 220;
  g.save(); g.globalAlpha *= al;
  bloque(g, w, h, { color: c, fondo: w * 0.36, cara: cinta ? (g, x0, y0, cw, ch) => { g.fillStyle = "rgba(255,255,255,0.28)"; g.fillRect(x0 + cw / 2 - 18 * s, y0, 36 * s, ch * 0.42); pluma(g, 5 * s, "canto"); linea(g, [[x0 + cw * 0.12, y0 + ch * 0.72], [x0 + cw * 0.42, y0 + ch * 0.72]]); } : null });
  if (abierta > 0) {
    const dx = w * 0.36 * 0.62, a = k.entra(abierta) * 1.9;
    for (const lado of [-1, 1]) {
      g.save(); g.translate(-dx / 2 + lado * w / 2, -h); g.scale(1, 1);
      const sx = Math.cos(a), sy = Math.sin(a);
      poli(g, [[0, 0], [dx, -w * 0.36 * 0.46], [dx - lado * (w / 2) * sx, -w * 0.36 * 0.46 - (w / 2) * sy * 0.9], [-lado * (w / 2) * sx, -(w / 2) * sy * 0.9]]);
      relleno(g, tono(c, 0.15), { luz: 0 }); pluma(g, Math.max(5, w * 0.03)); g.stroke();
      g.restore();
    }
  }
  g.restore();
}

// ---------------------------------------------------------------- dinero, tiempo, ideas
// Una moneda de canto hacia la cámara. simbolo: "€", "$", "1"...; gira: de -1 a 1, se ve de lado (0 de frente).
export function moneda(g, tam = 160, { simbolo = "€", color: c = "ambar", gira = 0, al = 1 } = {}) {
  const r = tam / 2, e = Math.max(0.08, Math.cos(gira * Math.PI / 2)), lw = Math.max(5, tam * 0.045);
  g.save(); g.globalAlpha *= al; g.translate(0, -r);
  g.beginPath(); g.ellipse(tam * 0.07 * e, 0, r * e, r, 0, 0, Math.PI * 2); g.fillStyle = tono(c, -0.28); g.fill(); pluma(g, lw); g.stroke();
  g.beginPath(); g.ellipse(0, 0, r * e, r, 0, 0, Math.PI * 2); relleno(g, c, { y0: -r, y1: r, luz: 0.3 }); g.stroke();
  g.beginPath(); g.ellipse(0, 0, r * 0.78 * e, r * 0.78, 0, 0, Math.PI * 2); pluma(g, lw * 0.6, tono(c, -0.3)); g.stroke();
  if (e > 0.4) { g.save(); g.scale(e, 1); g.fillStyle = tono(c, -0.42); g.font = `800 ${tam * 0.5}px "Inter Tight"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(simbolo, 0, tam * 0.03); g.restore(); }
  g.restore();
}
// Una pila de n monedas vistas un poco desde arriba (el ahorro que crece). n puede ir subiendo con t.
export function monedas(g, n = 5, tam = 160, { color: c = "ambar", al = 1 } = {}) {
  const r = tam / 2, ry = r * 0.36, grueso = tam * 0.12, lw = Math.max(5, tam * 0.04);
  g.save(); g.globalAlpha *= al;
  for (let i = 0; i < Math.floor(n); i++) {
    const y = -ry - i * grueso, dx = Math.sin(i * 2.3) * tam * 0.03;
    g.beginPath(); g.moveTo(dx - r, y); g.lineTo(dx - r, y + grueso); g.ellipse(dx, y + grueso, r, ry, 0, Math.PI, 0, true); g.lineTo(dx + r, y); g.closePath(); g.fillStyle = tono(c, -0.22); g.fill(); pluma(g, lw); g.stroke();
    g.beginPath(); g.ellipse(dx, y, r, ry, 0, 0, Math.PI * 2); relleno(g, c, { y0: y - ry, y1: y + ry, luz: 0.25 }); g.stroke();
  }
  g.restore();
}

// Un reloj de pared, de pie. aguja: la hora en vueltas (0 a 1); pasa t para que corra.
export function reloj(g, tam = 200, { aguja = 0.1, color: c = "tarjeta", aro = "rojo", al = 1 } = {}) {
  const r = tam / 2, s = tam / 200;
  g.save(); g.globalAlpha *= al; g.translate(0, -r);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); relleno(g, aro, { y0: -r, y1: r }); pluma(g, 8 * s); g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.8, 0, Math.PI * 2); g.fillStyle = col(c); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; pluma(g, (i % 3 ? 4 : 7) * s); linea(g, [[Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6], [Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7]]); }
  const a1 = aguja * Math.PI * 2 - Math.PI / 2, a2 = aguja * 12 * Math.PI * 2 - Math.PI / 2;
  pluma(g, 10 * s); linea(g, [[0, 0], [Math.cos(a1) * r * 0.36, Math.sin(a1) * r * 0.36]]);
  pluma(g, 7 * s); linea(g, [[0, 0], [Math.cos(a2) * r * 0.55, Math.sin(a2) * r * 0.55]]);
  g.fillStyle = col("tinta"); g.beginPath(); g.arc(0, 0, 9 * s, 0, Math.PI * 2); g.fill();
  g.restore();
}

// Una bombilla (una idea, la luz, el gasto de energía). encendida: 0 a 1 (se llena de ámbar y echa rayos).
export function bombilla(g, alto = 260, { encendida = 1, al = 1 } = {}) {
  const s = alto / 260;
  g.save(); g.globalAlpha *= al;
  if (encendida > 0) {
    const rg = g.createRadialGradient(0, -170 * s, 10 * s, 0, -170 * s, 170 * s);
    rg.addColorStop(0, `rgba(255,214,90,${0.55 * encendida})`); rg.addColorStop(1, "rgba(255,214,90,0)");
    g.fillStyle = rg; g.fillRect(-170 * s, -340 * s, 340 * s, 340 * s);
    pluma(g, 8 * s, "ambar");
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * 0.133), r0 = 100 * s, r1 = (100 + 36 * encendida) * s; linea(g, [[Math.cos(a) * r0, -170 * s + Math.sin(a) * r0], [Math.cos(a) * r1, -170 * s + Math.sin(a) * r1]]); }
  }
  cilindro(g, 70 * s, 50 * s, { color: "gris", tapa: false });
  g.beginPath(); g.moveTo(-36 * s, -50 * s); g.bezierCurveTo(-40 * s, -95 * s, -78 * s, -110 * s, -78 * s, -170 * s); g.arc(0, -170 * s, 78 * s, Math.PI, 0); g.bezierCurveTo(78 * s, -110 * s, 40 * s, -95 * s, 36 * s, -50 * s); g.closePath();
  relleno(g, k.mezColor(col("tarjeta"), "#ffd65a", encendida), { y0: -250 * s, y1: -50 * s, luz: 0.3 }); pluma(g, 8 * s); g.stroke();
  pluma(g, 5 * s, encendida > 0.5 ? "ambar" : "gris"); g.beginPath(); g.moveTo(-20 * s, -55 * s); g.lineTo(-20 * s, -140 * s); g.arc(-10 * s, -140 * s, 10 * s, Math.PI, 0); g.arc(10 * s, -140 * s, 10 * s, Math.PI, 0); g.lineTo(20 * s, -55 * s); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- marcas (centradas en (0, 0))
function tick(g, u) {
  if (u <= 0) return;
  const pts = [[-17, 1], [-5, 14], [19, -13]], L1 = 17, L2 = 36, d = u * (L1 + L2);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  if (d <= L1) g.lineTo(pts[0][0] + ((pts[1][0] - pts[0][0]) * d) / L1, pts[0][1] + ((pts[1][1] - pts[0][1]) * d) / L1);
  else { g.lineTo(pts[1][0], pts[1][1]); const f = (d - L1) / L2; g.lineTo(pts[1][0] + (pts[2][0] - pts[1][0]) * f, pts[1][1] + (pts[2][1] - pts[1][1]) * f); }
  g.stroke();
}
function aspa(g, u) {
  const a = Math.min(1, u * 2), b = Math.max(0, u * 2 - 1), r = 14;
  if (a > 0) linea(g, [[-r, -r], [-r + 2 * r * a, -r + 2 * r * a]]);
  if (b > 0) linea(g, [[r, -r], [r - 2 * r * b, -r + 2 * r * b]]);
}
function marca(g, tam, u, c, dibuja) {
  const s = tam / 80; g.save(); g.scale(s, s);
  sombra(g, 0.8); g.beginPath(); g.arc(0, 0, 40 * k.entra(k.tramo(u, 0, 0.4)), 0, Math.PI * 2); g.fillStyle = col(c); g.fill(); sinSombra(g);
  pluma(g, 9, "#ffffff"); dibuja(g, k.tramo(u, 0.3, 1)); g.restore();
}
// Una marca que se dibuja con u (0 a 1) dentro de un círculo de color: lo que está bien, lo que está mal.
export const check = (g, tam = 80, u = 1, c = "verde") => marca(g, tam, u, c, tick);
export const cruz = (g, tam = 80, u = 1, c = "rojo") => marca(g, tam, u, c, aspa);
