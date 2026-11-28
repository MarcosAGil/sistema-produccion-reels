// base.js: los números del look goma y lo que usa todo el kit: tiempos, compás, azar con semilla, cámara y color.
// No importa nada. El resto de archivos del kit (tinta, figuras, objetos, fondos, rotulos, pelicula) importan de aquí y
// los planos lo usan todo a través de kit.js.
//
// Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente. Se puede guardar algo QUIETO y con
//     semilla (la aguada de un fondo, la textura del grano), nunca un estado que avance.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj del sistema.
//   - Ningún nombre de tema: lo que solo sirve para un vídeo va en el shots.js de ese vídeo.

// ============ LOOK: los números del look ============
// Escala de grises cálida (de papel), sin color en ninguna parte. Los personajes tienen los extremos (blanco y tinta);
// los fondos viven en los grises de en medio.
export const LOOK = {
  blanco: '#f8f4ea',   // el blanco de personaje: caras, guantes, ojos, rótulos. Más claro que cualquier fondo
  tinta: '#15130f',    // la tinta: contornos, brazos, zapatos, pupilas. Más oscura que cualquier fondo
  g1: '#d8d2c5',       // la rampa de fondo, de claro a oscuro: cielo, paredes claras
  g2: '#bfb8aa',       //   paredes
  g3: '#a49d8f',       //   pared media (el fondo por defecto)
  g4: '#878073',       //   muebles, suelo
  g5: '#68625a',       //   muebles oscuros, ropa
  g6: '#48433d',       //   lo más oscuro del fondo, telón, ropa oscura
  banda: '#d2cbbd',    // la banda de sombra sobre lo blanco (una sola, dura, nunca degradado)
  linea: 6,            // grosor de la tinta en px de pantalla (constante con el zoom)
  hervor: 1.3,         // cuánto tiembla la línea (px), 3 dibujos que se repiten a 12 por segundo
  dibujos: 12,         // dibujos por segundo de todo lo animado (en doses de 24)
  compas: 0.5,         // un tiempo de música en segundos (120 por minuto): todo respira y rebota con él
  respira: 0.055,      // cuánto se estira y aplasta lo que respira (5,5 %)
  grano: 0.09,         // grano de película (lo pone main.js encima de todo)
  parpadeo: 0.04,      // parpadeo de brillo del proyector (±4 %)
  vineta: 0.62,        // oscuridad de los bordes
  contraste: 1.12,     // empujón de contraste final: negros ricos y blancos limpios, nunca gris plano
  letra: 'Lora',       // la de los carteles y las etiquetas (con remate, de intertítulo)
  letraGorda: 'Nunito',// la de cifras y títulos gordos (redonda, peso 900, con contorno de tinta y sombra)
};
export const ANCHO = 1080, ALTO = 1920;
LOOK.fondo = LOOK.g3;

// ============ RELOJ: el segundo del fotograma que se está dibujando (lo pone main.js) ============
// Las piezas lo leen para hervir la línea y respirar sin que haya que pasarles t. Nunca se escribe desde un plano.
export const reloj = { t: 0 };
/** El número de dibujo (0, 1, 2) del hervor de la línea en este fotograma. */
export const dibujo = () => Math.floor(reloj.t * LOOK.dibujos) % 3;
/** El tiempo de los dibujos: salta 12 veces por segundo (en doses). main.js ya lo aplica a todo plano. */
export const enDoses = (t) => Math.floor(t * LOOK.dibujos + 1e-6) / LOOK.dibujos;

// ============ TIEMPOS: curvas de 0 a 1 y lo que avanza desde un segundo ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** Curvas de 0 a 1: entra, sale, suave, rebote (se pasa y vuelve), seno, muelle (se pasa y oscila hasta pararse). */
export const curva = {
  entra: (x) => limita(x) ** 2,
  sale: (x) => 1 - (1 - limita(x)) ** 2,
  suave,
  rebote: (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; },
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
  muelle: (x) => { x = limita(x); return 1 - Math.exp(-6 * x) * Math.cos(x * 14); },
};
/** De 0 a 1, suave, desde t0 durante d segundos. */
export const avance = (t, t0, d = 0.4) => suave((t - t0) / d);
/** Lo que salta al aparecer: 0 antes de t0; luego de 0 a 1 con un rebote de dibujo animado (se pasa un 15 %). */
export const salta = (t, t0, d = 0.42) => (t < t0 ? 0 : curva.rebote((t - t0) / d, 2.6));
/** Un vaivén: amplitud a, f vueltas por segundo. */
export const flota = (t, a = 6, f = 0.6, fase = 0) => a * Math.sin(2 * Math.PI * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie que empieza en t0, uno cada paso segundos. */
export const escalon = (t0, i, paso = 0.12) => t0 + i * paso;

// ============ COMPÁS: todo respira y rebota con la misma música ============
/** El compás en curso: un número que sube 1 cada LOOK.compas segundos. */
export const compas = (t) => t / LOOK.compas;
/** Estirar y aplastar con el compás: devuelve [sx, sy] (estira en el tiempo, aplasta a contratiempo). a: amplitud
 *  (LOOK.respira por defecto; ×3 en un momento de alegría); fase en tiempos (0,5 = a contratiempo). */
export function respira(t, a = LOOK.respira, fase = 0) {
  const k = Math.cos(2 * Math.PI * (compas(t) + fase));
  return [1 - a * 0.6 * k, 1 + a * k];
}
/** Bote en el compás: de 0 (en el suelo) a 1 (arriba), un bote por tiempo, con caída de pelota. */
export const bote = (t, fase = 0) => { const u = ((compas(t) + fase) % 1 + 1) % 1; return 4 * u * (1 - u); };
/** Anticipa, aguanta y dispara: a lo que salta en t0 le da antes un agacharse (escala 0,8) de d segundos.
 *  Devuelve { p (0 a 1: lo que ha hecho la acción), sy (aplaste vertical), sx }. */
export function anticipa(t, t0, d = 0.25, accion = 0.35) {
  if (t < t0 - d) return { p: 0, sx: 1, sy: 1 };
  if (t < t0) { const k = curva.sale((t - (t0 - d)) / d); return { p: 0, sx: 1 + 0.14 * k, sy: 1 - 0.2 * k }; }
  const u = (t - t0) / accion, k = Math.exp(-5 * u) * Math.cos(u * 9);
  return { p: curva.sale(u), sx: 1 - 0.12 * k, sy: 1 + 0.2 * k };
}
/** Golpe al caer: aplaste en t0 que vuelve con muelle. Devuelve [sx, sy]. */
export function aplasta(t, t0, f = 0.3) {
  if (t < t0) return [1, 1];
  const u = t - t0, k = f * Math.exp(-7 * u) * Math.cos(u * 22);
  return [1 + k * 0.8, 1 - k];
}
/** Pone una escala alrededor de un punto de apoyo (los pies, la base): fn(g) se dibuja aplastado o estirado. */
export function conEscala(g, x, y, sx, sy, fn, giro = 0) {
  g.save(); g.translate(x, y); if (giro) g.rotate(giro); g.scale(sx, sy); g.translate(-x, -y); fn(g); g.restore();
}

// ============ AZAR con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. */
export function azar(semilla) {
  let s = (Math.imul(semilla | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());

// ============ CÁMARA: { x, y, z, r }: el punto del mundo en el centro de la pantalla, el zoom y el giro ============
// Cámara de teatro: casi siempre quieta. Se mueve para seguir a alguien que corre o para rematar un gag (golpe de
// zoom a la cara). Un empuje lento de un 6-12 % en un plano largo vale.
export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De a a b durante el plano (lt: el segundo en el plano; T: lo que dura). */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / T));
/** De a a b en un golpe de d segundos desde t0 (el corte a la cara, sin corte). */
export const golpeCamara = (t, t0, a, b, d = 0.18) => entre(a, b, curva.sale((t - t0) / d));
/** La sacude cuando algo cae (desde t0, d segundos, f px). */
export function sacude(c, t, t0, d = 0.3, f = 16) {
  const k = t < t0 || t > t0 + d ? 0 : 1 - (t - t0) / d;
  return { ...c, x: c.x + f * k * Math.sin(t * 91), y: c.y + f * k * Math.cos(t * 77) };
}
export function conCamara(g, c, fn) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  fn(g);
  g.restore();
}
/** Dónde cae en la pantalla un punto del mundo (para poner encima un rótulo que no se escala). */
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}

// ============ COLOR (solo grises) ============
export function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
export function mezcla(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = (s) => Math.round(lerp((x >> s) & 255, (y >> s) & 255, limita(k)));
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}
/** Un gris de la rampa por número: 0 blanco, 1-6 los del fondo, 7 tinta. Con decimales mezcla los dos vecinos. */
export function gris(n) {
  const R = [LOOK.blanco, LOOK.g1, LOOK.g2, LOOK.g3, LOOK.g4, LOOK.g5, LOOK.g6, LOOK.tinta];
  n = limita(n, 0, 7); const i = Math.floor(n);
  return i >= 7 ? R[7] : mezcla(R[i], R[i + 1], n - i);
}
/** El tono de la banda de sombra para un relleno (un paso más oscuro, duro). */
export const bandaDe = (relleno) => (relleno === LOOK.blanco ? LOOK.banda : mezcla(relleno, LOOK.tinta, 0.2));
