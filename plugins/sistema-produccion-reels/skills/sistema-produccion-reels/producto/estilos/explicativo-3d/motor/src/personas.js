// Personas de hoy en 3D de dibujos: cabeza grande, cara que actúa (setCara), manos con tres formas, ropa de calle.
// makeHuman(ropa, opts) devuelve { root, j, setPose, setCara, setMano, setMouth }. Las posturas están en poses.js.
import * as THREE from 'three';
import { materials } from './materiales.js';
import { knitTexture, denimTexture } from './texturas.js';

// ---------- torso profile (radius by height in spine space) ----------
const KEYS = [
  [-0.16, 0.150], [-0.08, 0.165], [0.0, 0.160], [0.10, 0.148], [0.20, 0.160],
  [0.30, 0.178], [0.40, 0.188], [0.46, 0.180], [0.51, 0.150], [0.55, 0.100], [0.58, 0.055],
];
export function torsoR(y) {
  if (y <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [y0, r0] = KEYS[i], [y1, r1] = KEYS[i + 1];
    if (y <= y1) {
      const t = (y - y0) / (y1 - y0);
      const s = t * t * (3 - 2 * t);
      return r0 + (r1 - r0) * s;
    }
  }
  return KEYS[KEYS.length - 1][1];
}
export const TORSO_SX = 1.13, TORSO_SZ = 0.66;

// Lathe shell following the torso. offset(y) can be number or function.
export function torsoShell(y0, y1, offset, { ridge = 0, segs = 72, rows = 40, flare = 0 } = {}) {
  const pts = [];
  for (let i = 0; i <= rows; i++) {
    const y = y0 + (y1 - y0) * (i / rows);
    const off = typeof offset === 'function' ? offset(y) : offset;
    const f = flare ? flare * Math.max(0, (y0 + 0.12 - y) / 0.12) ** 2 : 0;
    pts.push(new THREE.Vector2(torsoR(y) + off + f, y));
  }
  const g = new THREE.LatheGeometry(pts, segs, Math.PI, Math.PI * 2);
  g.scale(TORSO_SX, 1, TORSO_SZ);
  if (ridge) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
      if (z > 0) {
        const k = Math.exp(-((x / 0.045) ** 2)) * Math.min(1, z / 0.08);
        const yk = Math.min(1, Math.max(0, (y - y0) / 0.1)) * Math.min(1, Math.max(0, (y1 - y) / 0.08));
        p.setZ(i, z + ridge * k * yk);
      }
    }
  }
  g.computeVertexNormals();
  return g;
}

// thick rim along the edge of a shell at height y
function rim(y, offset, tube, mat) {
  const r = torsoR(y) + offset;
  const g = new THREE.TorusGeometry(r, tube, 8, 72);
  g.rotateX(Math.PI / 2);
  g.scale(TORSO_SX, 1, TORSO_SZ);
  const m = new THREE.Mesh(g, mat);
  m.position.y = y;
  return m;
}

function cap(r, len, mat, seg = 20) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, seg), mat);
  m.position.y = -len / 2;
  m.castShadow = m.receiveShadow = true;
  return m;
}
function sph(r, mat, pos = [0, 0, 0], scl = [1, 1, 1], seg = 32) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat);
  m.position.set(...pos); m.scale.set(...scl);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function shadowAll(o) { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); }

// ---------- head ----------
function buildHead(M, { barba = true, peinado = 'corto', gafas = false, gorra = null } = {}) {
  const head = new THREE.Group();
  const jaw = new THREE.Group(); jaw.position.set(0, 0.06, 0.0); head.add(jaw);
  const parts = {};
  const skull = sph(0.1, M.skin, [0, 0.095, 0], [0.88, 1.1, 1.0], 48); head.add(skull);
  const cheeks = sph(0.08, M.skin, [0, 0.06, 0.022], [1.05, 0.85, 1.0], 40); head.add(cheeks);
  const chin = sph(0.05, M.skin, [0, -0.04, 0.06], [1.0, 0.9, 0.85], 32); jaw.add(chin);
  const jawM = sph(0.07, M.skin, [0, -0.02, 0.02], [1.08, 0.75, 1.0], 32); jaw.add(jawM);
  // nose
  head.add(sph(0.018, M.skin, [0, 0.083, 0.104], [0.85, 2.0, 1.15]));
  head.add(sph(0.019, M.skin, [0, 0.064, 0.111], [1.25, 0.95, 1.1]));
  head.add(sph(0.009, M.skin, [-0.012, 0.064, 0.1], [1, 0.8, 1]));
  head.add(sph(0.009, M.skin, [0.012, 0.064, 0.1], [1, 0.8, 1]));
  // eyes
  for (const s of [-1, 1]) {
    head.add(sph(0.0158, M.eyeWhite, [s * 0.035, 0.11, 0.079]));
    const iris = sph(0.0085, M.iris, [s * 0.035, 0.11, 0.0915], [1, 1, 0.5]), pupil = sph(0.0042, M.mouth, [s * 0.035, 0.11, 0.0948], [1, 1, 0.4]);
    head.add(iris, pupil); parts['iris' + s] = [iris, pupil];
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.0182, 24, 12, 0, Math.PI * 2, 0, 1.3), M.skin);
    lid.position.set(s * 0.035, 0.11, 0.079); lid.rotation.x = 0.25; head.add(lid);
    parts['lid' + s] = lid;
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, 0.032, 4, 8), M.hair);
    brow.scale.z = 0.6; brow.rotation.z = Math.PI / 2 + s * 0.12; brow.position.set(s * 0.036, 0.134, 0.093); head.add(brow);
    parts['brow' + s] = brow;
    head.add(sph(0.024, M.skin, [s * 0.087, 0.098, -0.005], [0.38, 1, 0.7]));
  }
  // pelo: 'corto' (con tupé), 'largo' (melena hasta los hombros), 'rapado' (casi al cero) o 'calvo'
  if (peinado !== 'calvo') {
    const hairG = new THREE.SphereGeometry(0.106, 48, 24, 0, Math.PI * 2, 0, peinado === 'rapado' ? 1.3 : 1.45);
    const hair = new THREE.Mesh(hairG, M.hair);
    hair.scale.set(0.9, 1.1, 1.02); hair.position.set(0, 0.103, -0.006); hair.rotation.x = -0.42; head.add(hair);
    if (peinado === 'rapado') { hair.scale.set(0.885, 1.09, 1.0); }
    if (peinado === 'corto') { const quiff = sph(0.07, M.hair, [0.01, 0.19, 0.035], [1.1, 0.55, 0.9]); quiff.rotation.z = -0.2; head.add(quiff); }
    if (peinado === 'largo') {
      head.add(sph(0.11, M.hair, [0, 0.07, -0.035], [0.98, 1.25, 0.85]));
      for (const s of [-1, 1]) head.add(sph(0.05, M.hair, [s * 0.08, 0.03, -0.05], [0.5, 1.6, 0.8]));
      const fr = sph(0.075, M.hair, [-0.015, 0.18, 0.04], [1.15, 0.45, 0.85]); fr.rotation.z = 0.25; head.add(fr);
    }
    if (peinado !== 'largo') for (const s of [-1, 1]) head.add(sph(0.02, M.hair, [s * 0.083, 0.118, -0.002], [0.32, 1.3, 0.9]));
  }
  // perilla, bigote y sombra de barba (barba: false, sin nada)
  const mst = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.042, 4, 8), M.beard);
  mst.scale.z = 0.6; mst.rotation.z = Math.PI / 2; mst.position.set(0, 0.043, 0.104);
  parts.mst = mst;
  if (barba) {
    jaw.add(sph(0.02, M.beard, [0, -0.055, 0.088], [1.0, 1.1, 0.45]));
    head.add(mst);
    const stub = sph(0.071, M.beard, [0, -0.02, 0.022], [1.09, 0.76, 1.01], 32);
    stub.material = M.beard.clone(); stub.material.transparent = true; stub.material.opacity = 0.2;
    jaw.add(stub);
  }
  // mouth
  const mouth = sph(0.02, M.mouth, [0, 0.026, 0.097], [1.1, 0.1, 0.45]); head.add(mouth);
  const lipU = sph(0.02, M.lip, [0, 0.031, 0.099], [1.1, 0.16, 0.42]); head.add(lipU);
  const lipL = sph(0.019, M.lip, [0, 0.019, 0.096], [1.0, 0.2, 0.42]); jaw.add(lipL); lipL.position.y -= 0.06;
  const teeth = sph(0.016, M.teeth, [0, 0.03, 0.093], [1.2, 0.3, 0.4]); head.add(teeth);
  // la sonrisa: un arco fino que sustituye a la boca cerrada
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0032, 8, 24, Math.PI), M.mouth);
  smile.rotation.z = Math.PI; smile.position.set(0, 0.04, 0.1); smile.scale.z = 0.6; smile.visible = false; head.add(smile);
  // gafas: dos aros finos y el puente; gorra: un color (la visera mira a +z)
  if (gafas) {
    const montura = new THREE.MeshStandardMaterial({ color: typeof gafas === 'number' ? gafas : 0x1d1f24, roughness: 0.35 });
    for (const s of [-1, 1]) { const aro = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0032, 8, 28), montura); aro.position.set(s * 0.036, 0.11, 0.104); head.add(aro);
      const pa = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.1), montura); pa.position.set(s * 0.083, 0.115, 0.055); head.add(pa); }
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), montura); pu.position.set(0, 0.113, 0.107); head.add(pu);
  }
  if (gorra != null) {
    const tela = new THREE.MeshStandardMaterial({ color: gorra, roughness: 0.85 });
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.112, 40, 20, 0, Math.PI * 2, 0, 1.45), tela); cup.scale.set(0.92, 0.95, 1.04); cup.position.set(0, 0.12, -0.004); cup.rotation.x = -0.25; head.add(cup);
    const vis = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.008, 32, 1, false, -Math.PI / 2, Math.PI), tela); vis.scale.set(1, 1, 0.85); vis.position.set(0, 0.165, 0.065); vis.rotation.x = 0.12; head.add(vis);
  }
  shadowAll(head);
  function setMouth(v) {
    jaw.rotation.x = v * 0.22;
    mouth.scale.set(1.1 + v * 0.4, 0.1 + v * 1.7, 0.45);
    mouth.position.y = 0.026 - v * 0.012;
    teeth.visible = v > 0.15; teeth.position.y = 0.03 + v * 0.002;
    lipU.position.y = 0.032 + v * 0.004;
    parts.mst.position.y = 0.043 + v * 0.004;
    parts['brow-1'].position.y = parts['brow1'].position.y = 0.136 - v * 0.006;
    parts['brow-1'].rotation.z = Math.PI / 2 - 0.18 - v * 0.25;
    parts['brow1'].rotation.z = Math.PI / 2 + 0.18 + v * 0.25;
    for (const s of [-1, 1]) parts['lid' + s].rotation.x = 0.25 + v * 0.9;
  }
  // la cara entera: abre (boca, 0-1), cejas (-1 bajas, 1 arriba), ceno (-1 preocupado, 1 enfadado),
  // ojos (0 cerrados, 1 normales, 1.4 muy abiertos), sonrisa (0-1), mirada [x, y] (de -1 a 1)
  function setCara({ abre = 0, cejas = 0, ceno = 0, ojos = 1, sonrisa = 0, mirada = [0, 0] } = {}) {
    jaw.rotation.x = abre * 0.24;
    const sw = 1 + sonrisa * 0.5;
    mouth.scale.set((1.1 + abre * 0.4) * sw, 0.1 + abre * 1.7, 0.45);
    mouth.position.y = 0.026 - abre * 0.012 + sonrisa * 0.004;
    mouth.visible = !(sonrisa > 0.05 && abre < 0.15);
    smile.visible = sonrisa > 0.05 && abre < 0.15; smile.scale.set(0.8 + sonrisa * 0.5, 0.5 + sonrisa * 0.7, 0.6);
    teeth.visible = abre > 0.15; teeth.position.y = 0.03 + abre * 0.002;
    lipU.position.y = 0.032 + abre * 0.004;
    parts.mst.position.y = 0.043 + abre * 0.004;
    for (const s of [-1, 1]) {
      const b = parts['brow' + s];
      b.position.y = 0.134 + 0.012 * cejas - 0.004 * Math.max(0, ceno);
      b.rotation.z = Math.PI / 2 + s * (0.12 + 0.3 * ceno);
      parts['lid' + s].rotation.x = ojos >= 1 ? 0.25 - (ojos - 1) * 1.2 : 0.25 + (1 - ojos) * 1.35;
      const [ir, pu] = parts['iris' + s];
      ir.position.set(s * 0.035 + mirada[0] * 0.006, 0.11 + mirada[1] * 0.005, 0.0915);
      pu.position.set(s * 0.035 + mirada[0] * 0.0066, 0.11 + mirada[1] * 0.0055, 0.0948);
    }
  }
  return { head, jaw, setMouth, setCara };
}

function fist(M, mat, side) {
  const g = new THREE.Group();
  g.add(sph(0.045, mat, [0, -0.055, 0.005], [0.85, 1.05, 0.62]));
  for (let i = 0; i < 4; i++) g.add(sph(0.014, mat, [-0.027 + i * 0.018, -0.1, 0.022], [1, 1, 1.2]));
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), mat);
  th.position.set(side * -0.03, -0.06, 0.03); th.rotation.set(0.6, 0, side * 0.5); g.add(th);
  shadowAll(g);
  return g;
}

// mano abierta (los dedos juntos y estirados) y mano que señala (el índice fuera)
function openHand(M, mat, side) {
  const g = new THREE.Group();
  g.add(sph(0.045, mat, [0, -0.06, 0.0], [0.9, 1.05, 0.42]));
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.05 - Math.abs(i - 1.5) * 0.008, 4, 8), mat);
    f.position.set(-0.027 + i * 0.018, -0.12 + Math.abs(i - 1.5) * 0.004, 0.0); g.add(f);
  }
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.035, 4, 8), mat);
  th.position.set(side * -0.045, -0.065, 0.014); th.rotation.set(0.3, 0, side * 0.75); g.add(th);
  shadowAll(g);
  return g;
}
function pointHand(M, mat, side) {
  const g = new THREE.Group();
  g.add(sph(0.045, mat, [0, -0.055, 0.005], [0.85, 1.05, 0.62]));
  for (let i = 1; i < 4; i++) g.add(sph(0.014, mat, [-0.027 + i * 0.018, -0.1, 0.022], [1, 1, 1.2]));
  const ix = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.06, 4, 8), mat);
  ix.position.set(-0.027, -0.13, 0.0); g.add(ix);
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), mat);
  th.position.set(side * -0.03, -0.06, 0.03); th.rotation.set(0.6, 0, side * 0.5); g.add(th);
  shadowAll(g);
  return g;
}

// ---------- ropa de calle ----------
const ROPA = {
  calle: { ropa: 0xd9483b, pantalon: 0x3c5d8f, zapatos: 0xf2f2f2, manga: 'corta' },      // camiseta, vaqueros, zapatillas
  sudadera: { ropa: 0x2f8f6b, pantalon: 0x30425e, zapatos: 0x2a2a2e, manga: 'larga' },   // sudadera con capucha
  traje: { ropa: 0x2b3446, pantalon: 0x2b3446, zapatos: 0x1b1715, manga: 'larga', camisa: 0xf4f4f0, corbata: 0xb8323a },
  bata: { ropa: 0xf3f4f6, pantalon: 0x3c4a62, zapatos: 0x2a2a2e, manga: 'larga' },       // bata blanca (médico, laboratorio)
  chaleco: { ropa: 0x3c4a62, pantalon: 0x2e3542, zapatos: 0x2a2a2e, manga: 'larga', chaleco: 0xffb21e }, // chaleco de trabajo con bandas
  delantal: { ropa: 0xf4f1ea, pantalon: 0x2e3542, zapatos: 0x2a2a2e, manga: 'corta', delantal: 0x2f8f6b }, // delantal (cocina, tienda, taller)
};

// ---------- la persona entera ----------
// ropa: 'calle' (camiseta) | 'sudadera' | 'traje' | 'bata' | 'chaleco' (de trabajo) | 'delantal'
// opts: { piel, pelo (colores), peinado: 'corto'|'largo'|'rapado'|'calvo', barba: true|false, gafas: true|color,
//         gorra: color, ropa, pantalon, zapatos (colores), manga: 'corta'|'larga', chaleco, delantal (colores),
//         altura (escala: 1 = 1,80 m; 0,6 un niño) }
export function makeHuman(outfit = 'calle', opts = {}) {
  const M0 = materials();
  if (!(outfit in ROPA)) outfit = 'calle';
  const civil = true;
  const R = { ...ROPA[outfit], ...opts };
  const M = { ...M0 };
  if (opts.piel != null) { M.skin = M0.skin.clone(); M.skin.color = new THREE.Color(opts.piel); }
  if (opts.pelo != null) { M.hair = M0.hair.clone(); M.hair.color = new THREE.Color(opts.pelo); M.beard = M0.beard.clone(); M.beard.color = new THREE.Color(opts.pelo); }
  const knit = knitTexture();
  const shirtMat = civil ? new THREE.MeshStandardMaterial({ color: R.ropa, roughness: 0.88, bumpMap: knit, bumpScale: 0.35 }) : null;
  const jeansMat = civil ? new THREE.MeshStandardMaterial({ color: R.pantalon, map: outfit === 'traje' ? null : denimTexture(), roughness: 0.9, bumpMap: knit, bumpScale: 0.25 }) : null;
  const shoeMat = civil ? new THREE.MeshStandardMaterial({ color: R.zapatos, roughness: outfit === 'traje' ? 0.3 : 0.7 }) : null;
  const soleMat = civil ? new THREE.MeshStandardMaterial({ color: outfit === 'traje' ? 0x1a1512 : 0xeeeeea, roughness: 0.8 }) : null;
  const longSleeve = civil && R.manga !== 'corta';
  const limbMat = longSleeve ? shirtMat : M.skin;
  const foreMat = civil ? (longSleeve ? shirtMat : M.skin) : limbMat;
  const legMat = jeansMat;
  const handMat = M.skin;
  const thick = 0;

  const root = new THREE.Group();
  const pelvis = new THREE.Group(); pelvis.position.y = 0.95; root.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine);
  const chest = new THREE.Group(); chest.position.y = 0.2; spine.add(chest); // upper spine pivot
  const j = { root, pelvis, spine, chest };

  // body: lower torso on spine, upper torso on chest (both lathe pieces)
  const bodyMat = shirtMat;
  const lower = new THREE.Mesh(torsoShell(-0.18, 0.2, 0), bodyMat); spine.add(lower);
  const upperG = torsoShell(0.18, 0.58, 0); upperG.translate(0, -0.2, 0);
  const upper = new THREE.Mesh(upperG, bodyMat); chest.add(upper);

  // neck + head
  const neck = new THREE.Group(); neck.position.y = 0.36; chest.add(neck);
  const neckM = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.12, 24), M.skin);
  neckM.position.y = 0.04; neck.add(neckM);
  const H = buildHead(M, { barba: opts.barba ?? true, peinado: opts.peinado || 'corto', gafas: opts.gafas || false, gorra: opts.gorra ?? null });
  H.head.position.y = 0.085; neck.add(H.head);
  j.neck = neck; j.head = H.head;

  // arms
  for (const s of [1, -1]) {
    const k = s > 0 ? 'l' : 'r';
    const sh = new THREE.Group(); sh.position.set(s * 0.205, 0.26, -0.005); chest.add(sh);
    sh.add(sph(0.062 + thick, civil ? shirtMat : limbMat, [0, -0.01, 0]));
    sh.add(cap(0.052 + thick, 0.24, limbMat));
    if (civil && !longSleeve) { // la manga corta
      const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.064, 0.15, 28), shirtMat); sl.position.y = -0.07; sh.add(sl);
    }
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    el.add(sph(0.05 + thick, foreMat));   // el codo, del grueso del brazo: sin «bisagra» de maniquí
    el.add(cap(0.043 + thick, 0.21, foreMat));
    if (civil && longSleeve) { const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.047, 0.03, 24), shirtMat); cf.position.y = -0.235; el.add(cf); }
    const wr = new THREE.Group(); wr.position.y = -0.27; el.add(wr);
    { const mu = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.03, 6, 16), handMat); mu.position.y = -0.008; mu.scale.z = 0.8; wr.add(mu); } // la muñeca: une el antebrazo con la mano
    const manos = { 'puño': fist(M, handMat, s), abierta: openHand(M, handMat, s), 'señala': pointHand(M, handMat, s) };
    for (const [n, m] of Object.entries(manos)) { m.visible = n === 'puño'; wr.add(m); }
    wr.userData.manos = manos;
    j[k + 'Sh'] = sh; j[k + 'El'] = el; j[k + 'Wr'] = wr;
    // legs
    const hip = new THREE.Group(); hip.position.set(s * 0.095, -0.06, 0); pelvis.add(hip);
    hip.add(cap(0.078 + thick, 0.34, legMat));
    const kn = new THREE.Group(); kn.position.y = -0.44; hip.add(kn);
    kn.add(sph(0.066 + thick, legMat));
    kn.add(cap(0.056 + thick, 0.36, legMat));
    const an = new THREE.Group(); an.position.y = -0.45; kn.add(an);
    const footMat = shoeMat;
    const ank = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.11, 20), civil ? shoeMat : footMat); ank.position.y = 0.0; an.add(ank);
    { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20), legMat); cuff.position.y = 0.045; an.add(cuff); }
    if (civil) { // zapato o zapatilla: el cuerpo, la suela y la puntera
      an.add(sph(0.056, shoeMat, [0, -0.03, 0.045], [0.98, 0.7, 2.25]));
      const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.17, 6, 16), soleMat);
      sole.rotation.x = Math.PI / 2; sole.scale.set(1.1, 1, 0.32); sole.position.set(0, -0.062, 0.045); an.add(sole);
      if (outfit !== 'traje') { const lace = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.006, 0.07), soleMat); lace.position.set(0, 0.0, 0.07); lace.rotation.x = -0.5; an.add(lace); }
    } else {
      const foot = sph(0.05, footMat, [0, -0.035, 0.05], [0.95, 0.62, 2.3]); an.add(foot);
    }
    j[k + 'Hip'] = hip; j[k + 'Kn'] = kn; j[k + 'An'] = an;
  }

  const armor = {};
  if (civil) {
    // el cuello de la prenda y la cintura
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 8, 32), shirtMat);
    col.rotation.x = Math.PI / 2; col.scale.set(1.05, 0.85, 1); col.position.y = 0.355; chest.add(col);
    spine.add(rim(-0.15, 0.004, 0.012, outfit === 'traje' ? jeansMat : shirtMat));
    const hipsG = torsoShell(-0.3, -0.12, 0.008, { rows: 8 }); spine.add(new THREE.Mesh(hipsG, jeansMat));
    if (opts.cinturon) { // el cinturón, solo si se pide: de lejos parecía un aro suelto alrededor de la cintura
      const belt = rim(-0.13, 0.003, 0.007, M.leather); spine.add(belt);
    }
    if (outfit === 'sudadera') {
      const hood = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.035, 12, 32), shirtMat);
      hood.rotation.x = Math.PI / 2 - 0.5; hood.scale.set(1.1, 1, 0.8); hood.position.set(0, 0.35, -0.04); chest.add(hood);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.02), shirtMat);
      pocket.position.set(0, 0.0, torsoR(0.0) * TORSO_SZ + 0.006); spine.add(pocket);
      for (const s of [-1, 1]) { const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), soleMat); str.position.set(s * 0.03, 0.27, 0.115); chest.add(str); }
    }
    if (outfit === 'traje') {
      const jk = torsoShell(-0.2, 0.55, (y) => 0.014 + 0.012 * Math.max(0, (0.0 - y) / 0.2));
      jk.translate(0, 0, 0); spine.add(new THREE.Mesh(jk, shirtMat));
      const shirt = new THREE.MeshStandardMaterial({ color: R.camisa, roughness: 0.6 });
      const v = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 3, 1, true), shirt); v.rotation.set(Math.PI, 0, 0); v.scale.z = 0.25;
      v.position.set(0, 0.25, torsoR(0.45) * TORSO_SZ + 0.012); chest.add(v);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.008), new THREE.MeshStandardMaterial({ color: R.corbata, roughness: 0.4 }));
      tie.position.set(0, 0.2, torsoR(0.4) * TORSO_SZ + 0.03); tie.rotation.x = -0.12; chest.add(tie);
      for (const s of [-1, 1]) {
        const lap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.2, 0.008), shirtMat);
        lap.position.set(s * 0.05, 0.24, torsoR(0.44) * TORSO_SZ + 0.03); lap.rotation.set(-0.15, 0, s * 0.35); chest.add(lap);
      }
    }
    if (R.chaleco != null) { // chaleco abierto con dos bandas que brillan
      const ch = torsoShell(-0.16, 0.5, 0.022, { rows: 30 });
      const cm = new THREE.MeshStandardMaterial({ color: R.chaleco, roughness: 0.6, emissive: R.chaleco, emissiveIntensity: 0.12 });
      spine.add(new THREE.Mesh(ch, cm));
      const banda = new THREE.MeshStandardMaterial({ color: 0xe8ecef, roughness: 0.25, metalness: 0.4, emissive: 0x9aa4ad, emissiveIntensity: 0.25 });
      for (const y of [0.02, 0.12]) spine.add(rim(y, 0.026, 0.012, banda));
    }
    if (R.delantal != null) { // delantal: un peto y una falda delante, con su cinta
      const dm = new THREE.MeshStandardMaterial({ color: R.delantal, roughness: 0.85, bumpMap: knit, bumpScale: 0.3, side: THREE.DoubleSide });
      const pts = [];
      for (let i = 0; i <= 40; i++) { const y = -0.5 + 0.98 * i / 40; pts.push(new THREE.Vector2(torsoR(y) + 0.02 + Math.max(0, -y - 0.12) * 0.1, y)); }
      const geo = new THREE.LatheGeometry(pts, 24, -0.75, 1.5); geo.scale(TORSO_SX, 1, TORSO_SZ); geo.computeVertexNormals();
      spine.add(new THREE.Mesh(geo, dm));
      spine.add(rim(-0.1, 0.022, 0.008, dm));
    }
    if (outfit === 'bata') {
      const coat = torsoShell(-0.46, 0.55, (y) => 0.02 + Math.max(0, -y - 0.1) * 0.18, { rows: 50 });
      const cm = new THREE.Mesh(coat, shirtMat); spine.add(cm);
      for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), M.mouth); b.position.set(0.015, 0.15 - i * 0.14, torsoR(0.15 - i * 0.14) * TORSO_SZ + 0.022); spine.add(b); }
    }
  }
  if (opts.altura) root.scale.setScalar(opts.altura);
  shadowAll(root);

  const human = {
    root, j, armor, setMouth: H.setMouth, setCara: H.setCara,
    // la forma de una mano: 'puño' (lo normal), 'abierta' o 'señala'
    setMano(lado, forma) { for (const [n, m] of Object.entries(j[lado + 'Wr'].userData.manos)) m.visible = n === forma; },
    // pose: { joint: [x,y,z] }, all others reset to rest
    setPose(p = {}) {
      for (const k of ['pelvis', 'spine', 'chest', 'neck', 'head', 'lSh', 'lEl', 'lWr', 'rSh', 'rEl', 'rWr', 'lHip', 'lKn', 'lAn', 'rHip', 'rKn', 'rAn']) {
        const v = p[k] || [0, 0, 0];
        j[k].rotation.set(v[0], v[1], v[2], 'YXZ');
      }
      j.pelvis.position.y = 0.95 + (p.drop || 0);
    },
  };
  human.setPose({});
  H.setMouth(0);
  return human;
}

// blend two pose objects
export function lerpPose(a, b, t) {
  const o = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    if (k === 'drop') { o.drop = (a.drop || 0) + ((b.drop || 0) - (a.drop || 0)) * t; continue; }
    const va = a[k] || [0, 0, 0], vb = b[k] || [0, 0, 0];
    o[k] = [0, 1, 2].map(i => va[i] + (vb[i] - va[i]) * t);
  }
  return o;
}
