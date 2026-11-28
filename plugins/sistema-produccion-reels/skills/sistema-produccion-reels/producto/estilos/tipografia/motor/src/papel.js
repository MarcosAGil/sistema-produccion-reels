// papel.js: el fondo y la rejilla a la vista. El papel es liso (sin degradado, sin grano, sin viñeta); lo que le da
// oficio son la rejilla de columnas en gris muy claro, la línea base y las marcas técnicas pequeñas en las esquinas.
import { LOOK, ANCHO, ALTO, col, limita, tono, lineal } from './base.js';
import { marca } from './letra.js';

/** El papel del vídeo. o.color: otro fondo liso ('tinta' para un plano en negativo, 'senal' para el plano de la
 *  excepción: como mucho uno por vídeo). */
export function papel(g, o = {}) {
  g.fillStyle = tono(o.color || 'papel');
  g.fillRect(-2000, -2000, ANCHO + 4000, ALTO + 4000);
}

/** La rejilla a la vista: las 7 guías de columna (finas, gris1) y, si se pide, la línea base cada 24 px.
 *  o: { u (0 a 1: las guías crecen de arriba abajo, una tras otra), base (true: también la línea base, muy suave),
 *  color, alfa, y0, y1 }. Va debajo de todo; con la cámara puesta si se quiere que se mueva con el mundo. */
export function rejilla(g, o = {}) {
  const u = limita(o.u ?? 1), y0 = o.y0 ?? -200, y1 = o.y1 ?? ALTO + 200, c = tono(o.color || 'gris1');
  g.save(); g.globalAlpha *= o.alfa ?? 1; g.fillStyle = c;
  for (let i = 0; i <= LOOK.columnas; i++) {
    const k = lineal(u * 1.6 - i * 0.1);
    if (k <= 0) continue;
    for (const x of i === 0 || i === LOOK.columnas ? [col(i)] : [col(i) - LOOK.calle, col(i)]) g.fillRect(x - 1, y0, 2, (y1 - y0) * k);
  }
  if (o.base) {
    g.globalAlpha *= 0.45;
    for (let y = Math.ceil(y0 / LOOK.base) * LOOK.base; y < y1; y += LOOK.base) g.fillRect(col(0), y, (col(6) - col(0)) * u, 1);
  }
  g.restore();
}

/** Las marcas técnicas del plano: arriba a la izquierda el número de la sección (izq), arriba a la derecha un
 *  contador en marcha (der; si no se da, el segundo del vídeo: «t 02.40»), y abajo una nota (pie). Van en la zona
 *  útil, pequeñas (22 px), gris3: son la «segunda voz» que hace que la lámina parezca diseñada.
 *  o: { t, izq, der, pie, u } */
export function marcas(g, o = {}) {
  const u = o.u ?? 1, t = o.t ?? 0;
  if (o.izq != null) marca(g, String(o.izq), col(0), 532, { u });
  const der = o.der != null ? String(o.der) : `t ${t.toFixed(2).padStart(5, '0')}`;
  marca(g, der, col(6), 532, { u, alinea: 'right' });
  if (o.pie) marca(g, String(o.pie), col(0), 1424, { u });
}

/** Una hoja blanca sobre el papel que aparece por barrido de arriba abajo (u). Para tarjetas y fichas. */
export function hoja(g, x, y, w, h, o = {}) {
  const u = limita(o.u ?? 1);
  g.save(); g.fillStyle = tono(o.color || 'hoja'); g.fillRect(x, y, w, h * u); g.restore();
}
