// Los efectos de caramelo: todo lo que pasa es físico y blando. Un estallido de pastillas que saltan y caen botando,
// un anillo que se abre en el suelo al golpe, burbujas que suben y revientan. Todo desde t, con azar de semilla.
import * as THREE from 'three';
import { C, mat, tono } from './materiales.js';
import { clamp, rng, easeOut } from './anim.js';

// Estallido: n pastillas (o bolas) que salen de 'centro' en t0, vuelan en parábola, caen al suelo y botan hasta parar.
// colores: la familia que se mezcla. update(t). Bueno para «sale bien», un premio, algo que se rompe en trozos.
export function estallido({ n = 40, centro = [0, 0.5, 0], fuerza = 3.2, colores = [C.chicle, C.lila, C.menta, C.mantequilla, C.melocoton], r = 0.09, semilla = 7, forma = 'capsula' } = {}) {
  const R = rng(semilla), geo = forma === 'capsula' ? new THREE.CapsuleGeometry(r, r * 1.3, 8, 16) : new THREE.SphereGeometry(r, 16, 12);
  const m = new THREE.InstancedMesh(geo, mat.plastico(0xffffff), n);
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, el = 0.5 + R() * 0.9, v = fuerza * (0.55 + R() * 0.6);
    p.push({ vx: Math.cos(a) * Math.cos(el) * v, vy: Math.sin(el) * v * 1.2, vz: Math.sin(a) * Math.cos(el) * v * 0.7, giro: [R() * 8 - 4, R() * 8 - 4, R() * 8 - 4] });
    m.setColorAt(i, tono(colores[i % colores.length], R()));
  }
  m.castShadow = true; m.frustumCulled = false;
  const o = new THREE.Object3D(), gr = 9.8;
  m.update = (t, t0 = 0) => {
    for (let i = 0; i < n; i++) {
      const q = p[i]; let u = t - t0;
      if (u <= 0) { o.position.set(...centro); o.scale.setScalar(0.0001); }
      else {
        // botes: cada vez que toca el suelo pierde el 55 % de la velocidad
        let y0 = centro[1], vy = q.vy, x = centro[0], z = centro[2], tt = u, rozo = 1;
        for (let b = 0; b < 4; b++) {
          const tc = (vy + Math.sqrt(vy * vy + 2 * gr * Math.max(0, y0 - r))) / gr;
          if (tt < tc) { y0 = y0 + vy * tt - 0.5 * gr * tt * tt; x += q.vx * rozo * tt; z += q.vz * rozo * tt; tt = -1; break; }
          x += q.vx * rozo * tc; z += q.vz * rozo * tc; tt -= tc; y0 = r; vy = (gr * tc - vy) * 0.45; rozo *= 0.5;
        }
        if (tt >= 0) y0 = r;
        o.position.set(x, Math.max(r, y0), z);
        o.rotation.set(q.giro[0] * Math.min(u, 1.5), q.giro[1] * Math.min(u, 1.5), q.giro[2] * Math.min(u, 1.5));
        o.scale.setScalar(Math.min(1, u * 8));
      }
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    return m;
  };
  return m.update(-1);
}

// Onda: un aro blando que se abre en el suelo desde 'centro' en t0 y se desvanece (el golpe de algo que cae).
export function onda({ centro = [0, 0, 0], color = C.nube, hasta = 3, dura = 0.9 } = {}) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 12, 96), mat.gominola(color, 0.5));
  m.rotation.x = -Math.PI / 2; m.material.transparent = true;
  m.update = (t, t0 = 0) => {
    const u = clamp((t - t0) / dura); m.visible = u > 0 && u < 1;
    const s = 0.2 + easeOut(u) * hasta; m.scale.set(s, s, 1 + (1 - u) * 2);
    m.position.set(centro[0], centro[1] + 0.03, centro[2]); m.material.opacity = (1 - u) * 0.9;
    return m;
  };
  return m.update(-1);
}

// Burbujas: n bolas de vidrio que suben desde una zona (cx, cz, radio) a ritmo constante, se balancean y revientan
// arriba (a la altura 'alto'). Para lo que hierve, respira, se disuelve o flota.
// material: vidrio por defecto; DENTRO de un vaso o de agua de vidrio no se verían: pasa mat.perla() o mat.hielo().
export function burbujas({ n = 18, centro = [0, 0, 0], radio = 1, alto = 3, r = [0.06, 0.18], semilla = 4, vel = 0.7, material = null } = {}) {
  const R = rng(semilla), g = new THREE.Group(), M = material || mat.vidrio(0xfbf2ff, 0.15), b = [];
  for (let i = 0; i < n; i++) {
    const rr = r[0] + R() * (r[1] - r[0]), s = new THREE.Mesh(new THREE.SphereGeometry(rr, 24, 16), M);
    g.add(s); b.push({ s, x: (R() - 0.5) * 2 * radio, z: (R() - 0.5) * 2 * radio, fase: R(), v: vel * (0.7 + R() * 0.6), rr });
  }
  g.update = (t) => {
    for (const q of b) {
      const u = (q.fase + t * q.v / alto) % 1, y = u * alto;
      q.s.position.set(centro[0] + q.x + Math.sin(t * 2 + q.fase * 9) * 0.08, centro[1] + y, centro[2] + q.z);
      const k = u > 0.92 ? 1 + (u - 0.92) * 8 : Math.min(1, u * 8); q.s.scale.setScalar(u > 0.98 ? 0.0001 : k);
    }
    return g;
  };
  return g.update(0);
}
