// El campo clonador: un suelo de cientos de cápsulas (o bolas) en rejilla al tresbolillo que ondula como un líquido,
// se hunde donde algo cae y se levanta en un anillo que se aleja. Es la otra firma del look: un fondo vivo que reacciona
// a lo que pasa. Sirve de alfombra a cualquier cosa (una palabra, una persona, un móvil) y, visto de muy cerca, de
// textura (un plano macro de cápsulas).
//
//   const f = campo({ ancho: 14, fondo: 10 });  scene.add(f.grupo);
//   f.update(t, { golpes: [{ x: 0, z: 0, t0: 1.2 }], hundir: [{ x: 0, z: 0, r: 1.1, prof: 0.25 }] });
import * as THREE from 'three';
import { C, mat, tono } from './materiales.js';
import { rng } from './anim.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// media cápsula (arriba la tapa, abajo el cuerpo un pelo más estrecho, como una cápsula de farmacia)
function mitad(r, L, arriba) {
  const pts = [], h = L / 2 - r, n = 12;
  if (arriba) {
    pts.push(new THREE.Vector2(r, 0));
    for (let i = 0; i <= n; i++) { const a = (Math.PI / 2) * (i / n); pts.push(new THREE.Vector2(Math.cos(a) * r, h + Math.sin(a) * r)); }
  } else {
    const rb = r * 0.955;
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * (i / n); pts.push(new THREE.Vector2(Math.cos(a) * rb, -h + Math.sin(a) * rb)); }
    pts.push(new THREE.Vector2(rb, 0.02 * L));
  }
  pts[0].x = Math.max(pts[0].x, 0); if (!arriba) pts[0].x = 0; else pts[pts.length - 1].x = 0;
  return new THREE.LatheGeometry(pts, 20);
}

// forma: 'capsula' (de pie, dos tonos: tapa y cuerpo), 'bola' (esferas), 'gota' o 'losa' (baldosas blandas en
// rejilla recta y a cuadros de los dos colores: el suelo tranquilo, el tercer suelo del look junto al ciclorama liso y
// los clones; con onda alto 0 se queda quieto y solo se mueve con golpes y hundir)
// paso: la distancia entre piezas; tamPieza: su radio respecto al paso (0,42: casi se tocan)
// colores: [tapa, cuerpo] (o uno solo); tonos: lo que varía el color de una a otra
// onda: { alto, largo, vel, dir } la ola que recorre el campo sin parar (alto 0: quieto)
export function campo({ ancho = 14, fondo = 10, delante = 4, paso = 0.23, tamPieza = 0.41, forma = 'capsula', colores = [C.crema, C.lila],
  onda = { alto: 0.06, largo: 3.2, vel: 1.1, dir: [1, 0.35] }, semilla = 3, material = 'plastico' } = {}) {
  const losa = forma === 'losa';
  const r = paso * tamPieza, L = forma === 'capsula' ? r * 4.2 : losa ? paso * 0.26 : r * 2;
  const pos = [], par = [];
  const dz = losa ? paso : paso * Math.sqrt(3) / 2;
  for (let j = 0, z = delante; z > -fondo; j++, z -= dz) for (let i = 0, x = -ancho / 2 + (losa ? 0 : (j % 2) * paso / 2); x < ancho / 2; x += paso, i++) { pos.push([x, z]); par.push((i + j) % 2); }
  const N = pos.length, R = rng(semilla), varia = pos.map(() => R());
  const cols0 = Array.isArray(colores) ? colores : [colores, colores];
  const hace = (geo, color) => {
    const m = new THREE.InstancedMesh(geo, mat[material](0xffffff), N);
    for (let i = 0; i < N; i++) m.setColorAt(i, tono(losa ? cols0[par[i]] : color, varia[i]));
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    return m;
  };
  const cols = Array.isArray(colores) ? colores : [colores, colores];
  const partes = forma === 'capsula' ? [hace(mitad(r, L, true), cols[0]), hace(mitad(r, L, false), cols[1])]
    : losa ? [hace(new RoundedBoxGeometry(paso * 0.93, L, paso * 0.93, 3, L * 0.45), cols[0])]
    : forma === 'gota' ? [hace(new THREE.SphereGeometry(r, 20, 14).scale(1, 1.25, 1), cols[0])]
    : [hace(new THREE.SphereGeometry(r, 22, 16), cols[0])];
  const grupo = new THREE.Group(); partes.forEach((p) => grupo.add(p));
  const centro = forma === 'capsula' || losa ? L / 2 : forma === 'gota' ? r * 1.25 : r;
  const o = new THREE.Object3D(), ej = new THREE.Vector3(), q = new THREE.Quaternion();
  const D = onda.dir ? new THREE.Vector2(...onda.dir).normalize() : new THREE.Vector2(1, 0);

  // la altura de la superficie en (x, z) en el segundo t (la usa update y sirve para apoyar cosas encima: f.altura(t, x, z))
  function altura(t, x, z, { golpes = [], hundir = [] } = {}) {
    let y = 0;
    if (onda.alto) y += onda.alto * Math.sin(((x * D.x + z * D.y) / onda.largo) * Math.PI * 2 - t * onda.vel * Math.PI * 2);
    for (const g of golpes) {
      const u = t - g.t0; if (u < 0) continue;
      const d = Math.hypot(x - g.x, z - g.z), frente = (g.vel ?? 3.2) * u, a = (g.fuerza ?? 0.35) * Math.exp(-u * (g.amort ?? 1.6));
      y += a * Math.exp(-(((d - frente) / (g.ancho ?? 0.55)) ** 2)) - a * 0.8 * Math.exp(-((d / 0.9) ** 2)) * Math.exp(-u * 5);
    }
    for (const h of hundir) {
      const d = Math.hypot(x - h.x, z - h.z);
      if (d < h.r * 1.6) { const k = Math.max(0, 1 - (d / (h.r * 1.6)) ** 2); y -= (h.prof ?? 0.2) * k * k; }
    }
    return y;
  }

  // escondido: piezas que no se dibujan (debajo de algo grande, para que no atraviesen)
  function update(t, extra = {}) {
    const e = 0.06;
    for (let i = 0; i < N; i++) {
      const [x, z] = pos[i];
      const y = altura(t, x, z, extra);
      // se inclinan con la pendiente: la ola las balancea
      const gx = (altura(t, x + e, z, extra) - y) / e, gz = (altura(t, x, z + e, extra) - y) / e;
      ej.set(gz, 0, -gx); const ang = Math.min(0.6, Math.hypot(gx, gz) * 0.9);
      if (ang > 1e-4) q.setFromAxisAngle(ej.normalize(), ang); else q.identity();
      o.position.set(x, centro + y, z); o.quaternion.copy(q);
      let s = 1;
      for (const h of extra.esconder || []) if (Math.hypot(x - h.x, z - h.z) < h.r) s = 0.0001;
      o.scale.setScalar(s);
      o.updateMatrix();
      for (const p of partes) p.setMatrixAt(i, o.matrix);
    }
    for (const p of partes) p.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { grupo, update, altura, cuantas: N, alto: L };
}
