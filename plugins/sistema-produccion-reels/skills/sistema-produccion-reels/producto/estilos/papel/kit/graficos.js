// Las gráficas: ejes que se dibujan, una serie que crece, barras de papel que se levantan de la hoja, un ranking,
// unidades que se encienden («7 de cada 10») y un rango con su media. Todo en coordenadas de la hoja y con el tiempo
// dicho desde fuera (u de 0 a 1, o un segundo de cada cosa), para que cada pieza llegue en su palabra.
import * as k from "#kit";
import { P, enHoja } from "./camara.js";
import { cifra, texto } from "./texto.js";
import { curva, discontinua, trazo } from "./trazos.js";
import { color, mezcla, tema } from "./paleta.js";

// Una caja de gráfica en la hoja: { x, y, ancho, alto } (x, y: la esquina de abajo a la izquierda, el origen) y la
// escala de sus valores. escala(caja, { min, max }) → { x(i, n), y(v), punto(i, n, v) }.
export function escala(caja, { min = 0, max = 1 } = {}) {
  return {
    caja,
    x: (i, n) => caja.x + (n <= 1 ? 0 : (i * caja.ancho) / (n - 1)),
    y: (v) => caja.y - ((v - min) / (max - min || 1)) * caja.alto,
    punto(i, n, v) { return [this.x(i, n), this.y(v)]; },
  };
}

// ejes(g, cam, caja, u, opciones): la línea de abajo (el cero) y las líneas finas de referencia, que se dibujan de
// izquierda a derecha con u (0 a 1). marcas: [{ v, texto }] en la escala de la caja (necesita esc); abajo: textos
// debajo del eje, repartidos (los meses, los pasos).
export function ejes(g, cam, caja, u = 1, { esc = null, marcas = [], abajo = [], color: col = "tinta", tamTexto = 30 } = {}) {
  if (u <= 0) return;
  const { x, y, ancho } = caja;
  for (const [i, m] of marcas.entries()) {
    const yy = esc.y(m.v), uu = k.suave(k.tramo(u, 0.08 * (i + 1), 0.6 + 0.08 * (i + 1)));
    if (uu <= 0) continue;
    discontinua(g, cam, [x, yy], [x + ancho, yy], uu, { ancho: 2, color: "suave", raya: 10, hueco: 10 });
    if (m.texto) texto(g, cam, x - 18, yy, m.texto, { tam: tamTexto, peso: 500, familia: "texto", color: "gris", alinea: "right", aparece: uu });
  }
  trazo(g, cam, curva([[x, y], [x + ancho, y]], { n: 12 }), k.suave(u), { ancho: 4, color: col });
  abajo.forEach((s, i) => {
    const xx = x + (abajo.length <= 1 ? 0 : (i * ancho) / (abajo.length - 1));
    texto(g, cam, xx, y + 44, s, { tam: tamTexto, peso: 500, familia: "texto", color: "gris", alinea: "center", aparece: k.tramo(u, 0.1 + (0.5 * i) / abajo.length, 0.3 + (0.5 * i) / abajo.length) });
  });
}

// barra(g, cam, x, y, ancho, alto, u, opciones): una barra de papel de color que crece desde (x, y) (el pie, en la
// hoja) hacia arriba hasta alto (o hacia la derecha, con tumbada: true). Se levanta un poco de la hoja y deja su
// sombra: es lo que le da volumen. u: cuánto ha crecido (0 a 1). Devuelve la punta (en la hoja).
//   color "tinta", "rojo", "verde"...; claro: 0 a 1, la mezcla hacia el papel (una barra secundaria)
//   rayada: true, rayada en diagonal (lo que se quita o falta)
export function barra(g, cam, x, y, ancho, alto, u = 1, { tumbada = false, color: col = "tinta", claro = 0, levanta = 8, radio = 6, al = 1, rayada = false } = {}) {
  const L = alto * Math.max(0, u);
  const [w, h, x0, y0] = tumbada ? [L, ancho, x, y - ancho / 2] : [ancho, L, x - ancho / 2, y - L];
  if (L > 0.5 && al > 0.003) {
    const relleno = claro ? mezcla(col, "fondo", claro) : tema[col] || col;
    enHoja(g, cam, x0, y0, () => {
      g.save(); g.globalAlpha *= al;
      g.shadowColor = `rgba(${tema.sombra},${tema.oscuro ? 0.8 : 0.32})`; g.shadowBlur = 8 + levanta * 2; g.shadowOffsetY = levanta;
      k.redondo(g, 0, 0, w, h, Math.min(radio, w / 2, h / 2)); g.fillStyle = relleno; g.fill();
      g.shadowColor = "rgba(0,0,0,0)";
      // la luz de arriba y el borde de sombra de abajo (el volumen del papel)
      const vg = tumbada ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, 0);
      vg.addColorStop(0, "rgba(255,255,255,0.16)"); vg.addColorStop(0.5, "rgba(255,255,255,0)"); vg.addColorStop(1, "rgba(0,0,0,0.12)");
      g.fillStyle = vg; g.fill();
      if (rayada) {
        g.save(); g.clip(); g.strokeStyle = color("fondo", 0.55); g.lineWidth = 6;
        for (let s = -h; s < w + h; s += 22) { g.beginPath(); g.moveTo(s, h); g.lineTo(s + h, 0); g.stroke(); }
        g.restore();
      }
      g.restore();
    }, levanta * 0.5);
  }
  return tumbada ? [x + L, y] : [x, y - L];
}

// Un ranking de barras tumbadas, una debajo de otra, que crecen cada una en su segundo (la palabra que la nombra).
//   filas: [{ valor, texto, t, color, icono(g, tam) }], en orden; max: el valor que llena el ancho
//   (x, y): el pie de la primera barra, a la izquierda; ancho: el largo que tiene el máximo; paso: de una fila a otra
// Cada fila: su barra crece en 0,45 s desde su t, su número corre con la punta y su texto entra encima.
export function ranking(g, cam, t, x, y, filas, { ancho = 760, grueso = 64, paso = 190, max = null, tam = 62, tamTexto = 34, dec = 0, sufijo = " %" } = {}) {
  const M = max ?? Math.max(...filas.map((f) => f.valor));
  filas.forEach((f, i) => {
    if (t < f.t - 0.05) return;
    const yy = y + i * paso, u = k.entra(k.tramo(t, f.t, f.t + 0.45)), col = f.color || "tinta";
    const fin = barra(g, cam, x, yy, grueso, (ancho * f.valor) / M, u, { tumbada: true, color: col, claro: f.claro || 0 });
    cifra(g, cam, fin[0] + 22, yy, Math.round(f.valor * u * Math.pow(10, dec)) / Math.pow(10, dec), { tam, dec, sufijo, alinea: "left", color: col === "tinta" ? "tinta" : col, sube: k.tramo(t, f.t, f.t + 0.15) });
    texto(g, cam, x + (f.icono ? 64 : 0), yy - grueso / 2 - 34, f.texto, { tam: tamTexto, peso: 600, color: "tinta", aparece: k.tramo(t, f.t + 0.05, f.t + 0.3) });
    if (f.icono) enHoja(g, cam, x + 22, yy - grueso / 2 - 34, () => { g.save(); g.globalAlpha *= k.tramo(t, f.t + 0.05, f.t + 0.3); f.icono(g, 44); g.restore(); });
  });
}

// unidades(g, cam, x, y, n, columnas, paso, dibuja): n cosas iguales en una cuadrícula (10 carritos, 50 estudios) con
// su centro en (x, y). dibuja(i, cx, cy) dibuja la i en su sitio de la hoja (cada una decide su color y su momento).
export function unidades(n, columnas, paso, x, y, pasoY = paso) {
  const filas = Math.ceil(n / columnas), out = [];
  for (let i = 0; i < n; i++) {
    const c = i % columnas, f = Math.floor(i / columnas), enFila = Math.min(columnas, n - f * columnas);
    out.push([x + (c - (enFila - 1) / 2) * paso, y + (f - (filas - 1) / 2) * pasoY]);
  }
  return out;
}

// Un rango sobre un eje (de a a b, en la escala esc de escalaX) con su media marcada: la banda gris de «van del 55 al 84 %» y la
// raya roja de la media. u: lo dibujado (0 a 1); media: el valor; uMedia: lo que ha bajado la raya de la media.
export function rango(g, cam, esc, yEje, a, b, u = 1, { media = null, uMedia = 0, grueso = 46, color: col = "tinta", colMedia = "rojo" } = {}) {
  const xa = esc.xv(a), xb = esc.xv(b);
  if (u > 0) {
    const m = (xa + xb) / 2, ua = k.suave(u);
    barra(g, cam, m - ((xb - xa) / 2) * ua, yEje, grueso, (xb - xa) * ua, 1, { tumbada: true, color: col, claro: 0.62 });
  }
  if (media != null && uMedia > 0) {
    const xm = esc.xv(media), h = 120 * k.entra(uMedia);
    trazo(g, cam, curva([[xm, yEje - h], [xm, yEje + h * 0.5]], { n: 4 }), 1, { ancho: 10, color: colMedia });
  }
}

// Una escala horizontal (de valores en x): escalaX(x0, x1, min, max) → { xv(v) }. Para un eje de porcentajes tumbado.
export const escalaX = (x0, x1, min, max) => ({ xv: (v) => x0 + ((v - min) / (max - min)) * (x1 - x0) });

// Las marcas de un eje horizontal: rayitas y sus números («0 %», «50 %»...) debajo, que entran con u.
export function marcasX(g, cam, esc, y, valores, u = 1, { sufijo = " %", tam = 30 } = {}) {
  valores.forEach((val, i) => {
    const uu = k.tramo(u, (0.6 * i) / valores.length, 0.4 + (0.6 * i) / valores.length);
    if (uu <= 0) return;
    const x = esc.xv(val);
    trazo(g, cam, curva([[x, y], [x, y + 18 * uu]], { n: 1 }), 1, { ancho: 3, color: "tinta" });
    texto(g, cam, x, y + 52, `${k.fmt(val)}${sufijo}`, { tam, peso: 500, familia: "texto", color: "gris", alinea: "center", aparece: uu });
  });
}

// Dónde sale en pantalla un punto de la hoja (para colocar un foco o un brillo encima de un dato): enPantalla(cam, x, y).
export const enPantalla = (cam, x, y) => P(cam, x, y);

// Una tarta de cartón pegada a la hoja: partes = [{ valor, color }], se dibuja con u (0 a 1) en el sentido del reloj
// desde arriba. separa: la parte que sale un poco hacia fuera (su índice) y cuánto (sale, de 0 a 1).
export function tarta(g, cam, x, y, r, partes, u = 1, { separa = -1, sale = 0, levanta = 10, al = 1 } = {}) {
  if (u <= 0 || al <= 0.003) return;
  const total = partes.reduce((a, p) => a + p.valor, 0);
  enHoja(g, cam, x, y, () => {
    g.save(); g.globalAlpha *= al;
    let a0 = -Math.PI / 2;
    const fin = -Math.PI / 2 + Math.PI * 2 * k.suave(Math.min(1, u));
    partes.forEach((p, i) => {
      const a1 = Math.min(fin, a0 + (p.valor / total) * Math.PI * 2);
      if (a1 > a0) {
        const m = (a0 + a1) / 2, d = i === separa ? r * 0.12 * k.entra(sale) : 0;
        g.save(); g.translate(Math.cos(m) * d, Math.sin(m) * d);
        g.shadowColor = `rgba(${tema.sombra},${tema.oscuro ? 0.7 : 0.3})`; g.shadowBlur = levanta * 2; g.shadowOffsetY = levanta;
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a0, a1); g.closePath(); g.fillStyle = tema[p.color] || p.color || tema.tinta; g.fill();
        g.shadowColor = "rgba(0,0,0,0)";
        const lg = g.createLinearGradient(0, -r, 0, r); lg.addColorStop(0, "rgba(255,255,255,0.2)"); lg.addColorStop(1, "rgba(0,0,0,0.1)"); g.fillStyle = lg; g.fill();
        g.strokeStyle = tema.tinta; g.lineWidth = Math.max(4, r * 0.03); g.lineJoin = "round"; g.stroke();
        g.restore();
      }
      a0 += (p.valor / total) * Math.PI * 2;
    });
    g.restore();
  }, levanta * 0.5);
}
