// senales.js: lo que señala, une y compara, hecho de piel calada como todo lo demás. Una flecha es una banda con
// agujeros redondos y una punta maciza que se va recortando a lo largo de su camino; un camino son puntadas en rombo
// que salen una a una; unas barras son columnas caladas que suben desde una tira de suelo.
import { LOOK, P, limita, lerp, puntosCurva } from './base.js';
import { enCapa, silueta, agujero, corte, remache, tinte, calar } from './materiales.js';
import { rotulo } from './texto.js';

/** Una flecha de a a b (puntos [x, y]), combada (curva: px hacia un lado; 0 recta). o: { u (0 a 1: cuánto se ha
 *  recortado, la punta va delante), grosor (px; 34), tinte (la punta teñida; true o un color), agujeros (true) } */
export function flecha(g, a, b, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0) return;
  return enCapa(g, (g) => {
    const gr = o.grosor ?? 34, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const c = [(a[0] + b[0]) / 2 - (dy / L) * (o.curva ?? 0), (a[1] + b[1]) / 2 + (dx / L) * (o.curva ?? 0)];
    const pts = puntosCurva(a, c, b, 30, u), fin = pts[pts.length - 1], pre = pts[Math.max(0, pts.length - 3)];
    const ang = Math.atan2(fin[1] - pre[1], fin[0] - pre[0]), cab = gr * 2.1;
    // el cuerpo, que acaba donde empieza la punta
    const cuerpo = pts.filter((p) => Math.hypot(p[0] - fin[0], p[1] - fin[1]) > cab * 0.7);
    if (cuerpo.length > 1) {
      const banda = P.banda(cuerpo, gr * 0.75, gr);
      silueta(g, banda);
      if (o.agujeros !== false) for (let i = 2; i < cuerpo.length - 1; i += 3) agujero(g, P.circulo(cuerpo[i][0], cuerpo[i][1], gr * 0.2));
      remache(g, cuerpo[0][0], cuerpo[0][1], gr * 0.28);
    }
    g.save(); g.translate(fin[0], fin[1]); g.rotate(ang);
    const punta = P.poligono([[0, 0], [-cab, -cab * 0.62], [-cab * 0.72, 0], [-cab, cab * 0.62]]);
    if (o.tinte) { silueta(g, punta); tinte(g, P.poligono([[-cab * 0.22, 0], [-cab * 0.82, -cab * 0.36], [-cab * 0.68, 0], [-cab * 0.82, cab * 0.36]]), typeof o.tinte === 'string' ? o.tinte : LOOK.acento, { caja: [-cab, -cab * 0.6, cab, cab * 1.2] }); }
    else { silueta(g, punta); agujero(g, P.rombo(-cab * 0.55, 0, cab * 0.14, cab * 0.14)); }
    g.restore();
  });
}

/** Un camino de puntadas en rombo por una lista de puntos (una ruta, un recorrido, un proceso). o: { u (0 a 1: cuánto
 *  ha salido), paso (px entre puntadas; 46), tam (px; 14), tinte (la última, teñida) } */
export function camino(g, pts, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0 || pts.length < 2) return;
  return enCapa(g, (g) => {
    const paso = o.paso ?? 46, tam = o.tam ?? 14, seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    const n = Math.floor((total * u) / paso);
    for (let k = 0; k <= n; k++) {
      let d = k * paso, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const f = limita(d / (seg[i] || 1)), x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
      const ang = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
      g.save(); g.translate(x, y); g.rotate(ang);
      const r = P.rombo(0, 0, tam * 1.3, tam * 0.75);
      if (k === n && o.tinte) tinte(g, r, typeof o.tinte === 'string' ? o.tinte : LOOK.acento, { caja: [-tam, -tam, 2 * tam, 2 * tam], filo: 2 }); else silueta(g, r);
      g.restore();
    }
  });
}

/** Unas barras que comparan: columnas caladas sobre una tira de suelo, con su nombre debajo. (x, y) es la esquina
 *  de abajo a la izquierda; w y h, lo que ocupan. o: { p (0 a 1: lo que han subido; cada una un poco después),
 *  marca (el índice teñido), nombres (textos debajo, 44 px como poco), patron ('cuadros') } */
export function barras(g, x, y, w, h, valores, o = {}) {
  enCapa(g, (g) => {
    const n = valores.length, max = Math.max(...valores, 1e-6), hueco = w / n, bw = hueco * 0.62, p = o.p ?? 1;
    silueta(g, P.rect(x - 20, y, w + 40, 26, 6));
    calar(g, P.rect(x - 20, y, w + 40, 26, 6), 'rombos', [x - 20, y, w + 40, 26], { paso: 22, margen: 5 });
    valores.forEach((v, i) => {
      const k = limita(p * (1 + n * 0.25) - i * 0.25), bh = (h * v / max) * k, bx = x + i * hueco + (hueco - bw) / 2;
      if (bh < 4) return;
      const col = P.rect(bx, y - bh, bw, bh + 4, 6);
      silueta(g, col);
      if (o.marca === i) tinte(g, P.rect(bx + 14, y - bh + 14, bw - 28, bh - 24, 4), typeof o.tinte === 'string' ? o.tinte : LOOK.acento, { caja: [bx, y - bh, bw, bh] });
      else calar(g, P.rect(bx + 4, y - bh + 4, bw - 8, bh - 4, 4), o.patron || 'cuadros', [bx, y - bh, bw, bh], { paso: Math.max(26, bw * 0.3), margen: 12 });
      silueta(g, P.rect(bx - 10, y - bh - 14, bw + 20, 22, 6));
    });
  });
  if (o.nombres) o.nombres.forEach((s, i) => rotulo(g, s, x + (i + 0.5) * (w / valores.length), y + 72, { tam: 46 }));
}
