// Lo construido: una casa, una habitación en corte (suelo, dos paredes y su ventana), una pared con su corte y una
// valla. Medidas en metros; cada pared enseña su grosor donde está cortada.
import * as THREE from 'three';
import { crearMateriales, uvMundo, mat, CAPAS } from './materiales.js';
import { caja, en, sombras } from './formas.js';
import { diorama } from './bloque.js';
import { azar } from './anim.js';

// ---------- una casa: de una a tres plantas, revoco, tejado de teja, ventanas con contraventanas ----------
// z: la fachada de delante (mira a +z); x: su centro. Para un bloque de ciudad, varias casas en fila con otro pared.
export function casa({ x = 0, z = -13.5, ancho = 11.5, fondo = 8, plantas = 2, pared = 0xf3efe8, persiana = 0x5b7f95, puerta = true } = {}) {
  const M = crearMateriales(), g = new THREE.Group();
  const paredM = M.revoco.clone(); paredM.color.set(pared);
  const persM = M.persiana.clone(); persM.color.set(persiana);
  const ph = 2.9, alto = plantas * ph + 0.35, zc = z - fondo / 2;
  g.add(en(caja(ancho, alto, fondo, paredM, 2.5), x, alto / 2, zc));
  g.add(en(caja(ancho + 0.08, 0.45, fondo + 0.08, M.zocalo, 1.5), x, 0.2, zc));
  // tejado a dos aguas, con alero
  const ov = 0.55, sube = 2.4, mitad = fondo / 2 + ov, largo = Math.hypot(mitad, sube), ang = Math.atan2(sube, mitad);
  for (const lado of [-1, 1]) {
    const t = caja(ancho + ov * 2, 0.14, largo, M.tejas, 2);
    t.rotation.x = lado * ang;
    t.position.set(x, alto + sube / 2 - 0.05, zc + lado * mitad / 2);
    g.add(t);
    // el canto del alero
    const canto = caja(ancho + ov * 2 + 0.02, 0.2, 0.08, M.marco);
    canto.position.set(x, alto - 0.12, zc + lado * (mitad - 0.02)); g.add(canto);
  }
  // los piñones (triángulos de pared)
  for (const lado of [-1, 1]) {
    const s = new THREE.Shape(); s.moveTo(-fondo / 2, 0); s.lineTo(fondo / 2, 0); s.lineTo(0, sube - 0.12); s.lineTo(-fondo / 2, 0);
    const pg = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false });
    uvMundo(pg, 2.5);
    const pm = new THREE.Mesh(pg, paredM); pm.castShadow = pm.receiveShadow = true;
    pm.rotation.y = Math.PI / 2; pm.position.set(x + lado * ancho / 2 - (lado > 0 ? 0.2 : 0), alto, zc);
    g.add(pm);
  }
  // canalón y bajante
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, ancho + ov * 2, 16), M.canalon);
  can.rotation.z = Math.PI / 2; can.position.set(x, alto - 0.2, z + ov + 0.02); can.castShadow = true; g.add(can);
  const baj = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, alto, 12), M.canalon);
  baj.position.set(x + ancho / 2 - 0.2, alto / 2, z + 0.08); baj.castShadow = true; g.add(baj);
  // chimenea
  g.add(en(caja(0.75, 2.4, 0.75, M.ladrillo, 1), x + ancho * 0.28, alto + 1.5, zc - 1));
  g.add(en(caja(0.95, 0.12, 0.95, M.zocalo), x + ancho * 0.28, alto + 2.75, zc - 1));
  // ventanas
  const ventana = (cx, cy, w, h, contra = true) => {
    const vg = new THREE.Group();
    const vid = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.vidrio); vid.position.set(0, 0, 0.012); vg.add(vid);
    const t = 0.08;
    for (const [dx, dy, sx, sy] of [[0, h / 2, w + t, t], [0, -h / 2, w + t, t], [-w / 2, 0, t, h], [w / 2, 0, t, h], [0, 0, t * 0.6, h]]) vg.add(en(caja(sx, sy, 0.09, M.marco), dx, dy, 0.03));
    vg.add(en(caja(w + 0.28, 0.07, 0.22, M.marco), 0, -h / 2 - 0.07, 0.1));
    if (contra) for (const sx of [-1, 1]) { const c = caja(w * 0.5, h + 0.05, 0.05, persM, 0.6); c.position.set(sx * (w / 2 + w * 0.27), 0, 0.04); vg.add(c); }
    vg.position.set(cx, cy, z); g.add(vg);
  };
  const cols = [-0.36, -0.12, 0.12, 0.36];
  for (let f = 0; f < plantas; f++) {
    const cy = 0.35 + f * ph + (f ? 1.6 : 1.45);
    cols.forEach((c, i) => { if (f === 0 && puerta && (i === 1 || i === 2)) return; ventana(x + c * ancho, cy, 1.15, 1.4); });
  }
  if (puerta) {
    // puerta de cristal corredera y su porche
    const dw = 2.4, dh = 2.2, y0 = 0.4;
    const vid = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), M.vidrio); vid.position.set(x, y0 + dh / 2, z + 0.012); g.add(vid);
    for (const [dx, sx] of [[-dw / 2, 0.09], [dw / 2, 0.09], [0, 0.07]]) g.add(en(caja(sx, dh, 0.1, M.marco), x + dx, y0 + dh / 2, z + 0.04));
    g.add(en(caja(dw + 0.1, 0.09, 0.1, M.marco), x, y0 + dh, z + 0.04));
    g.add(en(caja(dw + 1.6, 0.12, 1.3, M.marco), x, y0 + dh + 0.42, z + 0.65));
    for (const sx of [-1, 1]) g.add(en(caja(0.12, dh + 0.36, 0.12, M.marco), x + sx * (dw / 2 + 0.66), y0 + (dh + 0.36) / 2 - 0.05, z + 1.22));
  }
  return g;
}


// ---------- una pared cortada: el revoco de las dos caras y, en el corte (arriba y en los cantos), su ladrillo ----------
//   de [x0, z0] a [x1, z1] (recta), alto, grueso; pintura: el color de la cara de dentro (la que mira a la cámara)
//   hueco: { desde, ancho, y, alto } una ventana o una puerta (desde: metros desde el principio de la pared)
export function pared({ x0, z0, x1, z1, alto = 2.6, grueso = 0.2, pintura = 0xeee6da, fuera = 0xe9e4db, hueco = null, vidrio = true } = {}) {
  const M = crearMateriales(), g = new THREE.Group();
  const largo = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0);
  const dentro = mat.pintura(pintura), afuera = mat.pintura(fuera), cortado = corteLadrillo();
  // BoxGeometry: [+x, -x, +y, -y, +z, -z]; la cara de dentro es +z (local)
  const trozo = (a, b, y0, y1) => {
    if (b - a < 0.01 || y1 - y0 < 0.01) return;
    const m = new THREE.Mesh(uvMundo(new THREE.BoxGeometry(b - a, y1 - y0, grueso), 1.2), [cortado, cortado, cortado, afuera, dentro, afuera]);
    m.position.set((a + b) / 2 - largo / 2, (y0 + y1) / 2, 0); m.castShadow = m.receiveShadow = true; g.add(m);
  };
  if (!hueco) trozo(0, largo, 0, alto);
  else {
    const a = hueco.desde, b = hueco.desde + hueco.ancho, y0 = hueco.y ?? 0, y1 = y0 + hueco.alto;
    trozo(0, a, 0, alto); trozo(b, largo, 0, alto); trozo(a, b, 0, y0); trozo(a, b, y1, alto);
    // el marco y el cristal
    const cx = (a + b) / 2 - largo / 2, cy = (y0 + y1) / 2, w = b - a, h = y1 - y0, t = 0.06;
    for (const [dx, dy, sx, sy] of [[0, h / 2, w, t], [0, -h / 2, w, t], [-w / 2, 0, t, h], [w / 2, 0, t, h]]) g.add(en(caja(sx, sy, grueso * 0.6, M.marco), cx + dx, cy + dy, 0));
    if (vidrio && y0 > 0.05) {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(w - t, h - t), mat.vidrio(0x9fc2d6)); v.position.set(cx, cy, 0.01); v.material.transparent = true; v.material.opacity = 0.35; g.add(v);
      g.add(en(caja(w + 0.12, 0.05, grueso + 0.08, M.marco), cx, y0 - 0.025, 0.02));
    }
  }
  g.rotation.y = ang;
  g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  return g;
}
// el material del corte de una pared: ladrillo con su junta
let _corte = null;
export function corteLadrillo() {
  if (_corte) return _corte;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = azar(171);
  x.fillStyle = '#d9d3c8'; x.fillRect(0, 0, 256, 256);
  for (let f = 0; f < 8; f++) for (let k = -1; k < 5; k++) {
    const l = 0.8 + r() * 0.2; x.fillStyle = `rgb(${Math.round(176 * l)},${Math.round(92 * l)},${Math.round(62 * l)})`;
    x.fillRect(k * 64 + (f % 2) * 32 + 2, f * 32 + 2, 60, 28);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return (_corte = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }));
}

// ---------- una habitación en corte: un trozo de forjado que flota, con dos paredes (atrás y a la izquierda) ----------
//   ancho (x), fondo (z), alto de las paredes; suelo: 'tarima' | 'azulejo' | 'hormigon' | 'baldosas' | un material
//   pintura: el color de las paredes; ventana: { desde, ancho, y, alto } en la pared de atrás (false: sin ventana)
//   puerta: { desde, ancho, alto } en la pared de la izquierda
//   Devuelve { grupo, suelo (el bloque), dentro: { x0, x1, z0, z1 } } (lo que queda libre para los muebles)
export function habitacion({ ancho = 5, fondo = 4, alto = 2.6, grueso = 0.18, suelo = 'tarima', pintura = 0xeee6da, ventana = { desde: 1.4, ancho: 1.6, y: 0.9, alto: 1.3 }, puerta = null, zocalo = 0xf6f3ee } = {}) {
  const g = new THREE.Group();
  const B = diorama({ ancho, fondo, alto: 0.32, capas: CAPAS.forjado, superficie: suelo, piedras: false });
  g.add(B.grupo);
  const X0 = -ancho / 2, X1 = ancho / 2, Z0 = -fondo;
  g.add(pared({ x0: X0, z0: Z0 + grueso / 2, x1: X1, z1: Z0 + grueso / 2, alto, grueso, pintura, hueco: ventana || null }));
  const pi = pared({ x0: X0 + grueso / 2, z0: 0, x1: X0 + grueso / 2, z1: Z0 + grueso, alto, grueso, pintura, hueco: puerta ? { ...puerta, y: 0 } : null });
  g.add(pi);
  // el rodapié
  const zm = mat.pintura(zocalo);
  g.add(en(caja(ancho - grueso, 0.08, 0.015, zm), (X0 + grueso + X1) / 2, 0.04, Z0 + grueso + 0.0075));
  g.add(en(caja(0.015, 0.08, fondo - grueso, zm), X0 + grueso + 0.0075, 0.04, (Z0 + grueso) / 2));
  return { grupo: g, suelo: B, dentro: { x0: X0 + grueso, x1: X1, z0: Z0 + grueso, z1: 0 } };
}

// ---------- una valla de tablas de x0 a x1 en z ----------
export function valla(x0, x1, z) {
  const M = crearMateriales(), g = new THREE.Group(), n = Math.floor((x1 - x0) / 0.16), r = azar(31);
  const geo = uvMundo(new THREE.BoxGeometry(0.145, 1.75, 0.025), 1.2);
  const im = new THREE.InstancedMesh(geo, M.vallas, n);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const h = 1 + (r() - 0.5) * 0.02; m4.compose(new THREE.Vector3(x0 + i * 0.16, 0.875 * h, z), new THREE.Quaternion(), new THREE.Vector3(1, h, 1)); im.setMatrixAt(i, m4); }
  im.castShadow = im.receiveShadow = true; g.add(im);
  for (const y of [0.35, 1.45]) g.add(en(caja(x1 - x0, 0.09, 0.06, M.vallas, 1.2), (x0 + x1) / 2, y, z - 0.045));
  return g;
}

