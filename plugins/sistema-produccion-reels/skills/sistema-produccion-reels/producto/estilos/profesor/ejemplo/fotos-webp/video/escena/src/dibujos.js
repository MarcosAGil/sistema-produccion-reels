// Dibujos planos con contorno de tinta, como el profesor, para meter en una tarjeta (devuelven SVG en texto).
// Las cosas reales se dibujan inspiradas en las de verdad (silueta, proporciones, detalles), sin marca ni logo.
// Si un vídeo necesita otro objeto, se dibuja así en su shots.js y, si sirve para más, se trae aquí.
const T = "#1E1C1A", R = "#D7372C", G = "#8A857E";

// una zapatilla de correr de perfil (la puntera a la izquierda), inspirada en las de running de siempre: empeine de
// malla roja con la puntera y el contrafuerte del talón reforzados, la lengüeta que asoma, los cordones blancos con sus
// ojales, la tira para tirar del talón, la mediasuela gruesa de espuma (más alta en el talón, con la puntera que sube) y
// la suela negra con sus tacos. Sin logos ni marca.
export const zapatilla = (w = 500) => `
<svg viewBox="0 0 500 300" width="${w}" height="${(w * 300) / 500}" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="malla" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.5" fill="#A8241C"/></pattern></defs>
 <g stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M378 60 C386 44 410 46 410 64 L404 92 L382 90 Z" fill="#F6F3EE"/><path d="M388 62 C392 56 400 56 400 64 L398 80 L390 80 Z" fill="${T}" stroke="none"/>
  <path d="M300 74 C306 46 340 36 360 48 C366 64 360 86 350 104 L310 112 Z" fill="#B42A22"/>
  <path d="M40 206 C34 186 44 170 70 162 C110 150 150 134 190 112 C222 96 250 90 280 92 L316 96 C334 92 350 84 366 72 C384 66 410 70 428 86 C452 106 468 140 474 186 Z" fill="${R}"/>
  <path d="M40 206 C34 186 44 170 70 162 C110 150 150 134 190 112 C222 96 250 90 280 92 L316 96 C334 92 350 84 366 72 C384 66 410 70 428 86 C452 106 468 140 474 186 Z" fill="url(#malla)" stroke="none" opacity=".6"/>
  <path d="M40 206 C34 186 44 170 70 162 C92 156 110 152 124 150 C116 168 112 188 114 204 Z" fill="#B42A22"/>
  <path d="M474 186 C468 140 452 106 428 86 C418 78 404 74 392 74 C404 100 410 140 404 190 Z" fill="#B42A22"/>
  <path d="M150 176 C210 150 280 136 380 150" fill="none" stroke="#F6F3EE" stroke-width="8"/>
  <path d="M150 176 C210 150 280 136 380 150" fill="none" stroke-width="3"/>
  <path d="M188 116 C214 104 260 96 312 100" fill="none" stroke="#F6F3EE" stroke-width="12"/>
  <g fill="#F6F3EE" stroke-width="3"><circle cx="196" cy="114" r="6.5"/><circle cx="226" cy="104" r="6.5"/><circle cx="256" cy="98" r="6.5"/><circle cx="286" cy="97" r="6.5"/><circle cx="314" cy="99" r="6.5"/></g>
  <path d="M192 104 L214 124 M222 94 L244 116 M252 88 L274 110 M282 87 L302 108 M312 88 L326 104" fill="none" stroke="#F6F3EE" stroke-width="7"/>
  <path d="M192 104 L214 124 M222 94 L244 116 M252 88 L274 110 M282 87 L302 108 M312 88 L326 104" fill="none" stroke-width="2"/>
  <path d="M326 100 C336 108 344 116 348 128 C340 126 330 120 324 112" fill="#F6F3EE" stroke-width="3"/>
  <path d="M28 214 C26 198 36 192 52 194 L460 182 C480 182 490 196 488 214 C486 236 470 248 446 250 L90 250 C58 250 32 236 28 214 Z" fill="#F6F3EE"/>
  <path d="M80 226 C200 220 330 216 466 206" fill="none" stroke="${G}" stroke-width="3"/>
  <path d="M300 236 C330 222 370 216 420 220" fill="none" stroke="${G}" stroke-width="3"/>
  <path d="M30 228 C38 254 62 268 96 268 L444 268 C470 268 486 258 490 232 C484 244 468 250 446 250 L90 250 C60 250 40 242 30 228 Z" fill="${T}"/>
  <path d="M80 258 L94 268 M124 258 L138 268 M168 258 L182 268 M212 258 L226 268 M256 258 L270 268 M300 258 L314 268 M344 258 L358 268 M388 258 L402 268 M432 258 L444 266" stroke="#F6F3EE" stroke-width="3"/>
 </g>
</svg>`;

// un móvil pequeño, para poner al lado de una dirección o una cifra
export const movil = (w = 30) => `
<svg viewBox="0 0 30 46" width="${w}" height="${(w * 46) / 30}" xmlns="http://www.w3.org/2000/svg">
 <rect x="2.5" y="2.5" width="25" height="41" rx="5" fill="#fff" stroke="${T}" stroke-width="3"/>
 <path d="M11 7.5h8" stroke="${T}" stroke-width="3" stroke-linecap="round"/><circle cx="15" cy="37" r="2.4" fill="${R}"/>
</svg>`;

// la rueda de carga (gira con t: rotate en el nodo)
export const rueda = (w = 120) => `
<svg viewBox="0 0 120 120" width="${w}" height="${w}" xmlns="http://www.w3.org/2000/svg">
 ${Array.from({ length: 10 }, (_, k) => `<rect x="54" y="8" width="12" height="30" rx="6" fill="${T}" opacity="${(0.15 + (0.85 * k) / 9).toFixed(2)}" transform="rotate(${k * 36} 60 60)"/>`).join("")}
</svg>`;
