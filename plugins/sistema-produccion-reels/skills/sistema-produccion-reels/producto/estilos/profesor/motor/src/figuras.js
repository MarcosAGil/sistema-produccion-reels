// Las personas del look profesor: la misma familia de dibujos que el profesor (cabeza grande, contorno de tinta, mofletes,
// ojos de punto con su brillo, sombra de puntos), de cuerpo entero y de pie. No son nadie en concreto: el pelo, la piel
// y la ropa se eligen (o salen de una semilla) para que una fila de gente no sean clones.
//
//   persona({ ancho, pose, cara, pelo, colorPelo, piel, ropa, pantalon, semilla })
//     pose: "quieto" | "contento" (brazos arriba) | "senala" (brazo a la derecha) | "duda" (mano en la barbilla) | "lleva" (sostiene algo delante)
//     cara: "sonrie" | "serio" | "sorpresa" | "triste"
//     pelo: "corto" | "largo" | "rizado" | "mono" (moño) | "calvo"
//   gente(n, { ancho, semilla, poses }): una fila de n personas distintas (HTML)
//
// Los brazos y las piernas son trazos gordos con el truco del contorno: el trazo de tinta ancho y encima el del color
// más estrecho. Así se dibuja cualquier miembro (o una manguera, un cable, una tubería) con el look.
import { C } from "./objetos.js";
import { azar } from "./anim.js";

const T = C.tinta;
const PIELES = ["#F1C7A5", "#D9A07A", C.piel, "#7A4E33"];
const PELOS = ["#2A1D17", "#5A3A22", "#C9852E", T, "#8A857E"];
const ROPAS = [C.mostaza, C.azul, C.salvia, "#E6E2DB", C.madera];
const PANTALONES = [T, "#3D4F73", "#5A534C"];
const PEINADOS = ["corto", "largo", "rizado", "mono", "corto", "calvo"];
const oscuro = (hex, k = 0.82) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");

// un miembro: trazo de tinta ancho y encima el color (truco del contorno)
const miembro = (d, color, g = 30) => `<path d="${d}" fill="none" stroke="${T}" stroke-width="${g + 12}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mano = (x, y, piel) => `<circle cx="${x}" cy="${y}" r="17" fill="${piel}" stroke="${T}" stroke-width="6"/>`;

function peinado(tipo, c) {
  if (tipo === "calvo") return { atras: "", delante: `<path d="M104 96 C120 84 180 84 196 96" fill="none" stroke="${c}" stroke-width="6" opacity=".5"/>` };
  if (tipo === "largo") return {
    atras: `<path d="M84 140 C80 70 110 50 150 50 C190 50 220 70 216 140 L222 250 C200 262 100 262 78 250 Z" fill="${c}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`,
    delante: `<path d="M90 130 C92 82 120 64 150 64 C182 64 210 82 210 130 C190 108 170 96 140 100 C120 104 104 116 90 130 Z" fill="${c}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` };
  if (tipo === "rizado") return {
    atras: `<g fill="${c}" stroke="${T}" stroke-width="6">${[[92, 110, 30], [112, 74, 32], [150, 58, 34], [188, 74, 32], [208, 110, 30], [86, 148, 22], [214, 148, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`,
    delante: `<g fill="${c}" stroke="${T}" stroke-width="6">${[[118, 92, 22], [150, 84, 24], [182, 92, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>` };
  if (tipo === "mono") return {
    atras: `<circle cx="150" cy="48" r="30" fill="${c}" stroke="${T}" stroke-width="6"/>`,
    delante: `<path d="M88 130 C88 80 116 66 150 66 C184 66 212 80 212 130 C196 104 176 94 150 94 C124 94 104 104 88 130 Z" fill="${c}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` };
  return { atras: "", delante: `<path d="M86 126 C84 76 116 60 152 62 C188 64 216 82 212 128 C204 110 186 100 166 102 C150 90 120 92 104 104 C96 110 90 118 86 126 Z" fill="${c}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` };
}

function boca(cara) {
  if (cara === "sorpresa") return `<ellipse cx="150" cy="176" rx="11" ry="14" fill="#4A1420" stroke="${T}" stroke-width="5"/>`;
  if (cara === "serio") return `<path d="M136 176 H164" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>`;
  if (cara === "triste") return `<path d="M134 182 C142 170 158 170 166 182" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>`;
  return `<path d="M130 168 C138 186 162 186 170 168 Z" fill="#4A1420" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M136 170 H164" stroke="#fff" stroke-width="5"/>`;
}

export function persona({ ancho = 260, pose = "quieto", cara = "sonrie", pelo, colorPelo, piel, ropa, pantalon, semilla = 1 } = {}) {
  const r = azar(semilla * 977 + 13), elige = (l) => l[Math.floor(r() * l.length)];
  pelo = pelo || elige(PEINADOS); colorPelo = colorPelo || elige(PELOS); piel = piel || elige(PIELES);
  ropa = ropa || elige(ROPAS); pantalon = pantalon || elige(PANTALONES);
  const p = peinado(pelo, colorPelo), ropa2 = oscuro(ropa), piel2 = oscuro(piel, 0.86);
  // los brazos según la pose: [hombro → codo → mano] a cada lado
  const B = {
    quieto: [["M104 252 C92 290 88 320 90 352", [90, 356]], ["M196 252 C208 290 212 320 210 352", [210, 356]]],
    contento: [["M104 250 C80 220 70 180 66 140", [64, 132]], ["M196 250 C220 220 230 180 234 140", [236, 132]]],
    senala: [["M104 252 C92 290 88 320 90 352", [90, 356]], ["M196 250 C230 240 256 232 284 222", [290, 220]]],
    duda: [["M104 252 C92 290 88 320 90 352", [90, 356]], ["M196 252 C226 290 214 230 182 200", [178, 196]]],
    lleva: [["M104 252 C96 290 110 310 130 314", [134, 314]], ["M196 252 C204 290 190 310 170 314", [166, 314]]],
  }[pose] || [];
  const cuerpo = `M100 236 C110 226 190 226 200 236 L212 380 C190 392 110 392 88 380 Z`;
  return `<svg viewBox="0 0 300 520" width="${ancho}" height="${Math.round((ancho * 520) / 300)}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;display:block">
 <g transform="translate(-12 10)" fill="url(#k-puntos)" stroke="none"><circle cx="150" cy="140" r="70"/><path d="${cuerpo}"/><rect x="108" y="360" width="84" height="140" rx="20"/></g>
 ${p.atras}
 ${miembro("M128 370 L124 470", pantalon, 34)}${miembro("M172 370 L176 470", pantalon, 34)}
 <path d="M96 486 C96 466 118 462 134 470 L136 494 H100 Z" fill="${T}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
 <path d="M204 486 C204 466 182 462 166 470 L164 494 H200 Z" fill="${T}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
 <path d="${cuerpo}" fill="${ropa}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
 <path d="M200 240 L212 380 C200 386 186 388 172 390 C186 340 190 290 190 236 Z" fill="${ropa2}" stroke="none"/>
 <path d="${cuerpo}" fill="none" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
 <path d="M130 228 L150 252 L170 228" fill="${piel}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
 ${B.map(([d, [x, y]]) => miembro(d, ropa, 28) + mano(x, y, piel)).join("")}
 ${pose === "senala" ? `<path d="M300 214 L320 208" stroke="${T}" stroke-width="16" stroke-linecap="round"/><path d="M300 214 L320 208" stroke="${piel}" stroke-width="7" stroke-linecap="round"/>` : ""}
 <rect x="136" y="196" width="28" height="34" fill="${piel2}" stroke="${T}" stroke-width="5"/>
 <ellipse cx="86" cy="146" rx="13" ry="18" fill="${piel}" stroke="${T}" stroke-width="5"/><ellipse cx="214" cy="146" rx="13" ry="18" fill="${piel}" stroke="${T}" stroke-width="5"/>
 <path d="M150 64 C196 64 216 96 216 140 C216 188 188 214 150 214 C112 214 84 188 84 140 C84 96 104 64 150 64 Z" fill="${piel}" stroke="${T}" stroke-width="6"/>
 <path d="M96 170 C110 200 134 208 150 208 C176 208 198 194 208 166 C200 200 178 214 150 214 C120 214 100 196 96 170 Z" fill="${piel2}" stroke="none"/>
 ${p.delante}
 <g fill="${T}"><ellipse cx="128" cy="142" rx="9" ry="11"/><ellipse cx="172" cy="142" rx="9" ry="11"/></g>
 <g fill="#fff"><circle cx="131" cy="138" r="3.4"/><circle cx="175" cy="138" r="3.4"/></g>
 <path d="M114 ${cara === "sorpresa" ? 114 : cara === "triste" ? 124 : 120} L138 ${cara === "triste" ? 118 : 118} M162 ${cara === "triste" ? 118 : 118} L186 ${cara === "sorpresa" ? 114 : cara === "triste" ? 124 : 120}" stroke="${colorPelo === "#8A857E" ? T : colorPelo}" stroke-width="7" stroke-linecap="round"/>
 <path d="M150 148 C146 158 144 164 152 166" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="114" cy="166" rx="13" ry="7" fill="#E0806E" opacity=".55"/><ellipse cx="186" cy="166" rx="13" ry="7" fill="#E0806E" opacity=".55"/>
 ${boca(cara)}
</svg>`;
}

// una fila de n personas distintas (cada una con su semilla), para «la gente», «tus clientes», «el equipo»
export const gente = (n, { ancho = 160, semilla = 3, poses = ["quieto"], caras = ["sonrie"], solape = 0.18 } = {}) =>
  `<div style="display:flex;align-items:flex-end;justify-content:center">${Array.from({ length: n }, (_, k) =>
    `<div style="margin-left:${k ? -ancho * solape : 0}px">${persona({ ancho, semilla: semilla + k * 7, pose: poses[k % poses.length], cara: caras[k % caras.length] })}</div>`).join("")}</div>`;
