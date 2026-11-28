// objetos.js: cosas muy comunes, hechas con las formas base. Sirven tal cual y, sobre todo, de modelo de CÓMO se
// construye algo nuevo: 3 a 8 piezas, un color principal vivo, uno de detalle oscuro y, si hace falta, una textura
// pequeña o un cartel. Todas a su tamaño real (metros), con el origen donde se apoyan y mirando a +z.
import * as THREE from 'three';
import { caja, tronco, cilindro, cono, bola, prisma, plano, grupo, pon, sombra, m } from './figuras.js';
import { mate, brillo, encendido, vidrio, liquido, PALETA } from './materiales.js';
import { textura, repetida, viva, tex, px, col } from './texturas.js';
import { cartel, letras, medida } from './texto.js';

// mesa({ ancho, fondo, alto, color }): .alto es la altura del tablero (para poner cosas encima)
export function mesa(o = {}) {
  const w = o.ancho ?? 1.2, d = o.fondo ?? 0.7, h = o.alto ?? 0.75, g = new THREE.Group();
  const madera = mate(o.color ?? 0xffffff, { map: textura('madera') });
  pon(caja(w, 0.05, d, madera, { ao: 0.1 }), g, [0, h - 0.05, 0]);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) pon(caja(0.06, h - 0.05, 0.06, o.patas ?? PALETA.marron), g, [x * (w / 2 - 0.06), 0, z * (d / 2 - 0.06)]);
  g.add(sombra(Math.max(w, d) * 0.55, { escala: [1, d / w] }));
  g.alto = h; return g;
}
// silla({ color }): asiento a 0,45 m (persona sentada: pose sentado y la persona en el mismo sitio)
export function silla(o = {}) {
  const g = new THREE.Group(), c = o.color ?? PALETA.rojo;
  pon(caja(0.44, 0.05, 0.42, c), g, [0, 0.42, 0]); pon(caja(0.44, 0.42, 0.05, c), g, [0, 0.47, -0.19]);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) pon(caja(0.04, 0.42, 0.04, PALETA.carbon), g, [x * 0.19, 0, z * 0.18]);
  g.add(sombra(0.3)); g.asiento = 0.47; return g;
}
// caja de cartón con cinta: cajaCarton({ ancho, alto, fondo, abierta: 0..1, texto }) (.tapas para abrirla)
export function cajaCarton(o = {}) {
  const w = o.ancho ?? 0.4, h = o.alto ?? 0.3, d = o.fondo ?? 0.3, g = new THREE.Group();
  const carton = mate(0xffffff, { map: textura('carton') });
  pon(caja(w, h, d, carton), g);
  pon(caja(0.07, 0.005, d + 0.004, 0xc9b38a, { ao: 0 }), g, [0, h, 0]);
  if (o.texto) { const t = cartel(o.texto, { fondo: '#f1ece0', tam: 1 }); const k = Math.min(w * 0.6 / t.userData.ancho, h * 0.5 / t.userData.alto); pon(plano(t.userData.ancho * k, t.userData.alto * k, brillo(0xffffff, { map: t })), g, [0, h * 0.5, d / 2 + 0.002]); }
  g.tapas = [];
  for (const s of [1, -1]) { const p = grupo(g, [0, h, s * d / 2]); pon(caja(w, 0.008, d / 2, carton, { ao: 0 }), p, [0, 0, -s * d / 4]); g.tapas.push(p); }
  g.abre = (k) => { g.tapas.forEach((p, i) => (p.rotation.x = (i ? -1 : 1) * k * 2.1)); return g; };
  g.add(sombra(Math.max(w, d) * 0.7)); g.alto = h; return g;
}
// movil({ color, pantalla }): de pie (la pantalla mira a +z). pantalla: una textura (viva().tex o cartel()) o un color
export function movil(o = {}) {
  const g = new THREE.Group(), w = 0.075, h = 0.155;
  pon(caja(w, h, 0.009, o.color ?? PALETA.carbon, { ao: 0.1 }), g);
  const sc = pon(plano(w - 0.008, h - 0.014, o.pantalla?.isTexture ? brillo(0xffffff, { map: o.pantalla }) : brillo(o.pantalla ?? 0x5ab4ff), { seg: 1 }), g, [0, h / 2, 0.0047]);
  pon(caja(0.02, 0.003, 0.001, 0x111111, { ao: 0 }), g, [0, h - 0.008, 0.0048]);
  g.pantalla = sc; return g;
}
// teclas({ ancho: 32, alto: 16, color, tecla }): la textura de un teclado (32 × 16 por defecto): teclas de 2 × 2 píxeles y
// la barra espaciadora. La usan portatil() y teclado(); sirve para cualquier botonera (un mando, un cajero, un ascensor).
export function teclas(o = {}) {
  const W = o.ancho ?? 32, H = o.alto ?? 16, f = o.color ?? 0x2b2b2b, k = o.tecla ?? 0x5a5e66;
  return tex(W, H, (gg) => { px(gg, 0, 0, col(f), W, H); for (let y = 1; y < H - 5; y += 3) for (let x = 1; x < W - 1; x += 3) px(gg, x, y, col(k), 2, 2); px(gg, Math.round(W * 0.34), H - 4, col(k), Math.round(W * 0.32), 3); }, 51);
}
// portatil({ color, pantalla, abre }): el teclado en el suelo, la tapa abierta hacia atrás. .tapa para abrirla
export function portatil(o = {}) {
  const g = new THREE.Group(), c = o.color ?? 0xb8bcc4;
  pon(caja(0.34, 0.018, 0.23, c, { ao: 0.1 }), g);
  pon(plano(0.3, 0.16, brillo(0xffffff, { map: teclas() }), { seg: 1 }), g, [0, 0.019, 0.015], [-Math.PI / 2, 0, 0]);
  const tapa = grupo(g, [0, 0.018, -0.112]);
  pon(caja(0.34, 0.22, 0.012, c, { ao: 0 }), tapa, [0, 0, -0.006]);
  const sc = pon(plano(0.31, 0.19, o.pantalla?.isTexture ? brillo(0xffffff, { map: o.pantalla }) : brillo(o.pantalla ?? 0x3a7bd5), { seg: 1 }), tapa, [0, 0.11, 0.0005]);
  tapa.rotation.x = -(o.abre ?? 0.3);
  g.tapa = tapa; g.pantalla = sc; g.add(sombra(0.25)); return g;
}
// teclado({ ancho, color }): un teclado de mesa suelto (44 × 14 cm), las teclas mirando arriba. .alto = su altura.
export function teclado(o = {}) {
  const g = new THREE.Group(), w = o.ancho ?? 0.44, d = w * 0.32, c = o.color ?? PALETA.carbon;
  pon(caja(w, 0.022, d, c, { ao: 0.15 }), g);
  pon(plano(w * 0.94, d * 0.86, brillo(0xffffff, { map: teclas({ color: c, tecla: 0x5a5e66 }) }), { seg: 1 }), g, [0, 0.0225, 0], [-Math.PI / 2, 0, 0]);
  g.add(sombra(w * 0.55, { escala: [1, 0.35] })); g.alto = 0.022; return g;
}
// tecla(texto, { ancho, color, tinta }): UNA tecla grande con su nombre en letra de píxel (INTRO, OK, ESPACIO, un botón
// de ascensor o de una máquina). Exagerada a propósito: es la protagonista cuando la voz dice «pulsas». .pulsa(k): 0
// arriba, 1 hundida. El origen, en su base.
export function tecla(str = 'OK', o = {}) {
  const g = new THREE.Group(), c = o.color ?? PALETA.amarillo, w = o.ancho ?? 0.2, d = w * 0.75;
  pon(caja(w + 0.03, 0.02, d + 0.03, PALETA.carbon, { ao: 0.2 }), g);
  const cuerpo = grupo(g, [0, 0.02, 0]);
  pon(tronco(w * 0.9, w, 0.06, c, { ao: 0.45, fondo: 0.75 }), cuerpo);
  const t = cartel(str, { fondo: '#' + new THREE.Color(c).getHexString(), tinta: o.tinta ?? '#140c08', borde: null, tam: 1 });
  const ancho = Math.min(w * 0.6, (d * 0.55) * t.userData.ancho / t.userData.alto);
  pon(plano(ancho, ancho * t.userData.alto / t.userData.ancho, brillo(0xffffff, { map: t }), { seg: 1 }), cuerpo, [0, 0.0605, 0], [-Math.PI / 2, 0, 0]);
  g.add(sombra(w * 0.7, { escala: [1, 0.75] }));
  g.pulsa = (k) => { cuerpo.position.y = 0.02 - 0.04 * Math.max(0, Math.min(1, k)); return g; };
  g.cuerpo = cuerpo; return g;
}
// monitor({ pantalla, ancho }): pantalla de escritorio con su pie
export function monitor(o = {}) {
  const g = new THREE.Group(), w = o.ancho ?? 0.6, h = w * 0.6;
  pon(caja(0.2, 0.015, 0.16, PALETA.carbon), g); pon(caja(0.05, 0.16, 0.04, PALETA.carbon), g, [0, 0.015, -0.03]);
  pon(caja(w, h, 0.04, PALETA.carbon, { ao: 0.1 }), g, [0, 0.15, 0]);
  g.pantalla = pon(plano(w - 0.04, h - 0.04, o.pantalla?.isTexture ? brillo(0xffffff, { map: o.pantalla }) : brillo(o.pantalla ?? 0x3a7bd5), { seg: 1 }), g, [0, 0.15 + h / 2, 0.021]);
  return g;
}
// moneda({ color, marca }): 2,4 cm, tumbada (las caras miran a ±y). Para verla de canto, gírala. marca: un signo o
// una cifra en relieve en la cara de arriba ('€' por defecto; null, lisa). Sin marca, de cerca es un disco cualquiera.
const CARAS_MONEDA = {};
function caraMoneda(c, marca) {
  const k = `${c}-${marca}`;
  return CARAS_MONEDA[k] || (CARAS_MONEDA[k] = tex(24, 24, (g) => {
    px(g, 0, 0, col(c), 24, 24);
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const d = Math.hypot(x - 11.5, y - 11.5); if (d > 9.6 && d < 11.2) px(g, x, y, col(c, 0.72)); }
    const s = medida(marca, 2).ancho > 14 ? 1 : 2, w = medida(marca, s).ancho, y0 = Math.round(12 - 3.5 * s);
    letras(g, marca, Math.round(12 - w / 2) + 1, y0 + 1, s, col(c, 0.5)); letras(g, marca, Math.round(12 - w / 2), y0, s, col(c, 1.3));
  }, 53));
}
export function moneda(o = {}) {
  const g = new THREE.Group(), c = o.color ?? PALETA.oro, c2 = o.color2 ?? 0xf6d24a, marca = o.marca === undefined ? '€' : o.marca;
  pon(cilindro(0.012, 0.003, c, { lados: 10, ao: 0 }), g);
  if (marca) pon(new THREE.Mesh(new THREE.CircleGeometry(0.0105, 10), mate(0xffffff, { map: caraMoneda(c2, String(marca)) })), g, [0, 0.00305, 0], [-Math.PI / 2, 0, 0]);
  else pon(cilindro(0.008, 0.0035, c2, { lados: 10, ao: 0 }), g);
  return g;
}
// billete({ valor, color }): 14 × 7 cm, tumbado
export function billete(o = {}) {
  const c = o.color ?? 0x7cae4a, t = tex(32, 16, (gg) => {
    px(gg, 0, 0, col(c), 32, 16); px(gg, 1, 1, col(c, 1.25), 30, 1); px(gg, 1, 14, col(c, 0.7), 30, 1);
    px(gg, 3, 4, col(c, 0.65), 8, 8); px(gg, 4, 5, col(0xf1ece0), 6, 6);
    letras(gg, String(o.valor ?? 20), 16, 5, 1, col(0xf1ece0));
  }, 52);
  const g = new THREE.Group(); pon(plano(0.14, 0.07, mate(0xffffff, { map: t, side: THREE.DoubleSide }), { seg: 1 }), g, [0, 0.001, 0], [-Math.PI / 2, 0, 0]); return g;
}
// casa({ color, tejado, ancho, fondo, alto }): una casa de dos aguas con puerta y dos ventanas (.luz enciende ventanas)
export function casa(o = {}) {
  const w = o.ancho ?? 3, d = o.fondo ?? 2.6, h = o.alto ?? 2.2, g = new THREE.Group();
  pon(caja(w, h, d, o.color ?? PALETA.crema, { ao: 0.4 }), g);
  pon(prisma(w + 0.3, 1.2, d + 0.3, o.tejado ?? PALETA.rojo), g, [0, h, 0]);
  pon(caja(0.6, 1.2, 0.05, PALETA.marron), g, [w * 0.18, 0, d / 2]);
  const vent = o.luz ? encendido(0xffd27a, 0.9) : mate(0x6fa0b8);
  for (const x of [-w * 0.25]) { pon(caja(0.7, 0.6, 0.04, vent, { ao: 0 }), g, [x, 1.0, d / 2 + 0.01]); pon(caja(0.8, 0.06, 0.08, 0xf0eadb), g, [x, 0.97, d / 2 + 0.02]); }
  pon(caja(0.35, 0.8, 0.35, PALETA.ladrillo ?? 0xa4472f), g, [w * 0.28, h + 0.3, -0.3]);
  g.add(sombra(Math.max(w, d) * 0.75)); return g;
}
// arbol({ tipo: 'pino' | 'redondo', alto, color, nieve }): un árbol de 1 a 3 piezas
export function arbol(o = {}) {
  const g = new THREE.Group(), h = o.alto ?? 3;
  pon(cilindro(0.1 * h / 3, h * 0.35, PALETA.madera, { lados: 5 }), g);
  if ((o.tipo ?? 'pino') === 'pino') {
    for (let i = 0; i < 3; i++) pon(cono(h * (0.3 - i * 0.07), h * 0.42, o.color ?? PALETA.pino, { lados: 6, ao: 0.3 }), g, [0, h * (0.25 + i * 0.2), 0]);
    if (o.nieve) pon(cono(h * 0.1, h * 0.16, 0xf4f7ff, { lados: 6, ao: 0 }), g, [0, h * 0.82, 0]);
  } else { pon(bola(h * 0.28, o.color ?? PALETA.verde), g, [0, h * 0.38, 0]); pon(bola(h * 0.18, o.color ?? PALETA.verde), g, [h * 0.14, h * 0.62, 0.05]); }
  g.add(sombra(h * 0.22)); return g;
}
// farola({ encendida }): 3,5 m; .luz (PointLight) si va encendida
export function farola(o = {}) {
  const g = new THREE.Group();
  pon(cilindro(0.06, 3.4, PALETA.carbon, { lados: 6 }), g); pon(caja(0.5, 0.05, 0.08, PALETA.carbon), g, [0.2, 3.35, 0]);
  pon(tronco(0.12, 0.26, 0.14, PALETA.pino, { lados: 6 }), g, [0.42, 3.2, 0]);
  pon(bola(0.07, o.encendida ? brillo(0xfff0c0) : mate(0xd8d0b0)), g, [0.42, 3.12, 0]);
  if (o.encendida) { const l = new THREE.PointLight(0xffc77a, 6, 9, 2); l.position.set(0.42, 3.0, 0); g.add(l); g.luz = l; }
  g.add(sombra(0.25)); return g;
}
// coche({ color, tipo: 'coche' | 'furgoneta' }): .ruedas para girarlas
export function coche(o = {}) {
  const g = new THREE.Group(), c = o.color ?? PALETA.azul, fur = o.tipo === 'furgoneta', L = fur ? 4.4 : 3.8;
  pon(caja(1.7, fur ? 1.5 : 0.6, L, c), g, [0, 0.35, 0]);
  if (!fur) pon(tronco(1.3, 1.6, 0.55, c, { fondo: 1.25, ao: 0.1 }), g, [0, 0.95, -0.25]);
  const cristal = mate(0x2c4a5a);
  pon(caja(1.5, fur ? 0.55 : 0.4, 0.04, cristal, { ao: 0 }), g, [0, fur ? 1.15 : 1.0, fur ? L / 2 - 0.02 : 0.58]);
  pon(caja(1.72, fur ? 0.5 : 0.36, fur ? 0.9 : 2.0, cristal, { ao: 0 }), g, [0, fur ? 1.15 : 1.02, fur ? L / 2 - 0.6 : -0.25]);
  for (const s of [1, -1]) { pon(caja(0.3, 0.14, 0.04, brillo(0xfff1bf), { ao: 0 }), g, [s * 0.55, 0.62, L / 2]); pon(caja(0.3, 0.12, 0.04, brillo(0xff3b2a), { ao: 0 }), g, [s * 0.6, 0.65, -L / 2]); }
  g.ruedas = [];
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const r = grupo(g, [x * 0.82, 0.34, z * (L / 2 - 0.75)]); pon(cilindro(0.34, 0.24, 0x1d1d1c, { lados: 8, ao: 0 }), r, [0.12 * x, 0, 0], [0, 0, Math.PI / 2]); g.ruedas.push(r); }
  g.add(sombra(1.4, { escala: [0.7, 1.5] })); return g;
}
// planta({ maceta, alto }): maceta y hojas de cono
export function planta(o = {}) {
  const g = new THREE.Group(), h = o.alto ?? 0.6;
  pon(tronco(0.24, 0.18, 0.22, o.maceta ?? PALETA.naranja, { lados: 6 }), g);
  for (let i = 0; i < 5; i++) { const a = i * 1.257; pon(cono(0.06, h * 0.7, PALETA.verde, { lados: 4 }), g, [Math.sin(a) * 0.05, 0.2, Math.cos(a) * 0.05], [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]); }
  g.add(sombra(0.16)); return g;
}
// lampara({ encendida }): de mesa, 0,45 m
export function lampara(o = {}) {
  const g = new THREE.Group();
  pon(cilindro(0.08, 0.03, PALETA.carbon, { lados: 6 }), g); pon(cilindro(0.015, 0.3, PALETA.carbon, { lados: 4 }), g, [0, 0.03, 0]);
  pon(cono(0.14, 0.14, o.encendida ? encendido(0xffe2a0, 0.7) : mate(PALETA.pino), { lados: 6 }), g, [0, 0.3, 0]);
  if (o.encendida) { const l = new THREE.PointLight(0xffc77a, 2.5, 4, 2); l.position.set(0, 0.28, 0); g.add(l); g.luz = l; }
  return g;
}
// taza({ color }), libro({ color, grueso }), bombilla({ encendida })
export function taza(o = {}) { const g = new THREE.Group(); pon(cilindro(0.045, 0.1, o.color ?? PALETA.hueso, { lados: 8 }), g); pon(caja(0.015, 0.05, 0.04, o.color ?? PALETA.hueso), g, [0.052, 0.03, 0]); pon(cilindro(0.04, 0.002, 0x3a1e10, { lados: 8, ao: 0 }), g, [0, 0.094, 0]); return g; }
export function libro(o = {}) { const g = new THREE.Group(), e = o.grueso ?? 0.04; pon(caja(0.17, e, 0.24, o.color ?? PALETA.azul, { ao: 0.1 }), g); pon(caja(0.16, e - 0.008, 0.235, 0xf1ece0, { ao: 0 }), g, [0.006, 0.004, 0]); return g; }
export function bombilla(o = {}) { const g = new THREE.Group(); pon(cilindro(0.02, 0.03, 0x8e8981, { lados: 6 }), g); pon(bola(0.04, o.encendida ? brillo(0xfff0a0) : mate(0xe8eef0)), g, [0, 0.022, 0]); return g; }
// puerta({ color, abre }): 0,9 × 2,05 m con su marco; .hoja para abrirla (gira desde la bisagra, en x = -0,45)
export function puerta(o = {}) {
  const g = new THREE.Group(), c = o.color ?? PALETA.madera;
  for (const x of [-0.5, 0.5]) pon(caja(0.08, 2.1, 0.12, PALETA.hueso), g, [x, 0, 0]); pon(caja(1.08, 0.08, 0.12, PALETA.hueso), g, [0, 2.08, 0]);
  const hoja = grupo(g, [-0.45, 0, 0]);
  pon(caja(0.9, 2.05, 0.05, c, { ao: 0.15 }), hoja, [0.45, 0, 0]); pon(bola(0.03, PALETA.oro), hoja, [0.8, 1.0, 0.04]);
  hoja.rotation.y = -(o.abre ?? 0) * 1.5; g.hoja = hoja; return g;
}

// herramienta({ tipo, color }): 'martillo' | 'destornillador' | 'llave' | 'brocha' | 'cuchara'. El origen es el
// puño y la herramienta sale hacia +z (perpendicular al antebrazo): pon(herramienta(), p.manoD, [0, -0.07, 0]) y se
// coge bien con las posturas martillar(), atornillar(), remover() y sujetar(). Más grandes que las reales (×1,3) para
// que se lean en un plano medio.
export function herramienta(o = {}) {
  const tipo = o.tipo ?? 'martillo', g = new THREE.Group(), c = o.color ?? PALETA.rojo, hierro = 0x6a6e78, madera = PALETA.madera;
  const z = (piezaGeo, pos, rot) => pon(piezaGeo, g, pos, rot ?? [Math.PI / 2, 0, 0]);   // tumbada: su «alto» va a +z
  if (tipo === 'martillo') { z(caja(0.035, 0.36, 0.035, madera), [0, 0, -0.06]); pon(caja(0.05, 0.16, 0.06, hierro, { ao: 0.2 }), g, [0, -0.05, 0.28]); pon(caja(0.052, 0.04, 0.062, c, { ao: 0 }), g, [0, 0.11, 0.28]); }
  else if (tipo === 'destornillador') { z(tronco(0.05, 0.06, 0.14, c), [0, 0, -0.05]); z(cilindro(0.008, 0.2, hierro, { lados: 4 }), [0, 0, 0.09]); z(caja(0.022, 0.03, 0.006, hierro), [0, 0, 0.29]); }
  else if (tipo === 'llave') { z(caja(0.05, 0.3, 0.016, hierro), [0, 0, -0.04]); for (const s of [1, -1]) z(caja(0.022, 0.07, 0.016, hierro), [s * 0.03, 0, 0.26]); z(caja(0.05, 0.1, 0.018, c, { ao: 0 }), [0, 0, -0.04]); }
  else if (tipo === 'brocha') { z(caja(0.03, 0.2, 0.03, madera), [0, 0, -0.06]); z(caja(0.09, 0.03, 0.035, hierro), [0, 0, 0.14]); z(caja(0.085, 0.09, 0.03, c), [0, 0, 0.17]); }
  else if (tipo === 'cuchara') { z(caja(0.022, 0.26, 0.008, madera), [0, 0, -0.04]); z(cilindro(0.04, 0.012, madera, { lados: 6 }), [0, 0, 0.22], [Math.PI / 2, 0, 0]); }
  else throw new Error(`No hay herramienta «${tipo}». Hay: martillo, destornillador, llave, brocha, cuchara`);
  return g;
}

// recipiente({ forma, ancho, alto, fondo, nivel, color, marco }): un recipiente de cristal con líquido dentro: un vaso,
// una jarra, un acuario, una pecera, un tanque, una probeta. El cristal es vidrio() casi invisible y lo que se lee son
// sus aristas (un marco oscuro de 12 cantos en la caja; un borde arriba y una base en el vaso).
//   forma: 'caja' (acuario, tanque) | 'vaso' (8 lados, se estrecha un poco abajo)
//   nivel: de 0 a 1, lo lleno que está. color: el del líquido (agua 0x2f8fd8; café 0x5a3418; zumo 0xee8f5c)
// Devuelve un grupo con .nivel(k) para llenarlo o vaciarlo, .cima() = la altura de la superficie (m), .superficie y
// .liquido (las mallas). El origen, en la base. Lo que flota dentro, ponlo en .cima() menos lo que se hunde.
export function recipiente(o = {}) {
  const forma = o.forma ?? 'caja', w = o.ancho ?? (forma === 'vaso' ? 0.09 : 1.2), h = o.alto ?? (forma === 'vaso' ? 0.14 : 0.9), d = o.fondo ?? (forma === 'vaso' ? w : w * 0.65);
  const g = new THREE.Group(), M = o.marco ?? PALETA.carbon, e = forma === 'vaso' ? 0.006 : 0.045, base = forma === 'vaso' ? 0.012 : 0.05;
  const liq = liquido(o.color ?? 0x2f8fd8, o.opacidad ?? 0.58), sup = mate(0xffffff, { map: repetida('agua', Math.max(1, w * 1.5), Math.max(1, d * 1.5)), transparent: true, opacity: 0.85, depthWrite: false, emissive: new THREE.Color(o.color ?? 0x2f8fd8).multiplyScalar(0.25) });
  let cuerpo, tapa;
  if (forma === 'vaso') {
    pon(cilindro(w / 2, base, M === PALETA.carbon ? 0xd8e8f0 : M, { lados: 8, r2: w / 2 * 0.98, ao: 0 }), g);
    pon(cilindro(w / 2 * 0.9, h, vidrio(), { lados: 8, r2: w / 2, ao: 0 }), g);
    pon(cilindro(w / 2 + 0.002, 0.006, 0xe8f4ff, { lados: 8, ao: 0 }), g, [0, h - 0.006, 0]);
    cuerpo = pon(cilindro(w / 2 * 0.86, 1, liq, { lados: 8, r2: w / 2 * 0.95, ao: 0.3 }), g, [0, base, 0]);
    tapa = pon(new THREE.Mesh(new THREE.CircleGeometry(w / 2 * 0.95, 8), sup), g, [0, base, 0], [-Math.PI / 2, 0, Math.PI / 8]);
  } else {
    for (const y of [base, h - e]) { pon(caja(w, e, e, M), g, [0, y, d / 2]); pon(caja(w, e, e, M), g, [0, y, -d / 2]); pon(caja(e, e, d, M), g, [w / 2, y, 0]); pon(caja(e, e, d, M), g, [-w / 2, y, 0]); }
    for (const [x, zz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) pon(caja(e, h, e, M), g, [x * w / 2, 0, zz * d / 2]);
    pon(caja(w + e, base, d + e, M), g);
    const cr = vidrio(); for (const zz of [1, -1]) pon(plano(w, h - base, cr, { seg: 1 }), g, [0, base + (h - base) / 2, zz * d / 2]);
    for (const x of [1, -1]) pon(plano(d, h - base, cr, { seg: 1 }), g, [x * w / 2, base + (h - base) / 2, 0], [0, Math.PI / 2, 0]);
    cuerpo = pon(caja(w - e, 1, d - e, liq, { ao: 0.45 }), g, [0, base, 0]);
    tapa = pon(plano(w - e, d - e, sup, { seg: 2 }), g, [0, base, 0], [-Math.PI / 2, 0, 0]);
  }
  cuerpo.renderOrder = 1; tapa.renderOrder = 2;
  const hueco = h - base - (forma === 'vaso' ? 0.01 : e);
  g.nivel = (k) => { k = Math.max(0.001, Math.min(1, k)); cuerpo.scale.y = hueco * k; tapa.position.y = base + hueco * k + 0.001; tapa.visible = k > 0.01; return g; };
  g.cima = () => tapa.position.y;
  g.liquido = cuerpo; g.superficie = tapa; g.alto = h;
  g.add(sombra(Math.max(w, d) * 0.62, { escala: [1, d / w] }));
  return g.nivel(o.nivel ?? 0.75);
}
