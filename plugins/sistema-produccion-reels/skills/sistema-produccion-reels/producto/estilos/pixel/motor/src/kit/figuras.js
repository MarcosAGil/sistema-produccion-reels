// Las personas del look pixel: sprites hechos por código, de cualquier tamaño (alto en píxeles del look), girados tres
// cuartos hacia nosotros y mirando a la derecha (dir: -1, a la izquierda). Volumen con luz arriba a la izquierda en
// pasos duros, contorno de tinta de 1 px, cara de pocos píxeles que parpadea, y poses que cambian a 12 fps.
//
//   persona(p, x, y, { alto, dir, pose, t, cara, piel, pelo, peinado, ropa, pantalon, zapatos, chaqueta, gafas, luz })
//     (x, y): los pies, en el suelo. Devuelve dónde quedan sus manos y su cabeza para poner cosas: { mano, otra, cabeza,
//     boca } en coordenadas del mundo.
//   POSES: quieto, anda, corre, saluda, senala, celebra, piensa, lleva, sentado, encoge, habla, sorpresa.
//   GENTE: seis personas de partida (cámbiales pelo, ropa y piel en cada vídeo).
import { hex, mix, clamp, rand } from "../pixelfx/core/index.js";
import { TINTA, RAMPA, rampa, pieza, npaso, luzDe } from "./pantalla.js";

const luma = (c) => (0.299 * (c & 255) + 0.587 * ((c >>> 8) & 255) + 0.114 * ((c >>> 16) & 255)) / 255;
const OJO = hex("#17121f"), BLANCO = hex("#ffffff"), RUBOR = hex("#f07aa8"), BOCA = hex("#5e2c22");

// iluminación de una bola: d (0 centro .. 1 borde) y ángulo -> paso de la rampa (luz arriba a la izquierda)
function pasoBola(d, ang, R) {
  const nx = Math.cos(ang) * d, ny = Math.sin(ang) * d, nz = Math.sqrt(Math.max(0, 1 - d * d));
  const l = -0.5 * nx - 0.62 * ny + 0.6 * nz;
  return l > 0.92 ? R[4] : l > 0.55 ? R[3] : l > 0.18 ? R[2] : R[1];
}
/** Una bola con volumen (cabeza, mano, fruta, botón): rampa de 5 pasos. */
export function bola(p, x, y, rx, ry, R) { R = rampa(R); p.ellipse(x, y, rx, ry, (d, a) => pasoBola(d, a, R)); }
/**
 * Un tubo con volumen de (x0, y0) a (x1, y1), de grosor w y puntas redondas (brazos, piernas, asas, tuberías). La luz
 * le da por arriba a la izquierda; el canto contrario lleva el paso más oscuro (separa lo que se cruza).
 */
export function tubo(p, x0, y0, x1, y1, w, R) {
  R = rampa(R);
  const r = w / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9, L = Math.sqrt(L2), px = -dy / L, py = dx / L;
  // la normal que mira a la luz
  const sgn = px * -0.55 + py * -0.83 >= 0 ? 1 : -1;
  p.shade(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y, o) => {
    const u = clamp(((x - x0) * dx + (y - y0) * dy) / L2), ex = x - (x0 + dx * u), ey = y - (y0 + dy * u), d2 = ex * ex + ey * ey;
    if (d2 > r * r) return;
    const s = ((ex * px + ey * py) / r) * sgn; // 1 hacia la luz, -1 en contra
    o.c = s > 0.45 ? R[3] : s > -0.35 ? R[2] : s > -0.8 ? R[1] : R[0];
  });
}

// ---- poses: ángulos (radianes desde «hacia abajo», positivo hacia donde mira) de cada brazo [hombro, codo]
//      y de cada pierna [cadera, rodilla]; cerca = el brazo que se ve delante, lejos = el de detrás
const P = (cerca, lejos, pc = [0, 0], pl = [0, 0], extra = {}) => ({ cerca, lejos, pc, pl, ...extra });
export const POSES = {
  quieto: () => P([0.12, 0.15], [-0.1, 0.1]),
  saluda: (t) => P([2.5, 0.5 + 0.35 * Math.sin(npaso(t) * 1.6)], [-0.1, 0.1]),
  senala: () => P([1.5, 0.0], [-0.15, 0.2]),
  celebra: (t) => P([2.75 + 0.12 * (npaso(t) % 2), 0.2], [-2.75 - 0.12 * (npaso(t) % 2), -0.2], [0, 0], [0, 0], { bote: npaso(t, 6) % 2 }),
  piensa: () => P([0.55, 2.45], [-0.05, 1.1], [0, 0], [0, 0], { cabeza: 1 }),
  lleva: () => P([0.95, 0.6], [0.75, 0.75]),
  encoge: () => P([0.55, -1.6], [-0.55, 1.6], [0, 0], [0, 0], { hombros: 2 }),
  habla: (t) => P([0.35 + 0.25 * Math.sin(npaso(t) * 0.9), 0.9 + 0.3 * Math.sin(npaso(t) * 1.3)], [-0.1, 0.2], [0, 0], [0, 0], { boca: true }),
  sorpresa: () => P([2.2, 1.6], [-2.2, -1.6], [0, 0], [0, 0], { atras: 1 }),
  anda: (t) => {
    const f = npaso(t) % 4, s = [0.42, 0, -0.42, 0][f];
    return P([-s * 0.9, 0.35], [s * 0.9, 0.35], [s, f === 1 ? 0.5 : 0.1], [-s, f === 3 ? 0.5 : 0.1], { bote: f % 2 === 1 ? 1 : 0 });
  },
  corre: (t) => {
    const f = npaso(t, 16) % 4, s = [0.8, 0.1, -0.8, 0.1][f];
    return P([-s, 1.4], [s, 1.4], [s, f === 1 ? 1.4 : 0.3], [-s, f === 3 ? 1.4 : 0.3], { bote: f % 2 === 1 ? 2 : 0, inclina: 1 });
  },
  sentado: () => P([0.7, 0.6], [0.5, 0.7], [1.57, -1.57], [1.45, -1.45], { sentado: true }),
};

// ---- seis personas de partida
export const GENTE = [
  { piel: "piel1", pelo: "pelo1", peinado: "corto", ropa: "azul", pantalon: "vaquero" },
  { piel: "piel2", pelo: "pelo3", peinado: "largo", ropa: "rosa", pantalon: "negro" },
  { piel: "piel3", pelo: "pelo3", peinado: "rizado", ropa: "naranja", pantalon: "gris" },
  { piel: "piel4", pelo: "pelo2", peinado: "coleta", ropa: "verde", pantalon: "vaquero" },
  { piel: "piel1", pelo: "pelo4", peinado: "calvo", ropa: "morado", pantalon: "negro", gafas: true },
  { piel: "piel2", pelo: "pelo1", peinado: "gorra", ropa: "rojo", pantalon: "vaquero", gorra: "cian" },
];

/**
 * Una persona. Ver la cabecera. o.pose: un nombre de POSES o un objeto como los de POSES. o.cara: normal, feliz, sorpresa,
 * triste, seria, habla (boca que se abre y cierra). o.mira: -1..1, hacia dónde miran los ojos. o.luz: { color, lado }
 * para el borde de luz (la ventana, el fuego, la pantalla).
 */
export function persona(p, x, y, o = {}) {
  const h = o.alto ?? 72, dir = o.dir ?? 1, t = o.t ?? 0;
  const pose = typeof o.pose === "object" ? o.pose : (POSES[o.pose ?? "quieto"] || POSES.quieto)(t);
  const piel = rampa(o.piel ?? "piel1"), pelo = rampa(o.pelo ?? "pelo1"), ropa = rampa(o.ropa ?? "azul");
  const pant = rampa(o.pantalon ?? "vaquero"), zap = rampa(o.zapatos ?? "negro"), chaq = o.chaqueta ? rampa(o.chaqueta) : null;
  const bote = pose.bote ?? 0, sent = !!pose.sentado;
  // medidas
  const cadY = -(sent ? 0.3 : 0.41) * h - bote, homY = cadY - 0.27 * h + (pose.hombros ?? 0), cabY = homY - 0.18 * h, rx = 0.15 * h, ry = 0.155 * h;
  const lw = Math.max(3, Math.round(0.095 * h)), aw = Math.max(3, Math.round(0.08 * h)), muslo = 0.215 * h, pierna = 0.205 * h;
  const brazo1 = 0.17 * h, brazo2 = 0.16 * h, inclina = (pose.inclina ?? 0) * 0.04 * h - (pose.atras ?? 0) * 0.02 * h;
  const out = {};
  const W2 = (lx, ly) => [x + lx * dir, y + ly];
  const dirA = (a) => [Math.sin(a), Math.cos(a)];
  const caja = [x - h * 0.6, y - h * 1.15 - 4, x + h * 0.6, y + 2];
  pieza(p, caja, (q) => {
    q.place(x, y, dir < 0);
    const brazoDe = (sx, [a1, a2], R, mano) => {
      const [d1x, d1y] = dirA(a1), [d2x, d2y] = dirA(a1 + a2);
      const sy = homY + aw * 0.5, ex = sx + d1x * brazo1, ey = sy + d1y * brazo1, hx = ex + d2x * brazo2, hy = ey + d2y * brazo2;
      tubo(q, sx, sy, ex, ey, aw, R);
      tubo(q, ex, ey, hx, hy, aw - (aw > 4 ? 1 : 0), R);
      bola(q, hx, hy, aw * 0.62, aw * 0.62, mano);
      return [hx, hy];
    };
    const piernaDe = (hx, [a1, a2], R) => {
      const [d1x, d1y] = dirA(a1), kx = hx + d1x * muslo, ky = cadY + d1y * muslo;
      const [d2x, d2y] = dirA(a1 + a2);
      let fx = kx + d2x * pierna, fy = ky + d2y * pierna;
      if (!sent) fy = Math.min(fy, 0);
      tubo(q, hx, cadY, kx, ky, lw, R);
      tubo(q, kx, ky, fx, fy, lw - 1, R);
      // el zapato, hacia delante
      q.rect(Math.round(fx - lw / 2), Math.round(fy - 2), lw + Math.ceil(lw * 0.45), 3, zap[1]);
      q.rect(Math.round(fx - lw / 2), Math.round(fy - 2), lw + Math.ceil(lw * 0.45), 1, zap[3]);
    };
    const pelo0 = o.peinado ?? "corto", cx = 0.02 * h + inclina, cy = cabY;
    // detrás de todo: el pelo largo y la coleta
    if (pelo0 === "largo") q.poly([[cx - rx * 1.05, cy - ry * 0.2], [cx + rx * 0.35, cy - ry * 0.3], [cx + rx * 0.2, homY + 0.12 * h], [cx - rx * 1.2, homY + 0.14 * h]], (px, py) => ((px + py) % 5 === 0 ? pelo[1] : px < cx - rx * 0.6 ? pelo[1] : pelo[2]));
    if (pelo0 === "coleta") tubo(q, cx - rx * 0.85, cy - ry * 0.2, cx - rx * 1.2, cy + ry * 0.95, Math.max(3, rx * 0.5), pelo);
    // el brazo de detrás (más oscuro)
    const manoOtra = brazoDe(-0.12 * h + inclina, pose.lejos, [ropa[0], ropa[0], ropa[1], ropa[2], ropa[2]], [piel[0], piel[1], piel[1], piel[2], piel[3]]);
    // piernas
    piernaDe(-0.05 * h, pose.pl, [pant[0], pant[0], pant[1], pant[2], pant[3]]);
    piernaDe(0.05 * h, pose.pc, pant);
    // el tronco: un trapecio redondeado con volumen de cilindro
    const tw = 0.15 * h, bw = 0.125 * h, top = homY, bot = cadY + 2;
    q.shade(-tw - 2 + inclina, top - 1, tw + 2 + inclina, bot, (px, py, oo) => {
      const v = (py - top) / (bot - top), half = tw + (bw - tw) * v, cxx = inclina * (1 - v);
      const r = 0.05 * h, inTop = py >= top || false;
      if (!inTop) return;
      const dx = px - cxx;
      if (Math.abs(dx) > half) return;
      if (v < 0.12 && Math.abs(dx) > half - r * (1 - v / 0.12)) return; // hombros redondos
      const n = dx / half, lam = -0.5 * n + 0.62 * Math.sqrt(1 - n * n) + (v < 0.2 ? 0.15 : 0);
      let R = ropa;
      if (chaq && Math.abs(dx) > half * 0.42) R = chaq;
      oo.c = lam > 0.7 ? R[3] : lam > 0.25 ? R[2] : R[1];
      if (py >= bot - 1) oo.c = R[0];
      if (chaq && Math.abs(Math.abs(dx) - half * 0.42) < 0.6) oo.c = R[0];
    });
    if (o.corbata) { q.rect(Math.round(inclina + 0.02 * h), Math.round(top + 1), 2, Math.round((bot - top) * 0.6), hex(o.corbata)); }
    // el cuello
    tubo(q, cx - 0.01 * h, top + 1, cx - 0.01 * h, top - 0.05 * h, Math.max(3, 0.07 * h), piel);
    // la cabeza
    if (pelo0 === "rizado") for (let k = 0; k < 9; k++) { const a = Math.PI * (0.85 + k * 0.17); bola(q, cx + Math.cos(a) * rx * 0.95, cy + Math.sin(a) * ry * 0.85, rx * 0.42, ry * 0.42, pelo); }
    bola(q, cx, cy, rx, ry, piel);
    // la oreja
    q.rect(Math.round(cx - rx * 0.45), Math.round(cy), 2, Math.max(2, Math.round(ry * 0.3)), piel[1]);
    // el pelo por encima
    const pelo1 = (px, py) => {
      const dx = (px - cx) / rx, dy = (py - cy) / ry;
      // el casco de arriba (con un flequillo que baja un poco por delante) y la parte de atrás, detrás de la oreja
      const flequillo = dx > -0.1 && dx < 0.75 && (Math.floor(px) % 3 === 0) ? 0.12 : 0;
      return dy < -0.42 + flequillo - (dx > 0.55 ? (dx - 0.55) * 0.8 : 0) || (dx < -0.5 && dy < 0.3 + (pelo0 === "largo" ? 0.5 : 0));
    };
    if (pelo0 !== "calvo" && pelo0 !== "gorra") {
      q.shade(cx - rx - 1, cy - ry - 2, cx + rx + 1, cy + ry, (px, py, oo) => {
        const dx = (px - cx) / (rx + 0.6), dy = (py - cy) / (ry + 0.9);
        if (dx * dx + dy * dy > 1 || !pelo1(px, py)) return;
        const a = Math.atan2(dy, dx), d = Math.sqrt(dx * dx + dy * dy);
        oo.c = d > 0.86 && Math.sin(a) > -0.2 ? pelo[1] : (Math.round(px) * 2 + Math.round(py)) % 7 === 0 ? pelo[3] : dy < -0.7 && dx < 0.1 ? pelo[3] : pelo[2];
      });
      if (pelo0 === "mono") bola(q, cx - rx * 0.55, cy - ry * 1.05, rx * 0.45, ry * 0.4, pelo);
    } else if (pelo0 === "calvo") {
      q.rect(Math.round(cx - rx * 0.95), Math.round(cy - ry * 0.1), Math.max(2, Math.round(rx * 0.35)), Math.round(ry * 0.45), pelo[2]);
    } else {
      const g = rampa(o.gorra ?? "rojo");
      q.shade(cx - rx - 1, cy - ry - 2, cx + rx + 1, cy, (px, py, oo) => {
        const dx = (px - cx) / (rx + 0.8), dy = (py - cy) / (ry + 1);
        if (dx * dx + dy * dy > 1 || dy > -0.25) return;
        oo.c = dy > -0.38 ? g[1] : dx < -0.1 && dy < -0.7 ? g[3] : g[2];
      });
      q.rect(Math.round(cx + rx * 0.2), Math.round(cy - ry * 0.35), Math.round(rx * 1.05), 2, g[1]);
    }
    // la cara: ojos de 1 x 2, boca de 2 o 3 píxeles
    const cara = o.cara ?? (pose.boca ? "habla" : "normal"), mira = Math.round((o.mira ?? 0.3) * Math.max(1, rx * 0.12));
    const ey = Math.round(cy - ry * 0.02), e1 = Math.round(cx + rx * 0.12) + mira, e2 = Math.round(cx + rx * 0.62) + mira;
    const parp = (npaso(t + (o.semilla ?? 0) * 0.37) % 37) === 0, alto2 = h >= 50 && !parp;
    // con piel oscura, los ojos llevan su blanco al lado (el ojo negro solo no contrasta) y la boca va clara
    const oscura = luma(piel[2]) < 0.36, BOCA_ = oscura ? mix(piel[4], RUBOR, 0.35) : BOCA;
    for (const ex of [e1, e2]) {
      if (cara === "sorpresa") { q.rect(ex, ey - 1, 1, 3, OJO); if (oscura) q.rect(ex - 1, ey - 1, 1, 3, BLANCO); continue; }
      if (oscura && !parp) q.rect(ex - 1, ey, 1, alto2 ? 2 : 1, hex("#f4f0e6"));
      q.rect(ex, ey, 1, alto2 ? 2 : 1, OJO);
      if (h >= 110 && !parp) q.px(ex, ey, BLANCO);
    }
    if (o.gafas) for (const ex of [e1, e2]) { q.rect(ex - 1, ey - 1, 3, 1, TINTA); q.rect(ex - 1, ey + 2, 3, 1, TINTA); q.rect(ex - 2, ey, 1, 2, TINTA); q.rect(ex + 2, ey, 1, 2, TINTA); }
    if (o.gafas) q.rect(e1 + 2, ey, e2 - e1 - 3, 1, TINTA);
    const my = Math.round(cy + ry * 0.48), mx = Math.round(cx + rx * 0.32);
    if (cara === "feliz") { q.px(mx - 1, my - 1, BOCA_); q.rect(mx, my, 3, 1, BOCA_); q.px(mx + 3, my - 1, BOCA_); if (h >= 50) q.px(e2 + 1, ey + 3, RUBOR); }
    else if (cara === "sorpresa") q.rect(mx + 1, my - 1, 2, 2, BOCA_);
    else if (cara === "triste") { q.px(mx - 1, my, BOCA_); q.rect(mx, my - 1, 3, 1, BOCA_); q.px(mx + 3, my, BOCA_); q.px(e1 - 1, ey - 2, OJO); q.px(e2 + 1, ey - 2, OJO); }
    else if (cara === "seria") { q.rect(mx, my, 3, 1, BOCA_); q.rect(e1 - 1, ey - 2, 2, 1, OJO); q.rect(e2, ey - 2, 2, 1, OJO); }
    else if (cara === "habla") { if (npaso(t) % 2) q.rect(mx, my - 1, 3, 2, BOCA_); else q.rect(mx, my, 3, 1, BOCA_); }
    else q.rect(mx, my, 2, 1, BOCA_);
    // el brazo de delante
    const mano = brazoDe(0.12 * h + inclina, pose.cerca, ropa, piel);
    out.mano = W2(mano[0], mano[1]); out.otra = W2(manoOtra[0], manoOtra[1]);
    out.cabeza = W2(cx, cy - ry); out.boca = W2(mx, my); out.centro = W2(0, (homY + cadY) / 2);
  }, { luz: o.luz, contorno: o.contorno });
  return out;
}

/**
 * Un retrato (de los hombros arriba) dentro de un marco, como los de una caja de diálogo: la misma persona, grande.
 * (x, y): arriba a la izquierda del marco; lado: su tamaño en píxeles.
 */
export function retrato(p, x, y, lado, o = {}) {
  const fondo = rampa(o.fondo ?? "morado");
  p.place(0, 0);
  p.rect(x - 1, y - 1, lado + 2, lado + 2, TINTA);
  p.rect(x, y, lado, lado, fondo[1]);
  for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) if ((i + j) % 4 === 0 && j > lado * 0.5) p.px(x + i, y + j, fondo[0]);
  // la persona, recortada al marco
  const f = p.frame, ox = f.ox, oy = f.oy;
  const h = lado * 2.2;
  const clipX0 = x, clipY0 = y, clipX1 = x + lado, clipY1 = y + lado;
  const put = p.put.bind(p), blendPx = p.blendPx.bind(p), add = p.add.bind(p);
  p.put = (sx, sy, c, a) => { if (sx >= clipX0 && sx < clipX1 && sy >= clipY0 && sy < clipY1) put(sx, sy, c, a); };
  p.blendPx = (sx, sy, c, a) => { if (sx >= clipX0 && sx < clipX1 && sy >= clipY0 && sy < clipY1) blendPx(sx, sy, c, a); };
  p.add = (sx, sy, c, k) => { if (sx >= clipX0 && sx < clipX1 && sy >= clipY0 && sy < clipY1) add(sx, sy, c, k); };
  try { persona(p, x + lado * 0.42, y + lado * 0.5 + h * 0.86, { ...o, alto: h, pose: o.pose ?? "quieto" }); }
  finally { delete p.put; delete p.blendPx; delete p.add; }
  p.place(0, 0);
  // marco claro de 1 px por dentro
  const cl = hex(o.marco ?? "#e4dcf0");
  p.rect(x, y, lado, 1, cl); p.rect(x, y, 1, lado, cl);
  p.rect(x, y + lado - 1, lado, 1, fondo[0]); p.rect(x + lado - 1, y, 1, lado, fondo[0]);
  return [x, y, x + lado, y + lado];
}

/** La sombra de algo en el suelo: una elipse tramada oscura. */
export function sombra(p, x, y, rx, k = 0.6) {
  p.place(0, 0);
  p.ellipse(x, y, rx, Math.max(1, rx * 0.25), TINTA, (d) => k * (1 - d * 0.4));
}
