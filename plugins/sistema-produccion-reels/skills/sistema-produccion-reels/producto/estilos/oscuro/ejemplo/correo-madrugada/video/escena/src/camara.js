// camara.js: cómo se mira cada dibujo (el encuadre 9:16 que se saca del dibujo de 1024 × 1536 y cómo se mueve) y el
// goteo gris que cuelga del borde de arriba en muchos planos.
//
// Un encuadre es [cx, cy, zoom]: el centro, en píxeles del dibujo, y cuánto se acerca. zoom 1 enseña el dibujo entero de
// alto (864 × 1536 del dibujo); zoom 2, la mitad. El encuadre nunca se sale del dibujo.
// Los movimientos (cada plano lleva uno; todos frenan al final para que el corte llegue con la imagen quieta):
//   acerca([x, y], 1, 1.3)            empuja hacia ese punto (lo normal)
//   aleja([x, y], 1.6, 1.15)          se abre desde cerca
//   paneo([x1, y1], [x2, y2], 1.4)    barre de un punto a otro a un mismo zoom
//   golpe([x, y], 1.05, 1.5)          un acercamiento brusco al empezar (un susto), y luego casi quieto
//   va([x, y, z], [x, y, z])          de un encuadre a otro, como quieras
// Cualquiera acepta { temblor } (píxeles de pantalla: la cámara tiembla, para el miedo) y { curva: 'lineal' }.

export const DW = 1024, DH = 1536, W = 1080, H = 1920;

// arranca deprisa y frena hasta casi pararse: el corte llega con la imagen quieta (revisar.mjs lo mira)
const frena = (u) => 0.05 * u + 0.95 * (1 - Math.pow(1 - u, 3));
const golpeCurva = (u) => (u < 0.18 ? 0.86 * (1 - Math.pow(1 - u / 0.18, 3)) : 0.86 + 0.14 * frena((u - 0.18) / 0.82));
export const va = (desde, hasta, o = {}) => ({ desde, hasta, ...o });
export const acerca = (p, z0 = 1, z1 = 1.3, o = {}) => va([p[0], p[1], z0], [p[0], p[1], z1], o);
export const aleja = (p, z0 = 1.6, z1 = 1.15, o = {}) => va([p[0], p[1], z0], [p[0], p[1], z1], o);
export const paneo = (a, b, z = 1.4, o = {}) => va([a[0], a[1], z], [b[0], b[1], z], o);
export const golpe = (p, z0 = 1.05, z1 = 1.5, o = {}) => va([p[0], p[1], z0], [p[0], p[1], z1], { curva: "golpe", ...o });

// el encuadre de un plano en su momento u (0..1): { k, x0, y0 } (la escala del dibujo a la pantalla y la esquina)
export function encuadre(cam, u, t = 0) {
  cam = cam || acerca([DW / 2, DH / 2], 1, 1.12);
  const c = cam.curva === "lineal" ? u : cam.curva === "golpe" ? golpeCurva(u) : frena(u);
  const [ax, ay, az] = cam.desde, [bx, by, bz] = cam.hasta;
  const z = az * Math.pow(bz / az, c);              // el zoom se mezcla en escala de veces: se nota igual al principio y al final
  let cx = ax + (bx - ax) * c, cy = ay + (by - ay) * c;
  const vh = DH / z, vw = vh * W / H;
  cx = Math.min(Math.max(cx, vw / 2), DW - vw / 2);
  cy = Math.min(Math.max(cy, vh / 2), DH - vh / 2);
  const k = H / vh;
  let x0 = cx - vw / 2, y0 = cy - vh / 2;
  if (cam.temblor) {
    const a = cam.temblor / k;
    x0 += a * (Math.sin(t * 37.1) + 0.5 * Math.sin(t * 91.7)); y0 += a * (Math.sin(t * 29.3 + 1) + 0.5 * Math.sin(t * 77.9));
  }
  return { k, x0, y0 };
}

// un número fijo a partir de un texto (el nombre del plano), para que el goteo de cada plano sea siempre el mismo
export function semilla(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function azar(s) { let a = semilla(s) || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 100000) / 100000; }; }

// El goteo: una banda de pringue gris por el borde de arriba con 2 a 4 gotas que cuelgan (y bajan un poco con u),
// contorno negro y un brillo en cada gota. En coordenadas de pantalla (1080 × 1920): no se mueve con la cámara.
export function goteo(sem, u = 0) {
  const r = azar("goteo" + sem), R = (a, b) => a + (b - a) * r();
  const base = R(0.008, 0.024) * H, ph = [R(0, 6.28), R(0, 6.28)];
  const formas = [], brillos = [];
  let d = "M-10,-10";
  for (let x = -10; x <= W + 10; x += 12) d += ` L${x},${(base + 0.006 * H * (Math.sin(x / W * 9 + ph[0]) + 0.6 * Math.sin(x / W * 23 + ph[1]))).toFixed(1)}`;
  formas.push(d + ` L${W + 10},-10 Z`);
  const tocones = 2 + Math.floor(r() * 3);
  for (let i = 0; i < tocones; i++) {          // bultos cortos a lo largo de la banda
    const x = R(0, W), rr = R(0.018, 0.03) * W, ln = Math.max(base + R(0.012, 0.03) * H, 2.2 * rr);
    formas.push(`M${(x - rr).toFixed(1)},0 L${(x - rr).toFixed(1)},${(ln - rr).toFixed(1)} A${rr.toFixed(1)},${rr.toFixed(1)} 0 0,0 ${(x + rr).toFixed(1)},${(ln - rr).toFixed(1)} L${(x + rr).toFixed(1)},0 Z`);
  }
  const n = 2 + Math.floor(r() * 3);
  for (let k = 0; k < n; k++) {
    const x = (k + R(0.15, 0.85)) / n * W, dw = R(0.04, 0.07) * W;
    const ln = R(0.045, 0.15) * H * (1 + 0.22 * u * R(0.4, 1)), cuello = R(0.1, 0.3), wob = R(0, 6.28);
    const izq = [], der = [];
    for (let i = 0; i <= 20; i++) {
      const y = ln * i / 20, hw = dw / 2 * (1 - cuello * Math.sin(Math.PI * y / ln) + 0.08 * Math.sin(y / ln * 7 + wob)), dx = 0.012 * W * Math.sin(y / ln * 3 + wob);
      izq.push([x + dx - hw, y]); der.push([x + dx + hw, y]);
    }
    const bx = x + 0.012 * W * Math.sin(3 + wob), br = dw * R(0.55, 0.68);
    formas.push("M" + izq.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L") + " L" + der.reverse().map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L") + " Z");
    formas.push(`M${(bx - br).toFixed(1)},${(ln - 0.4 * br).toFixed(1)} a${br.toFixed(1)},${br.toFixed(1)} 0 1,0 ${(2 * br).toFixed(1)},0 a${br.toFixed(1)},${br.toFixed(1)} 0 1,0 ${(-2 * br).toFixed(1)},0 Z`);
    brillos.push(`M${(x - dw * 0.2).toFixed(1)},${(ln * 0.22).toFixed(1)} L${(x - dw * 0.18).toFixed(1)},${(ln * 0.66).toFixed(1)}`);
  }
  const gris = Math.round(R(78, 104)), todo = formas.map((d) => `<path d="${d}"/>`).join("");
  return `<g fill="#0c0c0c" stroke="#0c0c0c" stroke-width="12" stroke-linejoin="round">${todo}</g>` +
    `<g fill="rgb(${gris},${gris},${gris})">${todo}</g>` +
    `<path d="${brillos.join(" ")}" stroke="rgb(${gris + 55},${gris + 55},${gris + 55})" stroke-width="7" stroke-linecap="round" fill="none"/>`;
}
