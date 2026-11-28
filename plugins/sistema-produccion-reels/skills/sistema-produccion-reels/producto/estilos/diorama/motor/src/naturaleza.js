// La naturaleza: hierba de briznas, árboles y setos, piedras, rocas, el montón de tierra y los trozos que vuelan.
// Todo con material de verdad (relieve, rugosidad) y sombra. Medidas en metros.
import * as THREE from 'three';
import { crearMateriales, tierra, U } from './materiales.js';
import * as T from './texturas.js';
import { azar, clamp, lerp } from './anim.js';
import { geoPiedra } from './formas.js';

// ---------- las briznas de hierba (instancias), con las rayas del cortacésped y un poco de viento ----------
// zonas: [{ x0, x1, z0, z1, densidad, alto, cae, inclina, y, altura(x, z), libre(x, z) }]; rayas: el ancho de las
// pasadas del cortacésped en metros (false: sin rayas, un prado)
export function briznas({ zonas, densidad = 1800, seed = 3, evita = () => false, rayas = 1.4 }) {
  if (!rayas) rayas = 1e6;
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
      q.setFromEuler(e); s.set(1 + r() * 0.8, alto, 1); p.set(x, z.y ?? (z.altura ? z.altura(x, zz) : 0), zz);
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

// ---------- las piedras que asoman en una cara de corte (la de delante, z = z0) ----------
//   x0, x1: de dónde a dónde; banda: [techo, suelo] donde hay más (una capa de piedras); hasta: lo más hondo
export function piedrasCorte({ x0 = -15, x1 = 15, z0 = 0, banda = [-3.6, -5.0], hasta = -9, evita = () => false, seed = 9, max = 520 } = {}) {
  const M = crearMateriales(), r = azar(seed), lista = [];
  for (let i = 0; i < max * 5 && lista.length < max; i++) {
    const x = lerp(x0, x1, r()), y = -0.2 + r() * (hasta + 0.2);
    const enBanda = y < banda[0] && y > banda[1], roca = y < banda[1];
    if (!enBanda && !roca && r() < 0.86) continue;
    if (roca && r() < 0.5) continue;
    if (evita(x, y)) continue;
    const t = (enBanda ? 0.05 + r() ** 2 * 0.16 : 0.02 + r() ** 3 * 0.1);
    lista.push({ x, y, t, rot: [r() * 6, r() * 6, r() * 6], tono: enBanda ? 0.75 + r() * 0.35 : 0.6 + r() * 0.3, cal: r() });
  }
  const im = new THREE.InstancedMesh(geoPiedra(4, 1, 0.3), M.piedra, lista.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  lista.forEach((p, i) => {
    q.setFromEuler(e.set(...p.rot));
    m4.compose(new THREE.Vector3(p.x, p.y, z0 - p.t * 0.35), q, new THREE.Vector3(p.t, p.t, p.t));
    im.setMatrixAt(i, m4);
    im.setColorAt(i, new THREE.Color().setRGB(p.tono, p.tono * (0.95 + p.cal * 0.06), p.tono * (0.88 + p.cal * 0.1)));
  });
  im.castShadow = im.receiveShadow = true;
  return im;
}


// ---------- rocas sueltas sobre una superficie (un monte, una playa, un río) ----------
//   zona: { x0, x1, z0, z1 }; altura(x, z): dónde está el suelo; n: cuántas; tam: [mín, máx] en metros
export function rocas({ zona, altura = () => 0, n = 30, tam = [0.15, 0.6], seed = 4, tono = '#8b847a', evita = () => false } = {}) {
  const r = azar(seed), m = tierra({ capas: false, tono, humedad: false, escala: 2 });
  const im = new THREE.InstancedMesh(geoPiedra(seed + 3, 2, 0.32), m, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const x = lerp(zona.x0, zona.x1, r()), z = lerp(zona.z0, zona.z1, r()), s = lerp(tam[0], tam[1], r() ** 2);
    if (evita(x, z)) { im.setMatrixAt(i, cero); continue; }
    q.setFromEuler(e.set(r() * 0.4, r() * 6.3, r() * 0.4));
    m4.compose(new THREE.Vector3(x, altura(x, z) + s * 0.3, z), q, new THREE.Vector3(s * (0.9 + r() * 0.5), s, s * (0.8 + r() * 0.4)));
    im.setMatrixAt(i, m4);
  }
  im.castShadow = im.receiveShadow = true;
  return im;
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

// ---------- el montón de tierra que crece al cavar ----------
// x, z: dónde; material: el de la tierra suelta (o arena, grava, nieve...)
export function monton({ x, z, radio = 1.5, alto = 0.9, seed = 2, material = null }) {
  const M = crearMateriales(), r = T.fbm(seed, 4, 4);
  const g = new THREE.SphereGeometry(1, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), a = Math.atan2(vz, vx) / (Math.PI * 2) + 0.5;
    const k = 1 + (r(a, vy * 0.5) - 0.5) * 0.45 + (r(a * 3 % 1, vy) - 0.5) * 0.15;
    p.setXYZ(i, vx * k, Math.max(0, vy * (0.8 + (r(a, 0.3) - 0.5) * 0.5)) * Math.pow(Math.max(0, 1 - (1 - vy) * 0), 1), vz * k);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, material || M.tierraSuelta); m.castShadow = m.receiveShadow = true;
  m.position.set(x, -0.02, z);
  return { mesh: m, set(k) { k = clamp(k); m.visible = k > 0.01; const c = Math.cbrt(k); m.scale.set(radio * (0.35 + 0.65 * c), alto * c, radio * 0.8 * (0.35 + 0.65 * c)); }, cima: () => new THREE.Vector3(x, m.scale.y, z) };
}

// ---------- trozos que vuelan en arco de un sitio a otro (terrones, piedras, grava, nieve, cualquier material) ----------
export function terrones({ n = 56, seed = 6, material = null } = {}) {
  const M = crearMateriales();
  const im = new THREE.InstancedMesh(geoPiedra(12, 1, 0.45), material || M.tierraSuelta, n);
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


// ---------- un pino: tronco, pisos de ramas que cuelgan y tarjetas de agujas que rompen la silueta ----------
// (montes, bosques, carreteras de fuera). Verde medio, no negro: a contraluz sigue leyéndose como árbol, no como sierra.
//   nieve: 0 a 1, la nieve que se queda encima de cada piso
export function pino({ x = 0, z = 0, y = 0, alto = 6, seed = 1, nieve = 0 } = {}) {
  const M = crearMateriales(), r = azar(seed), g = new THREE.Group();
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(alto * 0.022, alto * 0.04, alto * 0.5, 10), M.corteza);
  tronco.position.y = alto * 0.25; tronco.castShadow = true; g.add(tronco);
  const H = T.hojas(2), tono = 0.3 + r() * 0.03;
  const verde = new THREE.Color().setHSL(tono, 0.38, 0.27 + r() * 0.04);
  const ramas = new THREE.MeshStandardMaterial({ color: verde, roughness: 0.9 });
  const pisos = 6, centros = [];
  for (let i = 0; i < pisos; i++) {
    const k = i / (pisos - 1), rad = alto * (0.27 - k * 0.2), h = alto * (0.24 - k * 0.07);
    const geo = new THREE.ConeGeometry(rad, h, 18, 4, true), p = geo.attributes.position;
    // el borde de cada piso cuelga y se ondula (ramas), sin dientes regulares
    for (let v = 0; v < p.count; v++) { const px = p.getX(v), pz = p.getZ(v), py = p.getY(v), a = Math.atan2(pz, px);
      const borde = Math.max(0, -py / h + 0.5); const s = 1 + Math.sin(a * 7 + seed + i) * 0.09 * borde + Math.sin(a * 13 + i * 2) * 0.05 * borde;
      p.setX(v, px * s); p.setZ(v, pz * s); p.setY(v, py - borde * borde * h * 0.18 * (1 + Math.sin(a * 5 + i) * 0.4)); }
    geo.computeVertexNormals();
    const c = new THREE.Mesh(geo, ramas); const yc = alto * (0.3 + k * 0.6); c.position.y = yc; c.rotation.y = r() * 6; c.castShadow = c.receiveShadow = true; g.add(c);
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.98, 18), ramas); tapa.rotation.x = Math.PI / 2; tapa.position.y = yc - h / 2; g.add(tapa);
    centros.push({ y: yc, rad, h });
    if (nieve > 0) { const n = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.82, h * 0.5, 16, 1, true), M.nieve); n.position.y = yc + h * 0.22; n.scale.setScalar(0.6 + nieve * 0.4); n.castShadow = true; g.add(n); }
  }
  // las tarjetas de agujas, por fuera de cada piso (más claras arriba): rompen el borde liso
  const N = Math.round(alto * 70), hm = new THREE.MeshStandardMaterial({ map: H.map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, color: 0xffffff });
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(alto * 0.09, alto * 0.09), hm, N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), d = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const cc = centros[Math.floor(r() * pisos)], a = r() * Math.PI * 2, u = r();
    const rr = cc.rad * (1 - u) * (0.92 + r() * 0.16), yy = cc.y - cc.h / 2 + u * cc.h - (1 - u) ** 2 * cc.h * 0.15;
    d.set(Math.cos(a), 0.4 + r() * 0.4, Math.sin(a)).normalize();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
    const sc = 0.7 + r() * 0.6; m4.compose(new THREE.Vector3(Math.cos(a) * rr, yy, Math.sin(a) * rr), q, new THREE.Vector3(sc, sc, sc)); im.setMatrixAt(i, m4);
    im.setColorAt(i, new THREE.Color().setHSL(tono + r() * 0.03, 0.35, 0.3 + u * 0.12 + r() * 0.08));
  }
  im.castShadow = true; im.receiveShadow = true; im.userData.sinAO = true;
  im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: H.map, alphaTest: 0.45 });
  g.add(im);
  g.position.set(x, y, z);
  return g;
}
