// texto.js: las letras del look plumilla. Tres letras, cada una para lo suyo:
//   Lora (serif de libro, 700)            rótulos, etiquetas y cifras: lo que se lee de un golpe
//   Instrument Serif cursiva              notas a mano, anotaciones al margen, lo que «dice» alguien
//   JetBrains Mono                        lo que sale en una pantalla: código, comandos, datos de una app
// Cada letra tiembla un poco con la línea (hierve) y entra escribiéndose de izquierda a derecha (frac).
// Las cifras grandes van huecas: rellenas de lápiz de color y trama, con contorno de tinta.
import { C, S, EZ, azar, clamp, claro, oscuro, forma, rrect, caja, trama, lapiz, trazo, salta, bbox } from "./tinta.js";

export const LETRA = { rotulo: '"Lora Plumilla", Georgia, serif', nota: '"Instrument Plumilla", Georgia, serif', mono: '"Mono Plumilla", Menlo, monospace' };
const fuente = (tipo, size, peso) => tipo === "nota" ? `italic 400 ${size}px ${LETRA.nota}` : tipo === "mono" ? `500 ${size}px ${LETRA.mono}` : `${peso ?? 700} ${size}px ${LETRA.rotulo}`;

export function ancho(str, size, tipo = "rotulo", peso) { const g = S.g; g.save(); g.font = fuente(tipo, size, peso); const w = g.measureText(str).width; g.restore(); return w; }

// un texto con su temblor. o: color, tipo ("rotulo" | "nota" | "mono"), peso, alinea ("izq" | "centro" | "der"),
// frac (lo escrito: de 0 a 1), rot, al. Devuelve su ancho.
export function letras(str, x, y, size, o = {}) {
  const g = S.g, tipo = o.tipo || "rotulo";
  g.save();
  g.font = fuente(tipo, size, o.peso); g.textBaseline = "alphabetic"; g.textAlign = "left";
  const w = g.measureText(str).width, x0 = o.alinea === "centro" ? -w / 2 : o.alinea === "der" ? -w : 0;
  const R = azar("txt", o.key ?? str, S.B);
  g.translate(x + R.n(0.8), y + R.n(0.8)); g.rotate((o.rot ?? 0) + R.n(0.004));
  const frac = clamp(o.frac ?? 1);
  if (frac <= 0) { g.restore(); return w; }
  if (frac < 1) { g.beginPath(); g.rect(x0 - 6, -size * 1.3, w * frac + 6, size * 1.9); g.clip(); }
  g.globalAlpha = o.al ?? 1; g.fillStyle = o.color || C.tinta;
  g.fillText(str, x0, 0);
  // un repaso finísimo de tinta: la letra se ve escrita, no impresa
  g.lineWidth = Math.max(0.6, size * 0.012); g.strokeStyle = o.color || C.tinta; g.strokeText(str, x0 + R.n(0.6), R.n(0.6));
  g.restore();
  return w;
}
// el rótulo de un plano: grande, en Lora, con un subrayado de lápiz de color que se dibuja después
export function rotulo(str, x, y, size = 84, o = {}) {
  const w = letras(str, x, y, size, { alinea: "centro", ...o });
  if (o.subraya !== false) {
    const x0 = o.alinea === "izq" ? x : o.alinea === "der" ? x - w : x - w / 2, k = clamp(((o.frac ?? 1) - 0.4) / 0.6);
    trazo([[x0 - 10, y + size * 0.22], [x0 + w * 0.5, y + size * 0.28], [x0 + w + 12, y + size * 0.2]], { w: size * 0.09, color: o.subraya || C.terracota, frac: k, key: "sub" + str, amt: 2.5, alfa: 0.85 });
  }
  return w;
}
// una nota a mano (cursiva), para anotar un dibujo o lo que piensa alguien
export const nota = (str, x, y, size = 64, o = {}) => letras(str, x, y, size, { tipo: "nota", ...o });
// texto de pantalla, que se teclea letra a letra: cuantas = cuántas letras se ven
export function mono(str, x, y, size = 40, o = {}) {
  const n = Math.min(o.cuantas ?? str.length, str.length);
  const w = letras(str.slice(0, n), x, y, size, { tipo: "mono", ...o, frac: 1 });
  if (o.cursor && Math.floor(S.t * 2.5) % 2 === 0) { const g = S.g; g.fillStyle = o.color || C.tinta; g.fillRect(x + w + 4, y - size * 0.8, size * 0.55, size * 0.95); }
  return w;
}

// una etiqueta de papel con borde de tinta y sombra rayada (el nombre de algo, un dato corto, un paso)
// o: size (54), color del papel, tinta, rot, s (escala: usa salta(t, t0) para que aparezca de un salto), tipo, ancla ("centro" | "izq")
export function etiqueta(str, x, y, o = {}) {
  const size = o.size ?? 54, s = o.s ?? 1; if (s <= 0.01) return;
  const w = ancho(str, size, o.tipo || "rotulo") + size * 1.0, h = size * 1.5, g = S.g;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -0.02); g.scale(s, s);
  const dx = o.ancla === "izq" ? 0 : -w / 2;
  forma(rrect(dx + 8, -h / 2 + 10, w, h, 12), { relleno: "rgba(58,36,23,0.25)", linea: false, key: "etsh" + str, tex: [{ k: "trama", a: 0.8, gap: 4.5, al: 0.5 }] });
  forma(rrect(dx, -h / 2, w, h, 12), { relleno: o.papel || C.papel, key: "et" + str, w: 3.5, tex: [{ k: "lapiz", c: oscuro(o.papel || C.papel, 0.12), al: 0.5, per: 90 }] });
  if (o.punto) { g.beginPath(); g.arc(dx + size * 0.45, 0, size * 0.16, 0, Math.PI * 2); g.fillStyle = o.punto; g.fill(); g.lineWidth = 2.5; g.strokeStyle = C.tinta; g.stroke(); }
  letras(str, dx + size * (o.punto ? 0.8 : 0.5), size * 0.34, size, { color: o.tinta || C.tinta, tipo: o.tipo, frac: o.frac, key: "ett" + str });
  g.restore();
  return w;
}
// una nota adhesiva con unas líneas a mano (lista de cosas, recordatorio). lineas: textos; marcas: cuántas tachadas con ✓
export function postit(x, y, w, h, lineas = [], o = {}) {
  const g = S.g, col = o.color || C.amarilloC;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? 0.05);
  forma(caja(10, 14, w, h), { crudo: true, relleno: "rgba(58,36,23,0.22)", linea: false, key: "pish", tex: [{ k: "trama", a: 0.8, gap: 4.5, al: 0.5 }] });
  forma(caja(0, 0, w, h), { relleno: col, key: "pi" + (o.key || ""), w: 3, tex: [{ k: "lapiz", c: oscuro(col, 0.15), al: 0.55, per: 70 }] });
  const size = o.size ?? Math.min(56, h / (lineas.length + 1.2));
  lineas.forEach((l, i) => nota(l, size * 0.5, size * (1.25 + i * 1.15), size, { frac: o.frac?.[i] ?? 1, key: "pil" + i }));
  g.restore();
}
// un bocadillo de cómic de tinta (lo que dice o piensa alguien). cola: [x, y] adonde apunta. o: piensa (nube), size
export function bocadillo(x, y, w, h, str, cola, o = {}) {
  const s = o.s ?? 1; if (s <= 0.01) return;
  const g = S.g; g.save(); g.translate(x, y); g.scale(s, s); g.translate(-x, -y);
  const [cx, cy] = cola;
  if (o.piensa) {
    for (let i = 1; i <= 2; i++) { const k = i / 3; forma(rrect(cx + (x - cx) * k - 12 * i, cy + (y + h / 2 - cy) * k - 12 * i, 24 * i, 20 * i, 10 * i), { relleno: C.papel, key: "bpc" + i, w: 3 }); }
  } else forma([[x - w * 0.12, y + h * 0.35], [cx, cy], [x + w * 0.08, y + h * 0.4]], { relleno: C.papel, key: "bcola", w: 3.5 });
  forma(rrect(x - w / 2, y - h / 2, w, h, o.piensa ? h * 0.5 : 34), { relleno: C.papel, key: "bo" + str, w: 4, tex: [{ k: "lapiz", c: "#e8d6b0", al: 0.45, per: 110 }] });
  g.fillStyle = C.papel; g.beginPath(); g.ellipse(x - w * 0.02, y + h * 0.42, w * 0.13, 10, 0, 0, Math.PI * 2); if (!o.piensa) g.fill();
  const size = o.size ?? 58;
  letras(str, x, y + size * 0.33, size, { alinea: "centro", tipo: o.tipo || "nota", frac: o.frac, key: "bt" + str });
  g.restore();
}

// una cifra grande, hueca: rellena de lápiz de color y trama por dentro y con contorno de tinta.
// o: color (relleno), alinea ("centro"), tipo (rotulo), al. Para que cuente: cifra(cuenta(t, 0, 1200, t0, 1.2), ...)
export function cifra(str, x, y, size = 220, o = {}) {
  const g = S.g, col = o.color || C.amarillo, tipo = o.tipo || "rotulo";
  g.save(); g.font = fuente(tipo, size, 700); g.textAlign = "left"; g.textBaseline = "alphabetic";
  const w = g.measureText(str).width, x0 = o.alinea === "izq" ? x : o.alinea === "der" ? x - w : x - w / 2;
  // la sombra de la cifra, rayada, un poco abajo a la derecha
  const M = g.getTransform(), k = Math.hypot(M.a, M.b) || 1;
  const pad = size * 0.25, cw = Math.ceil((w + pad * 2) * k), ch = Math.ceil(size * 1.5 * k);
  const off = document.createElement("canvas"); off.width = Math.max(1, cw); off.height = Math.max(1, ch);
  const o2 = off.getContext("2d"), antes = S.g;
  const hueco = (dx, dy, relleno, tex) => {
    o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, cw, ch); o2.setTransform(k, 0, 0, k, 0, 0);
    o2.font = g.font; o2.textBaseline = "alphabetic"; o2.fillStyle = relleno; o2.fillText(str, pad + dx, size * 1.08 + dy);
    o2.globalCompositeOperation = "source-atop"; S.g = o2;
    for (const t of tex) (t.k === "trama" ? trama : lapiz)({ x0: 0, y0: 0, x1: w + pad * 2, y1: size * 1.5 }, t);
    S.g = antes; o2.globalCompositeOperation = "source-over";
  };
  hueco(size * 0.05, size * 0.06, "rgba(58,36,23,0.22)", [{ k: "trama", a: 0.8, gap: 5, al: 0.6, key: "cfs" + str }]);
  g.drawImage(off, x0 - pad, y - size * 1.08, cw / k, ch / k);
  hueco(0, 0, col, [
    { k: "lapiz", c: claro(col, 0.55), al: 0.6, per: 140, key: "cfl" + str, dens: (px, py) => clamp(1.2 - py / (size * 1.1)) },
    { k: "trama", a: 0.75, gap: Math.max(5, size * 0.03), al: 0.45, w: 1.4, key: "cft" + str, dens: (px, py) => clamp((py - size * 0.55) / (size * 0.5)) },
  ]);
  g.drawImage(off, x0 - pad, y - size * 1.08, cw / k, ch / k);
  // el contorno de tinta, dos veces con su temblor
  const R = azar("cfo", str, S.B);
  g.lineJoin = "round"; g.strokeStyle = C.tinta;
  g.lineWidth = Math.max(3, size * 0.028); g.strokeText(str, x0 + R.n(1.2), y + R.n(1.2));
  g.lineWidth = Math.max(1.2, size * 0.01); g.globalAlpha = 0.6; g.strokeText(str, x0 + R.n(2.5), y + R.n(2.5));
  g.restore();
  return w;
}
// el número que cuenta de a hasta b entre t0 y t0 + d. o: dec (decimales), antes, despues (texto), miles (separador)
export function cuenta(t, a, b, t0, d = 1.2, o = {}) {
  const k = EZ.sale(clamp((t - t0) / d)), v = a + (b - a) * k, dec = o.dec ?? 0;
  let s = v.toFixed(dec);
  if (o.miles !== false) { const [e, f] = s.split("."); s = e.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (f ? "," + f : ""); }
  else s = s.replace(".", ",");
  return (o.antes || "") + s + (o.despues || "");
}
