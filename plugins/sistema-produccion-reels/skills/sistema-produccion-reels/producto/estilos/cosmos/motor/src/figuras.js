// figuras.js: los cuerpos base del look cosmos y unos pocos objetos de modelo hechos con ellos. Cada uno enseña CÓMO
// se construye algo nuevo con las formas base y el material (cuerpo() de luz.js): silueta redonda sin contorno, el lado
// de noche abajo a la izquierda, el canto claro arriba a la derecha, dos o tres detalles y, si importa, un halo.
//   esfera      bola, planeta, célula, fruta, gota: bandas o manchas, anillo, lado de noche de la fuente
//   caja        cualquier cosa de cajas (edificio, nevera, paquete, mueble): frente, tapa clara y costado en sombra
//   cilindro    vaso, lata, depósito, columna, pila
//   moneda      el modelo de algo plano de canto (moneda, botón, rueda)
//   casa        el modelo de algo hecho de dos cuerpos (caja + tejado) con luz dentro
//   arbol       el modelo de algo natural (tronco + copas de manchas)
//   nube        manchas juntas
//   criatura    una cosa viva y simpática (célula, bicho, mascota genérica): mancha con ojos
//   ojos        dos ojos que miran y parpadean, para darle cara a cualquier cosa
import { LOOK, P, azar, rgba, tono, mezcla, limita } from './base.js';
import { cuerpo, dentro, halo, sombraSuelo } from './luz.js';

/** Una esfera con el acabado de los cuerpos de la fuente: halo de su color, bandas o manchas, lado de noche (#1c1653 al
 *  78 %, una elipse corrida a la izquierda) y un brillo blando.
 *  cols: [base, detalle, detalle2...]. o: { bandas (true si hay 3 colores o más), manchas (5), continentes: color,
 *  anillo: color, halo (0,5), giro (desplaza bandas y manchas, para que rote: t * 0,2), noche (0,78), semilla } */
export function esfera(g, x, y, r, cols = [LOOK.cielo, '#2b7fe0'], o = {}) {
  const az = azar(o.semilla || 3), giro = o.giro || 0, bandas = o.bandas ?? cols.length > 2;
  if ((o.halo ?? 0.5) > 0) halo(g, x, y, r * 1.9, cols[0], o.halo ?? 0.5);
  const anillo = (frente) => {
    if (!o.anillo) return;
    g.save(); g.translate(x, y); g.rotate(-0.24);
    const p = new Path2D();
    if (frente) p.ellipse(0, 0, r * 2.15, r * 0.42, 0, 0, Math.PI); else p.ellipse(0, 0, r * 2.15, r * 0.42, 0, Math.PI, Math.PI * 2);
    g.strokeStyle = frente ? o.anillo : tono(o.anillo, -0.25); g.globalAlpha *= frente ? 0.95 : 0.85; g.lineWidth = r * 0.2; g.lineCap = 'round'; g.stroke(p);
    g.restore();
  };
  anillo(false);
  const bola = P.circulo(x, y, r);
  g.fillStyle = cols[0]; g.fill(bola);
  dentro(g, bola, (g) => {
    if (bandas) for (let k = 0; k < 7; k++) {
      const yy = y - r + (k + 0.5) * (2 * r / 7);
      g.fillStyle = rgba(cols[1 + (k % (cols.length - 1))], 0.8);
      g.fillRect(x - r, yy - r * 0.06 - (k % 2) * r * 0.03, 2 * r, r * (0.1 + (k % 3) * 0.05));
    } else if (cols[1]) for (let k = 0; k < (o.manchas ?? 5); k++) {
      const mx = ((az() - 0.3) * 1.2 + giro) % 2.4, my = (az() - 0.5) * 1.4;
      g.fillStyle = rgba(cols[1], 0.75);
      g.fill(P.elipse(x + (mx < -1.2 ? mx + 2.4 : mx) * r, y + my * r, r * (0.18 + az() * 0.2), r * (0.1 + az() * 0.12)));
    }
    if (o.continentes) for (const [dx, dy, a, b] of [[-0.3, -0.2, 0.5, 0.35], [0.35, 0.25, 0.4, 0.3], [0.1, -0.55, 0.3, 0.18]]) {
      g.fillStyle = o.continentes; g.fill(P.mancha(x + (dx + giro) * r, y + dy * r, a * r, (o.semilla || 3) + dx * 10, 0.22));
    }
    g.fillStyle = rgba(LOOK.noche, o.noche ?? 0.78); g.fill(P.elipse(x - r * 0.55, y, r * 1.02, r * 1.25));
    g.filter = `blur(${Math.max(1, r * 0.08)}px)`; g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill(P.circulo(x + r * 0.35, y - r * 0.38, r * 0.22)); g.filter = 'none';
  });
  anillo(true);
}

/** Una caja en tres cuartos: frente del color, tapa más clara (le da la luz) y costado izquierdo en sombra violeta.
 *  (x, y): la esquina de abajo a la izquierda del frente. fo: el fondo que se ve (px). o: { halo, frente: (g, x0, y0,
 *  an, al) => {} para dibujar en el frente (ventanas, puertas, etiquetas), sombra (true) } */
export function caja(g, x, y, an, al, fo, color, o = {}) {
  const dx = -fo * 0.62, dy = -fo * 0.5, r = Math.min(an, al) * 0.06;
  if (o.sombra !== false) sombraSuelo(g, x + an / 2 + dx / 2, y + 6, an + fo, 0.5);
  if (o.halo) halo(g, x + an / 2, y - al / 2, Math.max(an, al), color, o.halo);
  const lado = P.blando([[x, y], [x, y - al], [x + dx, y - al + dy], [x + dx, y + dy]], r);
  const tapa = P.blando([[x, y - al], [x + an, y - al], [x + an + dx, y - al + dy], [x + dx, y - al + dy]], r);
  g.fillStyle = mezcla(color, LOOK.noche, 0.5); g.fill(lado);
  g.fillStyle = tono(color, 0.28); g.fill(tapa);
  const frente = P.rect(x, y - al, an, al, r * 1.4);
  cuerpo(g, frente, color, { tam: Math.max(an, al), noche: 0.25, luz: 0.06, brillo: 0, detalles: o.frente ? (g) => o.frente(g, x, y - al, an, al) : null });
}

/** Un cilindro de pie: cuerpo con el lado izquierdo en sombra, tapa elíptica clara y canto de luz a la derecha.
 *  (x, y): el centro de la base. o: { lleno: 0 a 1 (un líquido dentro, de otro color: o.liquido), halo, tapa: color } */
export function cilindro(g, x, y, r, al, color, o = {}) {
  const e = r * 0.32;
  if (o.sombra !== false) sombraSuelo(g, x, y + 4, r * 2.4, 0.5);
  if (o.halo) halo(g, x, y - al / 2, Math.max(r * 2, al), color, o.halo);
  const cuerpoP = new Path2D();
  cuerpoP.moveTo(x - r, y - al); cuerpoP.lineTo(x - r, y); cuerpoP.ellipse(x, y, r, e, 0, Math.PI, 0, true); cuerpoP.lineTo(x + r, y - al); cuerpoP.closePath();
  const l = g.createLinearGradient(x - r, 0, x + r, 0);
  l.addColorStop(0, mezcla(color, LOOK.noche, 0.55)); l.addColorStop(0.42, color); l.addColorStop(0.8, color); l.addColorStop(0.93, tono(color, 0.35)); l.addColorStop(1, color);
  g.fillStyle = l; g.fill(cuerpoP);
  if (o.lleno != null && o.liquido) dentro(g, cuerpoP, (g) => {
    const yl = y - al * limita(o.lleno);
    g.fillStyle = rgba(o.liquido, 0.85); g.fillRect(x - r, yl, 2 * r, y - yl + e);
    g.fillStyle = tono(o.liquido, 0.3); g.fill(P.elipse(x, yl, r, e));
  });
  g.fillStyle = o.tapa || tono(color, 0.3); g.fill(P.elipse(x, y - al, r, e));
  g.fillStyle = rgba(LOOK.noche, 0.25); g.fill(P.elipse(x - r * 0.12, y - al + e * 0.1, r * 0.8, e * 0.62));
}

/** Una moneda (o cualquier disco de canto): canto oscuro, cara con aro y un signo. o: { giro (-1 a 1: cuánto se ve de
 *  lado), signo ('€'), halo (0,5) } */
export function moneda(g, x, y, r, color = LOOK.amarillo, o = {}) {
  const k = Math.max(0.08, Math.cos((o.giro || 0) * Math.PI / 2)), canto = r * 0.16;
  if ((o.halo ?? 0.5) > 0) halo(g, x, y, r * 2, color, o.halo ?? 0.5);
  g.fillStyle = mezcla(color, '#c4433b', 0.45); g.fill(P.elipse(x - canto * 0.8, y + canto * 0.5, r * k, r));
  const cara = P.elipse(x, y, r * k, r);
  cuerpo(g, cara, color, { tam: r * 2, noche: 0.35, luz: 0.1, caja: [x - r * k, y - r, 2 * r * k, 2 * r] });
  g.save(); g.translate(x, y); g.scale(k, 1);
  g.strokeStyle = rgba(tono(color, -0.3), 0.55); g.lineWidth = r * 0.07; g.stroke(P.circulo(0, 0, r * 0.76));
  g.font = `700 ${r * 0.95}px "${LOOK.letra}", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = rgba(tono(color, -0.35), 0.75); g.fillText(o.signo ?? '€', 0, r * 0.06);
  g.restore();
}

/** Una casa: caja + tejado de dos aguas + puerta + ventanas con luz cálida. (x, y): la base, centro. o: { color, tejado,
 *  luz (0 a 1: las ventanas encendidas) } */
export function casa(g, x, y, an, al, o = {}) {
  const color = o.color || LOOK.crema, tejado = o.tejado || LOOK.rosa, luz = o.luz ?? 1, fo = an * 0.32;
  const x0 = x - an / 2;
  caja(g, x0, y, an, al, fo, color, {
    frente: (g, fx, fy, fw, fh) => {
      g.fillStyle = tono(LOOK.madera, -0.1); g.fill(P.rect(fx + fw * 0.4, fy + fh * 0.45, fw * 0.22, fh * 0.55, fw * 0.05));
      for (const vx of [0.12, 0.7]) {
        const w = P.rect(fx + fw * vx, fy + fh * 0.3, fw * 0.18, fw * 0.18, fw * 0.03);
        g.fillStyle = mezcla(LOOK.noche, LOOK.amarillo, luz); g.fill(w);
      }
    },
  });
  if (luz > 0) for (const vx of [0.12, 0.7]) halo(g, x0 + an * (vx + 0.09), y - al * 0.7 + an * 0.09, an * 0.35, LOOK.amarillo, 0.6 * luz);
  const dx = -fo * 0.62, dy = -fo * 0.5, alT = an * 0.42;
  const fachada = P.blando([[x0 - 14, y - al + 2], [x0 + an / 2, y - al - alT], [x0 + an + 14, y - al + 2]], 10);
  g.fillStyle = mezcla(tejado, LOOK.noche, 0.35); g.fill(P.blando([[x0 + an / 2, y - al - alT], [x0 + an / 2 + dx, y - al - alT + dy], [x0 - 14 + dx, y - al + 2 + dy], [x0 - 14, y - al + 2]], 8));
  cuerpo(g, fachada, tejado, { tam: an, noche: 0.3, luz: 0.06, brillo: 0 });
}

/** Un árbol: tronco y copa de tres manchas redondas. (x, y): el pie. o: { copa (hierba), tronco (madera), semilla, viento (px) } */
export function arbol(g, x, y, al, o = {}) {
  const copa = o.copa || LOOK.hierba, tr = o.tronco || LOOK.madera, v = o.viento || 0;
  sombraSuelo(g, x, y + 3, al * 0.5, 0.45);
  cuerpo(g, P.capsula(x, y, x + v * 0.3, y - al * 0.55, al * 0.09), tr, { tam: al * 0.2, noche: 0.5, brillo: 0 });
  const az = azar(o.semilla || 4);
  const partes = [[0, -0.66, 0.3], [-0.2, -0.52, 0.22], [0.2, -0.5, 0.21]].map(([dx, dy, r]) => P.mancha(x + dx * al + v, y + dy * al, r * al, Math.floor(az() * 999), 0.08));
  cuerpo(g, P.junta(...partes), copa, { tam: al * 0.7, noche: 0.6, luz: 0.12, caja: [x - al * 0.4, y - al * 0.95, al * 0.8, al * 0.6] });
}

/** Una nube: círculos que se juntan, con el lado de abajo en sombra. o: { color (crema), alfa } */
export function nube(g, x, y, an, o = {}) {
  const r = an / 4, p = P.junta(P.circulo(x - an * 0.25, y, r * 0.9), P.circulo(x, y - r * 0.45, r * 1.15), P.circulo(x + an * 0.27, y - r * 0.05, r * 0.85), P.rect(x - an * 0.42, y - r * 0.2, an * 0.84, r * 1.1, r * 0.55));
  cuerpo(g, p, o.color || LOOK.crema, { tam: an, noche: 0.45, luz: 0.14, alfa: o.alfa ?? 1, caja: [x - an / 2, y - r * 1.6, an, r * 2.6] });
}

/** Dos ojos redondos que miran (mira: [-1..1, -1..1]) y parpadean con t. s: el tamaño de un ojo.
 *  o: { mira: [mx, my], parpadeo (true), animo: 'feliz' | 'sorpresa' | 'triste' | 'neutro', boca (true), sep (1,15) } */
export function ojos(g, x, y, s, t = 0, o = {}) {
  const [mx, my] = o.mira || [0.2, 0], sep = s * (o.sep ?? 1.15), animo = o.animo || 'feliz';
  const cierra = o.parpadeo === false ? 1 : (() => { const f = (t * 0.45 + (o.fase || 0)) % 1; return f > 0.94 ? Math.abs(f - 0.97) / 0.03 : 1; })();
  for (const lado of [-1, 1]) {
    const ox = x + lado * sep;
    g.fillStyle = '#ffffff'; g.fill(P.elipse(ox, y, s * 0.62, s * 0.72 * cierra));
    if (cierra > 0.3) {
      g.fillStyle = '#1a1240'; g.fill(P.circulo(ox + mx * s * 0.22, y + my * s * 0.22, s * (animo === 'sorpresa' ? 0.24 : 0.32)));
      g.fillStyle = '#ffffff'; g.fill(P.circulo(ox + mx * s * 0.22 + s * 0.1, y + my * s * 0.22 - s * 0.12, s * 0.09));
    }
    if (animo === 'triste') { g.strokeStyle = '#1a1240'; g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(ox - lado * s * 0.55, y - s * 0.75); g.lineTo(ox + lado * s * 0.2, y - s * 0.95); g.stroke(); }
  }
  if (o.boca !== false) {
    g.strokeStyle = '#1a1240'; g.lineWidth = s * 0.16; g.lineCap = 'round'; g.beginPath();
    const by = y + s * 1.05;
    if (animo === 'feliz') g.arc(x, by - s * 0.25, s * 0.4, 0.2 * Math.PI, 0.8 * Math.PI);
    else if (animo === 'triste') g.arc(x, by + s * 0.25, s * 0.35, 1.2 * Math.PI, 1.8 * Math.PI);
    else if (animo === 'sorpresa') { g.fillStyle = '#1a1240'; g.fill(P.elipse(x, by, s * 0.2, s * 0.26)); }
    else { g.moveTo(x - s * 0.25, by); g.lineTo(x + s * 0.25, by); }
    g.stroke();
  }
}

/** Una criatura simpática: una mancha blanda que respira, con ojos grandes, mofletes y dos bracitos. Sirve de célula,
 *  bicho, virus, mascota de una idea. (x, y): el centro. o: { animo, mira, brazos (true), halo (0,4), puntos: color de
 *  unas pecas, semilla } */
export function criatura(g, x, y, r, color = LOOK.verde, t = 0, o = {}) {
  const resp = 1 + 0.035 * Math.sin(t * 3.2 + (o.semilla || 0)), rx = r * resp, ry = r / resp;
  if ((o.halo ?? 0.4) > 0) halo(g, x, y, r * 2.1, color, o.halo ?? 0.4);
  if (o.brazos !== false) for (const lado of [-1, 1]) {
    const a = lado * (0.6 + 0.25 * Math.sin(t * 4 + lado));
    cuerpo(g, P.capsula(x + lado * rx * 0.85, y + ry * 0.2, x + lado * rx * (1.25 + 0.1 * Math.cos(a)), y + ry * (0.2 - 0.35 * Math.sin(a * lado)), r * 0.2), tono(color, -0.1), { tam: r * 0.4, noche: 0.4, brillo: 0 });
  }
  const az = azar(o.semilla || 9), pts = [];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, k = 1 + 0.06 * Math.sin(a * 3 + t * 2 + az() * 6); pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
  const p = P.curva(pts, true);
  cuerpo(g, p, color, { tam: r * 2, noche: 0.55, luz: 0.12, caja: [x - rx, y - ry, rx * 2, ry * 2], detalles: o.puntos ? (g) => {
    for (let i = 0; i < 6; i++) { g.fillStyle = rgba(o.puntos, 0.6); g.fill(P.circulo(x + (az() - 0.5) * rx * 1.4, y + (az() - 0.2) * ry * 1.1, r * (0.05 + az() * 0.06))); }
  } : null });
  g.fillStyle = rgba(LOOK.rosa, 0.35); g.fill(P.elipse(x - r * 0.55, y + r * 0.2, r * 0.16, r * 0.09)); g.fill(P.elipse(x + r * 0.55, y + r * 0.2, r * 0.16, r * 0.09));
  ojos(g, x, y - r * 0.12, r * 0.24, t, { mira: o.mira, animo: o.animo || 'feliz', fase: o.semilla ? o.semilla * 0.13 : 0 });
}
