// personas.js: la persona del look cosmos. Hecha solo con formas base y el material (cuerpo()): cabeza redonda, torso
// de cápsula ancha, brazos y piernas de cápsula, manos redondas, ojos de punto y una sonrisa de arco. Sin contorno, con
// el lado de noche a la izquierda como todo lo demás. Es genérica: una persona cualquiera, no un personaje.
//
//   persona(g, x, y, al, t, o)   (x, y): los pies; al: la altura en px (420-700 para que llene).
//     o: { pose: 'quieto' | 'anda' | 'saluda' | 'senala' | 'celebra' | 'piensa' | 'sentado' | 'sujeta',
//          piel: 0-3 (LOOK.pieles), ropa, pantalon, pelo (color), peinado: 'corto' | 'largo' | 'mono' | 'calvo',
//          mira: 1 (derecha) | -1 (izquierda), animo: 'feliz' | 'neutro' | 'sorpresa' | 'triste', fase }
//   Devuelve dónde quedan las manos ({ izq: [x, y], der: [x, y] }) para ponerle algo en la mano.
import { LOOK, P, tono, mezcla, rgba } from './base.js';
import { cuerpo, sombraSuelo } from './luz.js';

const POSES = {
  //            brazo izq [hombro, codo]      brazo der          (ángulos en grados desde abajo; + hacia fuera)
  quieto:   { izq: [10, 4], der: [10, 4] },
  anda:     { izq: [10, 4], der: [10, 4], anda: true },
  saluda:   { izq: [10, 4], der: [150, 30], saluda: true },
  senala:   { izq: [10, 4], der: [95, 0] },
  celebra:  { izq: [155, 10], der: [155, 10], salta: true },
  piensa:   { izq: [20, 130], der: [10, 4] },
  sentado:  { izq: [25, 60], der: [25, 60], sentado: true },
  sujeta:   { izq: [30, 75], der: [30, 75] },
};
export const POSES_PERSONA = Object.keys(POSES);

export function persona(g, x, y, al, t = 0, o = {}) {
  const pose = POSES[o.pose || 'quieto'] || POSES.quieto, mira = o.mira ?? 1, fase = o.fase || 0;
  const piel = LOOK.pieles[(o.piel ?? 1) % LOOK.pieles.length], ropa = o.ropa || LOOK.azul, pan = o.pantalon || '#3b2d8f';
  const pelo = o.pelo || '#2a1a4a', u = al / 100;
  const paso = pose.anda ? Math.sin(t * 7 + fase) : 0;
  const bote = pose.salta ? -Math.abs(Math.sin(t * 5 + fase)) * 6 * u : pose.anda ? -Math.abs(paso) * 1.5 * u : Math.sin(t * 2 + fase) * 0.6 * u;
  const yC = y + bote, cad = yC - (pose.sentado ? 30 : 44) * u, hom = yC - 74 * u, cab = yC - 87 * u, rC = 12 * u;
  const solido = (camino, color, tam) => cuerpo(g, camino, color, { tam, noche: 0.5, luz: 0.12, brillo: 0 });
  sombraSuelo(g, x, y + 2, 40 * u, 0.5);
  // piernas
  for (const lado of [-1, 1]) {
    const hx = x + lado * 6 * u;
    let px = hx + lado * 2 * u + paso * lado * 10 * u, py = y + bote * 0.2;
    if (pose.sentado) { px = hx + mira * 26 * u; py = cad; }
    solido(P.capsula(hx, cad, px, pose.sentado ? cad : py - 4 * u, 10 * u), lado < 0 ? tono(pan, -0.12) : pan, 30 * u);
    if (pose.sentado) solido(P.capsula(px, cad, px, y - 4 * u, 10 * u), pan, 30 * u);
    const fx = pose.sentado ? px : px;
    solido(P.elipse(fx + mira * 3 * u, y - 3 * u, 8 * u, 4.5 * u), '#2a1f5a', 16 * u);
  }
  // brazo de detrás
  const manos = {};
  const brazo = (lado, delante) => {
    const [a1, a2] = pose[lado === -1 ? 'izq' : 'der'];
    let ang1 = a1, ang2 = a2;
    if (pose.anda) { ang1 = 10 + lado * paso * 25; ang2 = 15; }
    if (pose.saluda && lado === 1) ang2 = 30 + 25 * Math.sin(t * 9 + fase);
    const s = lado * mira, hx = x + s * 15 * u, hy = hom + 3 * u;
    const r1 = (ang1 * Math.PI) / 180, r2 = ((ang1 + ang2) * Math.PI) / 180;
    const cx = hx + s * Math.sin(r1) * 18 * u, cy = hy + Math.cos(r1) * 18 * u;
    const mx = cx + s * Math.sin(r2) * 17 * u, my = cy + Math.cos(r2) * 17 * u;
    const col = delante ? ropa : tono(ropa, -0.15);
    solido(P.capsula(hx, hy, cx, cy, 9 * u), col, 25 * u);
    solido(P.capsula(cx, cy, mx, my, 8 * u), col, 25 * u);
    solido(P.circulo(mx, my, 5 * u), piel, 12 * u);
    manos[lado === -1 ? 'izq' : 'der'] = [mx, my];
  };
  brazo(-1, false);
  // torso
  const torso = P.blando([[x - 15 * u, hom - 2 * u], [x + 15 * u, hom - 2 * u], [x + 13 * u, cad + 3 * u], [x - 13 * u, cad + 3 * u]], 9 * u);
  cuerpo(g, torso, ropa, { tam: 34 * u, noche: 0.55, luz: 0.14, caja: [x - 15 * u, hom, 30 * u, cad - hom] });
  // cuello y cabeza
  solido(P.capsula(x, hom - 2 * u, x, cab + 6 * u, 8 * u), tono(piel, -0.12), 12 * u);
  const cabeza = P.circulo(x, cab, rC);
  if (o.peinado === 'largo') solido(P.rect(x - rC * 1.1 - mira * 2 * u, cab - rC * 0.6, rC * 2.2, rC * 2.1, rC), pelo, 30 * u);
  cuerpo(g, cabeza, piel, { tam: rC * 2, noche: 0.45, luz: 0.12, caja: [x - rC, cab - rC, rC * 2, rC * 2] });
  // pelo
  const pz = o.peinado || 'corto';
  if (pz !== 'calvo') {
    g.save(); g.clip(P.circulo(x, cab, rC * 1.08));
    g.fillStyle = pelo; g.fill(P.elipse(x - mira * 2 * u, cab - rC * 0.75, rC * 1.2, rC * 0.62, -mira * 0.15));
    g.restore();
    if (pz === 'mono') cuerpo(g, P.circulo(x - mira * 3 * u, cab - rC * 1.15, rC * 0.5), pelo, { tam: rC, noche: 0.4, brillo: 0 });
  }
  // cara: ojos de punto que miran hacia donde va, mofletes y boca
  const ex = x + mira * 3.5 * u, ey = cab + 1 * u, animo = o.animo || 'feliz';
  const parpa = ((t * 0.4 + fase * 0.37) % 1) > 0.95 ? 0.25 : 1;
  g.fillStyle = '#1a1240';
  for (const d of [-4.5, 4.5]) g.fill(P.elipse(ex + d * u, ey, 1.6 * u, 2.1 * u * parpa));
  g.fillStyle = rgba(LOOK.rosa, 0.3); g.fill(P.elipse(ex + 7 * u * mira, ey + 4 * u, 2.6 * u, 1.5 * u));
  g.strokeStyle = '#1a1240'; g.lineWidth = 1.4 * u; g.lineCap = 'round'; g.beginPath();
  if (animo === 'feliz') g.arc(ex, ey + 3 * u, 3.4 * u, 0.2 * Math.PI, 0.8 * Math.PI);
  else if (animo === 'triste') g.arc(ex, ey + 8 * u, 3 * u, 1.2 * Math.PI, 1.8 * Math.PI);
  else if (animo === 'sorpresa') { g.fillStyle = '#1a1240'; g.fill(P.elipse(ex, ey + 6 * u, 1.8 * u, 2.4 * u)); }
  else { g.moveTo(ex - 2.5 * u, ey + 6 * u); g.lineTo(ex + 2.5 * u, ey + 6 * u); }
  g.stroke();
  brazo(1, true);
  return manos;
}
