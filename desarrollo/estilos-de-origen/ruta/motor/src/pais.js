// El país: una tierra con su costa sobre el mar, montes suaves, manchas de bosque, ciudades (un puñado de edificios
// blancos con un punto que brilla) y carreteras entre ellas. La forma sale de una semilla, o de un contorno que le des
// (puntos [x, z]); no es un mapa de verdad salvo que el contorno lo sea (y entonces, su fuente en notas.md).
//
//   const p = pais({ semilla: 4, ciudades: [{ nombre: 'Norte', x: -10, z: -20 }, ...], carreteras: [[0, 1], [1, 2]] });
//   scene.add(p.grupo);  p.ciudad('Norte') -> [x, z];  p.ruta(a, b) -> esquinas para trazado(..., { curva: true })
import * as THREE from 'three';
import { azar } from './anim.js';

export function pais({ semilla = 4, radio = 40, aspecto = [1, 1.15], contorno = null, ciudades = [], carreteras = [], tierra = 0xe2eecb, mar = 0x7fbfee, bosque = 0xa9d68c, montes = 0 } = {}) {
  const r = azar(semilla), g = new THREE.Group();
  // el contorno: una mancha con picos y bahías
  let C = contorno;
  if (!C) {
    const ond = Array.from({ length: 6 }, (_, k) => [0.06 / (1 + k * 0.4) + r() * 0.05, r() * Math.PI * 2]);
    C = [];
    for (let k = 0; k < 160; k++) {
      const a = (k / 160) * Math.PI * 2;
      let f = 1; ond.forEach(([amp, fa], q) => { f += amp * Math.sin(a * (q + 2) + fa); });
      C.push([Math.cos(a) * radio * aspecto[0] * f, Math.sin(a) * radio * aspecto[1] * f]);
    }
  }
  const forma = new THREE.Shape(C.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.6, bevelSegments: 3, curveSegments: 4 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, -1.1, 0); // la cara de arriba, en y = 0
  const T = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: tierra, roughness: 1 })); T.receiveShadow = true; T.castShadow = true; g.add(T);
  // el mar: un plano grande con un degradado hacia la costa
  const cm = document.createElement('canvas'); cm.width = cm.height = 512;
  const x2 = cm.getContext('2d'), gr = x2.createRadialGradient(256, 256, 40, 256, 256, 256);
  const hex = '#' + new THREE.Color(mar).getHexString(), osc = '#' + new THREE.Color(mar).multiplyScalar(0.82).getHexString();
  gr.addColorStop(0, hex); gr.addColorStop(1, osc); x2.fillStyle = gr; x2.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(cm); tex.colorSpace = THREE.SRGBColorSpace;
  const M = new THREE.Mesh(new THREE.PlaneGeometry(radio * 12, radio * 12), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.05 }));
  M.rotation.x = -Math.PI / 2; M.position.y = -0.35; M.receiveShadow = true; g.add(M);
  // dentro o fuera de la tierra
  const dentro = (x, z) => { let c = false; for (let i = 0, j = C.length - 1; i < C.length; j = i++) { const [xi, zi] = C[i], [xj, zj] = C[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const lejos = (x, z, d) => ciudades.every((c) => Math.hypot(c.x - x, c.z - z) > d);
  // montes y bosques
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  const monte = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), montes);
  let n = 0;
  for (let k = 0; k < montes * 8 && n < montes; k++) {
    const x = (r() - 0.5) * radio * 2 * aspecto[0], z = (r() - 0.5) * radio * 2 * aspecto[1];
    if (!dentro(x, z) || !lejos(x, z, 6)) continue;
    const R = 1.5 + r() * 3;
    m4.compose(p.set(x, 0, z), q, s.set(R, R * 0.28, R * 0.8)); monte.setMatrixAt(n, m4); monte.setColorAt(n, col.set(r() < 0.5 ? 0xd3e6bd : 0xe3e8cf)); n++;
  }
  monte.count = n; monte.castShadow = monte.receiveShadow = true; g.add(monte);
  const manchas = [];
  for (let k = 0; k < 600 && manchas.length < 90; k++) {
    const x = (r() - 0.5) * radio * 2 * aspecto[0], z = (r() - 0.5) * radio * 2 * aspecto[1];
    if (dentro(x, z) && lejos(x, z, 4)) manchas.push([x, z, 1.2 + r() * 3.2]);
  }
  const bq = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: bosque, roughness: 1 }), manchas.length);
  manchas.forEach(([x, z, R], k) => { m4.compose(p.set(x, 0.02, z), q, s.set(R, 1, R * 0.8)); bq.setMatrixAt(k, m4); });
  bq.receiveShadow = true; g.add(bq);
  // las carreteras: curvas suaves entre ciudades
  const rutas = new Map();
  const curvaEntre = (a, b, sem) => {
    const rr = azar(sem), A = ciudades[a], B = ciudades[b], mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2;
    const dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz), o = (rr() - 0.5) * L * 0.3;
    const ctrl = [mx - dz / L * o, mz + dx / L * o], pts = [];
    for (let k = 0; k <= 30; k++) { const u = k / 30; pts.push([(1 - u) ** 2 * A.x + 2 * (1 - u) * u * ctrl[0] + u * u * B.x, (1 - u) ** 2 * A.z + 2 * (1 - u) * u * ctrl[1] + u * u * B.z]); }
    return pts;
  };
  const mCarr = new THREE.MeshBasicMaterial({ color: 0xd9d2c3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  for (const [a, b] of carreteras) {
    const pts = curvaEntre(a, b, a * 31 + b * 7 + semilla);
    rutas.set(`${a}-${b}`, pts); rutas.set(`${b}-${a}`, pts.slice().reverse());
    const pos = [], idx = [], hw = 0.22;
    pts.forEach((pt, k) => {
      const A = pts[Math.max(0, k - 1)], B = pts[Math.min(pts.length - 1, k + 1)], tx = B[0] - A[0], tz = B[1] - A[1], l = Math.hypot(tx, tz) || 1;
      pos.push(pt[0] - tz / l * hw, 0.04, pt[1] + tx / l * hw, pt[0] + tz / l * hw, 0.04, pt[1] - tx / l * hw);
      if (k) { const i = (k - 1) * 2; idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
    });
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx);
    const mm = new THREE.Mesh(gg, mCarr); mm.renderOrder = 1; g.add(mm);
  }
  // las ciudades: edificios blancos apiñados, más altos en el centro
  const lotes = [];
  for (const c of ciudades) {
    const tam = c.tam ?? 2.2, rr = azar(Math.round(c.x * 13 + c.z * 7) + semilla);
    for (let k = 0; k < 40 * tam; k++) {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * tam, h = (0.35 + rr() * 0.9) * (1.8 - d / tam);
      lotes.push([c.x + Math.cos(a) * d, c.z + Math.sin(a) * d, 0.25 + rr() * 0.3, h]);
    }
  }
  for (const c of ciudades) {
    const pl = new THREE.Mesh(new THREE.CircleGeometry((c.tam ?? 2.2) * 1.5, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }));
    pl.position.set(c.x, 0.01, c.z); pl.receiveShadow = true; g.add(pl);
  }
  const caja = new THREE.BoxGeometry(1, 1, 1); caja.translate(0, 0.5, 0);
  const L = new THREE.InstancedMesh(caja, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), Math.max(1, lotes.length));
  lotes.forEach(([x, z, w, h], k) => { m4.compose(p.set(x, 0, z), q, s.set(w, h, w)); L.setMatrixAt(k, m4); });
  L.count = lotes.length; L.castShadow = L.receiveShadow = true; g.add(L);
  const ciudad = (nombre) => { const c = typeof nombre === 'number' ? ciudades[nombre] : ciudades.find((cc) => cc.nombre === nombre); return [c.x, c.z]; };
  const ruta = (a, b) => {
    const ia = typeof a === 'number' ? a : ciudades.findIndex((c) => c.nombre === a), ib = typeof b === 'number' ? b : ciudades.findIndex((c) => c.nombre === b);
    return rutas.get(`${ia}-${ib}`) || curvaEntre(ia, ib, ia * 31 + ib * 7 + semilla);
  };
  return { grupo: g, ciudad, ruta, dentro, contorno: C, ciudades };
}
