// Los efectos del look: todo son cubos de color liso (el polvo, el humo, las chispas) y un halo cálido para la luz. Cada efecto se
// crea una vez en build() y se mueve en update() con el segundo t y el segundo en que empieza (todo sale de t).
//   const polvo = new Polvo(scene);       polvo.mueve(t, T, [x, y, z])     el polvo de un golpe (cubos que salen en anillo)
//   const humo = new Humo(scene);         humo.mueve(t, T, [x, y, z])      el humo que sube de una chimenea o de una máquina
//   const ch = new Chispas(scene);        ch.mueve(t, T, [x, y, z])        un estallido de cubos de colores que brillan (¡conseguido!)
//   const sp = new Salpicadura(scene);    sp.mueve(t, T, [x, y, z])        agua que salta (algo cae al agua, un vaso que rebosa)
//   const es = new Escarcha(scene);       es.mueve(t, T, [x, y, z])        vaho frío: cubitos blancos y azules que suben despacio
// Todos nacen escondidos (escala 0): si no se llama a mueve() en un fotograma, no se ve nada (nunca un cubo en el origen).
//   const h = halo(scene, [x, y, z], 2);  h.material.opacity = k           el brillo de una luz
//   encendido(t, T)                                                         la luz que se enciende a escalones (0 → 0,35 → 0,7 → 1)
// Física del polvo y del humo adaptada de la fuente (claude-animation-skills, MIT: LICENCIA-claude-animation-skills.txt).
import * as THREE from 'three';
import { azar, smooth, clamp } from './anim.js';
import { texHalo } from './texturas.js';
import { CUBO } from './materiales.js';

const CAJA = CUBO;
const CERO = new THREE.Matrix4().makeScale(0, 0, 0);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), e4 = new THREE.Euler();
const pick = (r, a) => a[Math.floor(r() * a.length)];

export class Polvo {
  constructor(scene, { n = 36, colores = ['#f3e4c8', '#e3c697', '#faf5ea', '#d8c3a0'], semilla = 4, tam = 1 } = {}) {
    const r = azar(semilla);
    this.p = Array.from({ length: n }, (_, i) => ({ a: i / n * Math.PI * 2 + (r() - 0.5) * 0.5, r0: 0.45 + r() * 0.3, y0: r() * 0.5, v: (2 + r() * 3.6) * tam, u: (r() < 0.3 ? -0.6 : 0.6) + r() * 2.6, s: (0.2 + r() * 0.2) * tam, vida: 0.5 + r() * 0.35, giro: (r() - 0.5) * 8 }));
    this.im = new THREE.InstancedMesh(CAJA, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), n);
    const c = new THREE.Color(); this.p.forEach((_, i) => { this.im.setColorAt(i, c.set(pick(r, colores))); this.im.setMatrixAt(i, CERO); });
    this.im.frustumCulled = false; scene.add(this.im);
  }
  mueve(t, T, [cx, cy, cz]) {
    const a = t - T;
    this.p.forEach((d, i) => {
      if (a < 0 || a > d.vida) { this.im.setMatrixAt(i, CERO); return; }
      const k = 5, hd = d.v * (1 - Math.exp(-k * a)) / k, y = cy + d.y0 + d.u * a - 2.6 * a * a, s = d.s * (1 - Math.pow(a / d.vida, 1.8));
      q4.setFromEuler(e4.set(d.giro * a, d.giro * a * 0.7, 0));
      this.im.setMatrixAt(i, m4.compose(v4.set(cx + Math.cos(d.a) * (hd + d.r0), y, cz + Math.sin(d.a) * (hd + d.r0)), q4, s4.set(s, s, s)));
    });
    this.im.instanceMatrix.needsUpdate = true;
  }
}

export class Humo {
  constructor(scene, { n = 12, cada = 0.11, vida = 1.25, semilla = 6, oscuro = '#b9b0a3', claro = '#faf5ea', viento = 0.9 } = {}) {
    const r = azar(semilla); this.vida = vida; this.viento = viento;
    this.A = new THREE.Color(oscuro); this.B = new THREE.Color(claro);
    this.m = Array.from({ length: n }, (_, i) => {
      const m = new THREE.Mesh(CAJA, new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.9, transparent: true, opacity: 0, depthWrite: false }));
      m.userData = { s0: i * cada, ph: r() * 6.28, sz: 0.3 + r() * 0.12, rx: r() * 3, ry: r() * 3 }; m.visible = false; scene.add(m); return m;
    });
    this.periodo = n * cada;
  }
  // T: cuándo empieza a salir; sigue saliendo sin parar (cada bocanada vuelve a empezar al acabar su vida)
  mueve(t, T, [cx, cy, cz]) {
    this.m.forEach((m, i) => {
      const u = m.userData; let a = t - T - u.s0;
      if (a >= 0 && this.periodo > this.vida) a = a % this.periodo;
      if (a < 0 || a > this.vida) { m.visible = false; return; }
      m.visible = true;
      m.position.set(cx + this.viento * a * a + 0.22 * Math.sin(u.ph + a * 2.6), cy + 0.2 + 3.4 * a - 0.7 * a * a, cz + 0.2 * Math.sin(u.ph * 1.3 + a * 2.1));
      m.scale.setScalar((i === 0 ? 1.3 : 1) * (u.sz + 0.5 * Math.min(1, a / 0.9)));
      m.rotation.set(u.rx + a * 0.9, u.ry + a * 0.6, 0);
      m.material.opacity = 0.92 * smooth(a / 0.05) * (1 - smooth((a - this.vida * 0.45) / (this.vida * 0.55)));
      m.material.color.copy(this.A).lerp(this.B, clamp(a / 0.9));
    });
  }
}

export class Chispas {
  constructor(scene, { n = 40, colores = ['#e8b23a', '#ee6f57', '#faf5ea', '#8ccfae', '#8fc3d6'], semilla = 8, fuerza = 1 } = {}) {
    const r = azar(semilla);
    this.p = Array.from({ length: n }, () => ({ a: r() * Math.PI * 2, v: (2 + r() * 4) * fuerza, u: (4 + r() * 5) * fuerza, s: 0.12 + r() * 0.16, vida: 0.8 + r() * 0.6, giro: (r() - 0.5) * 10 }));
    this.im = new THREE.InstancedMesh(CAJA, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n);
    const c = new THREE.Color(); this.p.forEach((_, i) => { this.im.setColorAt(i, c.set(pick(r, colores))); this.im.setMatrixAt(i, CERO); });
    this.im.frustumCulled = false; scene.add(this.im);
  }
  mueve(t, T, [cx, cy, cz]) {
    const a = t - T;
    this.p.forEach((d, i) => {
      if (a < 0 || a > d.vida) { this.im.setMatrixAt(i, CERO); return; }
      const h = d.v * a, y = cy + d.u * a - 6 * a * a, s = d.s * (a > d.vida * 0.7 ? (d.vida - a) / (d.vida * 0.3) : 1);
      q4.setFromEuler(e4.set(d.giro * a, d.giro * a, 0));
      this.im.setMatrixAt(i, m4.compose(v4.set(cx + Math.cos(d.a) * h, y, cz + Math.sin(d.a) * h), q4, s4.set(s, s, s)));
    });
    this.im.instanceMatrix.needsUpdate = true;
  }
}

// Agua que salta: el polvo del golpe con los azules y el blanco del agua, más alto y más vivo. Para algo que cae al
// agua, un chorro que llega, un vaso que rebosa. La misma llamada que Polvo.
export class Salpicadura extends Polvo {
  constructor(scene, { n = 44, colores = ['#3f97ad', '#6cc3c9', '#c4e6ee', '#faf5ea', '#8fc3d6'], semilla = 9, tam = 1.2 } = {}) {
    super(scene, { n, colores, semilla, tam });
    for (const d of this.p) { d.u = 2.4 + d.u * 1.3; d.vida *= 1.15; }
  }
}

// Vaho frío (o vapor claro): cubitos blancos y azules muy claros que suben despacio y se van encogiendo, de una
// superficie de an × fo bloques. Sigue saliendo sin parar desde T. Para el frío de un congelador, un hielo, una
// bebida helada o el vapor de algo caliente (con colores cálidos).
export class Escarcha {
  constructor(scene, { n = 26, an = 3, fo = 3, colores = ['#ffffff', '#eaf6f8', '#c4e6ee', '#dceff2'], semilla = 12, vida = 1.6, sube = 1.1 } = {}) {
    const r = azar(semilla); this.vida = vida; this.sube = sube;
    this.p = Array.from({ length: n }, (_, i) => ({ x: (r() - 0.5) * an, z: (r() - 0.5) * fo, s0: i / n * vida, s: 0.12 + r() * 0.16, ph: r() * 6.28 }));
    this.im = new THREE.InstancedMesh(CAJA, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false }), n);
    const c = new THREE.Color(); this.p.forEach((_, i) => { this.im.setColorAt(i, c.set(pick(r, colores))); this.im.setMatrixAt(i, CERO); });
    this.im.frustumCulled = false; scene.add(this.im);
  }
  mueve(t, T, [cx, cy, cz], k = 1) {
    this.p.forEach((d, i) => {
      let a = t - T - d.s0; if (a >= 0) a %= this.vida;
      if (t < T || a < 0 || k <= 0) { this.im.setMatrixAt(i, CERO); return; }
      const u = a / this.vida, s = d.s * k * Math.sin(Math.PI * Math.min(1, u * 1.2));
      q4.setFromEuler(e4.set(a * 1.3, a * 0.9, 0));
      this.im.setMatrixAt(i, m4.compose(v4.set(cx + d.x + 0.25 * Math.sin(d.ph + a * 2.4), cy + this.sube * a * 1.6, cz + d.z), q4, s4.set(s, s, s)));
    });
    this.im.instanceMatrix.needsUpdate = true;
  }
}

export function halo(scene, [x, y, z], tam = 2, color = [255, 214, 130]) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(color), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
  sp.position.set(x, y, z); sp.scale.set(tam, tam, 1); scene.add(sp); return sp;
}

// una luz que se enciende en tres golpes rápidos (0,35, 0,7 y 1), con un parpadeo leve de llama
export function encendido(t, T, { parpadeo = true } = {}) {
  const a = t - T; if (a < 0) return 0;
  const base = a < 0.04 ? 0.35 : a < 0.08 ? 0.7 : 1;
  return parpadeo ? base * (1 + 0.05 * Math.sin(t * 29) + 0.035 * Math.sin(t * 61 + 1.3)) : base;
}
