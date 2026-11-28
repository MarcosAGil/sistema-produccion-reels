// tiempo.js: cómo se mueve lo de dentro de un plano. Todo sale del segundo: avance(t, desde, dura) da 0..1, y las
// curvas lo suavizan. Lo que se mueve dentro de un plano acaba ANTES del corte (el corte llega con todo quieto).
export const sat = (u) => Math.max(0, Math.min(1, u));
// de 0 a 1 entre el segundo «desde» y «desde + dura»
export const avance = (t, desde, dura = 0.5) => sat((t - desde) / Math.max(1e-3, dura));
export const entra = (u) => 1 - Math.pow(1 - sat(u), 3);           // rápido y frena (lo normal)
export const sale = (u) => Math.pow(sat(u), 3);                    // lento y acelera (lo que se va)
export const suave = (u) => { u = sat(u); return u * u * (3 - 2 * u); };
export const salta = (u) => { u = sat(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // se pasa un poco y vuelve
export const mezcla = (a, b, u) => a + (b - a) * u;
// una cifra que cuenta de a a b con u (0..1), con puntos de miles a la española y los decimales que digas
export function cuenta(u, a, b, dec = 0) {
  const v = a + (b - a) * entra(u);
  return v.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" });
}
// un temblor pequeño (para lo que vibra o está nervioso): px de amplitud
export const tiembla = (t, px = 4, sem = 0) => [px * Math.sin(t * 37 + sem), px * Math.sin(t * 29 + sem * 2 + 1)];
