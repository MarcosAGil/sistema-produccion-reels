// Los sitios de todos los días con luz y profundidad: un fondo oscuro con la luz que lo ilumina, una habitación con
// su ventana o su lámpara, una mesa vista de cerca, luces desenfocadas, motas en el aire, viñeta y el velo del
// subtítulo. Y una cámara 2D (zoom y encuadre) para los planos que no necesitan el mundo 3D.
import { azar, claves, lienzo, mezColor } from "./base.js";
import { manchas, red } from "./texturas.js";

// ---------------------------------------------------------------- la cámara 2D
// vista2D(g, Z, cx, cy): mira al punto (cx, cy) del mundo con zoom Z (lo que está en (cx, cy) sale en el centro).
// Todo lo que se dibuja después va en coordenadas del mundo. sinVista(g) vuelve a la pantalla (para el fondo y textos).
export function vista2D(g, Z, cx, cy) { g.setTransform(Z, 0, 0, Z, 540 - cx * Z, 960 - cy * Z); }
export const sinVista = (g) => g.setTransform(1, 0, 0, 1, 0, 0);
// camara2D([[t, [Z, cx, cy]], ...]) → cam(t) = [Z, cx, cy]: pasa por las claves sin tirones (el zoom, en escala
// logarítmica, para que acercarse y alejarse tengan el mismo ritmo).
export function camara2D(lista) {
  const Zs = claves(lista.map(([t, c]) => [t, Math.log(c[0])])), X = claves(lista.map(([t, c]) => [t, c[1]])), Y = claves(lista.map(([t, c]) => [t, c[2]]));
  return (t) => [Math.exp(Zs(t)), X(t), Y(t)];
}

// ---------------------------------------------------------------- el fondo de un sitio
// ambiente(g, o): un fondo con profundidad para cualquier sitio que no sea el espacio. Un degradado de arriba a abajo,
// el resplandor de la luz que lo ilumina (o.luz: [x, y] en pantalla; o.tinte: su color "r,g,b"; o.fuerza: 0 a 1) y un
// moteado suave para que no sea un color plano.
export function ambiente(g, o = {}) {
  const { arriba = "#0c1022", abajo = "#05060b", luz = [540, 760], tinte = "110,140,255", fuerza = 0.4, radio = 1100 } = o;
  g.save(); sinVista(g);
  g.globalCompositeOperation = "source-over";
  const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, arriba); bg.addColorStop(1, abajo);
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
  if (luz && fuerza > 0) {
    const rg = g.createRadialGradient(luz[0], luz[1], 30, luz[0], luz[1], radio);
    rg.addColorStop(0, `rgba(${tinte},${fuerza})`); rg.addColorStop(0.45, `rgba(${tinte},${fuerza * 0.35})`); rg.addColorStop(1, `rgba(${tinte},0)`);
    g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
  }
  g.globalCompositeOperation = "screen"; g.globalAlpha = 0.07; g.drawImage(manchas, -200, -200, 1500, 2400);
  g.restore();
}

// viñeta(g, al): oscurece los bordes de la imagen. Casi siempre, al final del plano (0,5 a 0,65).
export function vineta(g, al = 0.55) {
  g.save(); sinVista(g);
  const vg = g.createRadialGradient(540, 980, 480, 540, 980, 1250);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(0,0,0,${al})`);
  g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920); g.restore();
}

// velo(g, al): un velo oscuro arriba, detrás del subtítulo, cuando lo de detrás es claro.
export function velo(g, al = 0.6) {
  if (al <= 0.01) return;
  g.save(); sinVista(g);
  const vg = g.createLinearGradient(0, 150, 0, 720);
  vg.addColorStop(0, `rgba(5,5,10,${al})`); vg.addColorStop(0.6, `rgba(5,5,10,${al * 0.7})`); vg.addColorStop(1, "rgba(5,5,10,0)");
  g.fillStyle = vg; g.fillRect(0, 0, 1080, 720); g.restore();
}

// ---------------------------------------------------------------- luces y aire
// bokeh(g, t, semilla, colores, o): luces desenfocadas que respiran (una calle de noche, una fiesta, una oficina detrás).
// colores: lista de "r,g,b". o.n: cuántas (16) · o.al: intensidad (0,4) · o.zona: [x0, y0, x1, y1] donde van.
export function bokeh(g, t, semilla, colores, o = {}) {
  const { n = 16, al = 0.4, zona = [0, 0, 1080, 1920], tam = [40, 140] } = o, az = azar(semilla);
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const x = zona[0] + az() * (zona[2] - zona[0]), y = zona[1] + az() * (zona[3] - zona[1]), r = tam[0] + az() * (tam[1] - tam[0]), c = colores[i % colores.length], f = az() * 6;
    const a = al * (0.65 + 0.35 * Math.sin(t * 1.6 + f)), gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${c},${a * 0.9})`); gr.addColorStop(0.75, `rgba(${c},${a * 0.6})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// motas(g, t, semilla, o): polvo que flota en un haz de luz, despacio. o.n (60), o.color ("255,230,190"), o.al (0,6),
// o.zona [x0, y0, x1, y1].
export function motas(g, t, semilla, o = {}) {
  const { n = 60, color = "255,230,190", al = 0.6, zona = [0, 300, 1080, 1500] } = o, az = azar(semilla);
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const x0 = az(), y0 = az(), vx = (az() - 0.5) * 14, vy = -6 - az() * 12, s = 1.5 + az() * 3.5, f = az() * 6;
    const W = zona[2] - zona[0], H = zona[3] - zona[1];
    const x = zona[0] + ((((x0 * W + vx * t + 18 * Math.sin(t * 0.5 + f)) % W) + W) % W), y = zona[1] + ((((y0 * H + vy * t) % H) + H) % H);
    g.fillStyle = `rgba(${color},${al * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.9 + f)))})`;
    g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// ---------------------------------------------------------------- una habitación
// habitacion(g, t, o): un interior visto de frente, con la pared al fondo, el suelo en perspectiva y su luz.
//   o.pared ("#2a2f4a"), o.suelo ("#4a3326", madera), o.horizonte (1180: dónde se juntan pared y suelo),
//   o.ventana: { x, y, w, h, luz: "r,g,b" } (la luz de fuera entra y cae en el suelo) o null,
//   o.lampara: { x, y, luz: "r,g,b" } (un resplandor cálido en la pared) o null,
//   o.fuga: [x, y] (el punto de fuga de las tablas del suelo; por defecto en el centro del horizonte).
// Encima se ponen los muebles (caja, bloque, cilindro) y las personas, de lejos a cerca.
export function habitacion(g, t, o = {}) {
  const { pared = "#283052", suelo = "#5a3b28", horizonte = 1180, ventana = { x: 640, y: 560, w: 300, h: 400, luz: "255,226,170" }, lampara = null, fuga = null } = o;
  const fx = fuga ? fuga[0] : 540, fy = fuga ? fuga[1] : horizonte - 260;
  g.save(); sinVista(g);
  // la pared
  const pg = g.createLinearGradient(0, 0, 0, horizonte);
  pg.addColorStop(0, mezColor(pared, "#000000", 0.55)); pg.addColorStop(1, pared);
  g.fillStyle = pg; g.fillRect(0, 0, 1080, horizonte);
  g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.25; g.drawImage(manchas, 0, 0, 1080, horizonte); g.restore();
  if (lampara) {
    const lg = g.createRadialGradient(lampara.x, lampara.y, 10, lampara.x, lampara.y, 700);
    lg.addColorStop(0, `rgba(${lampara.luz || "255,200,130"},0.55)`); lg.addColorStop(0.4, `rgba(${lampara.luz || "255,200,130"},0.16)`); lg.addColorStop(1, "rgba(0,0,0,0)");
    g.globalCompositeOperation = "lighter"; g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = "source-over";
  }
  // la ventana: el cielo de fuera, el marco y la luz que entra
  if (ventana) {
    const { x, y, w, h } = ventana, luz = ventana.luz || "255,226,170";
    const cg = g.createLinearGradient(0, y, 0, y + h);
    cg.addColorStop(0, `rgb(${luz})`); cg.addColorStop(1, mezColor("#" + luz.split(",").map((n) => (+n).toString(16).padStart(2, "0")).join(""), "#6fa0ff", 0.5));
    g.fillStyle = cg; g.fillRect(x, y, w, h);
    g.save(); g.globalCompositeOperation = "lighter";
    const hg = g.createRadialGradient(x + w / 2, y + h / 2, 20, x + w / 2, y + h / 2, w * 1.6);
    hg.addColorStop(0, `rgba(${luz},0.45)`); hg.addColorStop(1, `rgba(${luz},0)`);
    g.fillStyle = hg; g.fillRect(0, 0, 1080, horizonte + 200);
    // el haz que cae al suelo (con su movimiento lento)
    const sx = (x + w / 2 - fx) * 0.9, hz = g.createLinearGradient(0, y, 0, 1920);
    hz.addColorStop(0, `rgba(${luz},0.16)`); hz.addColorStop(1, `rgba(${luz},0.04)`);
    g.fillStyle = hz; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w + sx + 260, 1920); g.lineTo(x + sx - 60, 1920); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = mezColor(pared, "#ffffff", 0.35); g.lineWidth = 16; g.strokeRect(x, y, w, h);
    g.lineWidth = 9; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h * 0.48); g.lineTo(x + w, y + h * 0.48); g.stroke();
    g.fillStyle = mezColor(pared, "#ffffff", 0.25); g.fillRect(x - 24, y + h + 4, w + 48, 18);
  }
  // el suelo: tablas que se van al punto de fuga, más claro donde da la luz
  const sg = g.createLinearGradient(0, horizonte, 0, 1920);
  sg.addColorStop(0, mezColor(suelo, "#000000", 0.45)); sg.addColorStop(1, suelo);
  g.fillStyle = sg; g.fillRect(0, horizonte, 1080, 1920 - horizonte);
  g.save(); g.beginPath(); g.rect(0, horizonte, 1080, 1920 - horizonte); g.clip();
  g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.3; g.drawImage(red, 0, horizonte, 1400, 900);
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 3;
  for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(fx + i * 40, fy); g.lineTo(fx + i * 260, 1920 + 400); g.stroke(); }
  if (ventana) {
    const { x, w } = ventana, luz = ventana.luz || "255,226,170", cx = x + w / 2 + (x + w / 2 - fx) * 1.1;
    g.globalCompositeOperation = "lighter";
    const pl = g.createRadialGradient(cx, horizonte + 380, 20, cx, horizonte + 380, 520);
    pl.addColorStop(0, `rgba(${luz},0.3)`); pl.addColorStop(1, `rgba(${luz},0)`);
    g.save(); g.translate(0, horizonte + 380); g.scale(1, 0.45); g.translate(0, -(horizonte + 380)); g.fillStyle = pl; g.fillRect(-200, horizonte - 400, 1500, 1600); g.restore();
  }
  g.restore();
  // el zócalo
  g.fillStyle = mezColor(pared, "#000000", 0.35); g.fillRect(0, horizonte - 26, 1080, 26);
  g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, horizonte - 26, 1080, 3);
  g.restore();
}

// ---------------------------------------------------------------- una mesa de cerca
// mesa(g, y, o): un tablero que llena la parte de abajo desde la línea y (su borde de atrás), visto un poco desde
// arriba, con su veta y el brillo de la luz. Encima se apoyan los objetos (con sombraSuelo). o.color ("#6b4630"),
// o.luz: [x, y] del brillo (por defecto, arriba a la izquierda), o.canto: grosor del borde de delante (0: sin borde).
export function mesa(g, y, o = {}) {
  const { color = "#6b4630", luz = [360, y + 120], canto = 0, tinte = "255,220,170" } = o;
  g.save(); sinVista(g);
  const fin = canto ? 1920 - canto : 1920;
  const mg = g.createLinearGradient(0, y, 0, fin);
  mg.addColorStop(0, mezColor(color, "#000000", 0.5)); mg.addColorStop(0.5, color); mg.addColorStop(1, mezColor(color, "#000000", 0.25));
  g.fillStyle = mg; g.fillRect(0, y, 1080, fin - y);
  g.save(); g.beginPath(); g.rect(0, y, 1080, fin - y); g.clip();
  // la veta: el ruido estirado a lo ancho
  g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.45; g.drawImage(red, -100, y, 2600, (fin - y) * 0.9);
  g.globalAlpha = 0.25; g.drawImage(manchas, 0, y, 3000, fin - y);
  g.globalCompositeOperation = "lighter"; g.globalAlpha = 1;
  const bg = g.createRadialGradient(luz[0], luz[1], 10, luz[0], luz[1], 700);
  bg.addColorStop(0, `rgba(${tinte},0.28)`); bg.addColorStop(1, `rgba(${tinte},0)`);
  g.save(); g.translate(luz[0], luz[1]); g.scale(1.6, 0.6); g.translate(-luz[0], -luz[1]); g.fillStyle = bg; g.fillRect(-500, y - 500, 2200, 1800); g.restore();
  g.restore();
  // el borde de atrás, con su línea de luz
  g.fillStyle = "rgba(255,240,220,0.22)"; g.fillRect(0, y, 1080, 3);
  if (canto) {
    const cg = g.createLinearGradient(0, fin, 0, 1920); cg.addColorStop(0, mezColor(color, "#ffffff", 0.15)); cg.addColorStop(0.2, mezColor(color, "#000000", 0.3)); cg.addColorStop(1, mezColor(color, "#000000", 0.7));
    g.fillStyle = cg; g.fillRect(0, fin, 1080, canto);
  }
  g.restore();
}

// Un lienzo aparte del tamaño de la imagen, para que algo complejo aparezca o se vaya entero con transparencia:
//   const capa = k.capa(); dibuja en capa.getContext("2d"); g.globalAlpha = al; g.drawImage(capa, 0, 0).
// Se limpia solo cada vez que se pide (con el mismo nombre se reutiliza el mismo lienzo).
const capas = new Map();
export function capa(nombre = "una") {
  let c = capas.get(nombre);
  if (!c) { c = lienzo(1080, 1920); capas.set(nombre, c); }
  const cx = c.getContext("2d"); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; cx.clearRect(0, 0, 1080, 1920);
  return c;
}
