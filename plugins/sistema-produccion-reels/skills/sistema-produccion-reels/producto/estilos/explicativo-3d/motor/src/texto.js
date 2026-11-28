// El texto dentro del mundo: cifras gruesas en 3D, tarjetas con un dato y etiquetas que señalan algo.
// La letra es la de los subtítulos (Montserrat Bold, «Cap» en index.html). Texto corto: una cifra, dos o tres palabras.
// (El rótulo en pastilla de cara a la cámara es rotulo(), en efectos.js; se reexporta aquí.)
import * as THREE from 'three';
import { mat } from './materiales.js';
import { cajaRedonda, esfera, sombras } from './formas.js';
export { rotulo } from './efectos.js';

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const textura = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const ajusta = (x, texto, maxW, px) => { let p = px; x.font = `700 ${p}px Cap, sans-serif`; while (x.measureText(texto).width > maxW && p > 20) { p -= 4; x.font = `700 ${p}px Cap, sans-serif`; } return p; };
const oscurece = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return c; };
// g.encima(true): el texto se dibuja por delante de todo lo del mundo (no lo tapan las cosas que pasan o caen delante);
// sigue siendo 3D (perspectiva, luz) pero nada lo oculta. Para la cifra que es la noticia mientras se mueven cosas.
function conEncima(g) {
  g.encima = (si = true) => {
    g.traverse((c) => { if (c.isMesh || c.isSprite) { const ms = Array.isArray(c.material) ? c.material : [c.material];
      for (const m of ms) { m.depthTest = !si; m.transparent = true; }
      if (c.userData.ro == null) c.userData.ro = c.renderOrder; c.renderOrder = c.userData.ro + (si ? 50 : 0); c.castShadow = !si && c.castShadow; } });
    return g;
  };
  return g;
}

// Letras gruesas en 3D (una cifra grande, «300 €», «x10», «2 h»): capas del mismo texto apiladas hacia atrás, la de
// delante del color y las de detrás más oscuras, como letras de corpóreo. Se miran de frente o hasta unos 35° de lado.
//   alto: alto de las letras en metros; fondo: grueso; color; borde: un contorno claro delante (true o un color).
//   set(texto, op). g.ancho: el ancho del texto en metros (para centrar o encuadrar). encima: true, nada lo tapa.
export function letras3d({ texto = '0', alto = 0.3, fondo = null, color = 0xffc83d, capas = 14, borde = false, encima = false } = {}) {
  const g = new THREE.Group(), PX = 256, gr = fondo ?? alto * 0.18;
  const [c, x] = lienzo(PX * 6, PX + 64), t = textura(c);
  const planos = [];
  for (let i = 0; i < capas; i++) {
    const delante = i === 0;
    const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.5, color: delante ? 0xffffff : oscurece(color, 0.55 - 0.25 * i / capas), roughness: delante ? 0.35 : 0.6, side: THREE.DoubleSide });
    if (delante) { m.color = new THREE.Color(0xffffff); }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
    p.position.z = -gr * i / (capas - 1); p.castShadow = true; p.renderOrder = capas - i;
    g.add(p); planos.push(p);
  }
  // el color: la capa de delante usa el lienzo en color; las de detrás, el mismo lienzo teñido por su material
  let ultimo = null;
  g.set = (txt, op = 1) => {
    g.visible = op > 0.01;
    for (const p of planos) { p.material.opacity = op; }
    if (txt === ultimo) return;
    ultimo = txt;
    x.clearRect(0, 0, c.width, c.height);
    ajusta(x, txt, c.width - 40, PX);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#' + new THREE.Color(color).getHexString(); x.fillText(txt, c.width / 2, c.height / 2 + 10);
    if (borde) { x.lineWidth = 10; x.strokeStyle = borde === true ? 'rgba(255,255,255,0.85)' : borde; x.strokeText(txt, c.width / 2, c.height / 2 + 10); }
    t.needsUpdate = true;
    const w = Math.min(c.width - 40, x.measureText(txt).width) / PX * alto;
    const H = c.height / PX * alto, W = c.width / PX * alto;
    for (const p of planos) p.scale.set(W, H, 1);
    g.ancho = w;
  };
  // las capas de detrás no llevan el color del lienzo sino el de su material: se dibujan con el mismo lienzo (la forma)
  // y el material lo tiñe; la de delante se ve con su color propio
  for (const p of planos.slice(1)) p.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = diffuse;'); };
  g.set(texto, 1);
  conEncima(g); if (encima) g.encima(true);
  return g;
}

// Una tarjeta en 3D (una placa redondeada con grosor) con un dato: título grande y una línea debajo.
//   ancho, alto en metros; color de la placa; tinta del texto; icono: un emoji no, un dibujo: (ctx, x, y, tam) => {}.
//   set(titulo, linea, op). Mira a +z, origen en su centro. Sirve de cartel, de paso de un proceso, de precio, de nota.
export function tarjeta({ ancho = 0.6, alto = 0.36, grueso = 0.04, color = 0xffffff, tinta = '#16181d', acento = null, radio = null, titulo = '', linea = '', icono = null, encima = false } = {}) {
  const g = new THREE.Group();
  const placa = cajaRedonda(ancho, alto, grueso, radio ?? Math.min(ancho, alto) * 0.14, mat.plastico(color, 0.3)); g.add(placa);
  const PX = 640, [c, x] = lienzo(PX, Math.round(PX * alto / ancho)), t = textura(c);
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 0.92, alto * 0.88), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4 }));
  cara.position.z = grueso / 2 + 0.002; g.add(cara);
  let ultimo = null;
  g.set = (tit = titulo, lin = linea, op = 1) => {
    g.visible = op > 0.01; placa.material.transparent = op < 1; placa.material.opacity = op; cara.material.opacity = op;
    const k = tit + '|' + lin; if (k === ultimo) return; ultimo = k;
    const W = c.width, H = c.height; x.clearRect(0, 0, W, H);
    let x0 = W * 0.06;
    if (acento) { x.fillStyle = acento; x.beginPath(); x.roundRect(W * 0.04, H * 0.14, W * 0.025, H * 0.72, 8); x.fill(); x0 = W * 0.1; }
    if (icono) { icono(x, x0 + H * 0.3, H * 0.5, H * 0.5); x0 += H * 0.66; }
    x.fillStyle = tinta; x.textAlign = 'left'; x.textBaseline = 'middle';
    const pt = ajusta(x, tit, W - x0 - W * 0.05, lin ? H * 0.42 : H * 0.55);
    x.font = `700 ${pt}px Cap, sans-serif`; x.fillText(tit, x0, lin ? H * 0.4 : H * 0.52);
    if (lin) { x.globalAlpha = 0.65; ajusta(x, lin, W - x0 - W * 0.05, H * 0.2); x.fillText(lin, x0, H * 0.74); x.globalAlpha = 1; }
    t.needsUpdate = true;
  };
  g.set(titulo, linea, 1);
  sombras(g); conEncima(g); if (encima) g.encima(true);
  return g;
}

// Una etiqueta que señala algo: un punto sobre la cosa, una línea fina y un rótulo al final.
//   set(punto, finLinea, texto, op): punto y finLinea son Vector3 (o [x, y, z]) del mundo; el rótulo va en finLinea.
//   alto: el alto del rótulo en metros. La línea y el punto son blancos con un poco de luz propia (se ven en cualquier fondo).
export function etiqueta({ alto = 0.06, color = '#ffffff', fondo = 'rgba(16,20,30,0.8)', linea = 0xffffff } = {}) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: linea, transparent: true, depthTest: false, toneMapped: false });
  const palo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), m); palo.renderOrder = 19;
  const punto = esfera(1, m); punto.castShadow = false; punto.renderOrder = 19;
  const [c, x] = lienzo(1024, 256), t = textura(c);
  const r = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); r.renderOrder = 20;
  g.add(palo, punto, r);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), d = new THREE.Vector3();
  let ultimo = null;
  g.set = (p, fin, texto, op = 1) => {
    g.visible = op > 0.01; m.opacity = op; r.material.opacity = op;
    A.set(...(p.isVector3 ? p.toArray() : p)); B.set(...(fin.isVector3 ? fin.toArray() : fin));
    d.subVectors(B, A); const L = d.length();
    palo.position.copy(A).addScaledVector(d, 0.5); palo.scale.set(alto * 0.03, Math.max(1e-4, L), alto * 0.03);
    if (L > 1e-6) palo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    punto.position.copy(A); punto.scale.setScalar(alto * 0.12);
    r.position.copy(B); r.scale.set(alto * 4, alto, 1);
    if (texto !== ultimo) {
      ultimo = texto; x.clearRect(0, 0, 1024, 256);
      const pt = ajusta(x, texto, 900, 140), w = Math.min(1000, x.measureText(texto).width + 100);
      x.fillStyle = fondo; x.beginPath(); x.roundRect((1024 - w) / 2, 38, w, 180, 90); x.fill();
      x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${pt}px Cap, sans-serif`; x.fillText(texto, 512, 130);
      t.needsUpdate = true;
    }
  };
  return g;
}
