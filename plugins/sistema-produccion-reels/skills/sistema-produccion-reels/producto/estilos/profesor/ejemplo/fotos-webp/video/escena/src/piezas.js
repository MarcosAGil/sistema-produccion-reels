// Las piezas del estilo profesor: el título que cae de golpe, la tarjeta que se llena, las filas, el código y el chat
// que se escriben, las barras y las cifras que corren, el terminal, la insignia #N, el sello, la raya que tacha y el
// aro dibujado a mano. Son DOM y SVG sobre el papel; cada una sabe dónde está en cada segundo (en(t)).
//
// Se usan desde el build de un plano:
//   const P = piezas(capa);                        // capa: el div del plano
//   P.titulo("PASA A *WEBP*", { y: 450, entra: 3.1 });
//   const c = P.tarjeta({ y: 700, entra: 3.3, pestana: "fotos/" });
//   P.filas(c, [["foto.jpg", 0, "archivo"]], [3.5]);
//   ...
//   update(lt, t) { P.en(t); }                     // pone todas las piezas en ese segundo
//
// Los tiempos son segundos del vídeo (de la voz: v.t("palabra")). `sale` es cuándo se ha ido del todo.
import { clamp, range, back, golpe, easeOut, expoOut, numero, lerp } from "./anim.js";

const NS = "http://www.w3.org/2000/svg";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function el(tag, cls, html, padre) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (padre) padre.appendChild(e);
  return e;
}
// opacidad y transformación de un nodo
export function pon(n, { o = 1, x = 0, y = 0, s = 1, r = 0 } = {}) {
  n.style.opacity = o.toFixed(3);
  n.style.visibility = o <= 0.001 ? "hidden" : "visible";
  n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)}) rotate(${r.toFixed(2)}deg)`;
}
// dónde está un nodo en la pantalla, sin transformaciones (se mide al construir)
export function caja(n) {
  let x = 0, y = 0, m = n;
  while (m && m.id !== "stage") { x += m.offsetLeft; y += m.offsetTop; m = m.offsetParent; }
  return { x, y, w: n.offsetWidth, h: n.offsetHeight };
}

export const ICONOS = {
  carpeta: '<svg class="ico" viewBox="0 0 50 44"><path d="M3 9a4 4 0 0 1 4-4h12l5 5h19a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="#7FA6E0" stroke="#1E1C1A" stroke-width="3"/></svg>',
  archivo: '<svg class="ico" viewBox="0 0 50 44"><path d="M12 3h18l10 10v26a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#fff" stroke="#1E1C1A" stroke-width="3"/><path d="M15 20h18M15 27h14" stroke="#D7372C" stroke-width="3"/></svg>',
  imagen: '<svg class="ico" viewBox="0 0 50 44"><rect x="5" y="5" width="40" height="34" rx="4" fill="#fff" stroke="#1E1C1A" stroke-width="3"/><circle cx="17" cy="16" r="4" fill="#D7372C"/><path d="M8 35l12-12 8 8 6-5 9 9" fill="none" stroke="#1E1C1A" stroke-width="3" stroke-linejoin="round"/></svg>',
  si: '<svg viewBox="0 0 34 34" style="width:34px;height:34px"><path d="M6 18l7 7L28 9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  no: '<svg viewBox="0 0 34 34" style="width:34px;height:34px"><path d="M9 9l16 16M25 9L9 25" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
};

export function piezas(capa) {
  const lista = [];
  const P = { lista, capa };
  const add = (p) => { lista.push(p); return p; };
  P.en = (t) => { for (const p of lista) p.en(t); };

  // algo que entra con un pequeño rebote (de dx, dy, escala) en [a, a + dura] y se va antes de `sale`
  P.entra = (n, a, { dx = 0, dy = 30, s = 0.9, dura = 0.42, sale = Infinity, va = -30 } = {}) => add({ n, en(t) {
    if (a <= -1) { const k = 1 - easeOut(range(t, sale - 0.2, sale)); return pon(n, { o: k, y: va * (1 - k) }); }
    const u = range(t, a, a + dura), k = back(u), f = 1 - range(t, sale - 0.2, sale);
    pon(n, { o: Math.min(1, u * 3) * f, x: dx * (1 - k), y: dy * (1 - k) + va * (1 - f), s: lerp(s, 1, k) });
  } });

  // ---------- el título: «PASA A *WEBP*» (la palabra entre * en rojo y subrayada); «+» va más pequeño ----------
  P.titulo = (texto, { y = 450, entra = 0, sale = Infinity, va = -30, tam = 190 } = {}) => {
    const d = el("div", "titulo", null, capa);
    d.style.top = y + "px";
    const ws = [];
    for (const w of String(texto).trim().split(/\s+/)) {
      if (w === "+") { ws.push(el("span", "w mas", "+", d)); continue; }
      const rojo = /^\*.*\*$/.test(w), sp = el("span", "w" + (rojo ? " r" : ""), esc(w.replace(/\*/g, "")), d);
      if (rojo) {
        const sv = document.createElementNS(NS, "svg");
        sv.setAttribute("class", "subrayado"); sv.setAttribute("viewBox", "0 0 100 20"); sv.setAttribute("preserveAspectRatio", "none");
        sv.innerHTML = '<path d="M2 12 C 25 6, 60 5, 98 9" fill="none" stroke="#D7372C" vector-effect="non-scaling-stroke" style="stroke-width:9px;stroke-linecap:round"/>';
        sp.appendChild(sv); sp._raya = sv;
      }
      ws.push(sp);
    }
    // que quepa en una línea
    let fs = tam; d.style.fontSize = fs + "px";
    while (d.scrollWidth > d.clientWidth + 2 && fs > 90) { fs -= 6; d.style.fontSize = fs + "px"; }
    return add({ n: d, alto: fs, en(t) {
      const f = 1 - range(t, sale - 0.2, sale);
      d.style.opacity = f.toFixed(3); d.style.visibility = f <= 0 ? "hidden" : "visible";
      d.style.transform = `translateY(${(va * (1 - f)).toFixed(1)}px)`;
      ws.forEach((w, k) => {
        if (entra <= 0) pon(w, {}); // en el fotograma 0 ya está (es la portada)
        else { const u = range(t, entra + k * 0.09, entra + k * 0.09 + 0.26), g = golpe(u); pon(w, { o: u > 0 ? 1 : 0, s: lerp(1.3, 1, g), y: -20 * (1 - g) }); }
        // el subrayado se dibuja de izquierda a derecha
        if (w._raya) w._raya.style.clipPath = `inset(-50% ${entra <= 0 ? 0 : (100 - 104 * easeOut(range(t, entra + 0.3 + k * 0.09, entra + 0.65 + k * 0.09))).toFixed(1)}% -50% -5%)`;
      });
    } });
  };

  // ---------- la tarjeta: devuelve su interior (.tarjeta) para llenarlo ----------
  P.tarjeta = ({ y = 700, x = 110, ancho = 860, pestana = "", entra = 0, sale = Infinity, sombra = true, sinBorde = false, centro = null } = {}) => {
    const w = el("div", "caja", null, capa);
    w.style.left = x + "px"; w.style.width = ancho + "px"; w.style.top = y + "px";
    if (sombra) el("div", "sombra", null, w);
    const c = el("div", "tarjeta", null, w);
    if (sinBorde) { c.style.background = "transparent"; c.style.border = "none"; c.style.padding = "0"; }
    if (pestana) el("div", "pestana", esc(pestana), c);
    c._caja = w;
    // centro: [y0, y1], la coloca centrada en esa franja cuando se sabe su alto (P.centra())
    w._centro = centro;
    add({ n: w, en(t) {
      if (entra <= 0) { const f = 1 - range(t, sale - 0.2, sale); return pon(w, { o: f, y: -30 * (1 - f) }); }
      const u = range(t, entra, entra + 0.5), k = back(u, 1.4), f = 1 - range(t, sale - 0.2, sale);
      pon(w, { o: Math.min(1, u * 2.5) * f, y: 70 * (1 - k) - 30 * (1 - f), s: lerp(0.96, 1, k) });
    } });
    return c;
  };
  // coloca las tarjetas con centro en su franja (llámalo después de llenarlas)
  P.centra = (c, extra = 0) => { const w = c._caja; if (!w._centro) return; const [a, b] = w._centro; w.style.top = Math.round(a + Math.max(0, (b - a - w.offsetHeight - extra) / 2)) + "px"; };

  // ---------- dentro de una tarjeta ----------
  // filas de archivos: [[texto, nivel, icono ("carpeta" | "archivo" | "imagen")], ...]; tiempos[k] (null: ya está)
  P.filas = (c, filas, tiempos = [], { marca = -1 } = {}) => filas.map(([txt, nivel, ico], k) => {
    const f = el("div", "fila" + (marca === k ? " marca" : ""), (ICONOS[ico || (/\/$/.test(txt) ? "carpeta" : "archivo")] || "") + "<span>" + esc(txt) + "</span>", c);
    f.style.marginLeft = (nivel || 0) * 52 + "px";
    const a = tiempos[k] ?? -1;
    P.entra(f, a, { dx: -40, dy: 0, s: 1 });
    return f;
  });
  // código que se escribe letra a letra (una línea por tiempo)
  P.codigo = (c, lineas, tiempos = []) => lineas.map((ln, k) => {
    const s = esc(ln);
    const html = /^---\s*$/.test(ln) ? `<span class="g">${s}</span>` : /^#/.test(ln) ? `<span class="h">${s}</span>` : s.replace(/^(\s*[\w-]+:)/, '<span class="k">$1</span>').replace(/^(\s*[-*]|\s*\d+\.)/, '<span class="k">$1</span>');
    const f = el("div", "linea", html || "&nbsp;", c), a = tiempos[k] ?? -1, n = Math.max(1, ln.length), dura = Math.min(0.9, 0.035 * n);
    add({ n: f, en(t) { const u = a <= -1 ? 1 : range(t, a, a + dura); const q = Math.floor(u * n) / n; f.style.clipPath = `inset(0 ${(100 - q * 100).toFixed(1)}% 0 0)`; f.style.visibility = q > 0 ? "visible" : "hidden"; } });
    return f;
  });
  // mensajes de chat: [{ de: "tu" | "ia", texto }]
  P.chat = (c, msgs, tiempos = []) => msgs.map((m, k) => {
    const f = el("div", "msg " + (m.de === "ia" ? "ia" : "tu"), esc(m.texto), c);
    P.entra(f, tiempos[k] ?? -1, { dy: 30, s: 0.9 });
    return f;
  });
  // la consola: la tarjeta en negro, el comando que se escribe y sus líneas de salida («ok: ...» en rojo con ✓)
  P.consola = (c, cmd, salidas = [], tiempos = []) => {
    c.style.background = "#1E1C1A";
    const l = el("div", "term", `<span class="p">$ </span><span class="c">${esc(cmd)}</span>`, c), cs = l.querySelector(".c"), a = tiempos[0] ?? -1, n = Math.max(1, cmd.length);
    add({ n: cs, en(t) { const u = a <= -1 ? 1 : range(t, a, a + 0.045 * n); cs.style.clipPath = `inset(0 ${(100 - (Math.floor(u * n) / n) * 100).toFixed(1)}% 0 0)`; } });
    return salidas.map((o, k) => {
      const ok = /^ok:/i.test(o), f = el("div", "term", `<span class="${ok ? "ok" : "o"}">${esc(o.replace(/^ok:\s*/i, "✓ "))}</span>`, c);
      P.entra(f, tiempos[k + 1] ?? (a + 0.045 * n + 0.25 + k * 0.3), { dy: 14, s: 1 });
      return f;
    });
  };
  // barras que comparan: [{ nombre, valor, unidad, a (cuando se dice), muestra (cuando entra la fila), texto (lo que pone la cifra: fn(t) opcional) }]
  P.barras = (c, items, { max = null } = {}) => {
    const M = max ?? Math.max(...items.map((x) => x.valor));
    return items.map((it, k) => {
      const f = el("div", "cmp" + (k % 2 ? " b" : ""), null, c), top = el("div", "arriba", null, f);
      el("div", "nombre", esc(it.nombre), top);
      const val = el("div", "val", null, top), num = el("span", "num", null, val);
      if (it.unidad) el("small", null, esc(it.unidad), val);
      const barra = el("div", "barra", null, f), relleno = el("i", null, null, barra);
      P.entra(f, it.muestra ?? -1, { dx: -40, dy: 0, s: 1 });
      add({ n: f, en(t) {
        const a = it.a ?? -1;
        const u = a <= -1 ? 1 : range(t, a, a + 0.9);
        const valor = typeof it.valorEn === "function" ? it.valorEn(t) : it.valor * (1 - (1 - u) ** 3);
        num.textContent = it.texto ? it.texto(t, valor) : numero(valor);
        val.style.opacity = a <= -1 || t >= a ? "1" : "0";
        relleno.style.transform = `scaleX(${Math.max(0.012, (typeof it.valorEn === "function" ? valor : it.valor * expoOut(u)) / M).toFixed(4)})`;
      } });
      return f;
    });
  };
  // una cifra grande que corre cuando se dice
  P.cifra = (c, { valor, unidad = "", rotulo = "", a = -1, dec = 0, texto = null }) => {
    if (rotulo) el("div", "rotulo", esc(rotulo), c);
    const g = el("div", "grande", null, c), n = el("span", "num", null, g);
    if (unidad) el("div", "unidad", esc(unidad), g);
    add({ n, en(t) { const u = a <= -1 ? 1 : range(t, a, a + 0.9); const v = valor * (1 - (1 - u) ** 3); n.textContent = texto ? texto(v) : numero(v, dec); n.style.opacity = a <= -1 || t >= a - 0.02 ? "1" : "0"; } });
    return g;
  };
  // la lista con su bola: un ✓ rojo (o una ✕ negra con { texto, no: true }) en su tiempo
  P.lista = (c, items, tiempos = []) => items.map((it, k) => {
    const txt = typeof it === "string" ? it : it.texto, no = typeof it === "object" && it.no;
    const f = el("div", "item", null, c), bola = el("div", "bola", null, f);
    el("span", null, esc(txt), f);
    const m = el("div", null, no ? ICONOS.no : ICONOS.si, bola);
    m.style.background = no ? "var(--tinta)" : "var(--rojo)";
    const a = tiempos[k] ?? -1;
    if (a > -1) P.entra(f, a - 0.25, { dx: -30, dy: 0, s: 1 });
    add({ n: m, en(t) { const u = a <= -1 ? 1 : range(t, a, a + 0.35); pon(m, { o: u > 0 ? 1 : 0, s: back(u, 3) }); } });
    return f;
  });
  // antes y después: { titulo, lineas } a cada lado
  P.dos = (c, izq, der, tiempos = []) => {
    const cols = el("div", "cols", null, c);
    return [[izq, "var(--tinta)", ICONOS.no, "Antes"], [der, "var(--rojo)", ICONOS.si, "Después"]].map(([d, col, ic, def], k) => {
      const b = el("div", "col2", null, cols);
      el("h4", null, `<span style="background:${col}">${ic.replace("width:34px;height:34px", "width:24px;height:24px")}</span>${esc(d.titulo || def)}`, b);
      for (const l of d.lineas || []) el("p", null, esc(l), b);
      P.entra(b, tiempos[k] ?? -1, { dy: 40, s: 0.9 });
      return b;
    });
  };
  // la carpeta a la que caen papeles; pastilla: { texto, valor, a }
  P.carpeta = (c, nombre, papeles, tiempos = [], pastilla = null) => {
    c.style.background = "transparent"; c.style.border = "none"; c.style.padding = "0";
    const sh = c._caja.querySelector(".sombra"); if (sh) sh.remove();
    const f = el("div", "carpeta", null, c);
    el("div", "c-fondo", null, f); el("div", "c-pest", null, f); el("div", "c-frente", esc(nombre), f);
    const n = papeles.length;
    papeles.forEach((p, k) => {
      const d = el("div", "papel", "<i></i>" + esc(p), f), giro = (k - (n - 1) / 2) * 7, a = tiempos[k] ?? -1;
      d.style.left = 430 - 105 + (k - (n - 1) / 2) * 170 + "px";
      add({ n: d, en(t) { const u = a <= -1 ? 1 : range(t, a, a + 0.55), q = back(u, 1.4); pon(d, { o: Math.min(1, u * 3), y: lerp(-420, 40, q), r: lerp((k - 1) * 25, giro, q) }); } });
    });
    if (pastilla) {
      const pl = el("div", "pastilla", esc(pastilla.texto) + "<b></b>", f), b = pl.querySelector("b");
      P.entra(pl, pastilla.a - 0.05, { dy: 20, s: 1, dura: 0.3 });
      add({ n: b, en(t) { b.textContent = numero(pastilla.valor * (1 - (1 - range(t, pastilla.a, pastilla.a + 0.8)) ** 3)); } });
    }
    return f;
  };
  // una ventana de navegador con su dirección; devuelve el hueco de la página y la barra de carga
  P.ventana = (c, { url = "tu-tienda.com", alto = 520 } = {}) => {
    c.style.padding = "0"; c.style.border = "none"; c.style.background = "transparent";
    const v = el("div", "ventana", null, c);
    v.style.position = "relative";
    const b = el("div", "v-barra", "<i></i><i></i><i></i>", v);
    el("div", "v-url", esc(url), b);
    const pagina = el("div", null, null, v);
    pagina.style.cssText = `position:relative;height:${alto}px;overflow:hidden;background:#fff`;
    const carga = el("div", "v-carga", null, v);
    return { v, pagina, carga, url: b.querySelector(".v-url") };
  };
  // un chip debajo de las filas («✓ hecho»)
  P.chip = (c, texto, a, { ok = false } = {}) => { const w = el("div", null, null, c); w.style.marginTop = "18px"; const ch = el("div", "chip" + (ok ? " ok" : ""), (ok ? "✓ " : "") + esc(texto), w); P.entra(w, a, { dy: 30, s: 0.9 }); return ch; };

  // ---------- fuera de la tarjeta ----------
  // la barra negra del terminal: aparece en `entra` y escribe el comando en `escribe`
  P.terminal = (cmd, { y, entra = 0, escribe = entra + 0.3, sale = Infinity } = {}) => {
    const b = el("div", "terminal", '<span class="p">$</span><span class="c"></span><span class="cursor"></span>', capa), cs = b.querySelector(".c"), cur = b.querySelector(".cursor");
    b.style.top = y + "px"; cs.textContent = cmd;
    b.style.fontSize = Math.max(26, Math.min(40, Math.floor(740 / (0.6 * (cmd.length + 2))))) + "px";
    const n = Math.max(1, cmd.length), dura = Math.min(1.4, 0.05 * n);
    P.entra(b, entra, { dy: 20, s: 1, dura: 0.25, sale });
    add({ n: cs, fin: escribe + dura, en(t) {
      const u = range(t, escribe, escribe + dura), q = Math.floor(u * n) / n;
      cs.style.clipPath = `inset(0 ${(100 - q * 100).toFixed(1)}% 0 0)`;
      // el cursor va con la última letra escrita y parpadea cuando no escribe
      cur.style.transform = `translateX(${(-(1 - q) * cs.offsetWidth).toFixed(1)}px)`;
      cur.style.opacity = u > 0 && u < 1 ? "1" : Math.floor(t * 2.2) % 2 ? "0.15" : "1";
    } });
    return b;
  };
  // el sello rojo, torcido, que cae de golpe
  P.sello = (texto, { x = null, derecha = 150, y, a, sale = Infinity, giro = -6 } = {}) => {
    const s = el("div", "sello", esc(texto), capa);
    s.style.top = y + "px";
    if (x != null) s.style.left = x + "px"; else s.style.right = derecha + "px";
    return add({ n: s, en(t) { const u = range(t, a, a + 0.28), g = golpe(u), f = 1 - range(t, sale - 0.2, sale); pon(s, { o: (u > 0 ? 1 : 0) * f, s: lerp(1.9, 1, g), r: lerp(-14, giro, g) }); } });
  };
  // la insignia #N en la esquina de la tarjeta
  P.insignia = (n, { x, y, a, sale = Infinity }) => {
    const b = el("div", "insignia", "#" + n, capa);
    b.style.left = x + "px"; b.style.top = y + "px";
    return add({ n: b, en(t) { const u = range(t, a, a + 0.45), k = back(u, 2.5), f = 1 - range(t, sale - 0.2, sale); pon(b, { o: Math.min(1, u * 3) * f, s: k, r: lerp(-30, 8, k) }); } });
  };
  // una raya roja que tacha una fila
  P.tacha = (fila, a) => {
    let r = fila.querySelector(".raya"); if (!r) r = el("i", "raya", null, fila);
    return add({ n: r, en(t) { r.style.transform = `scaleX(${easeOut(range(t, a, a + 0.3)).toFixed(3)})`; } });
  };
  // un aro rojo dibujado a mano alrededor de un nodo (medido al crearlo) o de { x, y, w, h }
  P.aro = (objetivo, { a, sale = Infinity, hueco = 26 } = {}) => {
    const r = objetivo.nodeType ? caja(objetivo) : objetivo;
    const w = r.w + 2 * hueco, h = r.h + 2 * hueco, sv = document.createElementNS(NS, "svg");
    sv.setAttribute("class", "aro"); sv.setAttribute("width", w); sv.setAttribute("height", h);
    sv.style.left = r.x - hueco + "px"; sv.style.top = r.y - hueco + "px";
    sv.innerHTML = `<path pathLength="1" d="M${w * 0.08} ${h * 0.62} C ${w * 0.02} ${h * 0.1}, ${w * 0.98} ${h * -0.05}, ${w * 0.97} ${h * 0.5} S ${w * 0.1} ${h * 1.05}, ${w * 0.16} ${h * 0.3}" fill="none" stroke="#D7372C" stroke-width="7" stroke-linecap="round" stroke-dasharray="1"/>`;
    capa.appendChild(sv);
    const p = sv.querySelector("path");
    return add({ n: sv, en(t) { const f = 1 - range(t, sale - 0.2, sale); sv.style.opacity = t >= a ? f.toFixed(3) : "0"; p.style.strokeDashoffset = String(1 - range(t, a, a + 0.45)); } });
  };
  // un latido: la fila crece un poco y vuelve cuando la voz dice lo que pone
  P.late = (n, a) => add({ n, en(t) { const u = (t - a) / 0.28; const k = u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI); if (u >= 0 && u <= 1) n.style.transform = `scale(${(1 + 0.035 * k).toFixed(4)})`; } });
  return P;
}

// ---------- la cortina de puntos entre apartados: crecen desde el centro, tapan la página y se encogen ----------
export function cortina(svg) {
  const puntos = [], paso = 60;
  for (let y = paso / 2; y < 1920; y += paso) for (let x = paso / 2; x < 1080; x += paso) {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 0); c.setAttribute("fill", "#1E1C1A");
    svg.appendChild(c); puntos.push([c, Math.hypot(x - 540, y - 864) / 1100]);
  }
  // t0: cuando empieza (dura 0,65 s; la página está tapada del todo hacia t0 + 0,3, ahí se cambia de plano)
  return (t, cortinas) => {
    let r = null;
    for (const c0 of cortinas) { const d = t - c0; if (d >= -0.05 && d < 0.65) { r = d; break; } }
    for (const [c, dist] of puntos) {
      let v = 0;
      if (r !== null) { const crece = clamp((r + 0.05 - dist * 0.18) / 0.24), mengua = clamp((r - 0.32 - dist * 0.12) / 0.22); v = Math.max(0, crece - mengua); }
      c.setAttribute("r", (v * 44).toFixed(1));
    }
  };
}
