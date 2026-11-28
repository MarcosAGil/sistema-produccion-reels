// camara.js: el cuadro de cada fotograma, la cámara y las transiciones. La cámara del look se DESPLAZA y hace ZOOM
// entre encuadres del mismo dibujo (de la escena entera a un detalle, de una pieza a la siguiente), con una curva
// suave. Nunca tiembla ni da golpes, y el ángulo NUNCA cambia: es siempre el mismo isométrico (no hay órbita).
// Un empuje que no se nota cuenta como quieto: si la cámara se mueve, que se vea (un 15 % de zoom o más, o un paseo).
import { L, X, PAL, W, H, HAIR, hair, limita, lerp, curva, TAU } from './trazo.js';

/** Una cámara: (x, y) el punto del dibujo que queda en el centro de la pantalla; z el zoom. */
export const cam = (x = 540, y = 960, z = 1) => ({ x, y, z });
/** De una cámara a otra a lo largo del plano (lt de 0 a T), suave: a y b son [x, y, z]. */
export function deriva(lt, T, a, b) { const k = curva.seno(lt / T); return cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2] ?? 1, b[2] ?? 1, k)); }
/**
 * La cámara de un plano por encuadres: claves [[t, x, y, z], ...] en segundos del vídeo, ordenadas. Entre dos claves
 * va de una a otra con una curva suave (sale despacio y llega despacio); antes de la primera y después de la última, se
 * queda. Así un plano enseña la escena entera, se acerca a lo que dice la voz y vuelve a abrirse, sin cortar.
 */
export function encuadres(t, claves) {
  if (t <= claves[0][0]) return cam(claves[0][1], claves[0][2], claves[0][3] ?? 1);
  for (let i = 1; i < claves.length; i++) {
    const [t1, x1, y1, z1 = 1] = claves[i];
    if (t < t1) { const [t0, x0, y0, z0 = 1] = claves[i - 1], k = curva.seno((t - t0) / (t1 - t0)); return cam(lerp(x0, x1, k), lerp(y0, y1, k), lerp(z0, z1, k)); }
  }
  const u = claves[claves.length - 1]; return cam(u[1], u[2], u[3] ?? 1);
}
/** Un zoom z que deja quieto el punto (px, py) de la pantalla: [x, y, z] para encuadres(). Con el punto arriba
    (fijo(540, 520, 1.3)) el dibujo crece hacia abajo y nunca se mete en los subtítulos. */
export const fijo = (px, py, z) => [px - (px - W / 2) / z, py - (py - H / 2) / z, z];
export const entre = (c1, c2, k) => cam(lerp(c1.x, c2.x, k), lerp(c1.y, c2.y, k), lerp(c1.z, c2.z, k));

/** El fotograma: el papel blanco, el mundo con la cámara (mundo()) y lo de encima a tamaño de pantalla (encima()). */
export function cuadro(c, mundo, encima) {
  const g = X();
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]);
  g.fillStyle = PAL.papel; g.fillRect(0, 0, W, H);
  const z = c.z ?? 1;
  g.setTransform(z, 0, 0, z, W / 2 - c.x * z, H / 2 - c.y * z);
  L.camara = g.getTransform();
  if (mundo) mundo();
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]);
  if (encima) encima();
  L.camara = null;
}

// Las transiciones (lo que dura cada una). tr en el plano de ANTES: cómo se pasa al siguiente.
//   (nada) o 'corte'  corte seco: lo normal
//   'sigue'           el mismo sitio partido en dos planos (sin cambio)
//   'deslizar'        el siguiente entra por la derecha y empuja al otro (un paso del proceso al siguiente)
//   'subir'           el siguiente entra por abajo (subir de nivel, ir a lo de dentro)
//   'iris'            un círculo con su línea se abre desde foco (entrar en un detalle)
//   'blanco'          se va a blanco y vuelve (un salto de tiempo)
export const TRANSICIONES = { deslizar: 0.5, subir: 0.5, iris: 0.55, blanco: 0.5 };

/** Compone la transición en el lienzo g: A el plano de antes, B el nuevo (dos lienzos), k de 0 a 1. */
export function transicion(g, tipo, A, B, k, foco) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const e = curva.sale3(k);
  if (tipo === 'deslizar' || tipo === 'subir') {
    const h = tipo === 'deslizar', d = (h ? W : H) * e;
    g.fillStyle = PAL.papel; g.fillRect(0, 0, W, H);
    g.drawImage(A, h ? -d : 0, h ? 0 : -d); g.drawImage(B, h ? W - d : 0, h ? 0 : H - d);
  } else if (tipo === 'iris') {
    const [fx, fy] = foco || [540, 960], r = Math.hypot(Math.max(fx, W - fx), Math.max(fy, H - fy)) * curva.entra(k) + 2;
    g.drawImage(A, 0, 0);
    g.save(); g.beginPath(); g.arc(fx, fy, r, 0, TAU); g.clip(); g.drawImage(B, 0, 0); g.restore();
    g.beginPath(); g.arc(fx, fy, r, 0, TAU); hair(PAL.borde, HAIR); g.stroke();
  } else if (tipo === 'blanco') {
    g.fillStyle = PAL.papel; g.fillRect(0, 0, W, H);
    if (k < 0.5) { g.globalAlpha = 1 - k * 2; g.drawImage(A, 0, 0); } else { g.globalAlpha = (k - 0.5) * 2; g.drawImage(B, 0, 0); }
    g.globalAlpha = 1;
  } else g.drawImage(B, 0, 0);
}
export { limita };
