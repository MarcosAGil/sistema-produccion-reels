// decorado.js: el escenario, siempre como piezas caladas sobre mucha tela vacía. Un suelo es una tira estrecha y
// calada (hierba, baldosas, tierra, agua); un horizonte es una fila de siluetas para las capas de atrás (colinas,
// montes, tejados, árboles); el marco es el teatro: dintel con flecos y pilares a los lados, delante de todo.
import { LOOK, P, azar, lerp, TAU, ANCHO, ALTO } from './base.js';
import { enCapa, capa, silueta, calar, agujero, corte } from './materiales.js';
import { pendulo, a12 } from './tiempo.js';

/** Una tira de suelo con el borde de arriba en y (de x -600 a 1680, para que la cámara viaje). o: { tipo ('hierba',
 *  'baldosas', 'tierra', 'agua', 'tablas'), alto (px; 190), t (el agua se mueve a 12 por segundo), semilla } */
export function suelo(g, y, o = {}) {
  return enCapa(g, (g) => {
    const tipo = o.tipo || 'hierba', alto = o.alto ?? 190, r = azar(o.semilla ?? 8), x0 = -600, x1 = 1680, tq = a12(o.t ?? 0);
    const borde = [[x0, y + alto + 800]];
    if (tipo === 'hierba') for (let x = x0; x <= x1; x += 22) { borde.push([x, y + 6 + r() * 8]); borde.push([x + 9, y - 18 - r() * 26]); }
    else if (tipo === 'agua') for (let x = x0; x <= x1; x += 30) borde.push([x, y + 12 * Math.sin(x * 0.03 + tq * 5)]);
    else { borde.push([x0, y]); borde.push([x1, y]); }
    borde.push([x1, y + alto + 800]);
    const tira = P.poligono(borde);
    silueta(g, tira);
    const caja = [x0, y, x1 - x0, alto];
    if (tipo === 'baldosas') calar(g, P.rect(x0, y + 16, x1 - x0, alto - 30), 'cuadros', caja, { paso: 52, margen: 8 });
    else if (tipo === 'tablas') { for (let x = x0; x < x1; x += 160) corte(g, P.poligono([[x, y + 4], [x, y + alto]], false), 4); calar(g, P.rect(x0, y + 14, x1 - x0, alto - 20), 'rayas', caja, { paso: 30, margen: 6, semilla: 2 }); }
    else if (tipo === 'agua') calar(g, P.rect(x0, y + 24, x1 - x0, alto), 'rayas', [x0 + (tq * 40) % 60, y + 20, x1 - x0, alto], { paso: 30, margen: 6, semilla: 9 + (Math.floor(tq * 12) % 2) });
    else calar(g, P.rect(x0, y + 22, x1 - x0, alto - 30), tipo === 'tierra' ? 'rayas' : 'rendijas', caja, { paso: 34, margen: 6, giro: tipo === 'tierra' ? 0 : -0.4, semilla: 4 });
    silueta(g, P.rect(x0, y + alto - 10, x1 - x0, 900));
  });
}

/** Una fila de siluetas de fondo con la base en y, para una capa de atrás (prof 0,5-1). o: { tipo ('colinas',
 *  'montes', 'tejados', 'arboles'), alto (px; 320), semilla, calado (true: ventanas y hojas caladas) } */
export function horizonte(g, y, o = {}) {
  return enCapa(g, (g) => {
    const tipo = o.tipo || 'colinas', alto = o.alto ?? 320, r = azar(o.semilla ?? 12), x0 = -700, x1 = 1780;
    if (tipo === 'colinas' || tipo === 'montes') {
      const pts = [[x0, y + 900]];
      for (let x = x0; x <= x1; x += tipo === 'montes' ? 150 : 260) pts.push([x, y - alto * (tipo === 'montes' ? (pts.length % 2 ? 0.95 : 0.35) * (0.6 + 0.5 * r()) : 0.4 + 0.6 * r())]);
      pts.push([x1, y + 900]);
      const p = tipo === 'montes' ? P.poligono(pts) : P.curva(pts, true);
      silueta(g, p);
      if (o.calado !== false) calar(g, p, tipo === 'montes' ? 'rayas' : 'hojas', [x0, y - alto, x1 - x0, alto], { paso: 48, margen: 20, giro: tipo === 'montes' ? -0.5 : 0, semilla: 3 });
    } else if (tipo === 'tejados') {
      for (let x = x0; x < x1; ) {
        const w = 120 + r() * 170, h = alto * (0.35 + r() * 0.65), cuerpo = P.rect(x, y - h, w, h + 900, 2);
        silueta(g, cuerpo);
        if (r() < 0.6) silueta(g, P.poligono([[x - 10, y - h + 2], [x + w / 2, y - h - w * 0.4], [x + w + 10, y - h + 2]]));
        else silueta(g, P.rect(x + w * 0.6, y - h - 50, 24, 52));
        if (o.calado !== false) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (r() < 0.5 && y - h + 40 + j * 70 < y - 30) agujero(g, P.rect(x + 18 + i * (w - 36) / 3, y - h + 40 + j * 70, (w - 36) / 3 - 16, 36, 3));
        x += w + 8 + r() * 30;
      }
    } else if (tipo === 'arboles') {
      for (let x = x0; x < x1; x += 90 + r() * 90) {
        const h = alto * (0.6 + 0.5 * r()), cop = P.elipse(x, y - h * 0.62, h * 0.28, h * 0.38);
        silueta(g, P.rect(x - 8, y - h * 0.5, 16, h * 0.5 + 900)); silueta(g, cop);
        if (o.calado !== false) calar(g, cop, 'hojas', [x - h * 0.3, y - h, h * 0.6, h * 0.8], { paso: 28, margen: 8, semilla: Math.floor(x) });
      }
      silueta(g, P.rect(x0, y - 4, x1 - x0, 900));
    }
  });
}

/** El marco del teatro, en la pantalla y delante de todo (no se mueve con la cámara): dintel calado con flecos que se
 *  columpian arriba, pilares a los lados y, si o.publico, cabezas del público abajo. Llamarlo al final del plano.
 *  Ocupa lo que Instagram tapa (arriba de y 270, abajo de y 1440) y los dos bordes (60 px). o: { t, publico, alfa } */
export function marco(g, t = 0, o = {}) {
  capa(g, { matriz: new DOMMatrix(), desenfoque: 2.5, alfa: o.alfa ?? 1 }, (k) => {
    const din = P.rect(-20, -20, ANCHO + 40, 230);
    silueta(k, din);
    calar(k, P.rect(60, 40, ANCHO - 120, 130, 8), 'nubes', [60, 40, ANCHO - 120, 130], { paso: 64, margen: 14 });
    for (let x = 0; x <= ANCHO; x += 90) silueta(k, P.circulo(x, 210, 46));
    for (let i = 0; i < 12; i++) {
      const x = 45 + i * 90, a = pendulo(t, -1, 0, 1, 1, i) * 2;
      k.save(); k.translate(x, 228); k.rotate(a); silueta(k, P.rect(-4, 0, 8, 36)); silueta(k, P.poligono([[-12, 34], [12, 34], [6, 62], [-6, 62]])); k.restore();
    }
    for (const x of [0, ANCHO - 54]) { const pil = P.rect(x, 0, 54, ALTO); silueta(k, pil); calar(k, P.rect(x + 12, 300, 30, ALTO - 600), 'rombos', [x, 300, 54, ALTO - 600], { paso: 30, margen: 6 }); }
    if (o.publico) {
      const r = azar(21);
      for (let x = -40; x < ANCHO + 60; x += 120 + r() * 50) { const y = 1600 + r() * 60, rr = 70 + r() * 20; silueta(k, P.circulo(x, y, rr)); silueta(k, P.rect(x - rr * 1.5, y + rr * 0.6, rr * 3, 500, rr)); }
    }
  });
}
