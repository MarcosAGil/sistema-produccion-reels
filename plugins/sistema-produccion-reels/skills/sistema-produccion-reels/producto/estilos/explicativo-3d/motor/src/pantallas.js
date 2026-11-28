// Pantallas e interfaz: lo que se ve dentro de un móvil, un monitor, un portátil o una ventana que flota en el aire.
// La interfaz se dibuja en un canvas en cada fotograma desde t (nada se guarda), con piezas sencillas y redondas en los
// colores del look: barra de arriba, botones, filas de una lista, una gráfica, una barra de progreso, un cursor.
//
//   const p = monitor();                       // o portatil(), telefono(), ventana()
//   scene.add(p);
//   // en update(lt):
//   p.ui.dibuja((u) => {                       // u: el pincel de la interfaz, en píxeles del canvas (u.W × u.H)
//     u.fondo('#f4f6fb'); u.barra('Pedidos', '#2f6fd6');
//     u.fila(0, 'Hoy', '12', '#2f8f6b'); u.boton(u.W / 2, u.H - 160, 'Enviar', '#d9483b', lt > 1.2);
//     u.cursor(u.W / 2 + 40, u.H - 140, lt > 1.2);
//   });
import * as THREE from 'three';
import { mat } from './materiales.js';
import { cajaRedonda, caja, cilindro, esfera, sombras } from './formas.js';

const COL = { tinta: '#16181d', suave: '#6b7280', linea: '#e3e6ee', fondo: '#f4f6fb', azul: '#2f6fd6', verde: '#2f8f6b', rojo: '#d9483b', amarillo: '#f2b84b', morado: '#7b4fc9' };
export const COLORES_UI = COL;

// El lienzo de una pantalla: ui.dibuja(fn) borra y dibuja con el pincel; ui.material es el material para la malla.
// px: ancho del canvas en píxeles; proporcion: alto / ancho de la pantalla. luz: cuánto brilla (0,9 lo normal).
// letra: escala de TODA la letra de la interfaz (1 lo normal). La letra que cuenta es la del vídeo final: una letra de
// tam px (en 720 de ancho de pantalla) sale a tam × 1,5 × f px en el vídeo, con f la parte del ancho del cuadro que ocupa
// la pantalla. Para llegar a los 44 px de estandar.json: tam × letra ≥ 30 / f (pantalla al 80 %: 37; al 50 %: 60).
// u.letraPara(f) da la escala que hace falta (ui.letra = u.letraPara(0.6)); se puede cambiar en cada fotograma.
export function interfaz({ px = 720, proporcion = 16 / 9, luz = 0.9, letra = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * proporcion);
  const x = c.getContext('2d'), t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const material = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: luz, roughness: 0.15, metalness: 0 });
  const W = c.width, H = c.height, E = W / 720; // E: la escala (todo está pensado para 720 px de ancho)
  const ui = { letra };
  const f = (pt) => `700 ${Math.round(pt * E * ui.letra)}px Cap, sans-serif`;
  const u = {
    W, H, E, x, COL,
    // la escala de letra para que el texto de 40 px llegue a 44 px en el vídeo con la pantalla ocupando f del ancho
    letraPara(fr, minimo = 44) { return Math.max(1, minimo / (40 * 1.5 * Math.max(0.05, fr))); },
    fondo(color = COL.fondo) { x.fillStyle = color; x.fillRect(0, 0, W, H); },
    // la barra de arriba con un título (y tres puntitos a la derecha)
    barra(titulo, color = COL.azul, alto = 120) {
      x.fillStyle = color; x.fillRect(0, 0, W, alto * E);
      x.fillStyle = '#fff'; x.font = f(46); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(titulo, 40 * E, alto * E / 2 + 4);
      for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(W - (40 + i * 22) * E, alto * E / 2, 6 * E, 0, 7); x.fill(); }
    },
    texto(s, px, py, { tam = 40, color = COL.tinta, alinea = 'left', op = 1 } = {}) { x.globalAlpha = op; x.fillStyle = color; x.font = f(tam); x.textAlign = alinea; x.textBaseline = 'middle'; x.fillText(s, px, py); x.globalAlpha = 1; },
    caja(px, py, w, h, color, r = 24) { x.fillStyle = color; x.beginPath(); x.roundRect(px, py, w, h, r * E); x.fill(); },
    // una fila de una lista (n: 0, 1, 2...): un círculo de color, el texto y un valor a la derecha
    fila(n, s, valor = '', color = COL.azul, { y0 = 170, alto = 130, op = 1, tam = 40 } = {}) {
      const py = (y0 + n * alto) * E; x.globalAlpha = op;
      u.caja(30 * E, py, W - 60 * E, (alto - 20) * E, '#ffffff', 26);
      x.fillStyle = color; x.beginPath(); x.arc(85 * E, py + (alto - 20) * E / 2, 28 * E, 0, 7); x.fill();
      u.texto(s, 135 * E, py + (alto - 20) * E / 2, { tam });
      if (valor) u.texto(valor, W - 60 * E, py + (alto - 20) * E / 2, { tam, color, alinea: 'right' });
      x.globalAlpha = 1;
    },
    // un botón centrado en (cx, cy); pulsado: se hunde y se oscurece
    boton(cx, cy, s, color = COL.azul, pulsado = false, w = 380, h = 110, tam = 44) {
      const k = pulsado ? 0.94 : 1, ww = w * E * k, hh = h * E * k;
      x.fillStyle = 'rgba(0,0,0,0.18)'; x.beginPath(); x.roundRect(cx - ww / 2, cy - hh / 2 + 8 * E * (pulsado ? 0.3 : 1), ww, hh, hh / 2); x.fill();
      x.fillStyle = pulsado ? new THREE.Color(color).multiplyScalar(0.8).getStyle() : color; x.beginPath(); x.roundRect(cx - ww / 2, cy - hh / 2, ww, hh, hh / 2); x.fill();
      u.texto(s, cx, cy + 2, { tam: tam * k, color: '#fff', alinea: 'center' });
    },
    // una gráfica de barras dentro de la pantalla: valores de 0 a 1; k: cuánto han crecido (0-1)
    grafica(valores, px, py, w, h, color = COL.azul, k = 1) {
      const n = valores.length, bw = w / n * 0.62;
      x.fillStyle = COL.linea; x.fillRect(px, py + h, w, 4 * E);
      valores.forEach((v, i) => { const bh = h * v * k; u.caja(px + (i + 0.19) * w / n, py + h - bh, bw, bh, i === n - 1 ? color : new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45).getStyle(), 12); });
    },
    // una barra de progreso (k de 0 a 1)
    progreso(px, py, w, k, color = COL.verde, h = 34) { u.caja(px, py, w, h * E, COL.linea, h / 2); u.caja(px, py, Math.max(h * E, w * Math.min(1, Math.max(0, k))), h * E, color, h / 2); },
    // un aviso que entra desde arriba (k de 0 a 1)
    aviso(s, k, color = COL.tinta) { const py = -140 * E + k * 180 * E; u.caja(30 * E, py, W - 60 * E, 120 * E, color, 30); u.texto(s, 70 * E, py + 60 * E, { tam: 38, color: '#fff' }); },
    // el cursor de ratón (o un dedo si dedo: true); pulsa: un círculo que se abre
    cursor(px, py, pulsa = false, dedo = false) {
      if (pulsa) { x.strokeStyle = 'rgba(47,111,214,0.5)'; x.lineWidth = 8 * E; x.beginPath(); x.arc(px, py, 40 * E, 0, 7); x.stroke(); }
      if (dedo) { x.fillStyle = 'rgba(255,255,255,0.75)'; x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 4 * E; x.beginPath(); x.arc(px, py, 34 * E, 0, 7); x.fill(); x.stroke(); return; }
      x.save(); x.translate(px, py); x.scale(E * 1.6, E * 1.6);
      x.fillStyle = '#fff'; x.strokeStyle = '#16181d'; x.lineWidth = 2.5; x.beginPath();
      x.moveTo(0, 0); x.lineTo(0, 36); x.lineTo(9, 28); x.lineTo(16, 42); x.lineTo(22, 39); x.lineTo(15, 25); x.lineTo(27, 25); x.closePath(); x.fill(); x.stroke(); x.restore();
    },
  };
  return Object.assign(ui, {
    material, canvas: c, u,
    dibuja(fn) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H); fn(u); t.needsUpdate = true; },
  });
}

// La cara de una pantalla: un plano con la interfaz, para ponerlo sobre cualquier marco.
function cara(w, h, ui) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ui.material); m.receiveShadow = false; return m; }

// Un teléfono de pie (15 × 7 cm, la pantalla mira a +z, origen en su centro). g.ui: su interfaz.
export function telefono({ color = 0x23262c } = {}) {
  const g = new THREE.Group(), w = 0.072, h = 0.15, d = 0.008;
  g.add(cajaRedonda(w, h, d, 0.01, mat.metal(color, 0.35)));
  const ui = interfaz({ px: 540, proporcion: (h - 0.006) / (w - 0.006) });
  const p = cara(w - 0.006, h - 0.006, ui); p.position.z = d / 2 + 0.0012; g.add(p);
  g.add(cajaRedonda(0.018, 0.005, 0.002, 0.0025, mat.goma(0x0b0b0d), [0, h / 2 - 0.009, d / 2 + 0.0016]));
  g.ui = ui; g.ancho = w; g.alto = h;
  return sombras(g);
}

// Un monitor de escritorio (60 cm de ancho) sobre su pie, con el origen en la base. g.ui: su interfaz; g.centro: la
// altura del centro de la pantalla.
export function monitor({ ancho = 0.6, color = 0x2a2d33 } = {}) {
  const g = new THREE.Group(), h = ancho * 9 / 16, d = 0.03, y = 0.12 + h / 2 + 0.02;
  const marco = mat.plastico(color, 0.4);
  g.add(cajaRedonda(ancho + 0.02, h + 0.02, d, 0.012, marco, [0, y, 0]));
  const ui = interfaz({ px: 960, proporcion: 9 / 16 });
  const p = cara(ancho - 0.004, h - 0.004, ui); p.position.set(0, y, d / 2 + 0.001); g.add(p);
  g.add(cajaRedonda(0.05, 0.14, 0.03, 0.01, marco, [0, 0.08, -0.02]));
  g.add(cajaRedonda(0.24, 0.016, 0.16, 0.008, marco, [0, 0.008, 0]));
  g.ui = ui; g.centro = y; g.ancho = ancho; g.alto = y + h / 2;
  return sombras(g);
}

// Un portátil (34 cm) con el origen en el centro de la base. g.abre(k): 0 cerrado, 1 abierto (unos 110°). g.ui.
export function portatil({ color = 0xb9bdc4 } = {}) {
  const g = new THREE.Group(), W = 0.34, D = 0.23, T = 0.012;
  const cuerpo = mat.metal(color, 0.35);
  g.add(cajaRedonda(W, T, D, 0.005, cuerpo, [0, T / 2, 0]));
  // teclado y panel táctil
  const tecla = mat.plastico(0x2a2d33, 0.5);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 12; j++) g.add(caja(0.019, 0.002, 0.016, tecla, [-0.12 + j * 0.0218, T + 0.001, -0.085 + i * 0.021]));
  g.add(caja(0.1, 0.001, 0.06, mat.plastico(0xa9adb4, 0.3), [0, T + 0.0005, 0.07]));
  const bisagra = new THREE.Group(); bisagra.position.set(0, T, -D / 2); g.add(bisagra);
  const tapa = cajaRedonda(W, D, 0.008, 0.006, cuerpo); tapa.position.set(0, D / 2, -0.004); bisagra.add(tapa);
  const ui = interfaz({ px: 960, proporcion: (D - 0.03) / (W - 0.03) });
  const p = cara(W - 0.03, D - 0.03, ui); p.position.set(0, D / 2, 0.0012); bisagra.add(p);
  g.abre = (k) => { bisagra.rotation.x = Math.PI / 2 - k * (Math.PI / 2 + 0.33); };
  g.abre(1);
  g.ui = ui; g.ancho = W;
  return sombras(g);
}

// Una ventana de interfaz que flota en el aire (una app, un panel, un mensaje): una placa de cristal esmerilado con
// grosor y la interfaz delante. ancho en metros; proporcion: alto/ancho. Origen en su centro, mira a +z. g.ui.
export function ventana({ ancho = 0.5, proporcion = 1.25, color = 0xffffff } = {}) {
  const g = new THREE.Group(), h = ancho * proporcion;
  // sin «transmission» (lo transparente de detrás no desaparece): cristal blanco esmerilado casi opaco
  const placa = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, transparent: true, opacity: 0.9 });
  g.add(cajaRedonda(ancho, h, 0.016, ancho * 0.07, placa));
  const ui = interfaz({ px: 720, proporcion });
  const p = cara(ancho * 0.94, h - ancho * 0.06, ui); p.position.z = 0.0095; g.add(p);
  // esquinas redondas de la interfaz: una máscara con alfa
  const m = document.createElement('canvas'); m.width = 256; m.height = Math.round(256 * proporcion);
  const mx = m.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, m.width, m.height); mx.fillStyle = '#fff'; mx.beginPath(); mx.roundRect(0, 0, m.width, m.height, 22); mx.fill();
  ui.material.alphaMap = new THREE.CanvasTexture(m); ui.material.transparent = true;
  g.ui = ui; g.ancho = ancho; g.alto = h;
  return sombras(g);
}

// Un teclado de ordenador (44 × 14 cm, 2 cm de alto) con el origen en el centro de su base; las teclas miran a +y y la
// fila de abajo (la barra espaciadora) queda hacia +z. g.pulsa(nombre, k): hunde una tecla (k de 0 a 1):
// 'intro', 'espacio' o [fila, columna] (fila 0 arriba, 4 abajo; columna 0 a 12). g.tecla(nombre): su malla (para
// pintarla de un color vivo o saber dónde está). color: el cuerpo; teclas: el de las teclas.
export function teclado({ color = 0x2a2d33, teclas = 0xf4f1ea, acento = 0x2f6fd6 } = {}) {
  const g = new THREE.Group(), W = 0.44, D = 0.14, T = 0.014, P = 0.0305, L = 0.026;
  g.add(cajaRedonda(W, T, D, 0.006, mat.plastico(color, 0.4), [0, T / 2, 0]));
  const mt = mat.plastico(teclas, 0.45), ma = mat.plastico(acento, 0.35), mapa = {};
  const pon = (n, w, x, z, m = mt) => { const k = cajaRedonda(w, 0.009, L, 0.004, m, [x, T + 0.0045, z]); k.userData.y0 = k.position.y; g.add(k); mapa[n] = k; return k; };
  for (let f = 0; f < 4; f++) for (let c = 0; c < 13; c++) {
    if (f > 0 && c === 12) continue;
    pon(`${f},${c}`, L, -W / 2 + 0.024 + c * P + (f % 2) * 0.008, -D / 2 + 0.02 + f * P);
  }
  pon('intro', P * 1.5, W / 2 - 0.035, -D / 2 + 0.02 + 1.5 * P, ma).scale.set(1, 1, 2.1);
  pon('espacio', P * 6, 0, -D / 2 + 0.02 + 4 * P - 0.004);
  g.tecla = (n) => mapa[Array.isArray(n) ? n.join(',') : n];
  g.pulsa = (n, k = 1) => { const t = g.tecla(n); if (t) t.position.y = t.userData.y0 - 0.005 * Math.min(1, Math.max(0, k)); };
  g.ancho = W; g.fondo = D; g.alto = T + 0.009;
  return sombras(g);
}

// Un ratón (11 × 6 cm) con el origen en el centro de su base; la punta (los botones) hacia -z. g.clic(k) hunde el botón.
export function raton({ color = 0xf4f1ea, boton = 0xd9d6cf } = {}) {
  // un elipsoide con la mitad de abajo bajo la mesa (no se ve): queda una concha baja
  const g = new THREE.Group();
  g.add(esfera(0.034, mat.plastico(color, 0.3), [0, 0.003, 0], [0.9, 0.55, 1.6]));
  const b = esfera(0.033, mat.plastico(boton, 0.3), [0, 0.006, -0.022], [0.86, 0.5, 0.9]); g.add(b);
  g.add(cilindro(0.004, 0.008, mat.goma(0x2a2d33), [0, 0.022, -0.03], [0, 0, Math.PI / 2]));
  g.clic = (k = 1) => { b.position.y = 0.006 - 0.0025 * Math.min(1, Math.max(0, k)); };
  g.ancho = 0.061; g.fondo = 0.109; g.alto = 0.022;
  return sombras(g);
}
