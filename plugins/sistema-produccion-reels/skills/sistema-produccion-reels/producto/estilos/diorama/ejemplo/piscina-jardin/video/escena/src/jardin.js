// El jardín: una casa y su césped a rayas sobre un bloque de tierra cortado como una tarta (el corte es el plano z = 0 y
// la cámara siempre está delante, en z > 0). Medidas en metros, y hacia arriba, el césped en y = 0.
// Todo se construye una vez (crearJardin) y cada plano lo pone en su sitio para cada segundo (J.pon).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearMateriales, mats, uvMundo, U } from './materiales.js';
import * as T from './texturas.js';
import { azar, clamp, lerp, smooth, range } from './anim.js';

// ---------- las medidas del sitio ----------
export const BLOQUE = { x: 60, fondo: 16, alto: 12 };        // medio ancho, hasta dónde llega hacia atrás, hasta dónde baja
export const CASA = { x: 0.4, z: -13.5, ancho: 11.5, fondo: 8 }; // z: la fachada de delante

// ---------- utilidades de geometría ----------
// una rejilla nu × nv; fn(u, v) -> [x, y, z]; 'hacia' es la normal que tiene que tener (para orientar los triángulos)
function rejilla(nu, nv, fn, hacia) {
  const pos = [], idx = [], uv = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  orientar(g, hacia);
  g.computeVertexNormals();
  return g;
}
function orientar(g, hacia) {
  const p = g.attributes.position, ix = g.index.array;
  const v = (k) => new THREE.Vector3(p.getX(ix[k]), p.getY(ix[k]), p.getZ(ix[k]));
  const n = v(1).sub(v(0)).cross(v(2).sub(v(0)));
  if (n.dot(new THREE.Vector3(...hacia)) < 0) for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; }
}
function sinIndice(g) { return g.index ? g.toNonIndexed() : g; }
const caja = (w, h, d, mat, escala = 1) => { const m = new THREE.Mesh(uvMundo(new THREE.BoxGeometry(w, h, d), escala), mat); m.castShadow = m.receiveShadow = true; return m; };
const en = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// piedra irregular: un icosaedro con bultos (para terrones, piedras del corte, cantos)
export function geoPiedra(seed = 1, detalle = 1, bulto = 0.28) {
  const g = new THREE.IcosahedronGeometry(1, detalle), p = g.attributes.position, r = azar(seed);
  const k = Array.from({ length: 5 }, () => [r() * 6.3, r() * 6.3, r() * 6.3, 1 + r() * 2]);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let s = 1;
    for (const [a, b, c, f] of k) s += Math.sin(v.x * f * 2 + a) * Math.sin(v.y * f * 2 + b) * Math.sin(v.z * f * 2 + c) * bulto / k.length * 2;
    v.multiplyScalar(s); v.y *= 0.75;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// ---------- el bloque de tierra con su agujero ----------
// hueco: { x0, x1, atras (z de la pared del fondo), fondoDelante, fondoAtras } (el fondo baja hacia el corte)
export function bloque(hueco) {
  const M = crearMateriales();
  const grupo = new THREE.Group();
  const ruido = T.fbm(5, 4, 3);
  const tierra = new THREE.Mesh(new THREE.BufferGeometry(), M.tierraCorte);
  tierra.castShadow = tierra.receiveShadow = true;
  const cesped = new THREE.Mesh(new THREE.BufferGeometry(), M.cesped);
  cesped.receiveShadow = true;
  grupo.add(tierra, cesped);
  let ultimo = null;
  const { x: XB, fondo: ZB, alto: YB } = BLOQUE;
  const H = hueco;
  // el césped de arriba (con el hueco abierto), una vez
  {
    const s = new THREE.Shape();
    s.moveTo(-XB, 0); s.lineTo(H.x0, 0); s.lineTo(H.x0, -H.atras); s.lineTo(H.x1, -H.atras); s.lineTo(H.x1, 0); s.lineTo(XB, 0);
    s.lineTo(XB, ZB); s.lineTo(-XB, ZB); s.lineTo(-XB, 0);
    const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
    const lejos = new THREE.PlaneGeometry(700, 700); lejos.rotateX(-Math.PI / 2); lejos.translate(0, -0.004, -ZB - 350 + 0.5);
    // los lados lejanos del bloque, por si la cámara se abre mucho
    const lados = [-1, 1].map((sx) => { const l = new THREE.PlaneGeometry(300, ZB); l.rotateX(-Math.PI / 2); l.translate(sx * (XB + 150), -0.004, -ZB / 2); return sinIndice(l); });
    cesped.geometry = mergeGeometries([sinIndice(g), sinIndice(lejos), ...lados]);
  }
  // el corte y el agujero, para una profundidad p (0 = sin cavar, 1 = entero)
  function set(p) {
    p = Math.max(0.02, Math.min(1, p));
    const k = Math.round(p * 2000);
    if (k === ultimo) return;
    ultimo = k;
    const fD = H.fondoDelante * p, fA = H.fondoAtras * p;
    const fondo = (z) => lerp(fD, fA, clamp(z / H.atras));
    const bulto = (x, z, a) => (ruido(x / 16 + 0.5, z / 16 + 0.5) - 0.5) * a;
    // la cara del corte, con la muesca del agujero
    const s = new THREE.Shape();
    s.moveTo(-XB, -YB); s.lineTo(XB, -YB); s.lineTo(XB, 0); s.lineTo(H.x1, 0); s.lineTo(H.x1, fD); s.lineTo(H.x0, fD); s.lineTo(H.x0, 0); s.lineTo(-XB, 0); s.lineTo(-XB, -YB);
    const frente = new THREE.ShapeGeometry(s);
    const NX = 28, NZ = 48, NY = 10;
    const suave = (u) => Math.sin(Math.PI * clamp(u)); // 0 en los bordes
    // el fondo: tierra removida, con bultos (más al cavar), plano en el borde del corte
    const suelo = rejilla(NX, NZ, (u, v) => {
      const x = lerp(H.x0, H.x1, u), z = lerp(0, H.atras, v);
      return [x, fondo(z) + bulto(x * 3, z * 3, 0.14) * suave(u) * smooth(v * 6), z];
    }, [0, 1, 0]);
    const atras = rejilla(NX, NY, (u, v) => {
      const x = lerp(H.x0, H.x1, u), y = lerp(fondo(H.atras), 0, v);
      return [x, y, H.atras + bulto(x * 4, y * 4 + 9, 0.12) * suave(u) * suave(v)];
    }, [0, 0, 1]);
    const izq = rejilla(NZ, NY, (u, v) => {
      const z = lerp(0, H.atras, u), y = lerp(fondo(z), 0, v);
      return [H.x0 + bulto(z * 4 + 3, y * 4, 0.12) * suave(u) * suave(v), y, z];
    }, [1, 0, 0]);
    const der = rejilla(NZ, NY, (u, v) => {
      const z = lerp(0, H.atras, u), y = lerp(fondo(z), 0, v);
      return [H.x1 + bulto(z * 4 + 7, y * 4, 0.12) * suave(u) * suave(v), y, z];
    }, [-1, 0, 0]);
    const old = tierra.geometry;
    tierra.geometry = mergeGeometries([frente, suelo, atras, izq, der].map((g) => { const x = sinIndice(g); x.deleteAttribute('uv'); return x; }));
    old.dispose();
    J_fondo.f = fondo;
  }
  const J_fondo = { f: () => 0 };
  return { grupo, set, fondo: (z) => J_fondo.f(z) };
}

// ---------- las briznas de hierba (instancias), con las rayas del cortacésped y un poco de viento ----------
export function briznas({ zonas, densidad = 1800, seed = 3, evita = () => false, rayas = 1.4 }) {
  const seg = 4, pos = [], nor = [], uv = [], idx = [];
  for (let k = 0; k <= seg; k++) {
    const v = k / seg, w = 0.0045 * (1 - v) ** 0.9 + 0.0004;
    pos.push(-w, v, 0, w, v, 0); nor.push(0, 0.9, 0.45, 0, 0.9, 0.45); uv.push(0, v, 1, v);
    if (k < seg) { const a = k * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const r = azar(seed), mats4 = [], cols = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  for (const z of zonas) {
    const n = Math.round((z.x1 - z.x0) * (z.z1 - z.z0) * (z.densidad ?? densidad));
    for (let i = 0; i < n; i++) {
      const x = lerp(z.x0, z.x1, r()), zz = lerp(z.z0, z.z1, r());
      if (z.libre ? z.libre(x, zz) : evita(x, zz)) continue;
      const alto = (z.alto ?? 0.07) * (0.6 + r() * 0.7);
      e.set((z.inclina ?? 0.25) * (r() - 0.3) + (z.cae ?? 0), r() * Math.PI * 2, (r() - 0.5) * 0.5, 'YXZ');
      q.setFromEuler(e); s.set(1 + r() * 0.8, alto, 1); p.set(x, z.y ?? 0, zz);
      m4.compose(p, q, s); mats4.push(m4.clone());
      const h = 0.24 + r() * 0.06, l = 0.27 + r() * 0.13;
      cols.push(new THREE.Color().setHSL(h, 0.55 + r() * 0.15, l));
    }
  }
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = U.uT; sh.uniforms.uRaya = { value: rayas };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vAlto; varying vec3 vWPb;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vAlto = uv.y;
        vec3 base = (modelMatrix * instanceMatrix * vec4(0.,0.,0.,1.)).xyz;
        float viento = sin(uT*1.7 + base.x*1.3 + base.z*0.7)*0.5 + sin(uT*3.1 + base.x*3.7)*0.25;
        transformed.z += uv.y*uv.y*(0.35 + viento*0.12);`)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPb = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAlto; varying vec3 vWPb; uniform float uRaya;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float raya = smoothstep(-0.25, 0.25, sin(vWPb.x / uRaya * 3.14159));
        diffuseColor.rgb *= mix(0.55, 1.15, pow(vAlto, 0.7)) * mix(0.8, 1.12, raya);`);
  };
  mat.customProgramCacheKey = () => 'briznas';
  const im = new THREE.InstancedMesh(g, mat, mats4.length);
  mats4.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cols[i]); });
  im.receiveShadow = true; im.frustumCulled = false;
  return im;
}

// ---------- las piedras que asoman en el corte ----------
export function piedrasCorte({ evita = () => false, seed = 9 } = {}) {
  const M = crearMateriales(), r = azar(seed), lista = [];
  for (let i = 0; i < 2600 && lista.length < 520; i++) {
    const x = (r() - 0.5) * 30, y = -0.2 - r() * 9;
    const banda = y < -3.6 && y > -5.0, roca = y < -5;
    if (!banda && !roca && r() < 0.86) continue;
    if (roca && r() < 0.5) continue;
    if (evita(x, y)) continue;
    const t = (banda ? 0.05 + r() ** 2 * 0.16 : 0.02 + r() ** 3 * 0.1);
    lista.push({ x, y, t, rot: [r() * 6, r() * 6, r() * 6], tono: banda ? 0.75 + r() * 0.35 : 0.6 + r() * 0.3, cal: r() });
  }
  const im = new THREE.InstancedMesh(geoPiedra(4, 1, 0.3), M.piedra, lista.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  lista.forEach((p, i) => {
    q.setFromEuler(e.set(...p.rot));
    m4.compose(new THREE.Vector3(p.x, p.y, -p.t * 0.35), q, new THREE.Vector3(p.t, p.t, p.t));
    im.setMatrixAt(i, m4);
    im.setColorAt(i, new THREE.Color().setRGB(p.tono, p.tono * (0.95 + p.cal * 0.06), p.tono * (0.88 + p.cal * 0.1)));
  });
  im.castShadow = im.receiveShadow = true;
  return im;
}

// ---------- la casa: dos plantas, revoco blanco, tejado de teja, ventanas con contraventanas ----------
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

// ---------- un árbol: tronco con corteza y copa de tarjetas de hojas (sombra con su transparencia) ----------
export function arbol({ x, z, alto = 5, copa = 1.6, seed = 1, tono = 0, hojasN = 2600 } = {}) {
  const M = crearMateriales(), g = new THREE.Group(), r = azar(seed);
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(copa * 0.07, copa * 0.12, alto * 0.62, 14, 4), M.corteza);
  tronco.position.y = alto * 0.31; tronco.castShadow = tronco.receiveShadow = true; g.add(tronco);
  const centros = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + r(), d = i === 0 ? 0 : copa * (0.45 + r() * 0.25);
    return new THREE.Vector3(Math.cos(a) * d, alto * 0.72 + (r() - 0.3) * copa * 0.7 + (i === 0 ? copa * 0.3 : 0), Math.sin(a) * d);
  });
  const radio = centros.map((_, i) => copa * (i === 0 ? 0.85 : 0.55 + r() * 0.2));
  // ramas hacia cada racimo
  centros.slice(1).forEach((c) => {
    const ini = new THREE.Vector3(0, alto * 0.55, 0), dir = c.clone().sub(ini), l = dir.length();
    const ra = new THREE.Mesh(new THREE.CylinderGeometry(copa * 0.02, copa * 0.045, l, 8), M.corteza);
    ra.position.copy(ini).addScaledVector(dir, 0.5); ra.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    ra.castShadow = true; g.add(ra);
  });
  const dentro = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.27 + tono * 0.02, 0.45, 0.1), roughness: 1 });
  centros.forEach((c, i) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(radio[i] * 0.82, 2), dentro); s.position.copy(c); s.castShadow = true; s.receiveShadow = true; g.add(s); });
  const H = T.hojas(tono);
  const hm = new THREE.MeshStandardMaterial({ map: H.map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.65, color: 0xffffff });
  const pg = new THREE.PlaneGeometry(0.62, 0.62);
  const im = new THREE.InstancedMesh(pg, hm, hojasN);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1), d = new THREE.Vector3();
  for (let i = 0; i < hojasN; i++) {
    const k = Math.floor(r() * centros.length);
    d.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    const p = centros[k].clone().addScaledVector(d, radio[k] * (0.78 + r() * 0.3));
    q.setFromUnitVectors(up, d.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9)).normalize());
    const sc = 0.75 + r() * 0.6;
    m4.compose(p, q, new THREE.Vector3(sc, sc, sc)); im.setMatrixAt(i, m4);
    im.setColorAt(i, new THREE.Color().setHSL(0.25 + r() * 0.06, 0.5, 0.55 + r() * 0.4));
  }
  im.castShadow = true; im.receiveShadow = true; im.userData.sinAO = true;
  im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: H.map, alphaTest: 0.45 });
  g.add(im);
  g.position.set(x, 0, z);
  return g;
}
export const arbusto = ({ x, z, r: radio = 0.6, seed = 5, tono = 1 }) => {
  const a = arbol({ x, z, alto: radio * 1.4, copa: radio, seed, tono, hojasN: Math.round(900 * radio) });
  a.children[0].visible = false; // sin tronco a la vista
  return a;
};

// ---------- la valla de tablas del fondo ----------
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

// ---------- el montón de tierra que crece al cavar ----------
export function monton({ x, z, radio = 1.5, alto = 0.9, seed = 2 }) {
  const M = crearMateriales(), r = T.fbm(seed, 4, 4);
  const g = new THREE.SphereGeometry(1, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), a = Math.atan2(vz, vx) / (Math.PI * 2) + 0.5;
    const k = 1 + (r(a, vy * 0.5) - 0.5) * 0.45 + (r(a * 3 % 1, vy) - 0.5) * 0.15;
    p.setXYZ(i, vx * k, Math.max(0, vy * (0.8 + (r(a, 0.3) - 0.5) * 0.5)) * Math.pow(Math.max(0, 1 - (1 - vy) * 0), 1), vz * k);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, M.tierraSuelta); m.castShadow = m.receiveShadow = true;
  m.position.set(x, -0.02, z);
  return { mesh: m, set(k) { k = clamp(k); m.visible = k > 0.01; const c = Math.cbrt(k); m.scale.set(radio * (0.35 + 0.65 * c), alto * c, radio * 0.8 * (0.35 + 0.65 * c)); }, cima: () => new THREE.Vector3(x, m.scale.y, z) };
}

// ---------- los terrones que salen volando del agujero al montón ----------
export function terrones({ n = 56, seed = 6 } = {}) {
  const M = crearMateriales();
  const im = new THREE.InstancedMesh(geoPiedra(12, 1, 0.45), M.tierraSuelta, n);
  im.castShadow = true; im.frustumCulled = false;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cero = new THREE.Matrix4().makeScale(0, 0, 0);
  // t: segundo; t0..t1: cuándo se cava; desde(r) y hasta(r): de dónde salen y adónde van (r: azar de ese terrón)
  function set(t, t0, t1, desde, hasta, { periodo = 0.62, vuelo = 0.72, arco = 1.15 } = {}) {
    for (let i = 0; i < n; i++) {
      const fase = (i / n) * periodo, j = Math.floor((t - t0 - fase) / periodo), tl = t0 + fase + j * periodo, u = (t - tl) / vuelo;
      if (j < 0 || tl > t1 || u < 0 || u > 1) { im.setMatrixAt(i, cero); continue; }
      const r = azar(i * 977 + j * 131 + 7);
      const A = desde(r), B = hasta(r);
      const x = lerp(A.x, B.x, u), z = lerp(A.z, B.z, u), y = lerp(A.y, B.y, u) + Math.sin(Math.PI * u) * (arco + r() * 0.5);
      const tam = (0.06 + r() ** 2 * 0.13) * Math.min(1, u * 12) * Math.min(1, (1 - u) * 14);
      q.setFromEuler(e.set(u * 7 * r(), u * 9 + r() * 6, u * 5));
      m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(tam, tam, tam));
      im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
  }
  return { mesh: im, set };
}

// ---------- la pala, clavada (hoja de acero con barro y mango de madera, 1,4 m) ----------
export function pala() {
  const M = crearMateriales(), g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.12, 0.3); s.lineTo(0.12, 0.3); s.lineTo(0.13, 0.08); s.quadraticCurveTo(0.08, -0.04, 0, -0.06); s.quadraticCurveTo(-0.08, -0.04, -0.13, 0.08); s.lineTo(-0.12, 0.3);
  const hg = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.003, bevelSegments: 1 });
  const p = hg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.pow(p.getX(i) / 0.13, 2) * 0.03); // la curva de la hoja
  hg.computeVertexNormals();
  const acero = M.acero.clone(); acero.roughness = 0.5;
  const hoja = new THREE.Mesh(hg, acero); hoja.castShadow = true; g.add(hoja);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.16, 12), acero); cuello.position.y = 0.36; g.add(cuello);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.019, 1.1, 14), M.madera); mango.position.y = 0.97; mango.castShadow = true; g.add(mango);
  const tope = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), M.madera); tope.position.y = 1.52; g.add(tope);
  return g;
}

// ---------- la manguera del jardín: un tubo verde que sale de un grifo de la casa, cruza el césped y acaba en una boquilla ----------
export function manguera(puntos, { radio = 0.015 } = {}) {
  const M = crearMateriales(), g = new THREE.Group();
  const curva = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const tg = new THREE.TubeGeometry(curva, 400, radio, 12, false);
  const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * curva.getLength() * 2, uv.getY(i));
  const tubo = new THREE.Mesh(tg, M.mangueraVerde); tubo.castShadow = tubo.receiveShadow = true; g.add(tubo);
  // la boquilla de latón al final
  const fin = curva.getPoint(1), dir = curva.getTangent(1);
  const boq = new THREE.Mesh(new THREE.CylinderGeometry(radio * 0.75, radio * 1.25, 0.11, 16), M.laton);
  boq.position.copy(fin).addScaledVector(dir, 0.05); boq.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().negate()); boq.castShadow = true; g.add(boq);
  const anillo = new THREE.Mesh(new THREE.TorusGeometry(radio * 1.15, radio * 0.35, 8, 20), M.laton);
  anillo.position.copy(fin); anillo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir); g.add(anillo);
  const punta = fin.clone().addScaledVector(dir, 0.105);
  return { grupo: g, punta, dir };
}

// ---------- el chorro de agua de la manguera hasta donde cae ----------
export function chorro() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: U.uT, uOp: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vV = -mv.xyz; vN = normalMatrix*normal; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uT, uOp; varying vec2 vUv; varying vec3 vN, vV;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float fr = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.);
        float flujo = n(vec2(vUv.x*40. - uT*30., vUv.y*6.)) * 0.6 + n(vec2(vUv.x*90. - uT*55., vUv.y*12.))*0.4;
        float raya = smoothstep(0.55, 0.85, flujo);
        vec3 c = mix(vec3(0.5, 0.64, 0.7), vec3(1.), raya*0.85 + fr*0.55);
        float a = (0.22 + fr*0.6 + raya*0.4) * uOp * smoothstep(0., 0.02, vUv.x);
        gl_FragColor = vec4(c*1.15, a);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.userData.sinAO = true; mesh.frustumCulled = false;
  // las gotas que salpican donde cae
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xdfeef5, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.8 }), 40);
  gotas.frustumCulled = false; gotas.userData.sinAO = true;
  const m4 = new THREE.Matrix4(), cero = new THREE.Matrix4().makeScale(0, 0, 0);
  function set(t, desde, dir, hasta, op = 1) {
    mesh.visible = gotas.visible = op > 0.01;
    if (!mesh.visible) return;
    mat.uniforms.uOp.value = op;
    // una parábola que sale por la boquilla y cae en 'hasta'
    const v0 = dir.clone().multiplyScalar(1.6), pts = [];
    const B = hasta.clone(), A = desde.clone();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const lin = A.clone().lerp(B, u), sale = v0.clone().multiplyScalar(u * (1 - u) * 0.35);
      lin.add(sale); lin.y += Math.sin(Math.PI * u) * 0.12 * (1 - u);
      pts.push(lin);
    }
    const c = new THREE.CatmullRomCurve3(pts);
    const old = mesh.geometry; mesh.geometry = new THREE.TubeGeometry(c, 40, 0.013, 10, false); old.dispose();
    // la salpicadura: gotas que saltan y caen, en bucle
    for (let i = 0; i < 40; i++) {
      const r = azar(i * 31 + 5), per = 0.35 + r() * 0.25, u = ((t + r() * per) % per) / per;
      const a = r() * Math.PI * 2, vel = 0.25 + r() * 0.5, sube = 0.15 + r() * 0.35;
      const x = B.x + Math.cos(a) * vel * u * 0.6, z = B.z + Math.sin(a) * vel * u * 0.6, y = B.y + sube * 4 * u * (1 - u) * 0.6;
      const s = (0.006 + r() * 0.01) * (1 - u) * op;
      m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      gotas.setMatrixAt(i, s > 0 ? m4 : cero);
    }
    gotas.instanceMatrix.needsUpdate = true;
  }
  const grupo = new THREE.Group(); grupo.add(mesh, gotas);
  return { grupo, set };
}

// ---------- el agua del agujero: la superficie (refleja el cielo, con olas) y su corte en la cara del bloque ----------
// turbia: agua de manguera sobre tierra recién cavada (color de barro); se ve en el corte con su degradado.
export function agua(hueco, { color = '#5f8478', hondo = '#1d2b28', superficie: colSup = '#2f453f' } = {}) {
  const O = T.olas();
  const sup = new THREE.MeshPhysicalMaterial({ color: colSup, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.97, normalMap: O.normalMap, envMapIntensity: 0.55, specularIntensity: 1 });
  sup.normalScale.set(0.4, 0.4);
  sup.onBeforeCompile = (sh) => {
    sh.uniforms.uT = U.uT; sh.uniforms.uRizo = { value: new THREE.Vector4(0, 0, 0, 0) };
    sup.userData.sh = sh;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform vec4 uRizo;')
      .replace('#include <normal_fragment_maps>', `
        vec2 q = vNormalMapUv;
        vec3 n1 = texture2D(normalMap, q*1.0 + vec2(uT*0.03, uT*0.02)).xyz*2.-1.;
        vec3 n2 = texture2D(normalMap, q*2.3 - vec2(uT*0.05, -uT*0.04)).xyz*2.-1.;
        vec3 mapN = normalize(vec3((n1.xy + n2.xy)*normalScale, 1.));
        // las ondas que hace el chorro al caer
        vec2 dq = (q - uRizo.xy) * 4.0; float dr = length(dq);
        float ola = sin(dr*42. - uT*14.) * exp(-dr*2.4) * uRizo.z;
        mapN.xy += normalize(dq + 1e-4) * ola * 0.5;
        normal = normalize(tbn * normalize(mapN));`);
  };
  const corteMat = new THREE.ShaderMaterial({
    uniforms: { uT: U.uT, top: { value: 0 }, c0: { value: new THREE.Color(color) }, c1: { value: new THREE.Color(hondo) }, uOp: { value: 0.93 } },
    vertexShader: `varying vec3 vW; void main(){ vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fragmentShader: `uniform float uT, top, uOp; uniform vec3 c0, c1; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float d = clamp((top - vW.y)/1.6, 0., 1.);
        vec3 c = mix(c0*1.25, c1, pow(d, 0.7));
        float motas = n(vW.xy*vec2(26., 30.) + vec2(uT*0.15, -uT*0.08)) * n(vW.xy*7. - uT*0.05);
        c *= 0.88 + motas*0.3;
        float luz = n(vec2(vW.x*3. + sin(vW.y*5. + uT)*0.4, uT*0.6)) ;
        c += vec3(0.05, 0.05, 0.03) * smoothstep(0.6, 1., luz) * (1.-d);
        // rayos de luz que entran desde arriba y se apagan con la profundidad
        float rayo = n(vec2(vW.x*2.2 + vW.y*0.6 + uT*0.12, 0.5)) * n(vec2(vW.x*5.1 - vW.y*0.3 - uT*0.2, 2.5));
        c += vec3(0.16, 0.15, 0.1) * smoothstep(0.25, 0.7, rayo) * (1.-d) * (1.-d);
        c += vec3(0.35) * smoothstep(0.025, 0.0, top - vW.y);   // la línea brillante de la superficie
        gl_FragColor = vec4(c, uOp * mix(0.72, 0.96, smoothstep(0., 0.6, d)));
        #include <colorspace_fragment>
      }`,
    transparent: true,
  });
  const superficie = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sup); superficie.rotation.x = -Math.PI / 2; superficie.receiveShadow = true;
  const corte = new THREE.Mesh(new THREE.BufferGeometry(), corteMat);
  const grupo = new THREE.Group(); grupo.add(superficie, corte);
  // nivel: y de la superficie; fondo(z): el fondo del agujero en z
  function set(nivel, fondo, rizo = null) {
    const fD = fondo(0), fA = fondo(hueco.atras);
    grupo.visible = nivel > fD + 0.005;
    if (!grupo.visible) return;
    // hasta dónde llega el agua hacia atrás (el fondo sube hacia atrás)
    const zFin = nivel >= fA ? hueco.atras : hueco.atras * (nivel - fD) / (fA - fD);
    const ancho = hueco.x1 - hueco.x0, largo = -zFin;
    superficie.scale.set(ancho - 0.01, largo, 1);
    superficie.position.set((hueco.x0 + hueco.x1) / 2, nivel, zFin / 2 + 0.002);
    // UV de la superficie a escala del mundo (para las olas y las ondas)
    const g = superficie.geometry, uv = g.attributes.uv;
    const base = [[0, 1], [1, 1], [0, 0], [1, 0]];
    base.forEach(([a, b], i) => uv.setXY(i, a * ancho / 3, b * largo / 3));
    uv.needsUpdate = true;
    if (sup.userData.sh) {
      const R = sup.userData.sh.uniforms.uRizo.value;
      if (rizo) R.set((rizo.x - hueco.x0) / 3, -rizo.z / 3, rizo.fuerza ?? 1, 0); else R.set(0, 0, 0, 0);
    }
    corteMat.uniforms.top.value = nivel;
    const s = new THREE.Shape();
    s.moveTo(hueco.x0, fD); s.lineTo(hueco.x1, fD); s.lineTo(hueco.x1, nivel); s.lineTo(hueco.x0, nivel); s.lineTo(hueco.x0, fD);
    const old = corte.geometry; corte.geometry = new THREE.ShapeGeometry(s); old.dispose();
    corte.position.z = 0.004;
  }
  return { grupo, set };
}

// ---------- flechas azules que empujan (el agua que se va por la tierra) ----------
export function flechas(lista) {
  // lista: [{ x, y, ang }] en la cara del corte; ang: hacia dónde apunta (0 = derecha, -π/2 = abajo)
  const s = new THREE.Shape();
  s.moveTo(0, -0.07); s.lineTo(0.26, -0.07); s.lineTo(0.26, -0.15); s.lineTo(0.46, 0); s.lineTo(0.26, 0.15); s.lineTo(0.26, 0.07); s.lineTo(0, 0.07); s.lineTo(0, -0.07);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x2f86ff, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, transparent: true, opacity: 0, emissive: 0x0b2a66, emissiveIntensity: 0.6 });
  const g = new THREE.Group();
  const ms = lista.map((f) => { const m = new THREE.Mesh(geo, mat); m.rotation.z = f.ang; m.castShadow = false; m.userData.sinAO = true; g.add(m); return { m, f }; });
  function set(t, op) {
    mat.opacity = op; g.visible = op > 0.01;
    ms.forEach(({ m, f }, i) => {
      const u = ((t * 0.9 + i * 0.37) % 1);
      const d = u * 0.35, a = Math.sin(Math.PI * u);
      m.position.set(f.x + Math.cos(f.ang) * d, f.y + Math.sin(f.ang) * d, 0.035);
      m.scale.setScalar(0.85 + a * 0.15);
    });
  }
  return { grupo: g, set };
}
