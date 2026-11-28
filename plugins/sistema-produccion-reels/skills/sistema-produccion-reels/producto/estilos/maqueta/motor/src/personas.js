// Las personas del look: figuritas de maqueta de arquitectura. Lisas, sin cara ni ropa, blancas como todo lo demás; la
// que importa en el plano, del color de acento. Se reconocen por la postura, no por la cara: por eso cada figurita
// tiene articulaciones (hombros, codos, caderas, rodillas, cuello) y posturas hechas que se mezclan.
//
//   const p = figurita({ color: 'acento', pelo: 'corto' }); scene.add(p);   mide 1,75, los pies en y = 0, mira a +z
//   p.pose('senala')                  una postura hecha: quieto, senala, saluda, celebra, piensa, encoge, manosCabeza,
//                                     sentado, lleva, teclea
//   p.entreManos()                    el punto [x, y, z] entre las dos manos: donde va lo que lleva (con pose 'lleva')
//   p.pose('senala', k)               k de 0 a 1: de quieto a señalar (para que el gesto entre poco a poco)
//   p.pose({ brazoD: { adelante: 1.2 } })   una postura propia: ángulos en radianes (abajo)
//   p.andar(fase, k)                  el paso (fase: la distancia andada / 0,7; k: cuánto se nota)
//   p.mirar(x, z)                     gira todo el cuerpo hacia ese punto;  p.cabeza(gira, inclina)
//   gente(n, { columnas, destaca })   muchas a la vez, en filas: «una de cada cuatro», un público, una cola
//
// Ángulos de una postura propia (radianes; 1,57 es un ángulo recto):
//   brazoI / brazoD: { adelante, fuera, codo }   piernaI / piernaD: { adelante, rodilla }
//   torso: { inclina, gira }   cabeza: { inclina, gira }   baja: lo que baja la cadera (sentado: 0,42)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat } from './materiales.js';
import { azar, back, clamp } from './anim.js';

const capsulaColgada = (r, largo, m) => {
  const geo = new THREE.CapsuleGeometry(r, Math.max(0.0001, largo - 2 * r), 6, 20); geo.translate(0, -largo / 2, 0);
  const x = new THREE.Mesh(geo, m); x.castShadow = true; x.receiveShadow = true; return x;
};

export const POSES = {
  quieto: { brazoI: { adelante: 0.04, fuera: 0.1, codo: 0.18 }, brazoD: { adelante: 0.04, fuera: 0.1, codo: 0.18 } },
  senala: { brazoD: { adelante: 1.42, fuera: 0.22, codo: 0.04 }, brazoI: { adelante: 0.06, fuera: 0.1, codo: 0.25 }, torso: { gira: -0.12 }, cabeza: { gira: -0.1, inclina: 0.06 } },
  saluda: { brazoD: { adelante: 0.15, fuera: 2.35, codo: 0.75 }, brazoI: { adelante: 0.04, fuera: 0.1, codo: 0.2 }, cabeza: { inclina: -0.08 } },
  // los brazos en V, abiertos: las manos nunca entran en la cabeza (con fuera > 2,6 y codo doblado, sí entraban)
  celebra: { brazoD: { adelante: 0.3, fuera: 2.45, codo: 0.05 }, brazoI: { adelante: 0.3, fuera: 2.45, codo: 0.05 }, cabeza: { inclina: -0.2 }, torso: { inclina: -0.06 } },
  // encogerse de hombros: «bueno, qué le vamos a hacer»; los antebrazos hacia delante y abiertos
  encoge: { brazoD: { adelante: 0.12, fuera: 0.38, codo: 1.5 }, brazoI: { adelante: 0.12, fuera: 0.38, codo: 1.5 }, cabeza: { inclina: 0.1, gira: 0.22 }, torso: { inclina: -0.03 } },
  // las manos a la cabeza (sorpresa, «¡no!»): codos fuera, las manos a los lados de la cabeza, sin entrar en ella
  manosCabeza: { brazoD: { adelante: 2.25, fuera: 0.62, codo: 1.85 }, brazoI: { adelante: 2.25, fuera: 0.62, codo: 1.85 }, cabeza: { inclina: 0.1 } },
  piensa: { brazoD: { adelante: 0.75, fuera: 0.05, codo: 2.35 }, brazoI: { adelante: 0.5, fuera: -0.05, codo: 1.75 }, cabeza: { inclina: 0.18, gira: 0.15 } },
  sentado: { piernaI: { adelante: 1.55, rodilla: 1.55 }, piernaD: { adelante: 1.55, rodilla: 1.55 }, baja: 0.42, brazoI: { adelante: 0.45, fuera: 0.05, codo: 0.9 }, brazoD: { adelante: 0.45, fuera: 0.05, codo: 0.9 } },
  lleva: { brazoI: { adelante: 0.95, fuera: 0.12, codo: 0.55 }, brazoD: { adelante: 0.95, fuera: 0.12, codo: 0.55 }, torso: { inclina: -0.05 } },
  teclea: { piernaI: { adelante: 1.55, rodilla: 1.55 }, piernaD: { adelante: 1.55, rodilla: 1.55 }, baja: 0.42, brazoI: { adelante: 1.0, fuera: 0.1, codo: 0.75 }, brazoD: { adelante: 1.0, fuera: 0.1, codo: 0.75 }, torso: { inclina: 0.1 }, cabeza: { inclina: 0.15 } },
};

const leer = (p, k, s, d = 0) => (p && p[k] && p[k][s] != null ? p[k][s] : d);

// una figurita. color: palabra de materiales.js o material; pelo: null | 'corto' | 'largo' | 'mono'; ancho: de 0,85 a 1,2
export function figurita({ color = 'blanco', altura = 1.75, pelo = null, ancho = 1 } = {}) {
  const M = color && color.isMaterial ? color : mat(color);
  const Mp = color === 'blanco' || color === 'hueso' ? mat('hueso') : M;
  const raiz = new THREE.Group(), cuerpo = new THREE.Group(); raiz.add(cuerpo);
  cuerpo.scale.setScalar(altura / 1.75);
  // la cadera (lo que sube y baja) y el tronco encima
  const cadera = new THREE.Group(); cadera.position.y = 0.92; cuerpo.add(cadera);
  const tronco = new THREE.Group(); cadera.add(tronco);
  const perfil = [[0.0, -0.06], [0.125, -0.05], [0.14, 0.02], [0.128, 0.14], [0.15, 0.32], [0.17, 0.46], [0.13, 0.53], [0.05, 0.56], [0.0, 0.56]];
  const tg = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r * ancho, y)), 32); tg.scale(1, 1, 0.62);
  const torso = new THREE.Mesh(tg, M); torso.castShadow = torso.receiveShadow = true; tronco.add(torso);
  const cuello = new THREE.Group(); cuello.position.y = 0.55; tronco.add(cuello);
  const cuel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.1, 16).translate(0, 0.04, 0), M); cuel.castShadow = true; cuello.add(cuel);
  const cabeza = new THREE.Group(); cabeza.position.y = 0.06; cuello.add(cabeza);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 24).scale(0.92, 1.12, 1).translate(0, 0.11, 0.005), M); cab.castShadow = cab.receiveShadow = true; cabeza.add(cab);
  // la nariz apenas: dice hacia dónde mira sin hacer cara
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10).scale(0.8, 1, 0.9).translate(0, 0.1, 0.095), M); cabeza.add(nariz);
  if (pelo) {
    // el casco de pelo gira alrededor del CENTRO de la cabeza (si gira alrededor del cuello se sale por detrás y la
    // cabeza parece dos bolas pegadas)
    const casco = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.97, 1.16, 1.04).rotateX(-0.3).translate(0, 0.112, 0.0), Mp);
    casco.castShadow = true; cabeza.add(casco);
    if (pelo === 'largo') { const c = new THREE.Mesh(new RoundedCaja(0.17, 0.2, 0.07), Mp); c.position.set(0, 0.06, -0.07); c.castShadow = true; cabeza.add(c); }
    if (pelo === 'mono') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.048, 20, 14), Mp); b.position.set(0, 0.22, -0.07); b.castShadow = true; cabeza.add(b); }
  }
  // brazos: hombro -> codo -> mano (cuelgan hacia -y)
  const brazo = (lado) => {
    const h = new THREE.Group(); h.position.set(lado * 0.19 * ancho, 0.45, 0); tronco.add(h);
    h.add(capsulaColgada(0.046, 0.3, M));
    const codo = new THREE.Group(); codo.position.y = -0.28; h.add(codo);
    codo.add(capsulaColgada(0.04, 0.27, M));
    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.046, 16, 12).scale(0.8, 1.1, 0.9), M); mano.position.y = -0.29; mano.castShadow = true; codo.add(mano);
    return { h, codo, mano };
  };
  const pierna = (lado) => {
    const h = new THREE.Group(); h.position.set(lado * 0.085 * ancho, -0.02, 0); cadera.add(h);
    h.add(capsulaColgada(0.068, 0.46, M));
    const rod = new THREE.Group(); rod.position.y = -0.43; h.add(rod);
    rod.add(capsulaColgada(0.056, 0.44, M));
    const pie = new THREE.Mesh(new RoundedCaja(0.085, 0.06, 0.2), M); pie.position.set(0, -0.44, 0.045); pie.castShadow = true; rod.add(pie);
    return { h, rod, pie };
  };
  const B = { I: brazo(1), D: brazo(-1) }, P = { I: pierna(1), D: pierna(-1) };

  let base = POSES.quieto;
  const aplicar = (p, fase = null, kAndar = 0) => {
    const sw = fase == null ? 0 : Math.sin(fase * Math.PI) * kAndar, sw2 = fase == null ? 0 : Math.cos(fase * Math.PI) * kAndar;
    for (const [n, lado] of [['I', 1], ['D', -1]]) {
      const k = 'brazo' + n, b = B[n], s = n === 'I' ? 1 : -1;
      b.h.rotation.set(-(leer(p, k, 'adelante') - sw * 0.38 * s), 0, lado * leer(p, k, 'fuera'));
      b.codo.rotation.x = -(leer(p, k, 'codo') + Math.abs(sw) * 0.15);
      const kp = 'pierna' + n, q = P[n];
      q.h.rotation.x = -(leer(p, kp, 'adelante') + sw * 0.48 * s);
      q.rod.rotation.x = leer(p, kp, 'rodilla') + Math.max(0, -sw * s) * 0.75 + (kAndar ? 0.08 * kAndar : 0);
      q.pie.rotation.x = -leer(p, kp, 'rodilla') * 0 - (q.h.rotation.x + q.rod.rotation.x) * 0.6;
    }
    cadera.position.y = 0.92 - (p.baja || 0) - Math.abs(sw2) * 0.025 * (kAndar ? 1 : 0);
    tronco.rotation.set(leer(p, 'torso', 'inclina') + 0.04 * kAndar, leer(p, 'torso', 'gira') + sw * 0.07, 0);
    cabeza.rotation.set(leer(p, 'cabeza', 'inclina'), leer(p, 'cabeza', 'gira'), 0);
  };
  const mezclar = (A, Bp, k) => {
    const o = {};
    for (const parte of ['brazoI', 'brazoD', 'piernaI', 'piernaD', 'torso', 'cabeza']) {
      o[parte] = {};
      for (const s of ['adelante', 'fuera', 'codo', 'rodilla', 'inclina', 'gira']) o[parte][s] = leer(A, parte, s) + (leer(Bp, parte, s) - leer(A, parte, s)) * k;
    }
    o.baja = (A.baja || 0) + ((Bp.baja || 0) - (A.baja || 0)) * k;
    return o;
  };
  let actual = POSES.quieto;
  raiz.pose = (p, k = 1, desde = 'quieto') => {
    const A = typeof desde === 'string' ? POSES[desde] : desde, Bp = typeof p === 'string' ? POSES[p] : mezclar(POSES.quieto, p, 1);
    actual = mezclar(A || POSES.quieto, Bp || POSES.quieto, clamp(k)); base = actual; aplicar(actual); return raiz;
  };
  raiz.andar = (fase, k = 1) => { aplicar(base, fase, k); return raiz; };
  raiz.mirar = (x, z) => { raiz.rotation.y = Math.atan2(x - raiz.position.x, z - raiz.position.z); return raiz; };
  raiz.cabeza = (gira = 0, inclina = 0) => { cabeza.rotation.set(inclina, gira, 0); return raiz; };
  raiz.partes = { cadera, tronco, cabeza, brazos: B, piernas: P };
  raiz.entreManos = () => { const a = raiz.mano('I'), b = raiz.mano('D'); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; };
  raiz.mano = (lado = 'D') => { const v = new THREE.Vector3(); raiz.updateMatrixWorld(true); B[lado].mano.getWorldPosition(v); return [v.x, v.y, v.z]; };
  raiz.pose('quieto');
  return raiz;
}
function RoundedCaja(w, h, d) { return new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.4); }

// muchas figuritas en filas, con algo de variedad (altura, pelo, ancho, giro) sacada de la semilla.
//   destaca: los índices que van en acento; aparecer(t, t0, ritmo): van saliendo de una en una, con un bote
export function gente(n, { columnas = 5, paso = 0.62, destaca = [], semilla = 3, color = 'blanco', acento = 'acento' } = {}) {
  const r = azar(semilla), g = new THREE.Group(), lista = [];
  const filas = Math.ceil(n / columnas);
  for (let k = 0; k < n; k++) {
    const c = k % columnas, f = Math.floor(k / columnas);
    const p = figurita({ color: destaca.includes(k) ? acento : color, altura: 1.6 + r() * 0.3, pelo: [null, 'corto', 'largo', 'mono'][Math.floor(r() * 4)], ancho: 0.9 + r() * 0.25 });
    p.position.set((c - (columnas - 1) / 2) * paso + (r() - 0.5) * 0.08, 0, (f - (filas - 1) / 2) * paso + (r() - 0.5) * 0.08);
    p.rotation.y = (r() - 0.5) * 0.5;
    p.pose('quieto');
    g.add(p); lista.push(p);
  }
  g.lista = lista;
  g.aparecer = (t, t0 = 0, ritmo = 0.06) => {
    lista.forEach((p, k) => { const u = clamp((t - t0 - k * ritmo) / 0.35); p.visible = u > 0; p.scale.setScalar(Math.max(0.001, back(u, 2))); });
  };
  return g;
}
