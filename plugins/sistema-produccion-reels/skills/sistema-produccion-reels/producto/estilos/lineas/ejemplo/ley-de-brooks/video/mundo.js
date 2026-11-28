// Lo que comparten los planos de este vídeo: la carretera del proyecto con su meta al fondo, el equipo (una bola de
// puntos unidos por sus conversaciones) y la cámara que va detrás. Lo usan el hook (01, y su otra apertura), el plano
// 02 y el final (07), para que la carretera, la meta y la bola sean siempre las mismas.
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";

export const T = l.TINTA;
export const CORAL = T.acento, AZUL = T.frio, ORO = T.oro;

// ---------------------------------------------------------------- la carretera
// Va hacia -z (hacia el horizonte), en el suelo (y = 0). La meta está en META; los bordes, en x = ±ANCHO.
export const META = -64, ANCHO = 4.2, CARRIL = 6, ALTO_BOLA = 2.6, MASTIL = 17;
const tramos = [];
for (let z = 34; z > META - 6; z -= 3) tramos.push(z);

// El suelo de puntos, los bordes, las rayas del centro y la meta (una línea de llegada y su bandera, que ondea).
// carriles: cuántos (1, o 3 en el final); meta: lo que se ve de ella (0 a 1); ondea: lo que se mueve la bandera.
export function carretera(g, cam, t, o = {}) {
  const { carriles = 1, meta = 1, llega = 0 } = o, cx = cam.p[0], cz = cam.p[2];
  l.suelo(g, cam, { paso: 3, medida: 72, centro: [cx, Math.max(cz - 50, META)], al: 0.75, cerca: 6, lejos: 110 });
  const bordes = carriles === 1 ? [-ANCHO, ANCHO] : [-1.5 * CARRIL, -0.5 * CARRIL, 0.5 * CARRIL, 1.5 * CARRIL];
  // al abrirse en tres carriles, los bordes de fuera salen desde los de dentro
  const ab = (x) => (carriles === 1 ? 1 : Math.abs(x) > CARRIL ? k.mez(ANCHO / (1.5 * CARRIL), 1, k.suave(o.abre ?? 1)) : k.mez(ANCHO / (0.5 * CARRIL), 1, k.suave(o.abre ?? 1)));
  for (const x of bordes) for (const z of tramos) {
    const z1 = Math.max(META, z - 3);
    if (z1 >= z) continue;
    l.linea3d(g, cam, [x * ab(x), 0, z], [x * ab(x), 0, z1], 1, { ancho: 2.4, ref: 10, brillo: 0.8, al: 1, niebla: [10, 110] });
  }
  const centros = carriles === 1 ? [0] : [-CARRIL, 0, CARRIL];
  for (const x of centros) for (const z of tramos) if (z - 1.4 > META) l.linea3d(g, cam, [x, 0, z], [x, 0, z - 1.4], 1, { ancho: 3, ref: 10, brillo: 0.6, al: 0.8, niebla: [10, 110] });
  if (meta > 0) {
    const w = carriles === 1 ? ANCHO : 1.5 * CARRIL;
    l.linea3d(g, cam, [-w, 0, META], [w, 0, META], meta, { ancho: 3, ref: 10, color: ORO, brillo: 1.4 + 2 * llega });
    l.linea3d(g, cam, [-w - 0.6, 0, META], [-w - 0.6, MASTIL, META], meta, { ancho: 3, ref: 10, brillo: 1 });
    if (meta >= 1) {
      const pts = [], A = 0.35 + 0.65 * (o.ondea ?? 0.3);
      for (let i = 0; i <= 14; i++) { const q = i / 14; pts.push([-w - 0.6 + 9 * q, MASTIL + Math.sin(t * 5 - q * 4) * 0.5 * q * A, META + Math.sin(t * 3.1 - q * 3) * 0.6 * q * A]); }
      for (let i = 14; i >= 0; i--) { const q = i / 14; pts.push([-w - 0.6 + 9 * q, MASTIL - 5.5 + Math.sin(t * 5 - q * 4) * 0.5 * q * A, META + Math.sin(t * 3.1 - q * 3) * 0.6 * q * A]); }
      l.trazo3d(g, cam, pts, 1, { ancho: 3, ref: 10, color: ORO, brillo: 1 + llega });
    }
  }
}

// ---------------------------------------------------------------- el equipo
// Hasta 16 puntos. Los tres primeros, en un triángulo (el equipo pequeño que corre); el resto, repartidos por una
// bola (fibonacci). junta: de 0 (triángulo) a 1 (todos en la bola). lio: la bola se aprieta y tiembla.
const N = 16, TRI = [[-1.3, -0.5, 0.6], [1.3, -0.5, 0.6], [0, 0.7, -0.9]];
const BOLA = Array.from({ length: N }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r * 2.9, y * 2.4, Math.sin(a) * r * 2.9];
});
const fase = Array.from({ length: N }, (_, i) => [1.7 * i, 2.3 * i + 1, 0.9 * i + 2]);

// Dónde está el punto i del equipo centrado en C, en t.
export function nodo(C, i, t, junta = 1, lio = 0) {
  const b = BOLA[i], a = i < 3 ? TRI[i] : b, j = i < 3 ? k.suave(junta) : 1;
  const s = 1 - 0.22 * lio, tiembla = 0.12 + 0.28 * lio, f = fase[i];
  return [0, 1, 2].map((q) => C[q] + (a[q] + (b[q] - a[q]) * j) * s + tiembla * Math.sin(t * (1.6 + 2.4 * lio) + f[q]));
}

// Las parejas, en orden de llegada: el punto b se une con todos los de antes cuando llega.
export const PARES = l.pares(N);

// Dibuja el equipo: los puntos que ya están (n puede tener decimales: el último está llegando) y sus líneas.
//   pos(i) → la posición de mundo del punto i (ya con su caída si está llegando)
//   linea(a, b, i) → { u, color, al, brillo } de la línea entre a y b (u = 0: no se ve)
//   radio: el de los puntos (mundo); color(i): el de cada punto
export function equipo(g, cam, n, pos, linea, o = {}) {
  const P = Array.from({ length: Math.ceil(n) }, (_, i) => pos(i));
  PARES.forEach(([a, b], i) => {
    if (b >= P.length) return;
    const L = linea(a, b, i);
    if (!L || L.u <= 0) return;
    l.linea3d(g, cam, P[a], P[b], L.u, { ancho: L.ancho || 2.2, ref: 12, color: L.color || T.linea, al: L.al ?? 0.8, brillo: L.brillo ?? 0.9, niebla: [8, 110] });
  });
  const orden = P.map((p, i) => ({ i, p, z: k.proyecta(cam, p)?.z ?? -1 })).filter((q) => q.z > 0).sort((a, b) => b.z - a.z);
  for (const q of orden) l.punto3d(g, cam, q.p, o.radio || 0.26, { color: o.color ? o.color(q.i) : T.linea, niebla: [8, 110], halo: 0.55, hueco: o.hueco ? o.hueco(q.i) : 0 });
  return P;
}

// Un punto que cae del cielo hasta su sitio: de 0 a 1 en u (cae acelerando y rebota un poco al llegar).
export function cae(destino, u, alto = 18) {
  const s = Math.max(0, Math.min(1, u)), y = s < 0.82 ? alto * (1 - Math.pow(s / 0.82, 2)) : -0.35 * Math.sin(((s - 0.82) / 0.18) * Math.PI);
  return [destino[0], destino[1] + y, destino[2]];
}

// ---------------------------------------------------------------- la cámara
// Detrás del equipo, corriendo con él (C: el centro del equipo).
export const detras = (C) => ({ pos: [C[0] + 1.3, C[1] + 1.5, C[2] + 7.5], mira: [C[0], C[1] + 0.9, C[2] - 10] });
// Alta y lejos, viendo el equipo abajo y la meta al fondo (donde acaba el hook y empieza el plano 02).
export const ALTA = { pos: [4, 6.5, 2.5], mira: [0, 3.4, -30] };
// El centro de la bola cuando acaba el hook (atascada) y se queda en el plano 02.
export const ATASCO = [0, ALTO_BOLA, -12];
