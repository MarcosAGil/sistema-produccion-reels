// Los objetos del look profesor: dibujos planos de dibujos animados, con la misma receta que el profesor.
//   1. una silueta sencilla (rectángulos redondeados, círculos, un trazo curvo), rellena de un color de la paleta;
//   2. su cara de sombra: el mismo color más oscuro, abajo a la derecha (como la mandíbula del profesor);
//   3. un brillo: un trazo blanco corto arriba a la izquierda, en lo que es redondo o de cristal;
//   4. el contorno de tinta de 6 (a tamaño de su viewBox, unos 300 de ancho) en todo, con las esquinas redondas;
//   5. la sombra de puntos: la silueta rellena de puntos de tinta, desplazada abajo a la izquierda (-12, 10).
// El rojo solo en un detalle (el botón, la marca, lo que importa). Sin marcas ni logotipos.
//
// Cada función devuelve un <svg> en texto; se pone en la página con P.dibujo(svg, { x, y, ancho }) (piezas.js) o
// dentro de una tarjeta con el(). Para dibujar algo nuevo con el look: dibujo({ vb, silueta, cuerpo }) (abajo) y las
// mismas cinco capas. Los dibujos no saben de ningún tema: un móvil, una caja, una casa, una moneda, un reloj...
//
// Si un objeto cambia con el tiempo (la bombilla que se enciende, el reloj que corre), P.dibujo acepta una función
// (t) => svg y la vuelve a pintar cuando cambia.

export const C = {
  tinta: "#1E1C1A", rojo: "#D7372C", rojo2: "#A8241C", papel: "#EBE7E1", blanco: "#F8F6F2", hueso: "#E6E2DB",
  gris: "#8A857E", suave: "#BDB7AE", mostaza: "#D9A13B", mostaza2: "#B8842B", crema: "#F2D27C",
  azul: "#7FA6E0", azul2: "#5E86C4", cielo: "#CFE0F5", salvia: "#A9BE8E", salvia2: "#86A06B",
  madera: "#C98E5A", madera2: "#A8703F", piel: "#B27A55", piel2: "#9C6744",
};
const T = C.tinta;

// el constructor de todos: vb [ancho, alto] del dibujo; silueta: formas SIN fill (se rellenan de puntos para la sombra);
// cuerpo: el dibujo (hereda trazo de tinta 6 redondeado; cada forma pone su fill); ancho: px en pantalla
export function dibujo({ vb: [w, h], silueta, cuerpo, ancho = 300, sombra = [-12, 10], margen = 24 }) {
  const m = margen, alto = Math.round((ancho * (h + 2 * m)) / (w + 2 * m));
  return `<svg viewBox="${-m} ${-m} ${w + 2 * m} ${h + 2 * m}" width="${ancho}" height="${alto}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;display:block">
 <g transform="translate(${sombra[0]} ${sombra[1]})" fill="url(#k-puntos)" stroke="none">${silueta}</g>
 <g stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${cuerpo}</g>
</svg>`;
}
// el brillo blanco (un trazo corto, sin contorno)
export const brillo = (d, g = 8) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${g}" opacity=".9"/>`;
// una barra de texto de mentira (líneas grises de una pantalla o un papel)
const barra = (x, y, w, h = 14, fill = C.suave) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="none"/>`;

// ---------- pantallas (lo que sale dentro de un móvil o un portátil) ----------
// x, y, w, h: el hueco de la pantalla. tipo: "app" | "mensajes" | "carga" | "grafica" | "vacia"
function pantalla(tipo, x, y, w, h) {
  const p = 0.12 * w, cx = x + w / 2;
  if (tipo === "app") return `
    ${barra(x + p, y + 0.07 * h, 0.45 * w, 0.03 * h, T)}
    <rect x="${x + p}" y="${y + 0.15 * h}" width="${w - 2 * p}" height="${0.3 * h}" rx="${0.05 * w}" fill="${C.cielo}" stroke-width="4"/>
    <circle cx="${x + 0.68 * w}" cy="${y + 0.23 * h}" r="${0.06 * w}" fill="${C.mostaza}" stroke-width="4"/>
    <path d="M${x + p} ${y + 0.45 * h} L${x + 0.38 * w} ${y + 0.3 * h} L${x + 0.55 * w} ${y + 0.4 * h} L${x + 0.68 * w} ${y + 0.34 * h} L${x + w - p} ${y + 0.45 * h} Z" fill="${C.salvia}" stroke-width="4"/>
    ${barra(x + p, y + 0.52 * h, 0.7 * w, 0.03 * h)}${barra(x + p, y + 0.58 * h, 0.5 * w, 0.03 * h)}${barra(x + p, y + 0.64 * h, 0.6 * w, 0.03 * h)}
    <rect x="${x + p}" y="${y + 0.76 * h}" width="${w - 2 * p}" height="${0.1 * h}" rx="${0.05 * h}" fill="${C.rojo}" stroke-width="4"/>
    ${barra(cx - 0.17 * w, y + 0.795 * h, 0.34 * w, 0.03 * h, "#fff")}`;
  if (tipo === "mensajes") return `
    <rect x="${x + p}" y="${y + 0.1 * h}" width="${0.55 * w}" height="${0.1 * h}" rx="${0.04 * w}" fill="${C.hueso}" stroke-width="4"/>
    <rect x="${x + w - p - 0.6 * w}" y="${y + 0.25 * h}" width="${0.6 * w}" height="${0.14 * h}" rx="${0.04 * w}" fill="${T}" stroke-width="4"/>
    ${barra(x + w - p - 0.52 * w, y + 0.29 * h, 0.4 * w, 0.025 * h, "#fff")}${barra(x + w - p - 0.52 * w, y + 0.34 * h, 0.28 * w, 0.025 * h, "#fff")}
    <rect x="${x + p}" y="${y + 0.44 * h}" width="${0.5 * w}" height="${0.1 * h}" rx="${0.04 * w}" fill="${C.hueso}" stroke-width="4"/>
    <rect x="${x + w - p - 0.45 * w}" y="${y + 0.59 * h}" width="${0.45 * w}" height="${0.1 * h}" rx="${0.04 * w}" fill="${C.rojo}" stroke-width="4"/>
    <rect x="${x + p}" y="${y + 0.83 * h}" width="${w - 2 * p}" height="${0.08 * h}" rx="${0.04 * h}" fill="#fff" stroke-width="4"/>`;
  if (tipo === "carga") return Array.from({ length: 10 }, (_, k) => `<rect x="${cx - 0.03 * w}" y="${y + h / 2 - 0.2 * w}" width="${0.06 * w}" height="${0.12 * w}" rx="${0.03 * w}" fill="${T}" stroke="none" opacity="${(0.15 + (0.85 * k) / 9).toFixed(2)}" transform="rotate(${k * 36} ${cx} ${y + h / 2})"/>`).join("");
  if (tipo === "grafica") return `
    ${barra(x + p, y + 0.08 * h, 0.4 * w, 0.03 * h, T)}
    ${[0.35, 0.5, 0.42, 0.68].map((k, i) => `<rect x="${x + p + i * 0.19 * w}" y="${y + 0.85 * h - k * 0.65 * h}" width="${0.13 * w}" height="${k * 0.65 * h}" rx="6" fill="${i === 3 ? C.rojo : C.azul}" stroke-width="4"/>`).join("")}
    <path d="M${x + p - 6} ${y + 0.85 * h} H${x + w - p + 6}" stroke-width="5"/>`;
  return "";
}

// ---------- los objetos ----------
// un móvil de frente, grande; pantalla: "app" | "mensajes" | "carga" | "grafica" | "vacia"
export const movil = (ancho = 300, { pantalla: tipo = "app" } = {}) => dibujo({ ancho, vb: [300, 580],
  silueta: `<rect x="0" y="0" width="300" height="580" rx="46"/>`,
  cuerpo: `
  <rect x="300" y="130" width="10" height="70" rx="4" fill="${T}"/><rect x="-10" y="110" width="10" height="44" rx="4" fill="${T}"/><rect x="-10" y="170" width="10" height="44" rx="4" fill="${T}"/>
  <rect x="0" y="0" width="300" height="580" rx="46" fill="${T}"/>
  <rect x="16" y="16" width="268" height="548" rx="32" fill="#fff" stroke-width="4"/>
  ${pantalla(tipo, 16, 40, 268, 510)}
  <rect x="115" y="28" width="70" height="20" rx="10" fill="${T}" stroke="none"/>
  ${brillo("M30 120 L30 60 C30 44 40 32 60 30", 6)}` });

// un portátil abierto; pantalla como el móvil
export const portatil = (ancho = 520, { pantalla: tipo = "grafica" } = {}) => dibujo({ ancho, vb: [540, 360],
  silueta: `<rect x="50" y="0" width="440" height="300" rx="22"/><path d="M0 310 H540 L516 356 H24 Z"/>`,
  cuerpo: `
  <rect x="50" y="0" width="440" height="300" rx="22" fill="${T}"/>
  <rect x="68" y="18" width="404" height="264" rx="10" fill="#fff" stroke-width="4"/>
  ${pantalla(tipo, 68, 18, 404, 264)}
  <path d="M0 304 H540 L516 352 H24 Z" fill="${C.suave}"/><path d="M24 352 H516 L528 330 H12 Z" fill="${C.gris}" stroke="none"/>
  <rect x="220" y="304" width="100" height="14" rx="7" fill="${C.gris}" stroke-width="4"/>` });

// una casa de frente: tejado, chimenea, puerta y dos ventanas
export const casa = (ancho = 360) => dibujo({ ancho, vb: [360, 340],
  silueta: `<path d="M20 150 L180 20 L340 150 L310 150 L310 340 L50 340 L50 150 Z"/>`,
  cuerpo: `
  <rect x="250" y="40" width="40" height="80" fill="${C.madera2}"/>
  <rect x="50" y="140" width="260" height="200" fill="${C.blanco}"/>
  <rect x="250" y="146" width="56" height="190" fill="${C.hueso}" stroke="none"/>
  <path d="M20 156 L180 22 L340 156 Z" fill="${C.madera}"/>
  <path d="M180 22 L340 156 L280 156 L180 70 Z" fill="${C.madera2}" stroke="none"/>
  <path d="M20 156 L180 22 L340 156 Z" fill="none"/>
  <rect x="150" y="230" width="62" height="110" rx="6" fill="${C.mostaza}"/><circle cx="198" cy="288" r="5" fill="${T}" stroke="none"/>
  <rect x="76" y="190" width="56" height="56" rx="4" fill="${C.cielo}"/><path d="M104 190 V246 M76 218 H132" stroke-width="4"/>
  <rect x="232" y="190" width="56" height="56" rx="4" fill="${C.cielo}"/><path d="M260 190 V246 M232 218 H288" stroke-width="4"/>
  <path d="M30 340 H330" stroke-width="7"/>` });

// una moneda (simbolo: "€", "$", "1"...), de frente con su canto
export const moneda = (ancho = 240, { simbolo = "€" } = {}) => dibujo({ ancho, vb: [240, 250],
  silueta: `<circle cx="120" cy="125" r="112"/>`,
  cuerpo: `
  <ellipse cx="124" cy="134" rx="112" ry="112" fill="${C.mostaza2}"/>
  <circle cx="116" cy="120" r="110" fill="${C.mostaza}"/>
  <circle cx="116" cy="120" r="82" fill="none" stroke="${C.mostaza2}" stroke-width="10"/>
  <circle cx="116" cy="120" r="82" fill="none" stroke-width="3"/>
  <text x="116" y="160" text-anchor="middle" font-family="Anton" font-size="118" fill="${C.mostaza2}" stroke="${T}" stroke-width="4" paint-order="stroke">${simbolo}</text>
  ${brillo("M40 92 C48 62 70 38 98 28", 9)}` });

// un despertador; minutos: la hora en minutos desde las 12 (las agujas)
export const reloj = (ancho = 260, { minutos = 130 } = {}) => {
  const h = ((minutos / 60) % 12) * 30, m = (minutos % 60) * 6;
  return dibujo({ ancho, vb: [260, 290],
    silueta: `<circle cx="130" cy="160" r="122"/>`,
    cuerpo: `
    <path d="M40 270 L60 240 M220 270 L200 240" stroke-width="12"/>
    <circle cx="48" cy="58" r="34" fill="${C.rojo}"/><circle cx="212" cy="58" r="34" fill="${C.rojo}"/>
    <path d="M130 38 V18 M110 18 H150" stroke-width="8"/>
    <circle cx="130" cy="160" r="120" fill="${C.rojo}"/>
    <circle cx="130" cy="160" r="98" fill="#fff"/>
    ${Array.from({ length: 12 }, (_, k) => `<path d="M130 ${k % 3 ? 72 : 68} V${k % 3 ? 82 : 90}" stroke-width="${k % 3 ? 4 : 7}" transform="rotate(${k * 30} 130 160)"/>`).join("")}
    <path d="M130 160 V112" stroke-width="10" transform="rotate(${h.toFixed(1)} 130 160)"/>
    <path d="M130 160 V88" stroke-width="6" transform="rotate(${m.toFixed(1)} 130 160)"/>
    <circle cx="130" cy="160" r="9" fill="${T}"/>
    ${brillo("M48 128 C56 96 78 72 104 62", 8)}` });
};

// una bombilla: encendida (de 0 a 1) la llena de luz y le saca los rayos
export const bombilla = (ancho = 220, { encendida = 1 } = {}) => {
  const e = Math.max(0, Math.min(1, encendida)), rayos = [-70, -40, -12, 12, 40, 70, -100, 100];
  return dibujo({ ancho, vb: [240, 340],
    silueta: `<path d="M120 10 C55 10 20 58 20 110 C20 160 60 180 72 228 H168 C180 180 220 160 220 110 C220 58 185 10 120 10 Z"/><rect x="74" y="228" width="92" height="86" rx="14"/>`,
    cuerpo: `
    ${e > 0 ? rayos.map((a) => `<path d="M120 ${-6 - 14 * e} V${-40 - 26 * e}" stroke-width="8" opacity="${e.toFixed(2)}" transform="rotate(${a} 120 112)"/>`).join("") : ""}
    <path d="M120 10 C55 10 20 58 20 110 C20 160 60 180 72 228 H168 C180 180 220 160 220 110 C220 58 185 10 120 10 Z" fill="${e > 0.5 ? C.crema : "#fff"}"/>
    ${e > 0 ? `<path d="M120 10 C55 10 20 58 20 110 C20 160 60 180 72 228 H168 C180 180 220 160 220 110 C220 58 185 10 120 10 Z" fill="${C.mostaza}" stroke="none" opacity="${(0.35 * e).toFixed(2)}"/>` : ""}
    <path d="M96 228 L96 160 C96 140 112 130 112 150 C112 170 128 170 128 150 C128 130 144 140 144 160 L144 228" fill="none" stroke="${e > 0.5 ? C.rojo : T}" stroke-width="5"/>
    <rect x="74" y="228" width="92" height="66" rx="8" fill="${C.suave}"/>
    <path d="M74 250 H166 M74 272 H166" stroke-width="4"/>
    <path d="M90 294 H150 L138 316 H102 Z" fill="${T}"/>
    ${brillo("M50 96 C52 64 74 40 104 34", 9)}` });
};

// una caja de cartón cerrada, en tres cuartos, con su cinta y su etiqueta
export const caja = (ancho = 340) => dibujo({ ancho, vb: [340, 300],
  silueta: `<path d="M20 110 L110 60 L320 60 L320 230 L230 290 L20 290 Z"/>`,
  cuerpo: `
  <path d="M20 110 L230 110 L230 290 L20 290 Z" fill="${C.madera}"/>
  <path d="M230 110 L320 60 L320 230 L230 290 Z" fill="${C.madera2}"/>
  <path d="M20 110 L110 60 L320 60 L230 110 Z" fill="#DDA875"/>
  <path d="M65 110 L155 60 L195 60 L105 110 Z" fill="${C.crema}" stroke-width="4"/>
  <rect x="65" y="110" width="40" height="70" fill="${C.crema}" stroke-width="4"/>
  <rect x="130" y="200" width="80" height="60" rx="4" fill="#fff" stroke-width="4"/>
  ${barra(140, 212, 50, 9, T)}${barra(140, 230, 60, 8)}${barra(140, 244, 40, 8, C.rojo)}
  <path d="M260 170 l20 -12 M260 186 l26 -16" stroke="${C.madera}" stroke-width="5"/>` });

// un papel con la esquina doblada, renglones y una línea roja (lo importante)
export const documento = (ancho = 260) => dibujo({ ancho, vb: [260, 330],
  silueta: `<path d="M10 10 H190 L250 70 V320 H10 Z"/>`,
  cuerpo: `
  <path d="M10 10 H190 L250 70 V320 H10 Z" fill="#fff"/>
  <path d="M190 10 V70 H250" fill="${C.hueso}"/>
  ${barra(40, 50, 110, 16, T)}
  ${[100, 130, 160, 190].map((y, k) => barra(40, y, [180, 160, 175, 120][k], 12)).join("")}
  ${barra(40, 222, 170, 14, C.rojo)}
  <path d="M40 282 C60 262 70 300 90 280 C104 266 112 290 130 278" fill="none" stroke-width="4"/>` });

// una lupa: el cristal azulado con su aro mostaza y el mango
export const lupa = (ancho = 300) => dibujo({ ancho, vb: [300, 300],
  silueta: `<circle cx="120" cy="120" r="108"/><path d="M176 204 L204 176 L300 272 L272 300 Z"/>`,
  cuerpo: `
  <path d="M196 196 L282 282" stroke="${T}" stroke-width="46"/><path d="M196 196 L282 282" stroke="${C.tinta}" stroke-width="34"/>
  <path d="M200 200 L276 276" stroke="#4A4541" stroke-width="10" stroke-linecap="round"/>
  <circle cx="120" cy="120" r="90" fill="${C.cielo}" opacity=".85" stroke="none"/>
  <circle cx="120" cy="120" r="98" fill="none" stroke="${T}" stroke-width="34"/>
  <circle cx="120" cy="120" r="98" fill="none" stroke="${C.mostaza}" stroke-width="22"/>
  ${brillo("M66 110 C66 84 84 66 108 62", 10)}` });

// un engranaje; giro en grados (para que dé vueltas con t)
export const engranaje = (ancho = 260, { giro = 0, dientes = 10, color = C.azul } = {}) => {
  const cx = 130, cy = 130, R = 112, r = 88;
  let d = "";
  for (let k = 0; k < dientes; k++) {
    const a = (k / dientes) * 2 * Math.PI, s = Math.PI / dientes;
    const pt = (ang, rad) => `${(cx + rad * Math.cos(ang)).toFixed(1)} ${(cy + rad * Math.sin(ang)).toFixed(1)}`;
    d += `${k ? "L" : "M"}${pt(a - s * 0.5, r)} L${pt(a - s * 0.3, R)} L${pt(a + s * 0.3, R)} L${pt(a + s * 0.5, r)} L${pt(a + s * 1.5, r)} `;
  }
  d += "Z";
  return dibujo({ ancho, vb: [260, 260],
    silueta: `<circle cx="130" cy="130" r="104"/>`,
    cuerpo: `<g transform="rotate(${giro.toFixed(1)} 130 130)"><path d="${d}" fill="${color}"/>
    <circle cx="130" cy="130" r="58" fill="none" stroke="${C.azul2}" stroke-width="14"/><circle cx="130" cy="130" r="34" fill="${C.papel}"/></g>` });
};

// un árbol: tronco y copa de nubes salvia con su sombra
export const arbol = (ancho = 260) => dibujo({ ancho, vb: [260, 360],
  silueta: `<circle cx="130" cy="120" r="110"/><rect x="110" y="200" width="40" height="160"/>`,
  cuerpo: `
  <path d="M112 360 L118 220 L98 190 M142 360 L138 220 L160 186" fill="none"/>
  <path d="M112 360 C114 300 116 250 118 210 L138 210 C140 250 142 300 144 360 Z" fill="${C.madera}"/>
  <g fill="${C.salvia}"><circle cx="70" cy="140" r="56"/><circle cx="190" cy="140" r="56"/><circle cx="130" cy="78" r="66"/><circle cx="130" cy="160" r="60"/></g>
  <path d="M86 186 C110 206 160 206 182 186 C200 176 214 160 226 150 C230 180 200 214 160 214 C130 218 100 214 86 186 Z" fill="${C.salvia2}" stroke="none"/>
  <g fill="none"><path d="M64 120 C60 108 66 96 78 92"/></g>
  ${brillo("M92 66 C100 44 120 30 144 28", 8)}` });

// la rueda de carga (gírala con rotate en su nodo)
export const rueda = (ancho = 120) => `
<svg viewBox="0 0 120 120" width="${ancho}" height="${ancho}" xmlns="http://www.w3.org/2000/svg" style="display:block">
 ${Array.from({ length: 10 }, (_, k) => `<rect x="54" y="8" width="12" height="30" rx="6" fill="${T}" opacity="${(0.15 + (0.85 * k) / 9).toFixed(2)}" transform="rotate(${k * 36} 60 60)"/>`).join("")}
</svg>`;

// el nombre de cada dibujo, para la hoja de muestras y para buscarlos
export const OBJETOS = { movil, portatil, casa, moneda, reloj, bombilla, caja, documento, lupa, engranaje, arbol };
