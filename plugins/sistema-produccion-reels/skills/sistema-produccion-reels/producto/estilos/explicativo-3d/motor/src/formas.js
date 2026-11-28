// Las formas base del look: con estas (y los materiales de materiales.js) se hace cualquier objeto que el kit no tenga.
// Todo en metros, con sombras puestas. Cada forma devuelve un THREE.Mesh; grupo() las junta.
//
//   const taza = grupo(
//     torno([[0, 0], [0.04, 0], [0.042, 0.09], [0.038, 0.09], [0.036, 0.006], [0, 0.006]], mat.ceramica(0xd9483b)),
//     asa(0.025, 0.006, mat.ceramica(0xd9483b), [0.045, 0.05, 0]),
//   );
//   apoyar(taza);   // el origen, en la base: se pone sobre una mesa con taza.position.y = mesa.alto
import * as THREE from 'three';

export const sombras = (o, echa = true) => { o.traverse((c) => { if (c.isMesh) { c.castShadow = echa; c.receiveShadow = true; } }); return o; };
const pon = (m, p, r) => { if (p) m.position.set(...p); if (r) m.rotation.set(...r); return sombras(m); };

// Un grupo con lo que se le pase (mallas o grupos).
export function grupo(...hijos) { const g = new THREE.Group(); for (const h of hijos) if (h) g.add(h); return g; }

// Caja de esquinas vivas: ancho (x), alto (y), fondo (z).
export const caja = (w, h, d, material, p, r) => pon(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material), p, r);

// Caja de esquinas redondeadas (radio en metros): el look casi nunca tiene aristas vivas en lo que se mira de cerca.
export function cajaRedonda(w, h, d, radio, material, p, r) {
  const rr = Math.min(radio, w / 2 - 1e-4, h / 2 - 1e-4), s = new THREE.Shape();
  s.moveTo(-w / 2 + rr, -h / 2); s.lineTo(w / 2 - rr, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr);
  s.lineTo(w / 2, h / 2 - rr); s.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2); s.lineTo(-w / 2 + rr, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr); s.lineTo(-w / 2, -h / 2 + rr); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2);
  const b = Math.min(rr, d / 2) * 0.9;
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, d - 2 * b), bevelEnabled: true, bevelSize: b * 0.9, bevelThickness: b, bevelSegments: 4, curveSegments: 8 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return pon(new THREE.Mesh(g, material), p, r);
}

// Cilindro de pie (a lo largo de y), centrado. r2: el radio de arriba si es distinto (un cono truncado).
export const cilindro = (r, h, material, p, rot, r2 = r, lados = 40) => pon(new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, lados), material), p, rot);
export const esfera = (r, material, p, escala) => { const m = pon(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), material), p); if (escala) m.scale.set(...escala); return m; };
// Cápsula (un palo de puntas redondas) a lo largo de y: largo es la parte recta.
export const capsula = (r, largo, material, p, rot) => pon(new THREE.Mesh(new THREE.CapsuleGeometry(r, largo, 8, 20), material), p, rot);
export const cono = (r, h, material, p, rot) => pon(new THREE.Mesh(new THREE.ConeGeometry(r, h, 32), material), p, rot);
// Un aro (asa de taza, rueda, anillo): radio del aro y grosor del tubo; arco en radianes (Math.PI, medio aro).
export const aro = (radio, tubo, material, p, rot, arco = Math.PI * 2) => pon(new THREE.Mesh(new THREE.TorusGeometry(radio, tubo, 12, 48, arco), material), p, rot);
// El asa de una taza o de una bolsa: medio aro vertical que sale hacia +x.
export const asa = (radio, tubo, material, p) => aro(radio, tubo, material, p, [0, 0, -Math.PI / 2], Math.PI);

// Una pieza de torno: el perfil [[radio, altura], ...] gira alrededor de y (vasos, botellas, jarrones, tazas, lámparas).
export function torno(perfil, material, p, lados = 56) {
  return pon(new THREE.Mesh(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), lados), material), p);
}

// Una silueta plana [[x, y], ...] con grosor (a lo largo de z, centrada): una llave, una hoja, una flecha plana, un logo
// inventado. biselado: el canto redondo (en metros).
export function extruir(puntos, grueso, material, p, r, biselado = 0) {
  const s = new THREE.Shape(); puntos.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: biselado > 0, bevelSize: biselado, bevelThickness: biselado, bevelSegments: 3, curveSegments: 16 });
  g.translate(0, 0, -grueso / 2);
  return pon(new THREE.Mesh(g, material), p, r);
}

// Un tubo que sigue unos puntos [[x, y, z], ...] (un cable, una tubería, una manguera, un camino en el aire).
export function tubo(puntos, radio, material, p) {
  const c = new THREE.CatmullRomCurve3(puntos.map((q) => new THREE.Vector3(...q)));
  return pon(new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(16, puntos.length * 16), radio, 12, false), material), p);
}

// Un plano con un dibujo de canvas (una etiqueta, un cartel, un logo inventado, la cara de un objeto).
// dibujo(ctx, ancho_px, alto_px). Se mira desde +z.
export function cartel(ancho, alto, dibujo, { px = 512, brillo = 0.5, luz = false } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * alto / ancho);
  dibujo(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = luz ? new THREE.MeshBasicMaterial({ map: t, transparent: true }) : new THREE.MeshStandardMaterial({ map: t, roughness: brillo, transparent: true });
  return pon(new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), m));
}

// Pone el origen del objeto en el centro de su base (para apoyarlo en el suelo o en una mesa). Devuelve el objeto, con
// .ancho, .alto y .fondo (su tamaño), que sirven para enFila() y distanciaPara().
export function apoyar(obj) {
  const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3()), tam = b.getSize(new THREE.Vector3());
  for (const h of [...obj.children]) h.position.sub(new THREE.Vector3(c.x, b.min.y, c.z));
  obj.ancho = tam.x; obj.alto = tam.y; obj.fondo = tam.z;
  return obj;
}

// Deformar un objeto entero sin rehacerlo: torcido (cizalla), aplastado, estirado o inclinado, y animarlo desde t.
// Devuelve un grupo que contiene al objeto (se mueve y se gira como siempre, con .position y .rotation) con
//   set({ cizalla: [x, z], aplasta: k, ensancha: k }):
//     cizalla [x, z]: cuánto se desplaza la parte de arriba por cada metro de alto, hacia x y hacia z (0,15 ya se ve
//       torcido: un mueble mal montado, una torre que se vence, una pila que se tuerce);
//     aplasta: 0 nada, 0,5 la mitad de alto (sin cambiar el ancho; con ensancha, el ancho crece para conservar volumen).
//   El origen (la base) no se mueve: se deforma desde el suelo hacia arriba. Las sombras siguen a la forma.
export function deformar(obj) {
  const fuera = new THREE.Group(), dentro = new THREE.Group();
  dentro.matrixAutoUpdate = false; dentro.add(obj); fuera.add(dentro);
  fuera.set = ({ cizalla = [0, 0], aplasta = 0, ensancha = 0 } = {}) => {
    const sy = Math.max(0.02, 1 - aplasta), sx = 1 + ensancha * (1 / Math.sqrt(sy) - 1);
    dentro.matrix.set(sx, cizalla[0] * sy, 0, 0, 0, sy, 0, 0, 0, cizalla[1] * sy, sx, 0, 0, 0, 0, 1);
    dentro.matrixWorldNeedsUpdate = true;
  };
  fuera.set();
  fuera.ancho = obj.ancho; fuera.alto = obj.alto; fuera.fondo = obj.fondo; fuera.objeto = obj;
  return fuera;
}

// Muchas copias iguales de una pieza de una vez (365 monedas, mil granos, una multitud de cajas, un montón de billetes):
// una InstancedMesh por cada malla de la pieza, así cientos o miles cuestan como una. pieza: una malla o un grupo de
// mallas (hecho con las formas base); n: cuántas.
//   m.pon(i, [x, y, z], [rx, ry, rz] = [0, 0, 0], escala = 1): coloca la copia i (escala 0 la esconde);
//   m.listo(): llamar después de colocarlas, en cada fotograma.
// Todo sale de t: en update, recorre las n copias y colócalas (las que aún no han salido, con escala 0).
export function monton(pieza, n) {
  pieza.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(pieza.matrixWorld).invert(), g = new THREE.Group(), partes = [];
  pieza.traverse((c) => {
    if (!c.isMesh) return;
    const local = new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld);
    const im = new THREE.InstancedMesh(c.geometry, c.material, n);
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    g.add(im); partes.push([im, local]);
  });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), R = new THREE.Matrix4();
  g.pon = (i, p, r = [0, 0, 0], esc = 1) => {
    E.set(r[0], r[1], r[2]); Q.setFromEuler(E); P.set(p[0], p[1], p[2]); S.setScalar(Math.max(1e-5, esc));
    M.compose(P, Q, S);
    for (const [im, local] of partes) { R.multiplyMatrices(M, local); im.setMatrixAt(i, R); }
  };
  g.listo = () => { for (const [im] of partes) im.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) g.pon(i, [0, 0, 0], [0, 0, 0], 0);
  g.listo(); g.n = n;
  return g;
}
