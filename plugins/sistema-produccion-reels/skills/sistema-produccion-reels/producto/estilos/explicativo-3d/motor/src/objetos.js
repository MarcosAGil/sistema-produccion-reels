// Objetos de casa, a su tamaño de verdad (en metros) y con el origen donde se agarran o se apoyan. Cada uno devuelve un
// THREE.Group con sombras; los que se deforman o se mueven por dentro traen su función (set, abre...).
import * as THREE from 'three';
import { mat } from './materiales.js';
import { coinFaceTexture, canvas, tex, rng } from './texturas.js';
export { mat };

const sombras = (o) => { o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const caja = (w, h, d, mat, p = [0, 0, 0], r = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...p); m.rotation.set(...r); return m; };


// Una moneda pequeña (como la de un céntimo: 19 mm, 1,5 mm de canto), tumbada: las caras miran a ±y.
// metal: 'cobre' | 'laton' | 'plata'. Su relieve es genérico (un «1» y un anillo de puntos), no el de una moneda real.
export function moneda({ radio = 0.0095, canto = 0.0015, metal = 'cobre' } = {}) {
  const base = metal === 'laton' ? mat.laton() : metal === 'plata' ? mat.metal(0xd6d8dc, 0.25) : mat.cobre();
  const cara = base.clone(); cara.bumpMap = coinFaceTexture(); cara.bumpScale = 3;
  const borde = base.clone();
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, canto, 64, 1), [borde, cara, cara]);
  g.add(c);
  // el canto con un reborde que brilla
  for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.97, canto * 0.22, 6, 64), borde); r.rotation.x = Math.PI / 2; r.position.y = s * canto * 0.5; g.add(r); }
  g.radio = radio;
  return sombras(g);
}

// Un bolígrafo (14 cm) a lo largo de -y, con la punta en el origen: cae «de punta» si -y mira abajo.
export function boli({ color = 0x2a62d6 } = {}) {
  const g = new THREE.Group();
  const cuerpo = mat.vidrio(0xf2f6ff); cuerpo.thickness = 0.004;
  const tinta = mat.plastico(color, 0.3), blanco = mat.plastico(0xf4f4f4, 0.3), punta = mat.metal(0xd9dce2, 0.2);
  const L = 0.14;
  const barril = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, L * 0.68, 6), cuerpo); barril.position.y = 0.02 + L * 0.34; g.add(barril);
  const carga = new THREE.Mesh(new THREE.CylinderGeometry(0.0013, 0.0013, L * 0.66, 8), tinta); carga.position.y = 0.02 + L * 0.34; g.add(carga);
  const cono = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0012, 0.018, 16), blanco); cono.position.y = 0.011; g.add(cono);
  const bola = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0006, 0.004, 12), punta); bola.position.y = 0.002; g.add(bola);
  const tapon = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0042, 0.016, 16), tinta); tapon.position.y = 0.02 + L * 0.68 + 0.006; g.add(tapon);
  const clip = caja(0.0016, 0.03, 0.003, tinta, [0, 0.02 + L * 0.68 - 0.004, 0.0052]); g.add(clip);
  g.largo = L + 0.02;
  return sombras(g);
}

// Una hoja de árbol (10 cm), plana en el plano xz, con su nervio; se dobla un poco.
export function hoja({ color = 0x6aa84f } = {}) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.05); s.bezierCurveTo(0.035, -0.03, 0.035, 0.03, 0, 0.055); s.bezierCurveTo(-0.035, 0.03, -0.035, -0.03, 0, -0.05);
  const geo = new THREE.ShapeGeometry(s, 24);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, x * x * 6 + y * y * 1.5); }
  geo.rotateX(-Math.PI / 2); geo.computeVertexNormals();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.6, side: THREE.DoubleSide })));
  const n = new THREE.Mesh(new THREE.CylinderGeometry(0.0009, 0.0012, 0.12, 6), new THREE.MeshStandardMaterial({ color: 0x8a7a3a }));
  n.rotation.x = Math.PI / 2; n.position.set(0, 0.002, -0.005); g.add(n);
  return sombras(g);
}

// Una tabla de madera (o un tablón): ancho en x, alto en y, grueso en z; la cara de delante mira a +z.
export function tabla({ ancho = 0.4, alto = 0.25, grueso = 0.02 } = {}) {
  const g = new THREE.Group();
  g.add(caja(ancho, alto, grueso, new THREE.MeshStandardMaterial({ color: 0xc08a52, roughness: 0.7 })));
  g.cara = g.children[0];
  return sombras(g);
}

// Un vaso de cristal (10 cm) con agua hasta lleno (0-1). Cristal sin «transmission» (mat.cristal), para que el agua y
// lo que flota dentro se vean; un aro fino en el borde marca su silueta sobre fondos claros. g.agua: la malla del agua
// (su .material es mat.agua); g.nivel(lleno) cambia el nivel; g.boca: la altura del agua (para poner algo a flotar).
export function vaso({ alto = 0.1, radio = 0.035, lleno = 0.6, color = 0x1f6fd0, canto = 0xffffff } = {}) {
  const g = new THREE.Group();
  const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(radio * 0.88, 0), new THREE.Vector2(radio, alto), new THREE.Vector2(radio * 0.94, alto), new THREE.Vector2(radio * 0.82, 0.006), new THREE.Vector2(0, 0.006)];
  const cr = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat.cristal(0xeaf4ff, 0.18)); cr.renderOrder = 2; g.add(cr);
  const aroB = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.97, Math.max(0.0007, radio * 0.025), 8, 64), mat.plastico(canto, 0.15));
  aroB.rotation.x = Math.PI / 2; aroB.position.y = alto; g.add(aroB);
  const agua = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48), mat.agua(color)); agua.renderOrder = 1; g.add(agua);
  let kAnt = null;
  g.nivel = (k) => {
    if (k === kAnt) return; kAnt = k;
    agua.visible = k > 0.001; const h = (alto - 0.008) * Math.max(0.001, k);
    agua.scale.set(1, h, 1); agua.position.y = 0.006 + h / 2;
    agua.geometry.dispose(); agua.geometry = new THREE.CylinderGeometry(radio * (0.82 + 0.11 * k), radio * 0.82, 1, 48);
    g.boca = 0.006 + h;
  };
  g.nivel(lleno); g.agua = agua; g.alto = alto; g.radio = radio;
  return sombras(g);
}

// Una botella de plástico de agua (50 cl, 21 cm) con tapón y etiqueta de color.
export function botella({ color = 0x2a8ad6 } = {}) {
  const g = new THREE.Group();
  const r = 0.033, pts = [];
  for (let i = 0; i <= 30; i++) { const y = i / 30 * 0.19; const rr = y < 0.13 ? r * (1 - 0.04 * Math.sin(y * 120) ** 2) : r * (1 - 0.7 * ((y - 0.13) / 0.06) ** 1.3); pts.push(new THREE.Vector2(Math.max(0.011, rr), y)); }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat.vidrio(0xe8f4ff)));
  const et = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, 0.06, 48, 1, true), mat.plastico(color, 0.5)); et.position.y = 0.075; g.add(et);
  const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.018, 24), mat.plastico(color, 0.4)); tp.position.y = 0.2; g.add(tp);
  return sombras(g);
}

// Un móvil (15 × 7 cm), de pie: la pantalla mira a +z. g.pantalla es el material de la pantalla (emissive para encenderla).
export function movil({ color = 0x23262c } = {}) {
  const g = new THREE.Group();
  const w = 0.072, h = 0.15, d = 0.008;
  const shape = new THREE.Shape(); const rr = 0.009;
  shape.moveTo(-w / 2 + rr, -h / 2); shape.lineTo(w / 2 - rr, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr); shape.lineTo(w / 2, h / 2 - rr); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2);
  shape.lineTo(-w / 2 + rr, h / 2); shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr); shape.lineTo(-w / 2, -h / 2 + rr); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2);
  const cuerpo = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 3 }), mat.metal(color, 0.35));
  cuerpo.position.z = -d / 2; g.add(cuerpo);
  const pant = mat.pantalla(); pant.emissive = new THREE.Color(0x5aa0ff); pant.emissiveIntensity = 0;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.006, h - 0.006), pant); p.position.z = d / 2 + 0.0016; g.add(p);
  g.pantalla = pant;
  return sombras(g);
}

// Una pelota: 'futbol' (22 cm, con parches), 'tenis' (6,7 cm) o un color liso (radio).
export function pelota({ tipo = 'futbol', radio } = {}) {
  const r = radio || (tipo === 'tenis' ? 0.0335 : 0.11);
  const [c, x] = canvas(512, 256);
  if (tipo === 'tenis') { x.fillStyle = '#d7e83a'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#f7f7ee'; x.lineWidth = 10; x.beginPath(); for (let i = 0; i <= 512; i += 4) x.lineTo(i, 128 + Math.sin(i / 512 * Math.PI * 4) * 70); x.stroke(); }
  else if (tipo === 'futbol') { x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#1d1d22'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const cx = i * 85 + (j % 2) * 42, cy = 40 + j * 88; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 26); } x.fill(); } }
  else { x.fillStyle = tipo; x.fillRect(0, 0, 512, 256); }
  const m = new THREE.MeshPhysicalMaterial({ map: tex(c, { srgb: true }), roughness: tipo === 'tenis' ? 0.95 : 0.4, clearcoat: tipo === 'tenis' ? 0 : 0.5 });
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m); b.position.y = r; g.add(b);
  g.radio = r;
  return sombras(g);
}

// Un libro cerrado (24 × 17 × 3 cm), tumbado: g.abre(0-1) levanta la tapa.
export function libro({ color = 0xb8323a } = {}) {
  const g = new THREE.Group(); const W = 0.17, D = 0.24, T = 0.03;
  const tapa = mat.plastico(color, 0.6), hojas = mat.papel(0xf3eedf);
  g.add(caja(W - 0.004, T - 0.004, D - 0.006, hojas, [0.002, T / 2, 0]));
  g.add(caja(W, 0.003, D, tapa, [0, 0.0015, 0]));
  g.add(caja(0.004, T, D, tapa, [-W / 2, T / 2, 0]));
  const piv = new THREE.Group(); piv.position.set(-W / 2, T, 0); g.add(piv);
  piv.add(caja(W, 0.003, D, tapa, [W / 2, 0.0015, 0]));
  g.abre = (k) => { piv.rotation.z = k * 2.6; };
  return sombras(g);
}

// Una caja de envío de cartón (40 × 30 × 30 cm, origen en el suelo). g.set(c): 0 entera, 1 aplastada.
// g.paredes: las cuatro paredes (para rippleOverlay).
let _carton;
function cartonTexture() {
  if (_carton) return _carton;
  const [cv, x] = canvas(256);
  x.fillStyle = '#c69a68'; x.fillRect(0, 0, 256, 256);
  const R = rng(17);
  for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(${R() < .5 ? '90,60,30' : '235,205,160'},${.05 + R() * .06})`; x.fillRect(R() * 256, R() * 256, 1 + R() * 3, 1); }
  for (let i = 0; i < 256; i += 6) { x.fillStyle = 'rgba(110,75,40,.06)'; x.fillRect(0, i, 256, 2); }
  _carton = tex(cv, { srgb: true });
  return _carton;
}
export function cajaCarton({ W = 0.4, D = 0.3, H = 0.3 } = {}) {
  const T = 0.006;
  const m = new THREE.MeshStandardMaterial({ map: cartonTexture(), roughness: 0.92 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xa87e52, roughness: 0.95 });
  const tape = new THREE.MeshStandardMaterial({ color: 0xd9b27a, roughness: 0.35, transparent: true, opacity: 0.9 });
  const g = new THREE.Group(), paredes = [];
  const wall = (w, d, p) => { const piv = new THREE.Group(); piv.position.set(p[0], 0, p[2]); const mm = caja(w, H, d, m, [0, H / 2, 0]); piv.add(mm); g.add(piv); paredes.push(mm); return piv; };
  const front = wall(W, T, [0, 0, D / 2 - T / 2]), back = wall(W, T, [0, 0, -D / 2 + T / 2]);
  const left = wall(T, D - 2 * T, [-W / 2 + T / 2, 0, 0]), right = wall(T, D - 2 * T, [W / 2 - T / 2, 0, 0]);
  g.add(caja(W, T, D, edge, [0, T / 2, 0]));
  const flap = (s) => {
    const piv = new THREE.Group(); piv.position.set(0, H, s * D / 2); g.add(piv);
    piv.add(caja(W - 0.004, T, D / 2 - 0.002, m, [0, T / 2, -s * (D / 4)]));
    piv.add(caja(W + 0.004, T * 0.4, 0.024, tape, [0, T + 0.0012, -s * (D / 2 - 0.012)]));
    return piv;
  };
  const fF = flap(1), fB = flap(-1);
  for (const s of [1, -1]) g.add(caja(T * 0.4, 0.06, 0.048, tape, [s * (W / 2 + 0.0012), H - 0.03, 0]));
  sombras(g);
  g.paredes = paredes; g.W = W; g.D = D; g.H = H;
  g.set = (c) => {
    const a = c * 1.15;
    fF.rotation.x = -a; fB.rotation.x = a;
    fF.position.y = fB.position.y = H * (1 - 0.32 * c);
    for (const [p, ax, s] of [[front, 'x', -1], [back, 'x', 1], [left, 'z', 1], [right, 'z', -1]]) { p.scale.y = 1 - 0.32 * c; p.rotation[ax] = s * 0.25 * c; }
  };
  g.set(0);
  return g;
}

// Una manzana (8 cm) con su rabito y su hoja.
export function manzana({ color = 0xc8262c } = {}) {
  const g = new THREE.Group(); const pts = [];
  for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; pts.push(new THREE.Vector2(Math.sin(a) * 0.04 * (1 + 0.08 * Math.sin(a * 2)), 0.04 - Math.cos(a) * 0.037 - 0.006 * Math.exp(-((a - Math.PI) ** 2) * 8) + 0.008 * Math.exp(-(a ** 2) * 6))); }
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6 })); g.add(b);
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.0025, 0.022, 8), new THREE.MeshStandardMaterial({ color: 0x5a3e22 })); r.position.y = 0.085; r.rotation.z = 0.2; g.add(r);
  const h = hoja({ color: 0x4f9a45 }); h.scale.setScalar(0.45); h.position.set(0.008, 0.09, 0); h.rotation.set(0.4, 0.3, -0.5); g.add(h);
  return sombras(g);
}

// Una regla para medir alturas: una barra de color con rayas cada 'paso' metros. alto en metros.
export function regla({ alto = 1, paso = 0.1, color = 0xf2c230 } = {}) {
  const g = new THREE.Group();
  const m = mat.plastico(color, 0.4), negro = new THREE.MeshStandardMaterial({ color: 0x1b1b1f });
  g.add(caja(0.03, alto, 0.006, m, [0, alto / 2, 0]));
  for (let y = 0, i = 0; y <= alto + 1e-6; y += paso, i++) g.add(caja(i % 5 ? 0.012 : 0.022, alto * 0.004 + 0.001, 0.007, negro, [-0.015 + (i % 5 ? 0.006 : 0.011), y, 0.001]));
  return sombras(g);
}

// Un coche de dibujos (4,3 m) mirando a +x: carrocería redondeada, cristales, ruedas y faros. taxi: true lo pinta de
// amarillo con su cartel. g.ruedas: las cuatro ruedas (para girarlas: rueda.rotation.z = -distancia / 0.33).
export function coche({ color = 0xd9483b, taxi = false } = {}) {
  const g = new THREE.Group();
  const pintura = new THREE.MeshPhysicalMaterial({ color: taxi ? 0xf2c230 : color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 });
  const cristal = new THREE.MeshPhysicalMaterial({ color: 0x1e2a38, roughness: 0.05, metalness: 0.3, clearcoat: 1 });
  const goma = mat.goma(), llanta = mat.metal(0xb9bcc2, 0.3);
  const perfil = new THREE.Shape();
  perfil.moveTo(-2.15, 0.32); perfil.lineTo(2.1, 0.32); perfil.quadraticCurveTo(2.2, 0.35, 2.18, 0.7); perfil.lineTo(2.05, 0.85);
  perfil.lineTo(0.95, 0.92); perfil.quadraticCurveTo(0.55, 1.42, 0.2, 1.43); perfil.lineTo(-1.15, 1.42); perfil.quadraticCurveTo(-1.55, 1.4, -1.85, 0.95);
  perfil.lineTo(-2.12, 0.88); perfil.quadraticCurveTo(-2.2, 0.6, -2.15, 0.32);
  const cuerpo = new THREE.Mesh(new THREE.ExtrudeGeometry(perfil, { depth: 1.7, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 16 }), pintura);
  cuerpo.position.z = -0.85; g.add(cuerpo);
  // las ventanas: una franja de cristal a cada lado y los parabrisas
  for (const s of [1, -1]) { const v = caja(1.75, 0.38, 0.02, cristal, [-0.35, 1.13, s * 0.94]); g.add(v); }
  const pd = caja(0.02, 0.42, 1.5, cristal, [0.72, 1.14, 0], [0, 0, -0.85]); g.add(pd);
  const pt = caja(0.02, 0.4, 1.5, cristal, [-1.55, 1.14, 0], [0, 0, 0.75]); g.add(pt);
  g.ruedas = [];
  for (const [x, z] of [[1.35, 0.85], [1.35, -0.85], [-1.35, 0.85], [-1.35, -0.85]]) {
    const w = new THREE.Group(); w.position.set(x, 0.33, z);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 24), goma); n.rotation.x = Math.PI / 2; w.add(n);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 16), llanta); l.rotation.x = Math.PI / 2; w.add(l);
    g.add(w); g.ruedas.push(w);
  }
  const faro = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2cc, emissiveIntensity: 0.6 }), piloto = new THREE.MeshStandardMaterial({ color: 0xc81e1e, emissive: 0x8a0a0a, emissiveIntensity: 0.6 });
  for (const s of [1, -1]) { g.add(caja(0.05, 0.12, 0.3, faro, [2.22, 0.66, s * 0.58])); g.add(caja(0.05, 0.12, 0.28, piloto, [-2.2, 0.72, s * 0.6])); }
  if (taxi) { const c = caja(0.5, 0.16, 0.22, mat.plastico(0xfff6d8, 0.4), [-0.4, 1.58, 0]); c.material.emissive = new THREE.Color(0xffe9a8); c.material.emissiveIntensity = 0.3; g.add(c); }
  return sombras(g);
}

// ---------- más cosas de casa, hechas con las formas base (formas.js): sirven de modelo para hacer otras ----------
import { torno, asa, cajaRedonda, cilindro, esfera, caja as cajaF, grupo, sombras as sombrasF } from './formas.js';

// Una taza (9 cm) de cerámica de un color, con su asa hacia +x y café (lleno: 0-1).
export function taza({ color = 0xd9483b, lleno = 0.8, liquido = 0x4a2a17 } = {}) {
  const m = mat.ceramica(color);
  const g = grupo(torno([[0, 0], [0.036, 0], [0.04, 0.004], [0.042, 0.09], [0.038, 0.09], [0.035, 0.008], [0, 0.008]], m), asa(0.024, 0.0065, m, [0.042, 0.05, 0]));
  if (lleno > 0) g.add(cilindro(0.0365, 0.002, new THREE.MeshPhysicalMaterial({ color: liquido, roughness: 0.15, clearcoat: 1 }), [0, 0.008 + 0.078 * lleno, 0]));
  return sombrasF(g);
}

// Una silla (asiento a 0,45 m), mirando a +z: patas de metal y asiento y respaldo de plástico de un color.
export function silla({ color = 0x2f6fd6 } = {}) {
  const p = mat.plastico(color, 0.35), metal = mat.metal(0xc8cbd0, 0.3), g = new THREE.Group();
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(cilindro(0.012, 0.43, metal, [x * 0.19, 0.215, z * 0.19]));
  g.add(cajaRedonda(0.46, 0.04, 0.44, 0.02, p, [0, 0.45, 0]));
  const r = cajaRedonda(0.44, 0.34, 0.035, 0.03, p, [0, 0.68, -0.22]); r.rotation.x = -0.12; g.add(r);
  g.asiento = 0.47;
  return sombrasF(g);
}

// Una planta en maceta (40 cm): maceta de cerámica y hojas que salen del centro (con semilla).
export function planta({ maceta = 0xe07a4f, hojas = 0x3f9a4b, seed = 4 } = {}) {
  const R = rng(seed), g = grupo(torno([[0, 0], [0.07, 0], [0.09, 0.15], [0.095, 0.16], [0.085, 0.16], [0, 0.15]], mat.ceramica(maceta)));
  g.add(cilindro(0.085, 0.01, new THREE.MeshStandardMaterial({ color: 0x4a3322, roughness: 1 }), [0, 0.15, 0]));
  const hm = new THREE.MeshStandardMaterial({ color: hojas, roughness: 0.55, side: THREE.DoubleSide });
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + R() * 0.4, inc = 0.35 + R() * 0.55, L = 0.16 + R() * 0.12;
    const h = esfera(0.03, hm, null, [1, 0.12, L / 0.06]);
    const piv = new THREE.Group(); piv.position.set(0, 0.16, 0); piv.rotation.set(0, a, 0);
    h.position.set(0, Math.cos(inc) * L * 0.5, Math.sin(inc) * L * 0.5); h.rotation.x = inc - Math.PI / 2 + 0.25 + Math.PI / 2;
    piv.add(h); g.add(piv);
  }
  return sombrasF(g);
}

// Una bombilla (11 cm) con rosca: encendida (0-1) brilla con luz propia. g.enciende(k). Una idea, la energía, la luz.
export function bombilla({ color = 0xffd36b } = {}) {
  const vidrio = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transmission: 0.7, thickness: 0.01, emissive: color, emissiveIntensity: 0, transparent: true });
  const g = grupo(
    torno([[0, 0.03], [0.012, 0.03], [0.014, 0.045], [0.03, 0.07], [0.034, 0.088], [0.028, 0.104], [0.014, 0.112], [0, 0.113]], vidrio),
    torno([[0.0125, 0], [0.0135, 0.004], [0.0125, 0.008], [0.0135, 0.012], [0.0125, 0.016], [0.0135, 0.02], [0.0125, 0.024], [0.013, 0.031], [0, 0.031]], mat.metal(0xc8cbd0, 0.25)),
  );
  const hilo = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0012, 6, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xffb347, emissiveIntensity: 0 }));
  hilo.position.y = 0.072; g.add(hilo);
  g.enciende = (k) => { vidrio.emissiveIntensity = k * 1.4; hilo.material.emissiveIntensity = k * 4; };
  g.enciende(0);
  return sombrasF(g);
}
