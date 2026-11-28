// La música de fondo, hecha con código (la de monigotes, para cualquier estilo): un punteo suave que baja cuando habla
// la voz. Se pide en sonidos.js con `export const musica = [...]` (o una función de v que la devuelva), un tramo por
// entrada:
//   { tipo: "jugueton", desde, hasta, tono: "menor" | "mayor", campanas: true }   punteo de pizzicato, saltarín
//   { tipo: "intriga",  desde, hasta }                                         pasos sigilosos de caña y pizzicato
//   { tipo: "cuerdas",  desde, dura = 1.6, tono }                              un colchón de cuerda (un giro, un «Pero»)
//   { tipo: "brillo",   desde }                                                una frase corta de campanitas
// Todos con `nivel` (1 por defecto). La pista entera va `db` (-14 por defecto) por debajo de la voz típica y se aparta
// unos 7 dB cuando la voz habla. Adaptado de la música de monigotes (código MIT: estilos/LICENCIA-animation-skills.txt).
import { SR } from "./mezcla.mjs";

const midi = (m) => 440 * 2 ** ((m - 69) / 12);
let semilla = 3;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * 2 - 1;

// filtros de dos polos (paso bajo, paso alto), en el sitio
function biquad(x, fc, tipo) {
  const w = (2 * Math.PI * Math.min(fc, SR * 0.45)) / SR, cw = Math.cos(w), al = Math.sin(w) / (2 * Math.SQRT1_2);
  const [b0, b1, b2] = tipo === "bajo" ? [(1 - cw) / 2, 1 - cw, (1 - cw) / 2] : [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2];
  const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}
const bajo = (x, fc) => biquad(x, fc, "bajo"), alto = (x, fc) => biquad(x, fc, "alto");

// cuerda pulsada (Karplus-Strong)
function pulsa(f, dur) {
  const n = Math.floor(dur * SR), p = Math.max(2, Math.round(SR / f)), buf = new Float32Array(p), x = new Float32Array(n);
  for (let i = 0; i < p; i++) buf[i] = azar();
  for (let i = 0; i < n; i++) { const j = i % p, k = (i + 1) % p; x[i] = buf[j]; buf[j] = 0.5 * (buf[j] + buf[k]) * 0.996; }
  return x;
}
const cache = new Map();
function pizz(m, dur = 0.45) {
  const k = `p${m}:${dur}`;
  if (!cache.has(k)) {
    const x = alto(bajo(pulsa(midi(m), dur), 3500), 180);
    let pico = 0;
    for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = x[i] * Math.exp(-t * 7) + azar() * Math.exp(-t * 300) * 0.04; pico = Math.max(pico, Math.abs(x[i])); }
    for (let i = 0; i < x.length; i++) x[i] /= pico + 1e-9;
    cache.set(k, x);
  }
  return cache.get(k);
}
function campana(m, dur = 1.0) {
  const n = Math.floor(dur * SR), f = midi(m), x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    x[i] = (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 6) + 0.15 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 12))
      * Math.exp(-t * 3.5) * Math.min(1, t / 0.002) * 0.5;
  }
  return x;
}
function cana(m, dur = 0.22) {
  const n = Math.floor(dur * SR), f = midi(m), x = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR, ph = (f * t) % 1; x[i] = Math.sign(Math.sin(2 * Math.PI * ph)) * 0.6 + (2 * ph - 1) * 0.4; }
  bajo(x, 900);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= Math.min(1, t / 0.015) * Math.exp(-t * 6) * Math.min(1, (dur - t) / 0.03) * 0.5; }
  return x;
}
function cuerda(ms, dur) {
  const n = Math.floor(dur * SR), x = new Float32Array(n);
  for (const m of ms) for (const d of [-0.004, 0, 0.005]) {
    let ph = 0;
    for (let i = 0; i < n; i++) { ph += (midi(m) * (1 + d) * (1 + 0.003 * Math.sin((2 * Math.PI * 5 * i) / SR))) / SR; x[i] += (2 * (ph % 1) - 1) / (ms.length * 3); }
  }
  bajo(x, 1100);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= Math.min(1, t / 0.5) * Math.min(1, (dur - t) / 0.5); }
  return x;
}

const PULSO = 60 / 104;
const ACORDES = {
  menor: [[38, [62, 65, 69]], [43, [62, 67, 71]], [38, [62, 65, 69]], [45, [61, 64, 67]]], // Rem Sol Rem La7
  mayor: [[38, [62, 66, 69]], [43, [62, 67, 71]], [45, [61, 64, 69]], [38, [62, 66, 69]]], // Re Sol La Re
};
const MOTIVO = [[0, 74], [0.5, 77], [1, 81], [2, 79], [2.5, 77], [3, 76]];

export function hacerMusica(tramos, duracion) {
  const pista = new Float32Array(Math.ceil(duracion * SR));
  const pon = (x, t, g = 1) => { const i0 = Math.round(t * SR); for (let i = 0; i < x.length; i++) { const j = i0 + i; if (j >= 0 && j < pista.length) pista[j] += x[i] * g; } };
  for (const tr of tramos) {
    const g = tr.nivel ?? 1, t0 = tr.desde, t1 = Math.min(duracion, tr.hasta ?? duracion);
    if (typeof t0 !== "number" || !isFinite(t0)) throw new Error(`música: el tramo «${tr.tipo}» no tiene un «desde» válido.`);
    if (tr.tipo === "jugueton") {
      const prog = ACORDES[tr.tono || "menor"] || ACORDES.menor;
      for (let t = t0, c = 0; t < t1 - 0.05; t += 4 * PULSO, c++) {
        const [raiz, acorde] = prog[c % 4];
        pon(pizz(raiz, 0.5), t, 0.9 * g); pon(pizz(raiz + 7, 0.5), t + 2 * PULSO, 0.7 * g);
        for (const b of [1, 3]) for (const m of acorde) if (t + b * PULSO < t1) pon(pizz(m - 12, 0.3), t + b * PULSO, 0.28 * g);
        if (tr.campanas && c % 2 === 0) for (const [b, m] of MOTIVO) if (t + b * PULSO < t1) pon(campana(m), t + b * PULSO, 0.35 * g);
      }
    } else if (tr.tipo === "intriga") {
      const pasos = [38, 38, 41, 40, 39, 38, 36, 37];
      for (let t = t0, i = 0; t < t1 - 0.05; t += PULSO, i++) { pon(cana(pasos[i % 8] + 12, 0.2), t, 0.8 * g); pon(pizz(pasos[i % 8], 0.35), t, 0.6 * g); }
    } else if (tr.tipo === "cuerdas") {
      pon(cuerda(tr.tono === "mayor" ? [50, 54, 57, 62] : [50, 57, 62, 69], tr.dura ?? 1.6), t0, 0.35 * g);
    } else if (tr.tipo === "brillo") {
      for (const [b, m] of MOTIVO) pon(campana(m), t0 + b * PULSO * 0.5, 0.3 * g);
    } else throw new Error(`música: no hay ningún tipo «${tr.tipo}» (jugueton, intriga, cuerdas o brillo).`);
  }
  return bajo(pista, 6000);
}

// La pista lista para sumar a la voz: a `db` de su voz típica y apartándose cuando la voz habla.
export function nivelarMusica(pista, voz, db = -14) {
  const rms = (a, i0 = 0, i1 = a.length) => { let s = 0, n = 0; for (let i = i0; i < i1; i += 4) { s += a[i] * a[i]; n++; } return Math.sqrt(s / Math.max(1, n)); };
  // la voz típica: lo que suena en las ventanas en que habla
  const V = 2400, hablas = [];
  for (let i = 0; i + V <= voz.length; i += V) { const r = rms(voz, i, i + V); if (r > 0.01) hablas.push(r); }
  hablas.sort((a, b) => a - b);
  const tipica = hablas.length ? hablas[Math.floor(hablas.length * 0.7)] : 0.1, propia = rms(pista) || 1e-6;
  const gan = (tipica * 10 ** (db / 20)) / propia, sal = new Float32Array(pista.length);
  let env = 0;
  for (let i = 0; i < pista.length; i++) {
    const a = Math.abs(voz[i] || 0), k = a > env ? 1 - Math.exp(-1 / (0.05 * SR)) : 1 - Math.exp(-1 / (0.3 * SR));
    env += (a - env) * k;
    const aparta = 1 - 0.55 * Math.min(1, env / (tipica * 0.5));
    sal[i] = pista[i] * gan * aparta;
  }
  const fin = Math.min(sal.length, Math.round(0.3 * SR));
  for (let i = 0; i < fin; i++) sal[sal.length - 1 - i] *= i / fin; // se apaga en el último 0,3 s
  return sal;
}
