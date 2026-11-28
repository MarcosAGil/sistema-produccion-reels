// objetos.js: objetos base del teatro, hechos con las formas base y los calados. Cada uno es un MODELO de cómo se
// hace un objeto en este look (silueta reconocible de frente o de perfil, un calado que dice de qué está hecho, una
// pieza teñida si la voz lo marca y su remache o su varilla). Con ellos se arma casi todo: una caja es un paquete, un
// mueble o una nevera; un recipiente es un vaso, un tarro o una botella; una interfaz es una web, un terminal o un
// panel; un móvil es cualquier pantalla de bolsillo.
//
// Convención: (x, y) es el centro de la base (lo que se apoya en el suelo) en caja, recipiente, casa, arbol, mesa y
// llama; el centro en moneda, engranaje, reloj, movil, interfaz y nube. Todas se meten solas en una capa.
import { LOOK, P, azar, lerp, limita, mezcla, TAU } from './base.js';
import { enCapa, silueta, calar, agujero, corte, remache, varilla, tinte, escala } from './materiales.js';
import { pendulo, a12 } from './tiempo.js';

const colorDe = (o) => (typeof o.tinte === 'string' ? o.tinte : LOOK.acento);

/** Una caja de frente: paquete, mueble, armario, nevera, horno, maleta. o: { tapa ('cerrada', 'abierta', 'no'),
 *  cajones (n), puerta (true: una puerta con tirador), patas (true: un mueble), patron (el calado del frente;
 *  'rombos' por defecto; null sin calado), cinta (una tira en medio, de paquete), tinte (true o un color: el frente
 *  o la cinta en piel teñida), t (para que la tapa abierta se columpie), golpe (segundo en que se abre) } */
export function caja(g, x, y, w, h, o = {}) {
  return enCapa(g, (g) => {
    const pata = o.patas ? h * 0.13 : 0, y0 = y - h, cuerpo = P.rect(x - w / 2, y0, w, h - pata, 8);
    silueta(g, cuerpo);
    if (o.patas) for (const s of [-1, 1]) silueta(g, P.poligono([[x + s * (w / 2 - 14), y - pata - 4], [x + s * (w / 2 - 44), y - pata - 4], [x + s * (w / 2 - 36), y], [x + s * (w / 2 - 20), y]]));
    const m = Math.max(16, Math.min(w, h) * 0.07), dentro = [x - w / 2 + m, y0 + m, w - 2 * m, h - pata - 2 * m];
    if (o.cajones) {
      const n = o.cajones, hh = dentro[3] / n;
      for (let i = 0; i < n; i++) {
        const c = P.rect(dentro[0], dentro[1] + i * hh + 4, dentro[2], hh - 8, 6);
        corte(g, c, 4);
        if (o.tinte && i === n - 1) tinte(g, P.rect(dentro[0] + 10, dentro[1] + i * hh + 14, dentro[2] - 20, hh - 28, 4), colorDe(o), { caja: [dentro[0], dentro[1] + i * hh, dentro[2], hh] });
        else calar(g, P.rect(dentro[0] + 10, dentro[1] + i * hh + 14, dentro[2] - 20, hh - 28, 4), 'rombos', [dentro[0], dentro[1] + i * hh, dentro[2], hh], { paso: Math.max(26, hh * 0.34), margen: 8 });
        agujero(g, P.almendra(x, dentro[1] + i * hh + hh / 2, Math.min(90, w * 0.2), 9));
      }
    } else if (o.puerta) {
      const pu = P.rect(dentro[0], dentro[1], dentro[2], dentro[3], 6);
      corte(g, pu, 4);
      if (o.tinte) tinte(g, P.rect(dentro[0] + 14, dentro[1] + 14, dentro[2] - 28, dentro[3] * 0.4, 4), colorDe(o), { caja: [dentro[0], dentro[1], dentro[2], dentro[3] * 0.4] });
      calar(g, P.rect(dentro[0] + 14, dentro[1] + dentro[3] * 0.45, dentro[2] - 28, dentro[3] * 0.52, 4), o.patron || 'cuadros', [dentro[0], dentro[1] + dentro[3] * 0.45, dentro[2], dentro[3] * 0.55], { paso: Math.max(30, w * 0.14), margen: 8 });
      silueta(g, P.rect(x + dentro[2] / 2 - 34, dentro[1] + dentro[3] * 0.18, 14, dentro[3] * 0.3, 7));
    } else if (o.patron !== null) {
      const panel = P.rect(...dentro, 6);
      if (o.tinte && !o.cinta) { tinte(g, panel, colorDe(o), { caja: dentro }); calar(g, panel, o.patron || 'rombos', dentro, { paso: Math.max(34, w * 0.12), margen: 6, hueco: 0.3 }); }
      else calar(g, panel, o.patron || 'rombos', dentro, { paso: Math.max(34, w * 0.12), margen: 10 });
    }
    if (o.cinta) {
      const c = P.rect(x - w * 0.07, y0, w * 0.14, h - pata, 2);
      if (o.tinte) tinte(g, c, colorDe(o), { caja: [x - w * 0.07, y0, w * 0.14, h] }); else silueta(g, c);
      corte(g, c, 3);
    }
    const tapa = o.tapa ?? 'cerrada';
    if (tapa === 'cerrada') { const t = P.rect(x - w / 2 - 12, y0 - 10, w + 24, Math.max(26, h * 0.1), 6); silueta(g, t); corte(g, P.poligono([[x - w / 2 - 10, y0 - 10 + Math.max(26, h * 0.1)], [x + w / 2 + 10, y0 - 10 + Math.max(26, h * 0.1)]], false), 3); }
    if (tapa === 'abierta') {
      for (const s of [-1, 1]) {
        const a = 0.5 + pendulo(o.t ?? 0, o.golpe ?? 0, 0.3, 1.2, 2.5, s + 3);
        g.save(); g.translate(x + s * w / 2, y0); g.rotate(s * (Math.PI - a));
        const ala = P.poligono([[0, 0], [s * w * 0.5, 0], [s * w * 0.44, h * 0.3], [0, h * 0.3]]);
        silueta(g, ala); calar(g, ala, 'rayas', [Math.min(0, s * w * 0.5), 0, w * 0.5, h * 0.3], { paso: 24, margen: 9 });
        g.restore(); remache(g, x + s * w / 2, y0, 9);
      }
    }
  });
}

/** Un recipiente de perfil, de vidrio: el vidrio es luz (agujero) y su contenido, sombra o tinte.
 *  o: { forma ('vaso', 'botella', 'taza', 'tarro'), nivel (0 a 1), liquido (un color: piel teñida; null: sombra
 *  translúcida), t (la ola de la superficie), dentro (fn(g, caja) que dibuja lo que hay dentro, ya recortado al vidrio:
 *  cubitos, monedas, burbujas) } */
export function recipiente(g, x, y, alto, o = {}) {
  return enCapa(g, (g) => {
    const forma = o.forma || 'vaso', a = alto, w = forma === 'botella' ? a * 0.42 : forma === 'tarro' ? a * 0.78 : a * 0.66;
    let fuera, hueco;
    if (forma === 'botella') {
      const c = a * 0.36;
      fuera = P.curva([[x - w / 2, y], [x - w / 2, y - a * 0.55], [x - c / 3, y - a * 0.78], [x - c / 3, y - a], [x + c / 3, y - a], [x + c / 3, y - a * 0.78], [x + w / 2, y - a * 0.55], [x + w / 2, y]], true);
      hueco = P.curva([[x - w / 2 + 14, y - 16], [x - w / 2 + 14, y - a * 0.55], [x - c / 3 + 10, y - a * 0.76], [x - c / 3 + 10, y - a * 0.9], [x + c / 3 - 10, y - a * 0.9], [x + c / 3 - 10, y - a * 0.76], [x + w / 2 - 14, y - a * 0.55], [x + w / 2 - 14, y - 16]], true);
    } else {
      const top = forma === 'vaso' ? w / 2 : w / 2 - 6, bot = forma === 'vaso' ? w * 0.38 : w / 2 - 6;
      fuera = P.poligono([[x - top, y - a], [x + top, y - a], [x + bot, y], [x - bot, y]]);
      hueco = P.poligono([[x - top + 14, y - a + (forma === 'tarro' ? a * 0.18 : 4)], [x + top - 14, y - a + (forma === 'tarro' ? a * 0.18 : 4)], [x + bot - 12, y - 22], [x - bot + 12, y - 22]]);
    }
    silueta(g, fuera);
    if (forma === 'taza') { const asa = P.circulo(x + w / 2 + a * 0.1, y - a * 0.5, a * 0.2); silueta(g, asa); agujero(g, P.circulo(x + w / 2 + a * 0.1, y - a * 0.5, a * 0.12)); silueta(g, P.rect(x - w / 2 - 4, y - a * 0.8, w + 8, a * 0.6, 4)); }
    if (forma === 'tarro') { silueta(g, P.rect(x - w / 2 - 6, y - a - 8, w + 12, a * 0.14, 8)); calar(g, P.rect(x - w / 2 + 4, y - a, w - 8, a * 0.1, 6), 'puntos', [x - w / 2, y - a - 8, w, a * 0.14], { paso: 22, margen: 6 }); }
    if (forma === 'botella') silueta(g, P.rect(x - a * 0.07, y - a - a * 0.07, a * 0.14, a * 0.09, 6));
    if (forma !== 'taza') agujero(g, hueco);
    const caja0 = [x - w / 2, y - a, w, a];
    g.save(); g.clip(forma === 'taza' ? P.rect(-1e5, -1e5, 2e5, 2e5) : hueco);
    const nivel = limita(o.nivel ?? 0), t = o.t ?? 0;
    if (nivel > 0 && forma !== 'taza') {
      const ys = y - 20 - (a - 30) * nivel, ola = [];
      for (let i = 0; i <= 12; i++) { const xx = x - w / 2 + (w * i) / 12; ola.push([xx, ys + 6 * Math.sin(i * 1.3 + a12(t) * 9)]); }
      const liq = P.poligono([...ola, [x + w / 2, y + 4], [x - w / 2, y + 4]]);
      if (o.liquido) tinte(g, liq, o.liquido, { caja: [x - w / 2, ys, w, y - ys], filo: 0, brillo: 0.6 });
      else { g.globalAlpha = 0.5; silueta(g, liq); g.globalAlpha = 1; }
    }
    if (o.dentro) o.dentro(g, caja0);
    g.restore();
    if (forma !== 'taza') { g.save(); g.globalAlpha = 0.9; silueta(g, P.almendra(x - w * 0.26, y - a * 0.48, a * 0.32, 6, Math.PI / 2)); g.restore(); }
  });
}

/** Una moneda de frente, con su agujero cuadrado (o un signo recortado). o: { giro (0 a 1: da la vuelta en el aire),
 *  signo ('€', '$', '%'...: recortado en medio), tinte (true o un color) } */
export function moneda(g, x, y, r = 90, o = {}) {
  return enCapa(g, (g) => {
    const k = Math.cos(TAU * (o.giro ?? 0)), sx = Math.max(0.08, Math.abs(k));
    g.save(); g.translate(x, y); g.scale(sx, 1);
    const disco = P.circulo(0, 0, r);
    if (o.tinte) { silueta(g, disco); tinte(g, P.circulo(0, 0, r * 0.8), colorDe(o), { caja: [-r, -r, 2 * r, 2 * r] }); }
    else silueta(g, disco);
    corte(g, P.circulo(0, 0, r * 0.82), Math.max(3, r * 0.04));
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; agujero(g, P.circulo(Math.cos(a) * r * 0.91, Math.sin(a) * r * 0.91, r * 0.035)); }
    if (o.signo) {
      g.globalCompositeOperation = o.tinte ? 'source-over' : 'destination-out';
      g.fillStyle = o.tinte ? LOOK.tinta : '#000';
      g.font = `700 ${Math.round(r * 1.05)}px "${LOOK.letra}", serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(o.signo, 0, r * 0.05); g.globalCompositeOperation = 'source-over';
    } else agujero(g, P.rect(-r * 0.2, -r * 0.2, r * 0.4, r * 0.4, 2));
    g.restore();
  });
}

/** Una casa de frente: tejado de tejas caladas, chimenea con humo, puerta y ventanas por donde sale la luz.
 *  o: { t (el humo), tinte (las ventanas en piel teñida: «hay alguien»), humo (true), pisos (1 o 2) } */
export function casa(g, x, y, w, h, o = {}) {
  return enCapa(g, (g) => {
    const t = o.t ?? 0, techo = h * 0.42, y0 = y - h + techo;
    const cuerpo = P.rect(x - w / 2, y0, w, h - techo, 4);
    silueta(g, cuerpo);
    silueta(g, P.rect(x + w * 0.2, y - h + techo * 0.1, w * 0.12, techo * 0.7, 2));
    const tej = P.poligono([[x - w / 2 - w * 0.08, y0 + 6], [x, y - h], [x + w / 2 + w * 0.08, y0 + 6]]);
    silueta(g, tej); calar(g, tej, 'medialunas', [x - w * 0.6, y - h, w * 1.2, techo], { paso: Math.max(26, w * 0.09), margen: 12 });
    corte(g, P.poligono([[x - w / 2 - w * 0.08, y0 + 6], [x + w / 2 + w * 0.08, y0 + 6]], false), 4);
    // la puerta
    const pw = w * 0.22, ph = (h - techo) * 0.55, puerta = P.rect(x - pw / 2, y - ph, pw, ph, pw / 2);
    corte(g, puerta, 4); agujero(g, P.circulo(x + pw * 0.28, y - ph * 0.45, 6));
    agujero(g, P.almendra(x, y - ph * 0.78, pw * 0.5, 8));
    // ventanas
    const pisos = o.pisos ?? 1, vw = w * 0.2, vh = (h - techo) * (pisos > 1 ? 0.24 : 0.32);
    for (let p = 0; p < pisos; p++) for (const s of [-1, 1]) {
      const vx = x + s * w * 0.3 - vw / 2, yy = pisos > 1 ? y0 + 26 + p * (vh + 30) : y0 + (h - techo) * 0.18;
      const ventana = P.rect(vx, yy, vw, vh, 4);
      if (o.tinte) tinte(g, ventana, colorDe(o), { caja: [vx, yy, vw, vh] }); else agujero(g, ventana);
      silueta(g, P.rect(vx + vw / 2 - 4, yy, 8, vh)); silueta(g, P.rect(vx, yy + vh / 2 - 4, vw, 8));
    }
    // el humo: volutas oscuras que suben (a 12 por segundo, como piezas cambiadas a mano)
    if (o.humo !== false) {
      const tq = a12(t);
      for (let i = 0; i < 4; i++) {
        const u = ((tq * 0.35 + i / 4) % 1), cx = x + w * 0.26 + 30 * Math.sin(u * 5 + i), cy = y - h + techo * 0.1 - u * h * 0.55, rr = 14 + u * 30;
        g.globalAlpha = 0.75 * (1 - u); silueta(g, P.circulo(cx, cy, rr)); agujero(g, P.circulo(cx + rr * 0.3, cy - rr * 0.2, rr * 0.45)); g.globalAlpha = 1;
      }
    }
  });
}

/** Un árbol: tronco que se ensancha y copa calada de hojas (o un pino de pisos). o: { t (se mece), tipo ('copa',
 *  'pino'), semilla, tinte (unos frutos teñidos) } */
export function arbol(g, x, y, alto, o = {}) {
  return enCapa(g, (g) => {
    const t = o.t ?? 0, sem = o.semilla ?? 3, r = azar(sem);
    g.save(); g.translate(x, y); g.rotate(0.02 * Math.sin(t * 1.1 + sem)); g.translate(-x, -y);
    const tronco = P.banda([[x, y], [x + alto * 0.02, y - alto * 0.3], [x - alto * 0.02, y - alto * 0.62]], alto * 0.11, alto * 0.05);
    silueta(g, tronco);
    if ((o.tipo || 'copa') === 'pino') {
      for (let i = 0; i < 4; i++) {
        const yy = y - alto * (0.28 + i * 0.18), ww = alto * (0.5 - i * 0.09);
        const piso = P.poligono([[x - ww / 2, yy], [x, yy - alto * 0.3], [x + ww / 2, yy]]);
        silueta(g, piso); calar(g, piso, 'medialunas', [x - ww / 2, yy - alto * 0.3, ww, alto * 0.3], { paso: alto * 0.06, margen: 8, semilla: sem + i });
      }
    } else {
      const cx = x, cy = y - alto * 0.66, R = alto * 0.34, pts = [];
      for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, k = 0.82 + 0.25 * r(); pts.push([cx + Math.cos(a) * R * k * 1.05, cy + Math.sin(a) * R * k * 0.92]); }
      const copa = P.curva(pts, true);
      silueta(g, copa);
      calar(g, copa, 'hojas', [cx - R * 1.3, cy - R * 1.2, R * 2.6, R * 2.4], { paso: R * 0.26, margen: R * 0.08, semilla: sem });
      for (const [bx, by, ex, ey] of [[x, y - alto * 0.45, x - R * 0.6, cy - R * 0.1], [x, y - alto * 0.52, x + R * 0.55, cy - R * 0.25]]) silueta(g, P.banda([[bx, by], [ex, ey]], alto * 0.04, alto * 0.015));
      if (o.tinte) for (let i = 0; i < 4; i++) { const a = r() * TAU, d = r() * R * 0.6; tinte(g, P.circulo(cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * 0.09), colorDe(o), { caja: [cx - R, cy - R, 2 * R, 2 * R] }); }
    }
    g.restore();
  });
}

/** Un engranaje: dientes, radios calados y el remache del eje. o: { dientes (12), giro (radianes; con t para que
 *  gire), tinte } */
export function engranaje(g, x, y, r = 140, o = {}) {
  return enCapa(g, (g) => {
    const n = o.dientes ?? 12, pts = [];
    for (let i = 0; i < n * 4; i++) { const a = (o.giro ?? 0) + (i / (n * 4)) * TAU, k = i % 4 < 2 ? 1 : 0.82; pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]); }
    const rueda = P.poligono(pts);
    silueta(g, rueda);
    if (o.tinte) tinte(g, P.circulo(x, y, r * 0.62), colorDe(o), { caja: [x - r, y - r, 2 * r, 2 * r] });
    for (let i = 0; i < 5; i++) { const a = (o.giro ?? 0) + (i / 5) * TAU + 0.6; agujero(g, P.almendra(x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, r * 0.42, r * 0.17, a)); }
    silueta(g, P.circulo(x, y, r * 0.22)); remache(g, x, y, r * 0.09);
  });
}

/** Un reloj de pared de frente: aro calado, esfera de luz, marcas y agujas de piel. o: { hora (de 0 a 12, con
 *  decimales: 3,5 son las tres y media), tinte (la aguja larga teñida) } */
export function reloj(g, x, y, r = 160, o = {}) {
  return enCapa(g, (g) => {
    const aro = P.circulo(x, y, r);
    silueta(g, aro);
    calar(g, aro, 'puntos', [x - r, y - r, 2 * r, 2 * r], { paso: r * 0.14, margen: r * 0.06 });
    silueta(g, P.circulo(x, y, r * 0.86));
    agujero(g, P.circulo(x, y, r * 0.78));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, l = i % 3 ? 0.08 : 0.15; silueta(g, P.banda([[x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76], [x + Math.cos(a) * r * (0.76 - l), y + Math.sin(a) * r * (0.76 - l)]], i % 3 ? 7 : 12)); }
    const h = o.hora ?? 10.2, ah = (h / 12) * TAU - Math.PI / 2, am = ((h % 1) * TAU) - Math.PI / 2;
    silueta(g, P.banda([[x, y], [x + Math.cos(ah) * r * 0.42, y + Math.sin(ah) * r * 0.42]], 18, 8));
    const larga = P.banda([[x, y], [x + Math.cos(am) * r * 0.66, y + Math.sin(am) * r * 0.66]], 12, 4);
    if (o.tinte) { silueta(g, larga); } else silueta(g, larga);
    silueta(g, P.circulo(x, y, r * 0.09)); remache(g, x, y, r * 0.04);
    if (o.tinte) tinte(g, P.circulo(x, y, r * 0.06), colorDe(o), { caja: [x - 10, y - 10, 20, 20] });
  });
}

/** Una mesa de frente: tablero, faldón calado, patas torneadas y travesaño. o: { patron ('medialunas') } */
export function mesa(g, x, y, w, h, o = {}) {
  return enCapa(g, (g) => {
    const tab = Math.max(22, h * 0.09), y0 = y - h;
    silueta(g, P.rect(x - w / 2, y0, w, tab, 6));
    const fal = P.rect(x - w / 2 + 24, y0 + tab, w - 48, h * 0.18, 2);
    silueta(g, fal); calar(g, fal, o.patron || 'medialunas', [x - w / 2 + 24, y0 + tab, w - 48, h * 0.18], { paso: Math.max(26, h * 0.12), margen: 7 });
    for (const s of [-1, 1]) {
      const px = x + s * (w / 2 - 50);
      silueta(g, P.curva([[px - 18, y0 + tab], [px + 18, y0 + tab], [px + 24, y0 + h * 0.45], [px + 12, y - 6], [px - 12, y - 6], [px - 24, y0 + h * 0.45]], true));
      silueta(g, P.elipse(px, y0 + h * 0.45, 28, 14));
    }
    silueta(g, P.rect(x - w / 2 + 50, y - h * 0.3, w - 100, 14, 6));
    corte(g, P.poligono([[x - w / 2 + 2, y0 + tab], [x + w / 2 - 2, y0 + tab]], false), 3);
  });
}

/** Un móvil de frente: la pantalla es luz y lo que enseña (burbujas, filas, un botón) son tiras de piel.
 *  o: { filas (4), p (0 a 1: cuántas filas han salido), marca (la fila teñida), boton (un texto: el botón de abajo,
 *  recortado; se tiñe si o.tinte), tinte, t } */
export function movil(g, x, y, alto = 640, o = {}) {
  return enCapa(g, (g) => {
    const w = alto * 0.5, x0 = x - w / 2, y0 = y - alto / 2, b = alto * 0.045;
    const cuerpo = P.rect(x0, y0, w, alto, w * 0.16);
    silueta(g, cuerpo);
    silueta(g, P.rect(x0 + w - 4, y0 + alto * 0.2, 14, alto * 0.12, 6));
    const sx = x0 + b, sy = y0 + b * 1.5, sw = w - 2 * b, sh = alto - b * 3;
    agujero(g, P.rect(sx, sy, sw, sh, w * 0.09));
    silueta(g, P.rect(x - w * 0.12, sy + 10, w * 0.24, 18, 9));
    const n = o.filas ?? 4, p = o.p ?? 1, fh = (sh * 0.62) / n;
    for (let i = 0; i < n; i++) {
      const k = limita(p * n - i); if (k <= 0) break;
      const izq = i % 2 === 0, bw = sw * (0.52 + 0.18 * ((i * 37) % 3) / 2) * (0.6 + 0.4 * k), by = sy + sh * 0.1 + i * fh;
      const bx = izq ? sx + 16 : sx + sw - 16 - bw, bur = P.rect(bx, by, bw, fh - 18, 16);
      if (o.marca === i) tinte(g, bur, colorDe(o), { caja: [bx, by, bw, fh] }); else silueta(g, bur);
      for (let l = 0; l < 2; l++) agujero(g, P.rect(bx + 16, by + 16 + l * (fh - 18) * 0.34, (bw - 32) * (l ? 0.6 : 0.9), 7, 3.5));
    }
    if (o.boton) {
      const bw = sw * 0.8, bh = sh * 0.11, bx = x - bw / 2, by = sy + sh - bh - 30, bot = P.rect(bx, by, bw, bh, bh / 2);
      if (o.tinte) tinte(g, bot, colorDe(o), { caja: [bx, by, bw, bh] }); else silueta(g, bot);
      g.save(); g.globalCompositeOperation = o.tinte ? 'source-over' : 'destination-out'; g.fillStyle = o.tinte ? LOOK.tinta : '#000';
      g.font = `700 ${Math.round(bh * 0.5)}px "${LOOK.letra}", serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(o.boton, x, by + bh / 2 + 2, bw - 30); g.restore();
    }
    remache(g, x, y0 + alto - b * 0.75, 6);
  });
}

/** Una ventana de programa o un monitor: marco, barra con tres botones calados y un área de luz con texto de máquina,
 *  filas o una barra de progreso. o: { lineas (textos; en JetBrains Mono, oscuros sobre la luz), letras (0 a 1:
 *  cuánto se ha escrito, de corrido), filas (si no hay lineas: n filas de tiras), barra (0 a 1: progreso, teñida),
 *  cursor (true: un bloque que parpadea), pie (true: es un monitor con su pie), tam (px de la letra), t } */
export function interfaz(g, x, y, w, h, o = {}) {
  return enCapa(g, (g) => {
    const x0 = x - w / 2, y0 = y - h / 2, m = 18, barra = Math.max(46, h * 0.1);
    if (o.pie) { silueta(g, P.poligono([[x - w * 0.08, y0 + h], [x + w * 0.08, y0 + h], [x + w * 0.12, y0 + h + 90], [x - w * 0.12, y0 + h + 90]])); silueta(g, P.rect(x - w * 0.24, y0 + h + 80, w * 0.48, 26, 10)); }
    silueta(g, P.rect(x0, y0, w, h, 18));
    for (let i = 0; i < 3; i++) agujero(g, P.circulo(x0 + 36 + i * 34, y0 + barra / 2, 10));
    calar(g, P.rect(x0 + 150, y0 + 10, w - 180, barra - 20, 6), 'rombos', [x0 + 150, y0 + 10, w - 180, barra - 20], { paso: 24, margen: 5 });
    const ax = x0 + m, ay = y0 + barra, aw = w - 2 * m, ah = h - barra - m;
    agujero(g, P.rect(ax, ay, aw, ah, 8));
    g.save(); g.clip(P.rect(ax, ay, aw, ah, 8));
    const tam = o.tam ?? 44, t = o.t ?? 0;
    if (o.lineas) {
      g.font = `500 ${tam}px "${LOOK.mono}", monospace`; g.textBaseline = 'top'; g.textAlign = 'left'; g.fillStyle = LOOK.tinta;
      const total = o.lineas.join('').length; let quedan = Math.ceil(total * limita(o.letras ?? 1)), cx = ax + 28, cy = ay + 26;
      for (const l of o.lineas) {
        const s = l.slice(0, Math.max(0, quedan)); quedan -= l.length;
        g.fillText(s, ax + 28, cy, aw - 56); cx = ax + 28 + g.measureText(s).width; if (quedan <= 0) break; cy += tam * 1.45;
      }
      if (o.cursor && Math.floor(t * 2.4) % 2 === 0) silueta(g, P.rect(cx + 6, cy + 4, tam * 0.55, tam * 0.95, 2));
    } else {
      const n = o.filas ?? 4;
      for (let i = 0; i < n; i++) { const fy = ay + 30 + i * (ah - 60) / Math.max(n, 1); silueta(g, P.rect(ax + 30, fy, (aw - 60) * [0.9, 0.62, 0.78, 0.5, 0.7][i % 5], Math.min(36, (ah - 60) / n * 0.5), 10)); }
    }
    if (o.barra != null) {
      const bw = aw - 60, bx = ax + 30, by = ay + ah - 80;
      silueta(g, P.rect(bx, by, bw, 46, 23)); agujero(g, P.rect(bx + 8, by + 8, bw - 16, 30, 15));
      if (o.barra > 0) tinte(g, P.rect(bx + 8, by + 8, (bw - 16) * limita(o.barra), 30, 15), colorDe({ tinte: o.tinte }), { caja: [bx, by, bw, 46], filo: 0 });
    }
    g.restore();
  });
}

/** Una llama de piel calada: lenguas de base gorda, panza y punta en gancho, rizadas a un lado y a otro, que se
 *  cambian a mano 12 veces por segundo. o: { t, tinte (el corazón; LOOK.acento por defecto; false sin tinte) } */
export function llama(g, x, y, alto = 300, o = {}) {
  return enCapa(g, (g) => {
    const tq = a12(o.t ?? 0), cambio = Math.floor(tq * 12) % 3, w = alto * 0.55;
    const lengua = (cx, h, curl, ancho) => P.curva([[cx - ancho / 2, y], [cx - ancho * 0.55, y - h * 0.35], [cx - ancho * 0.25 + curl * 0.3, y - h * 0.7], [cx + curl, y - h], [cx + ancho * 0.18 + curl * 0.2, y - h * 0.62], [cx + ancho * 0.55, y - h * 0.3], [cx + ancho / 2, y]], true);
    const L = [[-0.3, 0.62, -1], [0, 1, 1], [0.3, 0.7, -1], [-0.12, 0.8, 1]];
    for (const [dx, k, s] of L) silueta(g, lengua(x + dx * w, alto * k * (0.94 + 0.08 * ((cambio + dx * 10) % 3) / 2), s * alto * 0.08 * (cambio === 1 ? -1 : 1), w * 0.55));
    silueta(g, P.elipse(x, y - alto * 0.12, w * 0.5, alto * 0.16));
    for (const [dx, k] of [[-0.16, 0.42], [0.14, 0.5]]) agujero(g, lengua(x + dx * w, alto * k, (cambio - 1) * alto * 0.04, w * 0.2));
    if (o.tinte !== false) tinte(g, lengua(x, alto * 0.42, (cambio - 1) * alto * 0.05, w * 0.3), typeof o.tinte === 'string' ? o.tinte : LOOK.acento, { caja: [x - w * 0.2, y - alto * 0.45, w * 0.4, alto * 0.45], brillo: 1 });
  });
}

/** Una nube de volutas caladas, con lluvia de rendijas si o.lluvia. o: { t, lluvia (true), semilla } */
export function nube(g, x, y, w = 420, o = {}) {
  return enCapa(g, (g) => {
    const r = azar(o.semilla ?? 4), p = new Path2D();
    for (let i = 0; i < 6; i++) { const u = i / 5, cx = x - w / 2 + w * (0.12 + 0.76 * u), rr = w * (0.13 + 0.1 * Math.sin(u * Math.PI)) * (0.9 + 0.2 * r()); p.addPath(P.circulo(cx, y - rr * 0.5, rr)); }
    p.addPath(P.rect(x - w * 0.42, y - w * 0.08, w * 0.84, w * 0.14, w * 0.07));
    silueta(g, p);
    calar(g, p, 'nubes', [x - w / 2, y - w * 0.45, w, w * 0.55], { paso: w * 0.13, margen: w * 0.03, semilla: o.semilla ?? 4 });
    if (o.lluvia) {
      const tq = a12(o.t ?? 0);
      for (let i = 0; i < 11; i++) { const xx = x - w * 0.38 + (i / 10) * w * 0.76, yy = y + 40 + (((tq * 2.2 + r()) % 1) * 280); g.globalAlpha = 0.9; silueta(g, P.almendra(xx - 10, yy, 56, 5, 1.35)); g.globalAlpha = 1; }
    }
  });
}
