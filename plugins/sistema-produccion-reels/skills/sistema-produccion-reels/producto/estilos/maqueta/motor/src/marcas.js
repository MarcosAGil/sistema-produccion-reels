// Las marcas: lo que señala un sitio del mundo. La chincheta que cae (aquí), muchas chinchetas (todos estos sitios),
// el anillo que late en el suelo (esto se enciende), el destello (ya está, hecho) y las nubes (para subir o bajar de
// escala sin corte). Todas se mueven con t. Por defecto, del acento; la chincheta roja solo para «el destino» o «el
// problema», si en el plano no hay otra cosa roja.
//
//   const pin = chincheta({ tam: 0.4 }); pin.position.set(x, y, z); pin.caer(lt - t0, 2)
//   const an = anillo({ r: 0.5 }); an.position.set(x, 0, z); an.late(lt, t0)
import * as THREE from 'three';
import { azar, clamp, easeOut, range } from './anim.js';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const disco = (r, color, y, orden = 4, o = {}) => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, ...o }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = orden; return m;
};

// la chincheta del destino: cae con un bote y se aplasta un poco al llegar. caer(lt): lt = segundos desde que empieza a caer
export function chincheta({ color = 0x2f7cf6, tam = 1, punto = 0xffffff } = {}) {
  const g = new THREE.Group(), pin = new THREE.Group(); g.add(pin);
  const M = mat(color, { roughness: 0.4 });
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 28), M); cabeza.position.y = 1.12; cabeza.castShadow = true;
  const punta = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.85, 40).rotateX(Math.PI), M); punta.position.y = 0.54; punta.castShadow = true;
  const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), mat(punto, { roughness: 0.5 })); ojo.position.set(0, 1.14, 0.3);
  pin.add(cabeza, punta, ojo);
  const sombra = disco(0.45, 0x000000, 0.012, 4); sombra.material.opacity = 0; g.add(sombra);
  g.scale.setScalar(tam);
  g.caer = (lt, alto = 6) => {
    let y = alto;
    if (lt > 0) { if (lt < 0.3) y = alto * (1 - (lt / 0.3) ** 2); else if (lt < 0.52) y = 0.55 * Math.sin(Math.PI * (lt - 0.3) / 0.22); else y = 0; }
    pin.visible = lt > 0; pin.position.y = y;
    const sq = lt > 0.3 && lt < 0.42 ? 1 - 0.2 * Math.sin(Math.PI * (lt - 0.3) / 0.12) : 1;
    pin.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    pin.rotation.y = 0;
    sombra.material.opacity = lt > 0 ? 0.18 * (1 - clamp(y / alto) * 0.8) : 0; sombra.scale.setScalar(1.2 - clamp(y / alto) * 0.5);
  };
  g.mira = (cam) => { pin.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); };
  g.caer(1);
  return g;
}

// muchas chinchetas a la vez (las paradas de un día, las tiendas de una ciudad), ligeras: puntos [[x, z], ...] y el
// segundo en que cae cada una. caer(t, tiempos, { sale }) las deja caer con su bote; sale: el segundo en que se van.
export function chinchetas(puntos, { color = 0x2f7cf6, tam = 1 } = {}) {
  const g = new THREE.Group(), n = puntos.length;
  const M = mat(color, { roughness: 0.4 });
  const cab = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42 * tam, 20, 14), M, n);
  const pun = new THREE.InstancedMesh(new THREE.ConeGeometry(0.3 * tam, 0.85 * tam, 16).rotateX(Math.PI), M, n);
  const ojo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17 * tam, 12, 8), mat(0xffffff), n);
  cab.castShadow = pun.castShadow = true; g.add(cab, pun, ojo);
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  g.caer = (t, tiempos, { sale = Infinity, alto = 6 } = {}) => {
    const fuera = clamp((t - sale) / 0.35);
    puntos.forEach(([x, z], k) => {
      const lt = t - tiempos[k];
      let y = alto; if (lt > 0) { if (lt < 0.3) y = alto * (1 - (lt / 0.3) ** 2); else if (lt < 0.52) y = 0.5 * Math.sin(Math.PI * (lt - 0.3) / 0.22); else y = 0; }
      const e = lt > 0 ? 1 - fuera : 0;
      const sq = lt > 0.3 && lt < 0.42 ? 1 - 0.2 * Math.sin(Math.PI * (lt - 0.3) / 0.12) : 1;
      s.set(e / Math.sqrt(sq), e * sq, e / Math.sqrt(sq));
      for (const [mesh, h] of [[cab, 1.12], [pun, 0.54], [ojo, 1.14]]) {
        m4.compose(p.set(x, y * e + h * tam * s.y, z + (mesh === ojo ? 0.3 * tam * e : 0)), q, s); mesh.setMatrixAt(k, m4);
      }
    });
    cab.instanceMatrix.needsUpdate = pun.instanceMatrix.needsUpdate = ojo.instanceMatrix.needsUpdate = true;
  };
  return g;
}

// un anillo que late en el suelo (una parada, un destino): late(t, t0) con t0 el segundo en que se enciende
export function anillo({ color = 0x2f7cf6, r = 0.6 } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.RingGeometry(r * 0.72, r, 48), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  base.rotation.x = -Math.PI / 2; base.position.y = 0.012; base.renderOrder = 5;
  const onda = base.clone(); onda.material = base.material.clone();
  const centro = disco(r * 0.35, color, 0.013, 5);
  g.add(base, onda, centro);
  g.late = (t, t0 = 0, sale = 0) => {
    const e = easeOut(range(t, t0, t0 + 0.35)), v = 1 - (sale ? range(t, sale, sale + 0.3) : 0);
    g.visible = e * v > 0.001; g.scale.setScalar(0.4 + 0.6 * e);
    base.material.opacity = e * v; centro.material.opacity = 0.9 * e * v;
    const f = ((t - t0) * 1.1) % 1; onda.scale.setScalar(1 + f * 1.4); onda.material.opacity = 0.5 * (1 - f) * e * v;
  };
  g.color = (c) => { base.material.color.set(c); onda.material.color.set(c); centro.material.color.set(c); };
  return g;
}

// un destello que se suma a la luz (un portal que se enciende, un paquete entregado)
export function destello({ color = 0xffffff, tam = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(tam); return s;
}

// un banco de nubes entre y0 e y1: para subir o bajar de escala sin corte (la cámara las atraviesa)
export function nubes({ x = 0, z = 0, ancho = 120, y0 = 30, y1 = 42, n = 90, semilla = 11 } = {}) {
  const r = azar(semilla), g = new THREE.Group();
  const M = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.96 });
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const inst = new THREE.InstancedMesh(geo, M, n * 5);
  const m4 = new THREE.Matrix4(), s = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Quaternion();
  let k = 0;
  for (let a = 0; a < n; a++) {
    const cx = x + (r() - 0.5) * ancho, cz = z + (r() - 0.5) * ancho, cy = y0 + r() * (y1 - y0), R = 3 + r() * 5;
    for (let b = 0; b < 5; b++) { m4.compose(p.set(cx + (r() - 0.5) * R * 1.6, cy + (r() - 0.3) * R * 0.4, cz + (r() - 0.5) * R * 1.6), q, s.setScalar(R * (0.5 + r() * 0.6))); inst.setMatrixAt(k++, m4); }
  }
  g.add(inst); return g;
}
