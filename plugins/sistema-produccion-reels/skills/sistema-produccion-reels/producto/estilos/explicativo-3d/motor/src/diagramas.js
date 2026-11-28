// Diagramas en 3D: flechas que van de una cosa a otra, caminos, peanas para presentar un paso, gráficas de barras y de
// quesito hechas de piezas de verdad, y engranajes. Todo crece o se mueve con set(k) (k de 0 a 1, desde t): un proceso
// se cuenta encendiendo una flecha detrás de otra.
import * as THREE from 'three';
import { mat } from './materiales.js';
import { cajaRedonda, cilindro, sombras } from './formas.js';

const V3 = (p) => (p.isVector3 ? p.clone() : new THREE.Vector3(...p));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Una flecha gruesa que va de un punto a otro por un arco (alto: cuánto sube en medio, en metros).
//   set(k, op): k = cuánto se ha dibujado (0 nada, 1 entera), la punta va delante. color: un color vivo (azul de lo
//   normal, verde lo que sale bien, rojo lo que se pierde). La flecha da un poco de luz propia: se ve en sombra.
export function flechaCurva({ desde = [0, 0, 0], hasta = [1, 0, 0], alto = 0.3, grosor = 0.02, color = 0x2f6fd6, lados = 12 } = {}) {
  const A = V3(desde), B = V3(hasta), M = A.clone().add(B).multiplyScalar(0.5); M.y += alto;
  const curva = new THREE.QuadraticBezierCurve3(A, M, B);
  const N = 80, geo = new THREE.TubeGeometry(curva, N, grosor, lados, false);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.35, emissive: color, emissiveIntensity: 0.25, transparent: true });
  const tubo = new THREE.Mesh(geo, m), punta = new THREE.Mesh(new THREE.ConeGeometry(grosor * 2.4, grosor * 5.5, 24), m);
  const g = new THREE.Group(); g.add(tubo, punta);
  const porTramo = lados * 6, largoPunta = grosor * 5.5 / curva.getLength();
  g.curva = curva;
  g.set = (k = 1, op = 1) => {
    k = clamp(k); g.visible = k > 0.001 && op > 0.01; m.opacity = op;
    const kt = Math.max(0, k - largoPunta * 0.8);
    geo.setDrawRange(0, Math.floor(kt * N) * porTramo);
    const p = curva.getPointAt(Math.max(0.001, kt)), tg = curva.getTangentAt(Math.max(0.001, kt));
    punta.position.copy(p).addScaledVector(tg, grosor * 2.75); punta.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg);
  };
  g.set(1, 1);
  return sombras(g);
}

// Un camino de puntos en el suelo (o en el aire) que se va encendiendo: el recorrido de algo, una ruta.
//   puntos: [[x, y, z], ...] (pasa por todos, curvo). set(k, op): hasta dónde se ve (0-1). paso: metros entre puntos.
export function camino({ puntos, paso = 0.08, tam = 0.018, color = 0xffffff } = {}) {
  const c = new THREE.CatmullRomCurve3(puntos.map(V3)), n = Math.max(2, Math.round(c.getLength() / paso));
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.3, transparent: true });
  const g = new THREE.Group(), D = [];
  for (let i = 0; i <= n; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(tam, 16, 10), m); d.position.copy(c.getPointAt(i / n)); g.add(d); D.push(d); }
  g.curva = c;
  g.set = (k = 1, op = 1) => { m.opacity = op; D.forEach((d, i) => { const u = clamp((k * (n + 2) - i) / 2); d.visible = u > 0 && op > 0.01; d.scale.setScalar(0.3 + 0.7 * u); }); };
  g.set(1, 1);
  return sombras(g);
}

// Una peana redonda para presentar algo (un paso de un proceso, un objeto que se compara): un cilindro bajo con borde
// de color. g.alto: la altura de su cara de arriba. Varias en fila (enFila) son los pasos de un proceso.
export function peana({ radio = 0.25, alto = 0.08, color = 0xf4f1ea, borde = 0x2f6fd6 } = {}) {
  const g = new THREE.Group();
  g.add(cilindro(radio, alto, mat.plastico(color, 0.3), [0, alto / 2, 0]));
  const b = Math.min(alto * 0.25, 0.025);
  g.add(cilindro(radio * 1.02, b, mat.plastico(borde, 0.3), [0, b / 2, 0]));
  // el aro de arriba acaba 0,8 mm por debajo de la cara (en el mismo plano parpadea: z-fighting)
  g.add(cilindro(radio * 1.02, b * 0.6, mat.plastico(borde, 0.3), [0, alto - b * 0.3 - Math.min(0.0008, alto * 0.02), 0]));
  g.alto = alto; g.ancho = radio * 2.04;
  return sombras(g);
}

// Una gráfica de barras de piezas de verdad (bloques redondeados que crecen del suelo).
//   valores: alturas en metros (o de 0 a 1 con alto = la más alta); colores: uno por barra o uno para todas.
//   set(k): crecen (0-1); g.cimas[i]: la punta de cada barra (Vector3, para poner su cifra con rotulo o letras3d).
export function barras({ valores = [0.4, 0.7, 1], alto = 1, ancho = 0.18, hueco = 0.08, colores = [0x2f6fd6], base = true } = {}) {
  const g = new THREE.Group(), n = valores.length, total = n * ancho + (n - 1) * hueco, B = [];
  g.cimas = [];
  valores.forEach((v, i) => {
    const h = v * alto, x = -total / 2 + ancho / 2 + i * (ancho + hueco);
    const b = cajaRedonda(ancho, 1, ancho, ancho * 0.18, mat.plastico(colores[i % colores.length], 0.3));
    b.geometry.translate(0, 0.5, 0); b.position.set(x, 0, 0); g.add(b); B.push([b, h]);
    g.cimas.push(new THREE.Vector3(x, h, 0));
  });
  if (base) g.add(cajaRedonda(total + 0.12, 0.02, ancho + 0.12, 0.01, mat.plastico(0xf4f1ea, 0.4), [0, -0.01, 0]));
  g.set = (k = 1) => { B.forEach(([b, h], i) => { const u = clamp(k * (n * 0.35 + 1) - i * 0.35); const e = 1 - (1 - u) ** 3; b.scale.y = Math.max(0.001, h * e); g.cimas[i].y = h * e; }); };
  g.set(1);
  g.ancho = total; g.alto = alto;
  return sombras(g);
}

// Un quesito (gráfica de sectores) en 3D: partes que suman 1 (o lo que sea: se normalizan), de pie o tumbado.
//   set(k, separa): k, cuánto se ha llenado (0-1, girando); separa: cuánto sale el primer trozo (0-1), el que importa.
export function quesito({ partes = [0.3, 0.7], colores = [0xd9483b, 0x2f6fd6, 0xf2b84b, 0x2f8f6b], radio = 0.3, grueso = 0.08 } = {}) {
  const g = new THREE.Group(), suma = partes.reduce((a, b) => a + b, 0), T = [];
  let a0 = 0;
  partes.forEach((p, i) => {
    const a = (p / suma) * Math.PI * 2;
    const piv = new THREE.Group(); g.add(piv);
    T.push({ piv, a0, a, mat: mat.plastico(colores[i % colores.length], 0.3), m: null });
    a0 += a;
  });
  g.set = (k = 1, separa = 0) => {
    for (const [i, s] of T.entries()) {
      const vis = clamp((k * Math.PI * 2 - s.a0) / s.a);
      if (s.m) { s.piv.remove(s.m); s.m.geometry.dispose(); s.m = null; }
      if (vis <= 0.001) continue;
      s.m = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, grueso, 64, 1, false, s.a0, s.a * vis), s.mat);
      s.m.castShadow = s.m.receiveShadow = true; s.m.position.y = grueso / 2; s.piv.add(s.m);
      const mid = s.a0 + s.a / 2, d = i === 0 ? separa * radio * 0.25 : 0;
      s.piv.position.set(Math.sin(mid) * d, 0, Math.cos(mid) * d);
    }
  };
  g.set(1, 0);
  g.ancho = radio * 2;
  return g;
}

// Un engranaje (rueda dentada) plano, con su eje: dientes, radio (al pie de los dientes), grueso. Mira a +z.
// Dos que engranan: el segundo gira al revés y a dientes1/dientes2 de velocidad (g.rotation.z = -ang * d1 / d2),
// a una distancia de radio1 + radio2 + alto de diente.
export function engranaje({ dientes = 12, radio = 0.1, grueso = 0.03, color = 0xf2b84b, eje = 0x2a2d33 } = {}) {
  const s = new THREE.Shape(), h = radio * 0.22, N = dientes * 4;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2, fase = i % 4, r = fase === 1 || fase === 2 ? radio + h : radio;
    const da = (fase === 1 ? 0.12 : fase === 2 ? -0.12 : 0) * (Math.PI * 2 / dientes);
    const x = Math.cos(a + da) * r, y = Math.sin(a + da) * r;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  const hueco = new THREE.Path(); hueco.absarc(0, 0, radio * 0.22, 0, Math.PI * 2, true); s.holes.push(hueco);
  const geo = new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: true, bevelSize: grueso * 0.15, bevelThickness: grueso * 0.15, bevelSegments: 2, curveSegments: 6 });
  geo.translate(0, 0, -grueso / 2);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, mat.plastico(color, 0.3)));
  const e = cilindro(radio * 0.2, grueso * 1.8, mat.metal(0xc8cbd0, 0.3)); e.rotation.x = Math.PI / 2; g.add(e);
  g.add(cilindro(radio * 0.08, grueso * 2.2, mat.plastico(eje, 0.4), [0, 0, 0], [Math.PI / 2, 0, 0]));
  g.radio = radio; g.alto = h; g.dientes = dientes;
  return sombras(g);
}
