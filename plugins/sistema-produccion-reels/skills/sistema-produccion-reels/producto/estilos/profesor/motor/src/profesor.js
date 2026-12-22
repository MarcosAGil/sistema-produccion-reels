// El profesor: el personaje de dibujos que da la clase, abajo a la derecha, cortado por el pecho. Siempre el mismo
// (pelo rizado oscuro, gafas redondas, pajarita roja, jersey mostaza sobre camisa blanca), en todos los planos.
// Mueve la boca con la voz (las letras de cada palabra, en el segundo en que se dice), parpadea, mira lo que llega,
// asiente con los títulos y los sellos, levanta la mano para señalar cada punto nuevo y saluda al empezar.
// Todo sale de t: profesor.en(t, gestos).
//
//   gestos = { senala: [t...], saluda: [t...], asiente: [t...], mira: [[t, dx, dy, dura]...], cejas: [t...] }
//
// No se mueve de su sitio (x 430-1080, y 1320-1920; la cabeza empieza hacia y 1360): lo que se escribe va por encima de y 1330 y nunca le cae encima.
import { clamp, smooth, azar } from "./anim.js";

const NS = "http://www.w3.org/2000/svg";
const TINTA = "#1E1C1A", PIEL = "#B27A55", PIEL2 = "#9C6744", PELO = "#2A1D17", JERSEY = "#D9A13B", JERSEY2 = "#B8842B", ROJO = "#D7372C";

const SVG = `
<svg viewBox="0 0 640 660" xmlns="${NS}" style="width:100%;height:100%;overflow:visible">
 <defs>
  <pattern id="pf-puntos" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="5.5" cy="5.5" r="2.6" fill="${TINTA}"/></pattern>
  <clipPath id="pf-boca"><path id="pf-bocaClip" d="M0 0"/></clipPath>
 </defs>
 <g id="pf-todo">
  <g transform="translate(-26 12)" fill="url(#pf-puntos)">
   <path d="M60 680 C70 560 150 505 250 492 L390 492 C490 505 570 560 580 680 Z"/>
   <ellipse cx="320" cy="270" rx="172" ry="200"/>
  </g>
  <g stroke="${TINTA}" stroke-width="6" stroke-linejoin="round">
   <path d="M60 680 C70 560 150 505 250 492 L390 492 C490 505 570 560 580 680 Z" fill="${JERSEY}"/>
   <path d="M236 496 L320 600 L404 496 C380 490 260 490 236 496 Z" fill="#F6F3EE"/>
   <path d="M250 494 L300 540 L320 512 L340 540 L390 494" fill="#F6F3EE"/>
   <path d="M228 496 L320 608 L412 496" fill="none" stroke-width="10" stroke="${JERSEY2}"/>
   <path d="M150 560 C160 600 170 640 172 680" fill="none" stroke-width="5"/><path d="M490 560 C480 600 470 640 468 680" fill="none" stroke-width="5"/>
   <circle cx="320" cy="630" r="7" fill="${JERSEY2}" stroke-width="4"/>
  </g>
  <path d="M282 430 L282 500 C300 520 340 520 358 500 L358 430 Z" fill="${PIEL2}" stroke="${TINTA}" stroke-width="6" stroke-linejoin="round"/>
  <g id="pf-pajarita" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round" fill="${ROJO}">
   <path d="M320 520 L276 500 L280 548 Z"/><path d="M320 520 L364 500 L360 548 Z"/><rect x="309" y="509" width="22" height="22" rx="6"/>
  </g>
  <g id="pf-cabeza" stroke="${TINTA}" stroke-width="6" stroke-linejoin="round">
   <g fill="${PELO}">
    <circle cx="204" cy="176" r="58"/><circle cx="252" cy="122" r="62"/><circle cx="320" cy="104" r="66"/><circle cx="388" cy="122" r="62"/><circle cx="436" cy="176" r="58"/>
    <circle cx="192" cy="236" r="40"/><circle cx="448" cy="236" r="40"/>
   </g>
   <ellipse cx="190" cy="300" rx="22" ry="34" fill="${PIEL}"/><ellipse cx="450" cy="300" rx="22" ry="34" fill="${PIEL}"/>
   <path d="M196 250 C196 150 444 150 444 250 L444 300 C444 400 388 450 320 450 C252 450 196 400 196 300 Z" fill="${PIEL}"/>
   <path d="M204 330 C218 408 272 442 320 442 C368 442 422 408 436 330 C420 396 370 426 320 426 C270 426 220 396 204 330 Z" fill="${PIEL2}" stroke="none"/>
   <g fill="${PELO}"><circle cx="240" cy="180" r="34"/><circle cx="292" cy="160" r="36"/><circle cx="348" cy="160" r="36"/><circle cx="400" cy="180" r="34"/></g>
   <g id="pf-cejas" fill="${PELO}" stroke="none"><path d="M234 226 C250 210 288 208 302 220 L298 234 C284 226 254 228 240 238 Z"/><path d="M406 226 C390 210 352 208 338 220 L342 234 C356 226 386 228 400 238 Z"/></g>
   <g id="pf-ojos">
    <ellipse cx="272" cy="284" rx="24" ry="27" fill="#fff"/><ellipse cx="368" cy="284" rx="24" ry="27" fill="#fff"/>
    <g id="pf-pupilas" stroke="none"><circle cx="274" cy="288" r="12.5" fill="${TINTA}"/><circle cx="370" cy="288" r="12.5" fill="${TINTA}"/><circle cx="278.5" cy="282.5" r="4" fill="#fff"/><circle cx="374.5" cy="282.5" r="4" fill="#fff"/></g>
    <rect id="pf-parpadoI" x="244" y="254" width="56" height="62" fill="${PIEL}" stroke="none"/>
    <rect id="pf-parpadoD" x="340" y="254" width="56" height="62" fill="${PIEL}" stroke="none"/>
    <ellipse cx="272" cy="284" rx="24" ry="27" fill="none" stroke-width="4"/><ellipse cx="368" cy="284" rx="24" ry="27" fill="none" stroke-width="4"/>
   </g>
   <g id="pf-gafas" fill="rgba(255,255,255,0.10)" stroke-width="6">
    <circle cx="270" cy="286" r="44"/><circle cx="370" cy="286" r="44"/>
    <path d="M314 280 C318 270 322 270 326 280" fill="none"/><path d="M226 278 L198 270" fill="none"/><path d="M414 278 L442 270" fill="none"/>
   </g>
   <path d="M318 304 C312 324 306 340 318 346 C324 348 332 346 336 342" fill="none" stroke-width="5"/>
   <ellipse cx="232" cy="356" rx="22" ry="12" fill="#E0806E" stroke="none" opacity=".55"/><ellipse cx="408" cy="356" rx="22" ry="12" fill="#E0806E" stroke="none" opacity=".55"/>
   <g transform="translate(320 386) scale(1.9) translate(-200 -262)" stroke-width="3.2">
    <path id="pf-bocaFondo" d="M0 0" fill="#4A1420"/>
    <g clip-path="url(#pf-boca)" stroke="none"><rect id="pf-dientes" x="150" y="0" width="100" height="0" fill="#fff"/><ellipse id="pf-lengua" cx="200" cy="300" rx="16" ry="9" fill="#E8697A"/></g>
    <path id="pf-bocaLinea" d="M0 0" fill="none" stroke="${TINTA}" stroke-linecap="round" stroke-linejoin="round"/>
   </g>
  </g>
  <g id="pf-senala" stroke="${TINTA}" stroke-width="6" stroke-linejoin="round">
   <path d="M60 720 L60 560 C60 540 140 540 140 560 L140 720 Z" fill="${JERSEY}"/>
   <rect x="56" y="520" width="88" height="40" rx="12" fill="${JERSEY2}"/>
   <path d="M68 520 C60 470 66 440 84 432 L84 360 C84 340 112 340 112 360 L112 430 C130 426 146 440 144 462 L144 520 Z" fill="${PIEL}"/>
   <path d="M112 440 L112 470 M126 444 L126 476" fill="none" stroke-width="4"/>
  </g>
  <g id="pf-saluda" stroke="${TINTA}" stroke-width="6" stroke-linejoin="round">
   <path d="M500 720 L500 560 C500 540 580 540 580 560 L580 720 Z" fill="${JERSEY}"/>
   <rect x="496" y="520" width="88" height="40" rx="12" fill="${JERSEY2}"/>
   <path d="M506 522 C498 470 500 440 512 430 L512 380 C512 362 536 362 536 380 L536 420 L538 350 C538 332 564 332 564 350 L564 420 L566 366 C566 348 590 348 590 366 L590 440 C604 420 628 430 620 452 L590 522 Z" fill="${PIEL}"/>
  </g>
 </g>
</svg>`;

// ---------- la boca: de las letras de cada palabra (en castellano se dice como se escribe) ----------
// formas: 0 reposo, 1 cerrada (m b p v), 2 f, 3 redonda (o u), 4 abierta (a), 5 sonrisa (e i y), 6 media, 7 dientes (t d s n l...)
// cada una: [ancho, alto, sonrisa, dientes, redonda]
const FORMA = [[40, 0, 5, 0, 0], [38, 0, 2, 0, 0], [42, 9, 0, 1, 0], [24, 22, 0, 0, 1], [46, 30, 0, 0, 0], [52, 14, 0, 1, 0], [40, 18, 0, 0, 0], [44, 11, 0, 1, 0]];
const LETRA = {};
for (const c of "mbpv") LETRA[c] = 1;
LETRA.f = 2;
for (const c of "ou") LETRA[c] = 3;
LETRA.a = 4;
for (const c of "eiy") LETRA[c] = 5;
for (const c of "tdnlszrcgjkqxñ") LETRA[c] = 7;
const VOCAL = new Set("aeiou");
const U = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciseis", "diecisiete", "dieciocho", "diecinueve", "veinte"];
const D = ["", "", "veinti", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const C = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
function dicho(n) {
  if (n === 0) return "cero";
  if (n >= 1e6) return dicho(Math.floor(n / 1e6)) + "millones" + (n % 1e6 ? dicho(n % 1e6) : "");
  if (n >= 1000) return (n >= 2000 ? dicho(Math.floor(n / 1000)) : "") + "mil" + (n % 1000 ? dicho(n % 1000) : "");
  if (n >= 100) return (n === 100 ? "cien" : C[Math.floor(n / 100)]) + (n % 100 ? dicho(n % 100) : "");
  if (n <= 20) return U[n];
  if (n < 30) return "veinti" + U[n - 20];
  return D[Math.floor(n / 10)] + (n % 10 ? "y" + U[n % 10] : "");
}
function letras(texto) {
  let s = String(texto).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  s = s.replace(/\d+([.,]\d+)?/g, (m) => dicho(Number(m.replace(/\./g, "").replace(",", "."))) || "").replace(/%/g, "porciento").replace(/€/g, "euros");
  s = s.replace(/ch/g, "c").replace(/ll/g, "y").replace(/qu/g, "k").replace(/h/g, "").replace(/[^a-zñ]/g, "");
  const seq = [];
  for (const c of s) { const f = LETRA[c]; if (f !== undefined) seq.push([f, VOCAL.has(c) ? 1.4 : f === 1 ? 0.9 : 0.75]); }
  return seq.length ? seq : [[6, 1]];
}

// Si se usa más de un personaje, cada uno escucha sus intervalos en el mismo reloj.
export function crearProfesor(contenedor, voz, hablante = null) {
  if (hablante!==null && !/^[a-z][a-z0-9-]*$/.test(hablante)) throw Error('Identificador de hablante incorrecto.');
  const prefijo=hablante===null?'pf-':'pf-'+hablante+'-';
  contenedor.innerHTML = hablante===null ? SVG : SVG.replaceAll('pf-',prefijo);
  const $ = (id) => contenedor.querySelector('#' + prefijo + id);
  const n = { todo: $("todo"), cabeza: $("cabeza"), cejas: $("cejas"), pupilas: $("pupilas"), pI: $("parpadoI"), pD: $("parpadoD"),
    fondo: $("bocaFondo"), linea: $("bocaLinea"), clip: $("bocaClip"), dientes: $("dientes"), lengua: $("lengua"), senala: $("senala"), saluda: $("saluda") };
  const todas = voz?.palabras || [];
  const palabras = hablante===null ? todas : todas.filter(w=>w.hablante===hablante);
  const seqs = palabras.map((w) => letras(w.texto));
  // los parpadeos, con semilla
  const r = azar(7), parpadeos = [];
  for (let t = 1.4; t < 400;) { parpadeos.push(t); t += 2.4 + r() * 2.2; }

  // la forma de la boca en t: [ancho, alto, sonrisa, dientes, redonda]
  function crudo(t) {
    let lo = 0, hi = palabras.length - 1, k = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (palabras[m].inicio <= t) { k = m; lo = m + 1; } else hi = m - 1; }
    if (k < 0) return FORMA[0];
    const w = palabras[k];
    if (t > w.fin) return FORMA[0];
    const seq = seqs[k], tot = seq.reduce((s, x) => s + x[1], 0);
    let u = ((t - w.inicio) / Math.max(0.05, w.fin - w.inicio)) * tot, f = seq[seq.length - 1][0];
    for (const [sh, p] of seq) { if (u < p) { f = sh; break; } u -= p; }
    // la última letra de la palabra se cierra un poco al acabar (no se queda la boca abierta entre palabras)
    const cierre = 1 - 0.5 * clamp((t - (w.fin - 0.06)) / 0.06);
    const s = FORMA[f];
    return [s[0], s[1] * cierre, s[2], s[3], s[4]];
  }
  function boca(t) {
    if (hablante!==null && !palabras.some(w=>t>=w.inicio && t<w.fin)) return FORMA[0];
    // la media de los últimos fotogramas: se abre y se cierra sin saltos
    const pesos = [0.4, 0.3, 0.2, 0.1], acc = [0, 0, 0, 0, 0];
    pesos.forEach((p, i) => { const s = crudo(t - i / 60); for (let j = 0; j < 5; j++) acc[j] += s[j] * p; });
    return acc;
  }
  function trazo([w, h, sm, dt, rnd]) {
    const cx = 200, cy = 262, L = cx - w / 2, R = cx + w / 2;
    if (h < 2.5) return { fill: "M0 0", line: `M${L} ${cy - sm} Q${cx} ${cy + sm * 1.2} ${R} ${cy - sm}`, top: cy, bot: cy, teeth: 0, tongue: 0 };
    const top = cy - h * 0.28, bot = cy + h * 0.9, k = 0.35 + 0.2 * rnd;
    const d = `M${L} ${cy - sm} C${L + w * k * 0.5} ${top} ${R - w * k * 0.5} ${top} ${R} ${cy - sm} C${R - w * 0.1} ${bot} ${L + w * 0.1} ${bot} ${L} ${cy - sm}Z`;
    return { fill: d, line: d, top, bot, teeth: dt > 0.5 ? Math.min(9, h * 0.42) : Math.min(5, h * 0.2), tongue: h > 15 ? 1 : 0 };
  }
  const sube = (lista, t, dura) => { let v = 0; for (const p of lista || []) { const d = t - p; if (d >= 0 && d < dura + 0.5) v = Math.max(v, Math.min(smooth(d / 0.22), smooth((dura + 0.5 - d) / 0.3))); } return v; };

  return {
    en(t, g = {}) {
      const b = boca(t), m = trazo(b);
      n.fondo.setAttribute("d", m.fill); n.linea.setAttribute("d", m.line); n.clip.setAttribute("d", m.fill);
      n.dientes.setAttribute("y", m.top); n.dientes.setAttribute("height", m.teeth);
      n.lengua.setAttribute("cy", m.bot - 4); n.lengua.setAttribute("opacity", m.tongue);
      const abre = b[1] / 30, antes = boca(t - 0.05)[1] / 30;
      let nod = 0; for (const a of g.asiente || []) { const d = t - a; if (d >= 0 && d < 0.45) nod = Math.max(nod, Math.sin((d / 0.45) * Math.PI)); }
      const giro = 1.4 * Math.sin(t * 1.2) + 0.7 * Math.sin(t * 2.7 + 1) + (abre - antes) * 3;
      n.cabeza.setAttribute("transform", `rotate(${giro.toFixed(2)} 320 470) translate(0 ${(-4 * abre + 8 * nod).toFixed(2)})`);
      n.todo.setAttribute("transform", `translate(0 ${(2 * Math.sin(t * 1.9)).toFixed(2)})`);
      let tapa = 0; for (const p of parpadeos) { const d = t - p; if (d >= 0 && d < 0.16) { tapa = d < 0.07 ? d / 0.07 : 1 - (d - 0.07) / 0.09; break; } if (p > t) break; }
      for (const [el, cx] of [[n.pI, 272], [n.pD, 368]]) el.setAttribute("transform", `translate(0 254) scale(1 ${tapa.toFixed(3)}) translate(0 -254)`);
      let gx = 0, gy = 0; for (const [m0, dx, dy, dura] of g.mira || []) { const d = t - m0; if (d >= 0 && d < dura) { const e = Math.min(1, d / 0.12) * Math.min(1, (dura - d) / 0.2); gx = dx * e; gy = dy * e; } }
      n.pupilas.setAttribute("transform", `translate(${gx.toFixed(2)} ${gy.toFixed(2)})`);
      let ceja = nod; for (const c of g.cejas || []) { const d = t - c; if (d >= -0.05 && d < 0.45) ceja = Math.max(ceja, Math.sin(Math.min(1, (d + 0.05) / 0.5) * Math.PI)); }
      n.cejas.setAttribute("transform", `translate(0 ${(-9 * ceja).toFixed(2)})`);
      const s = sube(g.senala, t, 1.1);
      n.senala.setAttribute("transform", `translate(0 ${((1 - s) * 320).toFixed(1)}) rotate(${(-6 * s).toFixed(2)} 100 600)`);
      const w = Math.max(sube(g.saluda, t, 1.6), g.quieto ? 0 : 0);
      n.saluda.setAttribute("transform", `translate(0 ${((1 - w) * 320).toFixed(1)}) rotate(${(Math.sin(t * 9) * 7 * w).toFixed(2)} 540 600)`);
    },
  };
}
