/* camara.js: la cámara, el fotograma y las viñetas del look Cómic.

     const c = C.cam(540, 1000, 1.4);                  // mira al punto (540, 1000) del mundo con zoom 1,4
     return C.frame(c, () => [ ...el mundo... ], () => [ ...lo pegado a la pantalla... ], fondo);

   El mundo va SIEMPRE dentro de una función (() => [...]): frame lo dibuja con el contorno de esta cámara (más fino
   cuanto más zoom, para que en pantalla se vea siempre igual de grueso). */
(function () {
  "use strict";
  const K = window.Comic;
  const { W, H, INK, f2, el, g, lerp, clamp, ease, unico } = K;

  // ---------------------------------------------------------------- cámara y fotograma
  /** Una cámara que mira al punto (x, y) del mundo con zoom z y giro r (grados); shake = [cuánto, t] para una sacudida. */
  function cam(x, y, z = 1, r = 0, shake) {
    let sx = 0, sy = 0;
    if (shake) {
      const [amt, t] = shake;
      sx = amt * Math.sin(t * 71.3) * Math.exp(-t * 6); sy = amt * Math.cos(t * 53.1) * Math.exp(-t * 6);
    }
    return { x: x + sx, y: y + sy, z, r };
  }
  const lerpCam = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a.z * Math.pow(b.z / a.z, k), r: lerp(a.r, b.r, k) });

  // el zoom con 5 decimales: redondeado a 0,01, un zoom lento salta a escalones (unos 5 px en los bordes) cada pocos fotogramas
  const camTf = (c, w, h) => `translate(${f2(w / 2)} ${f2(h / 2)}) rotate(${(+c.r).toFixed(4)}) scale(${(+c.z).toFixed(5)}) translate(${f2(-c.x)} ${f2(-c.y)})`;
  const items = (x) => (typeof x === "function" ? x() : x || []).flat(Infinity).join("");
  /** El fotograma entero: el mundo visto por la cámara, encima lo que va pegado a la pantalla y la viñeta.
      Pasa el mundo y lo de encima como funciones (() => [...]) para que se dibujen con el contorno de esta cámara. */
  function frame(c, world, overlay, bg = "#9fd6ee") {
    K.OW = 6.5 / Math.sqrt(c.z);
    const w = items(world);
    K.OW = 6.5;
    const o = items(overlay);
    return el("rect", { x: 0, y: 0, width: W, height: H, fill: bg }) + g(w, { transform: camTf(c, W, H) }) + o
      + el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#vignette)" });
  }
  /** Lo que ve otra cámara, dibujado en una caja de w x h (la pantalla de una tele, una imagen dentro de otra). */
  function view(c, world, w, h, bg = "#9fd6ee") {
    const keep = K.OW;
    K.OW = 6.5 / Math.sqrt(c.z);
    const out = el("rect", { x: 0, y: 0, width: w, height: h, fill: bg }) + g(items(world), { transform: camTf(c, w, h) });
    K.OW = keep;
    return out;
  }
  /** Lo que se dibuja en un plano que aún no está hecho: su nombre en una tarjeta gris. */
  function missing(nombre) {
    return el("rect", { x: 0, y: 0, width: W, height: H, fill: "#3a3f47" })
      + el("text", { x: W / 2, y: 820, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 64, fill: "#ffd24a", "text-anchor": "middle" }, nombre);
  }

  /** Una cámara que va de a a b en el plano (lt de 0 a T), suave, y llega quieta (frena antes del corte). */
  const viaje = (a, b, lt, T, llega = 0.85) => lerpCam(a, b, ease.inout(lt / (T * llega)));

  // ---------------------------------------------------------------- viñetas
  /** Una viñeta de cómic: lo que ve la cámara c (el mundo, como en frame) dentro de un recuadro de w x h con su
      esquina en (x, y), con borde de tinta grueso y sombra dura detrás. Para enseñar dos o tres cosas a la vez (antes y
      después, causa y efecto, dos sitios). o: { bg: fondo, rot: grados, k: 0..1 entra con un golpe (de 0,8 a 1 de
      tamaño), borde: grosor (12) }. La cámara de una viñeta usa el mismo mundo: una viñeta de 1000 de ancho con zoom 1
      ve 1000 unidades del mundo alrededor de (c.x, c.y). */
  function panel(x, y, w, h, c, world, o = {}) {
    const k = o.k === undefined ? 1 : clamp(o.k);
    if (k <= 0) return "";
    const bw = o.borde || 12, id = unico("vi");
    const s0 = 0.8 + 0.2 * ease.out(k) + 0.04 * Math.sin(Math.min(1, k) * Math.PI);
    let s = el("rect", { x: x + 16, y: y + 18, width: w, height: h, fill: INK });            // la sombra dura
    s += `<clipPath id="${id}"><rect x="0" y="0" width="${f2(w)}" height="${f2(h)}"/></clipPath>`;
    s += g(g(view(c, world, w, h, o.bg || "#9fd6ee"), { "clip-path": `url(#${id})` }), { transform: `translate(${f2(x)} ${f2(y)})` });
    s += el("rect", { x, y, width: w, height: h, fill: "none", stroke: "#fff", "stroke-width": bw + 10 });
    s += el("rect", { x: x - bw / 2 - 5, y: y - bw / 2 - 5, width: w + bw + 10, height: h + bw + 10, fill: "none", stroke: INK, "stroke-width": bw * 0.6 });
    const cx = x + w / 2, cy = y + h / 2;
    return g(s, { transform: `translate(${f2(cx)} ${f2(cy)}) rotate(${f2(o.rot || 0)}) scale(${f2(s0)}) translate(${f2(-cx)} ${f2(-cy)})`, opacity: k < 0.15 ? k / 0.15 : undefined });
  }
  /** El fondo de una página de cómic (para poner viñetas encima): papel claro con trama de puntos suave. */
  const pagina = (color = "#fbf6ea") => el("rect", { x: 0, y: 0, width: W, height: H, fill: color }) + el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#tramaFina)", opacity: 0.12 });

  Object.assign(K, { cam, lerpCam, viaje, frame, view, missing, panel, pagina });
})();

// Un mismo objeto atraviesa varias viñetas. La trayectoria usa coordenadas de página
// y se dibuja después de los marcos para no desaparecer en la calle entre paneles.
window.Comic.cruce = function cruce(anclas, t, arco=0) {
  if(anclas.length<2 || !Number.isFinite(t) || !Number.isFinite(arco) ||
      anclas.some(([s,x,y],i)=> ![s,x,y].every(Number.isFinite) || (i && s<=anclas[i-1][0])))
    throw Error('El cruce necesita anclas ordenadas [segundo, x, y]');
  const i=anclas.findIndex(([s])=>s>t);
  if(i<1)return anclas[i===0?0:anclas.length-1].slice(1);
  const [a,x,y]=anclas[i-1],[b,x1,y1]=anclas[i],u=(t-a)/(b-a);
  return [x+(x1-x)*u, y+(y1-y)*u-4*arco*u*(1-u)];
};
