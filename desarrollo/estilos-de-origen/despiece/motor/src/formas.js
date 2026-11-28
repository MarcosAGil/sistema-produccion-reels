// Las formas de las piezas. Casi todo producto se puede hacer con cuatro maneras de construir:
//   placa     un contorno (rectángulo redondeado o cualquier silueta) con grosor: pantallas, baterías, suelas, tarjetas, galletas
//   torno     un perfil que gira: botellas, latas, pilas, cápsulas, tapones, lentes, vasos
//   loft      secciones apiladas que se unen: una carcasa, el empeine de una zapatilla, un mango, un casco
//   tubo      un camino con grosor: cables, cordones, muelles, asas
// y deformar() para doblar cualquiera (la curva de una suela, una placa que se arquea). Todas miden en unidades del
// mundo (1 = 10 cm es una buena escala: un móvil mide 1,5 de alto y la cámara está a unos 8).
import * as THREE from 'three';

// ---------------------------------------------------------------- contornos
export function rectRedondo(w, l, r, agujero = null) {
  const s = new THREE.Shape(), x = -w / 2, y = -l / 2;
  r = Math.min(r, w / 2 - 1e-4, l / 2 - 1e-4);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + l - r); s.absarc(x + w - r, y + l - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + l); s.absarc(x + r, y + l - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  if (agujero) s.holes.push(agujero);
  return s;
}
export function caminoRedondo(w, l, r) {
  const p = new THREE.Path(), x = -w / 2, y = -l / 2;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  p.lineTo(x + w, y + l - r); p.absarc(x + w - r, y + l - r, r, 0, Math.PI / 2);
  p.lineTo(x + r, y + l); p.absarc(x + r, y + l - r, r, Math.PI / 2, Math.PI);
  p.lineTo(x, y + r); p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return p;
}
// una silueta cerrada y suave que pasa por unos puntos [[x, z], ...] (vista desde arriba: x a la derecha, z hacia ti)
export function silueta(puntos, n = 160) {
  const c = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, -z, 0)), true, 'centripetal');
  return new THREE.Shape(c.getSpacedPoints(n).slice(0, n).map((p) => new THREE.Vector2(p.x, p.y)));
}
// la misma silueta, más pequeña hacia dentro (d en unidades): para la capa de dentro, el hueco de un marco
export function encoger(forma, d) {
  const pts = forma.getPoints(), n = pts.length, out = [];
  let area = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a.x * b.y - b.x * a.y; }
  const sg = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], t = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
    out.push(new THREE.Vector2(pts[i].x - t.y * d * sg, pts[i].y + t.x * d * sg));
  }
  return new THREE.Shape(out);
}

// ---------------------------------------------------------------- placa: un contorno con grosor, hacia arriba (+y)
// forma: una THREE.Shape o { w, l, r }. La cara de arriba lleva las uv de la vista desde arriba (una textura la cubre entera).
export function placa(forma, grosor, mat, { bisel = 0.02, curvas = 24 } = {}) {
  const s = forma instanceof THREE.Shape ? forma : rectRedondo(forma.w, forma.l, forma.r ?? 0.1, forma.agujero);
  const b = Math.min(bisel, grosor * 0.45);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, grosor - 2 * b * 0.8), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b * 0.8, bevelSegments: 4, curveSegments: curvas });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b * 0.8, 0);
  uvCaja(g);
  return new THREE.Mesh(g, mat);
}

// uv de caja: cada cara toma la proyección de su eje principal; la de arriba y la de abajo, la vista desde arriba
// ajustada a la pieza (0..1). Así una textura repetida (punto, carbono, espuma) se ve bien por todos los lados.
export function uvCaja(g, escala = null) {
  g.computeBoundingBox(); g.computeVertexNormals();
  const bb = g.boundingBox, p = g.attributes.position, nrm = g.attributes.normal, uv = new Float32Array(p.count * 2);
  const sx = bb.max.x - bb.min.x || 1, sz = bb.max.z - bb.min.z || 1, k = escala || Math.max(sx, sz);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)), nz = Math.abs(nrm.getZ(i));
    let u, v;
    if (ny >= nx && ny >= nz) { u = (x - bb.min.x) / sx; v = 1 - (z - bb.min.z) / sz; }
    else if (nx >= nz) { u = (z - bb.min.z) / k; v = (y - bb.min.y) / k; }
    else { u = (x - bb.min.x) / k; v = (y - bb.min.y) / k; }
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

// ---------------------------------------------------------------- deformar: dobla una pieza ya hecha
// fn(x, y, z) -> [x, y, z]. Para una suela con su curva: deformar(g, (x, y, z) => [x, y + curva(z), z]).
export function deformar(objeto, fn) {
  const g = objeto.isMesh ? objeto.geometry : objeto, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const r = fn(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, r[0], r[1], r[2]); }
  p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  return objeto;
}

// ---------------------------------------------------------------- torno: un perfil [[radio, altura], ...] que gira
export function torno(perfil, mat, { lados = 72, suave = true, n = 64 } = {}) {
  let pts = perfil.map(([r, y]) => new THREE.Vector2(r, y));
  if (suave) pts = new THREE.SplineCurve(pts).getPoints(n);
  const g = new THREE.LatheGeometry(pts, lados);
  return new THREE.Mesh(g, mat);
}

// ---------------------------------------------------------------- loft: secciones apiladas
// secciones: [{ y, puntos: [[x, z], ...] }, ...], todas con el mismo número de puntos (silueta() + muestrear() ayudan).
// Une cada sección con la siguiente; tapa: true cierra arriba y abajo. Si se ve por dentro (las caras hacia dentro),
// girar: true.
export function muestrear(forma, n = 96) { return forma.getSpacedPoints(n).slice(0, n).map((p) => [p.x, -p.y]); }
export function loft(secciones, mat, { tapa = true, cerrado = true, girar = false } = {}) {
  const n = secciones[0].puntos.length, S = secciones.length, pos = [], uv = [], idx = [];
  secciones.forEach((s, j) => s.puntos.forEach(([x, z], i) => { pos.push(x, s.y ?? s.puntos[i][2] ?? 0, z); uv.push(i / n, j / (S - 1)); }));
  // las secciones pueden traer su propia y por punto: puntos [[x, z, y], ...]
  secciones.forEach((s, j) => s.puntos.forEach((q, i) => { if (q.length > 2) pos[(j * n + i) * 3 + 1] = q[2]; }));
  const m = cerrado ? n : n - 1;
  for (let j = 0; j < S - 1; j++) for (let i = 0; i < m; i++) {
    const a = j * n + i, b = j * n + ((i + 1) % n), c = (j + 1) * n + i, d = (j + 1) * n + ((i + 1) % n);
    if (girar) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  if (tapa) for (const j of [0, S - 1]) {
    const c = pos.length / 3; let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < n; i++) { cx += pos[(j * n + i) * 3]; cy += pos[(j * n + i) * 3 + 1]; cz += pos[(j * n + i) * 3 + 2]; }
    pos.push(cx / n, cy / n, cz / n); uv.push(0.5, j ? 1 : 0);
    for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n); if (!j !== girar) idx.push(a, b, c); else idx.push(a, c, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

// ---------------------------------------------------------------- tubo: un camino con grosor
export function tubo(puntos, radio, mat, { lados = 12, segmentos = 64, cerrado = false } = {}) {
  const c = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), cerrado);
  return new THREE.Mesh(new THREE.TubeGeometry(c, segmentos, radio, lados, cerrado), mat);
}

// ---------------------------------------------------------------- espiral: una tira enrollada (el rollo de una batería)
// vueltas, radio de dentro y de fuera, alto; desenrolla de 0 (enrollada) a 1 (estirada en línea recta hacia +x).
export function espiral({ vueltas = 6, r0 = 0.08, r1 = 0.4, alto = 1, n = 400 } = {}, mat) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 2 * 3), uv = new Float32Array(n * 2 * 2), idx = [];
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide;
  const largo = Math.PI * (r0 + r1) * vueltas;
  m.desenrollar = (u) => {
    // el trozo de fuera se estira primero; lo que queda sigue enrollado
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), s = f * largo, r = r0 + (r1 - r0) * f, th = f * vueltas * Math.PI * 2;
      const suelto = Math.max(0, s - (1 - u) * largo);
      let x = Math.cos(th) * r, z = Math.sin(th) * r;
      if (suelto > 0) { const s0 = (1 - u) * largo, f0 = s0 / largo, th0 = f0 * vueltas * Math.PI * 2, rr = r0 + (r1 - r0) * f0; x = Math.cos(th0) * rr - Math.sin(th0) * suelto; z = Math.sin(th0) * rr + Math.cos(th0) * suelto; }
      for (const k of [0, 1]) { const j = (i * 2 + k) * 3; pos[j] = x; pos[j + 1] = k * alto; pos[j + 2] = z; uv[(i * 2 + k) * 2] = f * vueltas; uv[(i * 2 + k) * 2 + 1] = k; }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  };
  m.desenrollar(0);
  return m;
}
