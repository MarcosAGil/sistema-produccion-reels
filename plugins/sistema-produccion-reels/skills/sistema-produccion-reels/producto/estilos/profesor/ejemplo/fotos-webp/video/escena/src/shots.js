// Fotos en WebP (los primeros 15 s de una clase sobre cómo hacer que una tienda online cargue antes).
// Dos planos: 01 la tienda que no carga y las visitas que se van; cortina de puntos en «Paso»; 02 el paso uno.
import { v } from "/escena/voz.js";
import { piezas, el, pon, caja } from "./piezas.js";
import { zapatilla, movil, rueda } from "./dibujos.js";
import { range, kf, smooth, easeOut, easeIn, back, lerp, azar, numero } from "./anim.js";

export const DURATION = v.duracion;

// las palabras que mueven algo (sonidos.js usa las mismas)
const f = (n) => v.frase(n);
export const T = {
  tienda: v.t("tienda"), tres: v.t("tres"), segundos: v.t("segundos"), cargar: v.t("cargar"),
  en: f(2).inicio, movil: f(2).t("móvil"), pct53: f(2).t("53 %"), de: f(2).t("de"), visitas: f(2).t("visitas"), finVisitas: f(2).fin,
  paso: f(3).inicio, uno: f(3).t("uno"), pasa: f(3).t("pasa"), fotos: f(3).t("fotos"), webp: f(3).t("WebP"), fin3: f(3).fin,
  pesan: f(4).inicio, p25: f(4).t("25"), p34: f(4).t("34 %"), menos: f(4).t("menos"), misma: f(4).t("misma"), calidad: f(4).t("calidad"),
};
// la cortina: empieza cuando acaba «visitas» y tapa la página justo antes de «Paso» (ahí se cambia de plano)
export const CORTE = T.paso - 0.04;
export const CORTINAS = [CORTE - 0.3];
// la segunda tarjeta del plano 02 escribe hasta aquí (el comando, 34 letras a 0,05 s, desde «uno»)
export const FIN_ESCRIBE = T.uno + 1.4;

// el profesor: saluda al empezar, señala cada punto nuevo, asiente con los títulos y los sellos, mira lo que llega
export const GESTOS = {
  saluda: [-0.7],
  senala: [T.tres + 0.05, T.uno],
  asiente: [T.tres + 0.25, T.visitas + 0.26, CORTE + 0.35, FIN_ESCRIBE + 0.1, T.misma + 0.26],
  cejas: [T.tres, T.pct53, T.p25, T.p34],
  mira: [[0.0, -9, -6, 1.2], [T.en, -10, -4, 1.4], [T.pct53, -9, -6, 1.2], [CORTE + 0.2, -9, -8, 1.0], [FIN_ESCRIBE, -10, -5, 0.9], [T.pesan, -10, -5, 1.4], [T.p34, -9, -6, 1.0]],
};

// ---------- 01 · la tienda que no carga ----------
// la ventana de una tienda online con unas zapatillas de correr a la venta: la foto llega borrosa entera y se va
// enfocando a trozos de arriba abajo, la barra roja no llega, el botón de comprar no deja de cargar y el reloj de la
// barra de direcciones pasa de 3 s. En «En el móvil» la página se aparta y entran cien visitas; en «53 %» se marcan 53
// en rojo y se van por la izquierda.
export function tienda({ capa }) {
  const P = piezas(capa);
  P.titulo("TU *TIENDA*", { y: 430, entra: 0, sale: T.tres + 0.06 });
  P.titulo("3 *SEGUNDOS*", { y: 430, entra: T.tres });
  const c = P.tarjeta({ y: 680, x: 60, ancho: 960, entra: 0 });
  const win = P.ventana(c, { url: "tu-tienda.com", alto: 560 });
  // el reloj de la carga, a la derecha de la dirección; el móvil, a su izquierda (sale en «móvil»)
  const reloj = el("div", null, "0,0 s", win.url.parentNode);
  reloj.style.cssText = "font:500 32px JMono;color:#1E1C1A;min-width:124px;text-align:right;margin-right:6px";
  const mov = el("div", null, movil(26), win.url);
  mov.style.cssText = "margin-right:14px;display:flex;align-items:center;order:-1";
  // la página: la foto, el nombre y el precio en gris (aún no han llegado) y el botón de comprar, cargando
  const pg = win.pagina;
  const foto = el("div", null, null, pg);
  foto.style.cssText = "position:absolute;left:34px;top:36px;width:560px;height:488px;border-radius:12px;background:#F3EDE4;overflow:hidden;border:3px solid #1E1C1A";
  const borrosa = el("div", null, zapatilla(540), foto), nitida = el("div", null, zapatilla(540), foto);
  for (const z of [borrosa, nitida]) z.style.cssText = "position:absolute;left:4px;top:76px";
  borrosa.style.filter = "blur(13px)";
  const textos = [[630, 52, 290, 36], [630, 108, 210, 36], [630, 200, 150, 54], [630, 300, 290, 22], [630, 338, 250, 22]];
  const grises = textos.map(([x, y, w, h]) => { const d = el("div", null, null, pg); d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${h / 2}px;background:#E6E2DB`; return d; });
  const boton = el("div", null, null, pg);
  boton.style.cssText = "position:absolute;left:630px;top:420px;width:290px;height:78px;border-radius:39px;background:#D9D4CC;border:3px solid #BDB7AE";
  const rd = el("div", null, rueda(52), boton);
  rd.style.cssText = "position:absolute;left:116px;top:10px";
  const contenido = [foto, ...grises, boton];

  // las cien visitas: una rejilla de 10 × 10 a la izquierda de la página (la derecha queda para el sello)
  const r = azar(53), orden = Array.from({ length: 100 }, (_, i) => i).sort(() => r() - 0.5);
  const seVa = new Set(orden.slice(0, 53));
  const puntos = [];
  for (let i = 0; i < 100; i++) {
    const d = el("div", null, null, pg), col = i % 10, fila = Math.floor(i / 10);
    d.style.cssText = `position:absolute;width:34px;height:34px;border-radius:50%;border:3px solid #1E1C1A;background:#1E1C1A;left:${44 + col * 56}px;top:${36 + fila * 50}px;z-index:5`;
    puntos.push({ d, col, fila, rojo: seVa.has(i), k: orden.indexOf(i), retraso: r() });
  }
  win.carga.style.zIndex = 6;
  P.aro(reloj, { a: T.segundos, sale: T.en, hueco: 16 });
  // «SE VAN», en la columna derecha de la página, que se ha quedado vacía (no tapa las visitas)
  const pgc = caja(pg);
  P.sello("SE VAN", { x: pgc.x + 610, y: pgc.y + 210, a: T.visitas, sale: CORTE + 0.05 });

  return {
    update(lt, t) {
      P.en(t);
      // el reloj: corre deprisa hasta 3,0 s en «tres», luego sigue despacio; desde 3 s, en rojo
      const s = t < T.tres ? (3 * t) / T.tres : 3 + (t - T.tres) * 0.55;
      reloj.textContent = numero(s, 1) + " s";
      reloj.style.color = s >= 3 ? "#D7372C" : "#1E1C1A";
      // la barra de carga: avanza y se atasca
      win.carga.style.transform = `scaleX(${kf(t, [[0, 0.04], [1.2, 0.22], [2.6, 0.33], [6.5, 0.39]], easeOut).toFixed(4)})`;
      // la foto: llega borrosa entera (se reconoce la zapatilla) y se enfoca a trozos de arriba abajo, a saltos
      borrosa.style.opacity = kf(t, [[0, 0.35], [0.5, 1]]).toFixed(3);
      const baja = Math.floor(kf(t, [[0.25, 0], [1.0, 0.3], [1.9, 0.55], [2.8, 0.7], [6, 0.78]]) * 14) / 14;
      nitida.style.clipPath = `inset(0 0 ${(100 - baja * 100).toFixed(1)}% 0)`;
      rd.style.transform = `rotate(${Math.floor(t * 12) * 36}deg)`;
      // los grises laten un poco (cargando)
      const late = 0.75 + 0.25 * Math.sin(t * 6);
      grises.forEach((g, k) => { g.style.opacity = (late * (k % 2 ? 0.95 : 1)).toFixed(3); });
      // «En el móvil»: el móvil al lado de la dirección; la página se aparta y entran las visitas
      pon(mov, { o: range(t, T.movil - 0.05, T.movil + 0.15), s: back(range(t, T.movil - 0.05, T.movil + 0.3), 2.5) });
      const aparta = range(t, T.en - 0.05, T.en + 0.35);
      for (const n of contenido) n.style.opacity = (1 - 0.9 * aparta).toFixed(3);
      for (const p of puntos) {
        const a = T.en + 0.02 + p.fila * 0.06 + p.col * 0.012, u = range(t, a, a + 0.25);
        // en «53 %» se ponen rojos, en un orden al azar; después se van por la izquierda, por columnas
        const roja = p.rojo && t >= T.pct53 + (p.k / 53) * 0.45;
        p.d.style.background = roja ? "#D7372C" : "#1E1C1A";
        const sale = T.pct53 + 0.62 + p.col * 0.07 + p.retraso * 0.25, w = p.rojo ? easeIn(range(t, sale, sale + 0.55)) : 0;
        pon(p.d, { o: u > 0 ? 1 : 0, s: back(u, 2.2) * (1 - 0.3 * w), x: -900 * w, y: -60 * Math.sin(w * Math.PI) });
      }
      return {
        etiqueta: "// 01 · el problema",
        dato: t >= T.pct53 ? { rotulo: "SE VAN", valor: 53, a: T.pct53, despues: " %" } : null,
        mueve: [1 + 0.012 * smooth(t / 7), 0],
      };
    },
  };
}

// ---------- 02 · paso uno: las fotos en WebP ----------
// «PASA A WEBP» y la carpeta de fotos con la foto de las zapatillas en JPEG; en «uno», la insignia #1 y el terminal que
// escribe el comando; al acabar, la misma foto en WebP. En «Pesan» llega lo que pesa cada una: la barra de JPEG entera
// y la de WebP, que se encoge a −25 % en «25» y a −34 % en «34 %»; el aro en «menos» y el sello en «misma».
export function webp({ capa }) {
  const P = piezas(capa);
  P.titulo("PASA A *WEBP*", { y: 430, entra: CORTE + 0.12 });
  const y1 = 712, sale1 = T.pesan + 0.05;
  const c = P.tarjeta({ y: y1, x: 60, ancho: 960, entra: CORTE + 0.24, pestana: "fotos/", sale: sale1 });
  const fila = el("div", null, null, c);
  fila.style.cssText = "display:flex;gap:40px;justify-content:center";
  const fotos = ["foto.jpg", "foto.webp"].map((nombre, k) => {
    const t0 = el("div", null, null, fila);
    const img = el("div", null, zapatilla(400), t0);
    img.style.cssText = `width:420px;height:280px;border-radius:12px;border:3px solid #1E1C1A;background:#F3EDE4;display:flex;align-items:center;justify-content:center;overflow:hidden`;
    const n = el("div", "fila" + (k ? " marca" : ""), `<svg class="ico" viewBox="0 0 50 44"><rect x="5" y="5" width="40" height="34" rx="4" fill="#fff" stroke="#1E1C1A" stroke-width="3"/><circle cx="17" cy="16" r="4" fill="#D7372C"/><path d="M8 35l12-12 8 8 6-5 9 9" fill="none" stroke="#1E1C1A" stroke-width="3" stroke-linejoin="round"/></svg><span>${nombre}</span>`, t0);
    n.style.marginTop = "14px";
    return t0;
  });
  P.entra(fotos[1], FIN_ESCRIBE + 0.05, { dy: 30, s: 0.85 });
  P.late(fotos[1], T.webp + 0.3 > FIN_ESCRIBE + 0.5 ? T.webp + 0.3 : FIN_ESCRIBE + 0.55);
  const alto = c._caja.offsetHeight;
  P.insignia(1, { x: 60 + 960 - 140, y: y1 - 50, a: T.uno - 0.06, sale: sale1 });
  P.terminal("cwebp -q 80 foto.jpg -o foto.webp", { y: y1 + alto + 28, entra: T.uno - 0.1, escribe: T.uno, sale: sale1 });

  // lo que pesa la misma foto: la barra de JPEG entera y la de WebP, que se encoge a tres cuartos y a dos tercios
  const y2 = 712;
  const c2 = P.tarjeta({ y: y2, x: 60, ancho: 960, entra: T.pesan + 0.12, pestana: "lo que pesa la misma foto" });
  const webpEn = (t) => (t < T.p25 ? 100 : t < T.p34 ? lerp(100, 75, easeOut(range(t, T.p25, T.p25 + 0.6))) : lerp(75, 66, easeOut(range(t, T.p34, T.p34 + 0.6))));
  const [, fw] = P.barras(c2, [
    { nombre: "JPEG", valor: 100, texto: () => "" },
    { nombre: "WebP", valor: 100, valorEn: webpEn, texto: (t, x) => (t < T.p25 ? "" : "−" + numero(100 - x) + " %") },
  ], { max: 100 });
  for (const b of c2.querySelectorAll(".cmp")) b.style.margin = "18px 0 34px";
  for (const b of c2.querySelectorAll(".barra")) b.style.height = "84px"; // barras gruesas: es lo que se mira
  for (const b of c2.querySelectorAll(".nombre")) b.style.fontSize = "56px";
  for (const b of c2.querySelectorAll(".val .num")) b.style.fontSize = "110px";
  const num = fw.querySelector(".num");
  num.textContent = "−34 %";
  P.aro(caja(num), { a: T.menos, hueco: 22 });
  P.sello("MISMA CALIDAD", { x: 80, y: y2 + c2._caja.offsetHeight + 36, a: T.misma, giro: -5 });

  return {
    update(lt, t) {
      P.en(t);
      return {
        etiqueta: "// 02 · paso uno",
        dato: t >= T.uno ? { rotulo: "PASO", valor: 1, a: T.uno } : null,
        mueve: [1 + 0.012 * smooth(lt / 8), 0],
      };
    },
  };
}

export const SHOTS = [
  { start: 0, end: CORTE, build: tienda, tr: "puntos" },
  { start: CORTE, end: DURATION + 1, build: webp },
];
