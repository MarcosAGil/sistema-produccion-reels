// El texto del diorama vive DENTRO del mundo, como un objeto más, con su material, su luz y su sombra: un cartel
// clavado en el suelo, una etiqueta que cuelga sobre algo, o una cifra grande de bulto. Nunca un rótulo plano pegado a
// la pantalla. Texto corto: una cifra, dos o tres palabras. La letra: Inter Tight 800 (Rotulo) e Inter 700 (Texto).
import * as THREE from 'three';
import { mat } from './materiales.js';
import { cajaR, cil, esfera, sombras } from './formas.js';

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const textura = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const hex = (c) => '#' + new THREE.Color(c).getHexString();
// pone el tamaño de letra más grande que cabe en maxW (y en maxH)
function ajusta(x, texto, maxW, px, fam = 'Rotulo', peso = 800, maxH = 1e9) {
  let p = Math.min(px, maxH);
  x.font = `${peso} ${p}px ${fam}, sans-serif`;
  while (x.measureText(texto).width > maxW && p > 12) { p -= 2; x.font = `${peso} ${p}px ${fam}, sans-serif`; }
  return p;
}

// ---------- un cartel clavado: una placa pintada con grosor sobre uno o dos postes ----------
//   ancho, alto de la placa (m); altura: dónde está su centro; color de la placa, tinta del texto, acento (una franja)
//   postes: 0, 1 o 2. .set(texto, linea, k): k de 0 a 1 lo hace salir del suelo (crece desde abajo)
export function cartel({ ancho = 1.6, alto = 0.8, altura = 1.6, grueso = 0.05, color = 0xffffff, tinta = '#16181d', acento = null, postes = 2, poste = 0x6b4a2e } = {}) {
  const g = new THREE.Group(), dentro = new THREE.Group(); g.add(dentro);
  const placa = cajaR(ancho, alto, grueso, Math.min(ancho, alto) * 0.08, mat.pintura(color), 0.6);
  placa.position.y = altura; dentro.add(placa);
  const PX = 512, [c, x] = lienzo(Math.round(PX * ancho / alto), PX), t = textura(c);
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 0.94, alto * 0.9), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6 }));
  cara.position.set(0, altura, grueso / 2 + 0.002); cara.receiveShadow = true; dentro.add(cara);
  const mp = postes ? mat.madera(poste === 'metal' ? 'gris' : 'pino') : null;
  const xs = postes === 1 ? [0] : postes === 2 ? [-ancho * 0.36, ancho * 0.36] : [];
  for (const px of xs) { const p = cil(0.04, 0.045, altura - alto / 2 + 0.05, mp, 12); p.position.set(px, (altura - alto / 2) / 2, -grueso / 2 - 0.045); dentro.add(p); }
  let ultimo = null;
  g.set = (texto = '', linea = '', k = 1) => {
    g.visible = k > 0.01;
    dentro.scale.set(1, Math.max(0.001, k), 1);
    const clave = texto + '|' + linea;
    if (clave === ultimo) return;
    ultimo = clave;
    x.clearRect(0, 0, c.width, c.height);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (acento) { x.fillStyle = hex(acento); x.fillRect(0, 0, c.width, c.height * 0.1); }
    const y0 = linea ? c.height * 0.42 : c.height * 0.53;
    ajusta(x, texto, c.width * 0.9, linea ? 230 : 300, 'Rotulo', 800, c.height * 0.6);
    x.fillStyle = tinta; x.fillText(texto, c.width / 2, y0);
    if (linea) { ajusta(x, linea, c.width * 0.86, 110, 'Texto', 700); x.globalAlpha = 0.72; x.fillText(linea, c.width / 2, c.height * 0.76); x.globalAlpha = 1; }
    t.needsUpdate = true;
  };
  sombras(g); cara.castShadow = false;
  g.set('');
  return g;
}

// ---------- una etiqueta que cuelga sobre algo: una pastilla con texto y un hilo hasta el punto que nombra ----------
//   en: [x, y, z] el punto que señala; alto: cuánto sube la pastilla por encima; color de la pastilla, tinta
//   .set(texto, k): k de 0 a 1 (el hilo crece y la pastilla sale). .mira(camara): que se lea de frente desde la cámara
export function etiqueta({ en = [0, 0, 0], alto = 0.9, tam = 0.5, color = 0x16181d, tinta = '#ffffff', punto = 0xffc83d } = {}) {
  const g = new THREE.Group(); g.position.set(...en);
  const hilo = cil(0.006, 0.006, 1, mat.mate(0x2a2b2e, 0.6), 8); g.add(hilo);
  const bola = esfera(0.03, mat.plastico(punto, 0.3), 16); g.add(bola);
  const cabeza = new THREE.Group(); g.add(cabeza);
  const PX = 256, [c, x] = lienzo(PX * 6, PX), t = textura(c);
  const pastilla = new THREE.Group(); cabeza.add(pastilla);
  let ultimo = null, ancho = 1;
  const mPas = mat.plastico(color, 0.35);
  g.set = (texto = '', k = 1) => {
    g.visible = k > 0.01;
    const kh = Math.min(1, k * 1.6), kp = Math.max(0, (k - 0.35) / 0.65);
    hilo.scale.set(1, Math.max(0.001, alto * kh), 1); hilo.position.y = (alto * kh) / 2;
    cabeza.position.y = alto * kh + tam / 2;
    cabeza.scale.setScalar(Math.max(0.001, kp));
    if (texto === ultimo) return;
    ultimo = texto;
    x.clearRect(0, 0, c.width, c.height);
    const p = ajusta(x, texto, c.width - 60, 170, 'Rotulo', 800);
    const w = x.measureText(texto).width + p * 0.9;
    ancho = (w / PX) * tam;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = tinta; x.fillText(texto, c.width / 2, PX / 2 + 6);
    t.needsUpdate = true;
    pastilla.clear();
    pastilla.add(cajaR(ancho, tam, 0.05, tam * 0.5, mPas));
    const cara = new THREE.Mesh(new THREE.PlaneGeometry((c.width / PX) * tam, tam), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    cara.position.z = 0.027; cara.userData.sinAO = true; pastilla.add(cara);
  };
  g.mira = (camara) => { const v = camara.position.clone(); g.worldToLocal(v); cabeza.rotation.y = Math.atan2(v.x, v.z); };
  g.set('');
  return g;
}

// ---------- una cifra de bulto: letras gruesas en 3D, de pie sobre el bloque (300 €, x10, 2 h, 40 %) ----------
//   alto de las letras (m); grueso; color; .set(texto, k): k de 0 a 1 la levanta (sale del suelo hacia arriba).
//   Se mira de frente o hasta unos 40° de lado. g.ancho: lo que mide a lo ancho.
export function cifra({ texto = '0', alto = 1, grueso = null, color = 0xffc83d, capas = 22 } = {}) {
  const g = new THREE.Group(), dentro = new THREE.Group(); g.add(dentro);
  const PX = 256, gr = grueso ?? alto * 0.2, [c, x] = lienzo(PX * 7, Math.round(PX * 1.25)), t = textura(c);
  const base = new THREE.Color(color);
  const planos = [];
  for (let i = 0; i < capas; i++) {
    const delante = i === 0, m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: delante ? 0.35 : 0.55,
      color: delante ? base : base.clone().multiplyScalar(0.62 - 0.22 * (i / capas)) });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
    p.position.z = -gr * (i / (capas - 1)); p.castShadow = true; p.receiveShadow = delante; p.userData.sinAO = true; // la oclusión vería el plano entero
    dentro.add(p); planos.push(p);
  }
  let ultimo = null;
  g.set = (txt = texto, k = 1) => {
    g.visible = k > 0.01;
    dentro.scale.set(1, Math.max(0.001, k), 1);
    if (txt === ultimo) return;
    ultimo = txt;
    x.clearRect(0, 0, c.width, c.height);
    ajusta(x, txt, c.width - 30, PX, 'Rotulo', 800);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#ffffff';
    x.fillText(txt, c.width / 2, c.height * 0.86);
    // la placa solo cubre el texto (más un margen): nada de planos enormes y vacíos
    const tw = Math.min(c.width - 4, x.measureText(txt).width + 40), rep = tw / c.width;
    t.repeat.set(rep, 0.96); t.offset.set((1 - rep) / 2, 0.02); t.needsUpdate = true;
    const W = (tw / PX) * alto * 1.3, H = ((c.height * 0.96) / PX) * alto * 1.3;
    for (const p of planos) { p.scale.set(W, H, 1); p.position.y = H * 0.36; }
    g.ancho = W;
  };
  g.set(texto, 1);
  return g;
}
