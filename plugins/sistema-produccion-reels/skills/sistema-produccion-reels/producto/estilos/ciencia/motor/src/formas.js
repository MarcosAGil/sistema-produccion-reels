// formas.js: lo más básico del kit. Elementos SVG, grupos, colocar algo en un sitio y los caminos de las formas base
// (círculo, elipse, rectángulo redondeado, polígono, curva suave, gota, estrella, corazón). Con estos caminos y el
// relleno de materiales.js se construye cualquier cosa nueva con el look.
//
// Las unidades son píxeles de 1080 × 1920 con zoom 1; la y crece hacia abajo.

export const W = 1080, H = 1920;

let UID = 0;
/** Lo llama main.js antes de cada fotograma: los id de degradados y máscaras vuelven a empezar. */
export const reinicia = () => { UID = 0; };
/** Un id nuevo para un degradado, una máscara o un recorte: uid('m') da m0, m1... */
export const uid = (p) => (p || 'i') + (UID++);
/** Un número con dos decimales como mucho, para escribir caminos. */
export const f2 = (v) => (Math.round(v * 100) / 100).toString();
export const limita = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;

const attrs = (a) => Object.entries(a).filter(([, v]) => v !== undefined && v !== null && v !== false)
  .map(([k, v]) => `${k}="${typeof v === 'number' ? f2(v) : v}"`).join(' ');
/** Un elemento SVG: el('circle', { cx, cy, r, fill }). */
export const el = (tag, a, inner) => inner === undefined ? `<${tag} ${attrs(a || {})}/>` : `<${tag} ${attrs(a || {})}>${inner}</${tag}>`;
const items = (x) => (typeof x === 'function' ? x() : x || []);
/** Junta una lista (o una función que la da) de trozos de SVG, quitando los vacíos. */
export const plano = (x) => [items(x)].flat(Infinity).filter((v) => v !== undefined && v !== null && v !== false && v !== '').join('');
/** Un grupo: g([...], { opacity: 0.5 }). */
export const g = (inner, a) => el('g', a || {}, plano(inner));
export const tf = (x, y, s = 1, r = 0) => `translate(${f2(x)} ${f2(y)})` + (r ? ` rotate(${f2(r)})` : '') + (s !== 1 ? ` scale(${f2(s)})` : '');
/** Dibuja inner en (x, y), a escala s y girado r grados: lo de dentro se dibuja alrededor de (0, 0). */
export const en = (x, y, s, r, inner) => g(inner, { transform: tf(x, y, s, r) });

// ------------------------------------------------------------------ caminos (en el sentido de las agujas, para que se sumen)
export const P = {
  circulo: (cx, cy, r) => `M${f2(cx - r)} ${f2(cy)}a${f2(r)} ${f2(r)} 0 1 1 ${f2(2 * r)} 0a${f2(r)} ${f2(r)} 0 1 1 ${f2(-2 * r)} 0Z`,
  elipse: (cx, cy, rx, ry) => `M${f2(cx - rx)} ${f2(cy)}a${f2(rx)} ${f2(ry)} 0 1 1 ${f2(2 * rx)} 0a${f2(rx)} ${f2(ry)} 0 1 1 ${f2(-2 * rx)} 0Z`,
  /** Rectángulo de esquina (x, y), ancho w, alto h y esquinas de radio r. */
  rrect: (x, y, w, h, r = 0) => {
    r = Math.min(r, w / 2, h / 2);
    return `M${f2(x + r)} ${f2(y)}H${f2(x + w - r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + w)} ${f2(y + r)}V${f2(y + h - r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + w - r)} ${f2(y + h)}H${f2(x + r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x)} ${f2(y + h - r)}V${f2(y + r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + r)} ${f2(y)}Z`;
  },
  poli: (p) => 'M' + p.map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z',
  /** Una curva suave cerrada (o abierta) que pasa por esos puntos. k < 1 la tensa, k > 1 la afloja. */
  curva: (p, cerrada = true, k = 1) => {
    const n = p.length, get = (i) => cerrada ? p[(i + n) % n] : p[limita(i, 0, n - 1)];
    let d = `M${f2(p[0][0])} ${f2(p[0][1])}`;
    for (let i = 0; i < (cerrada ? n : n - 1); i++) {
      const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k], c2 = [p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k];
      d += `C${f2(c1[0])} ${f2(c1[1])} ${f2(c2[0])} ${f2(c2[1])} ${f2(p2[0])} ${f2(p2[1])}`;
    }
    return d + (cerrada ? 'Z' : '');
  },
  /** Una gota con la punta arriba; la parte redonda centrada en (cx, cy) con radio r. */
  gota: (cx, cy, r, punta = 1.75) => {
    const ty = cy - r * punta, a = Math.asin(1 / punta), sx = r * Math.cos(a), sy = cy - r * Math.sin(a);
    return `M${f2(cx)} ${f2(ty)}C${f2(cx + r * 0.25)} ${f2(ty + r * 0.45)} ${f2(cx + sx)} ${f2(sy - r * 0.15)} ${f2(cx + sx)} ${f2(sy)}`
      + `A${f2(r)} ${f2(r)} 0 1 1 ${f2(cx - sx)} ${f2(sy)}C${f2(cx - sx)} ${f2(sy - r * 0.15)} ${f2(cx - r * 0.25)} ${f2(ty + r * 0.45)} ${f2(cx)} ${f2(ty)}Z`;
  },
  /** Una estrella de n puntas, radio exterior r y radio interior r * k. */
  estrella: (cx, cy, r, n = 5, k = 0.48, giro = -90) => {
    const p = [];
    for (let i = 0; i < 2 * n; i++) { const a = (giro + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r * k : r; p.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    return P.poli(p);
  },
  /** Un corazón centrado en (cx, cy), de ancho unos 2r. */
  corazon: (cx, cy, r) => `M${f2(cx)} ${f2(cy + r * 0.95)}C${f2(cx - r * 1.5)} ${f2(cy + r * 0.1)} ${f2(cx - r * 1.15)} ${f2(cy - r * 1.05)} ${f2(cx)} ${f2(cy - r * 0.45)}`
    + `C${f2(cx + r * 1.15)} ${f2(cy - r * 1.05)} ${f2(cx + r * 1.5)} ${f2(cy + r * 0.1)} ${f2(cx)} ${f2(cy + r * 0.95)}Z`,
  /** Un trapecio: arriba ancho wa, abajo ancho wb, centrado en cx, de y0 (arriba) a y1 (abajo). */
  trapecio: (cx, y0, y1, wa, wb) => P.poli([[cx - wa / 2, y0], [cx + wa / 2, y0], [cx + wb / 2, y1], [cx - wb / 2, y1]]),
};
