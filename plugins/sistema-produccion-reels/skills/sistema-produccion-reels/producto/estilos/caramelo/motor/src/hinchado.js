// Lo hinchado: cualquier dibujo plano convertido en un globo 3D brillante (la firma del look: la palabra de gominola).
// Se dibuja la silueta en un lienzo 2D (una palabra, una cifra, un icono, cualquier forma), se mide lo lejos que está
// cada punto del borde y se infla: el centro sube redondo y el borde baja a cero, por delante y por detrás. El borde
// sale nítido (la silueta se recorta con la máscara del lienzo, no con la malla).
//
//   palabra('hola', { alto: 1.2 })                    una palabra entera de gominola rosa (Nunito 900)
//   letras('42 %', { alto: 1.6 })                     cada letra por separado, para que caigan una a una
//   hinchar((g, w, h) => {...}, { ancho, alto })      cualquier silueta: lo que pintes en blanco se infla
//   icono('corazon', { alto: 1 })                     corazón, estrella, check, rayo, nube, chincheta, play, mas
import * as THREE from 'three';
import { C, mat } from './materiales.js';

const FUENTE = (px, peso = 900) => `${peso} ${px}px Nunito`;

// distancia de cada píxel de dentro al borde (chaflán 3-4, casi euclídea) y la altura de globo que sale de ella
function alturas(alfa, W, H) {
  const INF = 1e9, d = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = alfa[i] > 0.5 ? INF : 0;
  const a = 1, b = 1.4142;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!d[i]) continue;
    let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + a); else v = Math.min(v, a);
    if (y > 0) { v = Math.min(v, d[i - W] + a); if (x > 0) v = Math.min(v, d[i - W - 1] + b); if (x < W - 1) v = Math.min(v, d[i - W + 1] + b); } else v = Math.min(v, a);
    d[i] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; if (!d[i]) continue;
    let v = d[i];
    if (x < W - 1) v = Math.min(v, d[i + 1] + a); else v = Math.min(v, a);
    if (y < H - 1) { v = Math.min(v, d[i + W] + a); if (x < W - 1) v = Math.min(v, d[i + W + 1] + b); if (x > 0) v = Math.min(v, d[i + W - 1] + b); } else v = Math.min(v, a);
    d[i] = v;
  }
  let R = 1; for (let i = 0; i < W * H; i++) if (d[i] > R) R = d[i];
  // perfil de globo: sube redondo (cuarto de círculo) y se aplana arriba
  const h = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) { const u = Math.min(1, d[i] / R); h[i] = Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u))); }
  // un poco de desenfoque: sin cresta en el medio de los trazos (un globo, no un tejado)
  const r = Math.max(1, Math.round(R * 0.22)), tmp = new Float32Array(W * H);
  for (let pase = 0; pase < 2; pase++) {
    for (let y = 0; y < H; y++) { let s = 0, n = 0; for (let x = -r; x < W; x++) { if (x + r < W) { s += h[y * W + x + r]; n++; } if (x - r - 1 >= 0) { s -= h[y * W + x - r - 1]; n--; } if (x >= 0) tmp[y * W + x] = s / n; } }
    for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let y = -r; y < H; y++) { if (y + r < H) { s += tmp[(y + r) * W + x]; n++; } if (y - r - 1 >= 0) { s -= tmp[(y - r - 1) * W + x]; n--; } if (y >= 0) h[y * W + x] = alfa[y * W + x] > 0.02 ? s / n : 0; } }
  }
  return { h, R };
}

// hinchar: lo que dibuje la función en blanco (sobre transparente) en un lienzo de px[0] × px[1] se infla.
//   ancho     lo que mide el lienzo entero en el mundo (el dibujo, en proporción)
//   grosor    lo gordo que sale el globo respecto a su trazo (1 = tan gordo como ancho es el trazo; 0,7 por defecto)
//   material  el de la pieza (gominola rosa por defecto). paso: píxeles por vértice (3)
// Devuelve un Mesh con el origen en la base del dibujo, centrado en x, de cara a +z.
export function hinchar(dibuja, { px = [1024, 512], ancho = 2, grosor = 0.7, material = null, paso = 3 } = {}) {
  const [W, H] = px;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.strokeStyle = '#fff';
  dibuja(g, W, H);
  const datos = g.getImageData(0, 0, W, H).data, alfa = new Float32Array(W * H);
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let i = 0; i < W * H; i++) { alfa[i] = datos[4 * i + 3] / 255; if (alfa[i] > 0.5) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  const { h, R } = alturas(alfa, W, H);
  const k = ancho / W, prof = R * k * grosor;
  const sx = Math.ceil(W / paso), sy = Math.ceil(H / paso);
  const base = new THREE.PlaneGeometry(W * k, H * k, sx, sy);
  const pos = base.attributes.position, n = pos.count;
  const muestra = (fx, fy) => {
    const x = Math.min(W - 1.001, Math.max(0, fx)), y = Math.min(H - 1.001, Math.max(0, fy)), xi = x | 0, yi = y | 0, ax = x - xi, ay = y - yi;
    const p = (a, b) => h[b * W + a];
    return (p(xi, yi) * (1 - ax) + p(xi + 1, yi) * ax) * (1 - ay) + (p(xi, yi + 1) * (1 - ax) + p(xi + 1, yi + 1) * ax) * ay;
  };
  // dos caras (delante y detrás) en una sola malla
  const P = new Float32Array(n * 6), U = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = muestra(x / k + W / 2, H / 2 - y / k) * prof;
    P.set([x, y, z], i * 3); P.set([x, y, -z], (n + i) * 3);
    const u = base.attributes.uv.getX(i), v = base.attributes.uv.getY(i);
    U.set([u, v], i * 2); U.set([u, v], (n + i) * 2);
  }
  // solo los triángulos que tocan el dibujo: fuera no hay nada (si no, la oclusión y el desenfoque, que no miran la
  // máscara, verían el rectángulo entero)
  const dentro = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const fx = pos.getX(i) / k + W / 2, fy = H / 2 - pos.getY(i) / k; let a = 0; for (const [ox, oy] of [[0, 0], [-paso, 0], [paso, 0], [0, -paso], [0, paso]]) { const x = Math.round(fx + ox), y = Math.round(fy + oy); if (x >= 0 && y >= 0 && x < W && y < H) a = Math.max(a, alfa[y * W + x]); } dentro[i] = a > 0.02 ? 1 : 0; }
  const ix = base.index.array, tri = [];
  for (let i = 0; i < ix.length; i += 3) if (dentro[ix[i]] || dentro[ix[i + 1]] || dentro[ix[i + 2]]) tri.push(ix[i], ix[i + 1], ix[i + 2]);
  const I = new Uint32Array(tri.length * 2);
  for (let i = 0; i < tri.length; i += 3) { I.set([tri[i], tri[i + 1], tri[i + 2]], i); I.set([n + tri[i], n + tri[i + 2], n + tri[i + 1]], tri.length + i); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.computeVertexNormals();
  // el origen: en la base del dibujo y en el centro de su ancho
  geo.translate(-((x0 + x1) / 2 - W / 2) * k, -(H / 2 - y1) * k, 0);
  const mascara = new THREE.CanvasTexture(cv);
  const mOrig = material || mat.gominola(), m = mOrig.clone();
  // clone() no copia el shader propio de un material (el hielo): se pasa a mano
  if (Object.prototype.hasOwnProperty.call(mOrig, 'onBeforeCompile')) { m.onBeforeCompile = mOrig.onBeforeCompile; m.customProgramCacheKey = mOrig.customProgramCacheKey; }
  m.alphaMap = mascara; m.alphaTest = 0.5; m.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geo, m);
  mesh.userData.medidas = { ancho: (x1 - x0) * k, alto: (y1 - y0) * k, fondo: prof * 2 };
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

// el tamaño de letra que hace falta para que la letra mayúscula mida 'alto' en el mundo
function medirTexto(texto, peso) {
  const c = document.createElement('canvas').getContext('2d'); c.font = FUENTE(200, peso);
  const m = c.measureText(texto);
  return { ancho: m.width, arriba: m.actualBoundingBoxAscent, abajo: m.actualBoundingBoxDescent };
}

// palabra: un texto entero inflado (una línea). alto: lo que mide una mayúscula en el mundo. Nunito 900 (redonda).
export function palabra(texto, { alto = 1, material = null, color = C.chicle, peso = 900, grosor = 0.75, espacio = -2 } = {}) {
  const med = medirTexto('H', peso), px = 200, escala = alto / med.arriba;
  const t = medirTexto(texto, peso), pad = 40;
  const W = Math.ceil(t.ancho + pad * 2 + Math.abs(espacio) * texto.length), H = Math.ceil(px * 1.5 + pad);
  const mesh = hinchar((g) => {
    g.font = FUENTE(px, peso); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    if ('letterSpacing' in g) g.letterSpacing = `${espacio}px`;
    g.fillText(texto, pad, pad / 2 + px * 1.05);
  }, { px: [W, H], ancho: W * escala, grosor, material: material || mat.gominola(color) });
  mesh.userData.texto = texto;
  return mesh;
}

// letras: cada letra es una pieza (para que caigan, boten o se aplasten una a una). Devuelve { grupo, letras, ancho }:
// letras[i] tiene el origen en su base y ya está en su sitio dentro del grupo (centrado en x = 0).
export function letras(texto, { alto = 1, material = null, color = C.chicle, peso = 900, grosor = 0.75, hueco = 0.04 } = {}) {
  const med = medirTexto('H', peso), escala = alto / med.arriba;
  const c = document.createElement('canvas').getContext('2d'); c.font = FUENTE(200, peso);
  const piezas = [], m = material || mat.gominola(color);
  let x = 0;
  for (const ch of [...texto]) {
    const w = c.measureText(ch).width * escala;
    if (ch.trim()) { const l = palabra(ch, { alto, material: m, peso, grosor }); l.position.x = x + w / 2; piezas.push(l); }
    x += w + hueco * alto;
  }
  const ancho = x - hueco * alto, grupo = new THREE.Group();
  for (const l of piezas) { l.position.x -= ancho / 2; l.userData.x = l.position.x; grupo.add(l); }
  return { grupo, letras: piezas, ancho };
}

// cifraViva: una cifra hinchada que CUENTA (un contador de 1 a 365, un precio que sube, un porcentaje que baja).
// Cada valor es una palabra hinchada entera; se guardan las últimas (max) y las viejas se tiran. Sube de forma continua
// con la voz: el valor de cada fotograma sale de t (mira cuenta()), nunca de lo que había en el anterior.
//   const k = cifraViva({ alto: 1.2, formato: (n) => `${n} €` }); scene.add(k.grupo);
//   en cada fotograma: k.set(cuenta(t, T0, T1, 1, 365))      (k.ancho: lo que mide el último valor puesto)
//   k.anchoDe(365): lo que medirá la cifra más ancha (para la distancia de la cámara)
export function cifraViva({ alto = 1, formato = (n) => String(n), material = null, color = C.chicle, grosor = 0.75, max = 6 } = {}) {
  const grupo = new THREE.Group(), cache = new Map(), m = material || mat.gominola(color);
  const k = { grupo, ancho: 0, valor: null, malla: null };
  const hacer = (txt) => {
    if (cache.has(txt)) { const x = cache.get(txt); cache.delete(txt); cache.set(txt, x); return x; }
    const p = palabra(txt, { alto, material: m, grosor });
    cache.set(txt, p);
    while (cache.size > max) { const [vk, vm] = cache.entries().next().value; cache.delete(vk); if (vm.parent) vm.parent.remove(vm); vm.geometry.dispose(); vm.material.alphaMap?.dispose(); vm.material.dispose(); }
    return p;
  };
  k.set = (n) => {
    const txt = formato(n);
    if (txt === k.valor) return k;
    if (k.malla) grupo.remove(k.malla);
    k.malla = hacer(txt); grupo.add(k.malla); k.valor = txt; k.ancho = k.malla.userData.medidas.ancho;
    return k;
  };
  k.anchoDe = (n) => { const c = document.createElement('canvas').getContext('2d'); c.font = FUENTE(200); const e = alto / c.measureText('H').actualBoundingBoxAscent; return c.measureText(formato(n)).width * e; };
  return k;
}
// cuenta: el valor entero de un contador en t que va de 'de' (en t0) a 'a' (en t1, justo en la palabra de la voz), sin
// saltos: arranca suave, corre por el medio y frena al llegar. Antes de t0 vale 'de'; después de t1, 'a'.
export function cuenta(t, t0, t1, de, a) {
  const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  // 85 % curva suave y 15 % recta: frena al llegar pero no se queda a 364 varios fotogramas (llega justo en t1)
  const f = u < 1 ? 0.85 * (0.5 - 0.5 * Math.cos(Math.PI * u)) + 0.15 * u : 1;
  return Math.round(de + (a - de) * f);
}

// ---------------------------------------------------------------- iconos inflados (siluetas de una pieza)
// Cada uno se pinta en un lienzo de 512 × 512. Para uno nuevo, dibuja su silueta igual (en blanco, sin huecos finos:
// lo más fino, unos 40 px) y pásala a hinchar().
export const ICONOS = {
  corazon: (g) => { g.beginPath(); g.moveTo(256, 440); g.bezierCurveTo(40, 300, 40, 110, 170, 100); g.bezierCurveTo(220, 96, 250, 130, 256, 160); g.bezierCurveTo(262, 130, 292, 96, 342, 100); g.bezierCurveTo(472, 110, 472, 300, 256, 440); g.fill(); },
  estrella: (g) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 105 : 225; g.lineTo(256 + Math.cos(a) * r, 270 + Math.sin(a) * r); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 40; g.stroke(); g.fill(); },
  check: (g) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 92; g.beginPath(); g.moveTo(110, 270); g.lineTo(215, 370); g.lineTo(405, 150); g.stroke(); },
  rayo: (g) => { g.beginPath(); g.moveTo(300, 40); g.lineTo(120, 290); g.lineTo(240, 290); g.lineTo(200, 470); g.lineTo(390, 210); g.lineTo(265, 210); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 36; g.stroke(); g.fill(); },
  nube: (g) => { for (const [x, y, r] of [[170, 300, 100], [270, 240, 125], [360, 300, 95], [256, 330, 110]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } g.fillRect(150, 300, 220, 120); },
  chincheta: (g) => { g.beginPath(); g.arc(256, 200, 150, Math.PI * 0.82, Math.PI * 2.18); g.quadraticCurveTo(300, 380, 256, 470); g.quadraticCurveTo(212, 380, 256 - 150 * Math.cos(Math.PI * 0.18), 200 + 150 * Math.sin(Math.PI * 0.18)); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(256, 200, 58, 0, Math.PI * 2); g.fill(); },
  play: (g) => { g.beginPath(); g.moveTo(170, 100); g.lineTo(420, 256); g.lineTo(170, 412); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 70; g.stroke(); g.fill(); },
  // los símbolos de teclado: intro (la flecha que baja y gira a la izquierda) y borrar (la etiqueta con su aspa)
  intro: (g) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 92; g.beginPath(); g.moveTo(392, 96); g.lineTo(392, 286); g.lineTo(230, 286); g.stroke(); g.beginPath(); g.moveTo(96, 286); g.lineTo(246, 150); g.lineTo(246, 422); g.closePath(); g.lineWidth = 56; g.stroke(); g.fill(); },
  borrar: (g) => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(60, 256); g.lineTo(170, 130); g.lineTo(450, 130); g.lineTo(450, 382); g.lineTo(170, 382); g.closePath(); g.lineWidth = 40; g.stroke(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 44; g.beginPath(); g.moveTo(250, 200); g.lineTo(370, 312); g.moveTo(370, 200); g.lineTo(250, 312); g.stroke(); },
  mas: (g) => { g.lineCap = 'round'; g.lineWidth = 110; g.beginPath(); g.moveTo(256, 100); g.lineTo(256, 412); g.moveTo(100, 256); g.lineTo(412, 256); g.stroke(); },
};
export function icono(nombre, { alto = 1, material = null, color = C.chicle, grosor = 0.8 } = {}) {
  const f = ICONOS[nombre]; if (!f) throw new Error(`No hay icono «${nombre}». Hay: ${Object.keys(ICONOS).join(', ')}`);
  return hinchar(f, { px: [512, 512], ancho: alto * 512 / 400, grosor, material: material || mat.gominola(color), paso: 4 });
}
