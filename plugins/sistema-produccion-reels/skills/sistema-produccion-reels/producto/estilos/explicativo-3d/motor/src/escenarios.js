// Escenarios: suelos, calles, edificios, una ciudad de fondo y una habitación. Todo en metros, con el origen en el
// suelo; cada función devuelve un THREE.Group (o un Mesh) listo para scene.add() o para makeStage({ suelo }).
import * as THREE from 'three';
import { asphaltTexture, tilesTexture, grassTexture, parquetTexture, facadeTexture, concreteTexture, rng } from './texturas.js';

const sombras = (o, echa = true) => { o.traverse((c) => { if (c.isMesh) { c.castShadow = echa; c.receiveShadow = true; } }); return o; };
const caja = (w, h, d, mat, p = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...p); return m; };
const repetida = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };

// Un suelo grande de un material: 'asfalto' | 'acera' | 'cesped' | 'parquet' | 'hormigon' | un color.
// tam: lado en metros. Las baldosas de acera miden 0,5 m (4 por textura de 2 m).
export function suelo(tipo = 'hormigon', tam = 60) {
  const T = { asfalto: [asphaltTexture(), 0.9, tam / 6], acera: [tilesTexture(), 0.85, tam / 2], cesped: [grassTexture(), 1, tam / 3], parquet: [parquetTexture(), 0.55, tam / 2.5], hormigon: [concreteTexture(), 0.95, tam / 4] }[tipo];
  const mat = T ? new THREE.MeshStandardMaterial({ map: repetida(T[0], T[2], T[2]), roughness: T[1] }) : new THREE.MeshStandardMaterial({ color: tipo, roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), mat);
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  return m;
}

// Una calle: la calzada de asfalto a lo largo de x, con sus líneas, y una acera con bordillo a cada lado.
// ancho: de la calzada; acera: ancho de cada acera; largo: a lo largo de x. La acera de delante queda en z > 0.
export function calle({ ancho = 7, acera = 3.2, largo = 120, lineas = true } = {}) {
  const g = new THREE.Group();
  const asf = new THREE.MeshStandardMaterial({ map: repetida(asphaltTexture(), largo / 6, ancho / 6), roughness: 0.92 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(largo, ancho), asf); road.rotation.x = -Math.PI / 2; g.add(road);
  if (lineas) {
    const blanco = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.7 });
    for (let x = -largo / 2; x < largo / 2; x += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.15), blanco); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.003, 0); g.add(l); }
  }
  const baldosa = new THREE.MeshStandardMaterial({ map: repetida(tilesTexture(), largo / 2, acera / 2), roughness: 0.85 });
  const bord = new THREE.MeshStandardMaterial({ map: repetida(concreteTexture(), largo / 2, 1), color: 0xd8d6d0, roughness: 0.8 });
  for (const s of [1, -1]) {
    const z = s * (ancho / 2 + acera / 2);
    const a = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.15, acera), [bord, bord, baldosa, bord, bord, bord]); a.position.set(0, 0.075, z); g.add(a);
    g.add(caja(largo, 0.16, 0.18, bord, [0, 0.08, s * (ancho / 2 + 0.09)]));
  }
  // y más allá, suelo liso hasta el horizonte
  const lejos = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshStandardMaterial({ color: 0x8e8c86, roughness: 1 }));
  lejos.rotation.x = -Math.PI / 2; lejos.position.y = -0.01; g.add(lejos);
  g.alturaAcera = 0.15; g.zAcera = ancho / 2 + acera / 2;
  return sombras(g, false);
}

// Un rascacielos de piedra con ventanas, de base cuadrada, con retranqueos (cada tramo más estrecho) y una aguja.
// tramos: [[ancho, alto], ...] de abajo arriba, en metros. El de muestra recuerda a un rascacielos Art Déco de 380 m.
// frente: true alinea la fachada de delante (+z) de todos los tramos, para que algo caiga pegado a ella hasta la calle.
// g.frente: la z de esa fachada; g.alto: la altura del último tramo (sin la aguja).
export function rascacielos({ tramos = [[58, 82], [50, 180], [40, 64], [28, 30], [18, 24]], aguja = 62, piedra = '#d9d1c1', seed = 47, frente = false } = {}) {
  const g = new THREE.Group();
  let y = 0;
  for (const [i, [w, h]] of tramos.entries()) {
    const pisos = Math.round(h / 4);
    const t = facadeTexture({ cols: 8, rows: 16, piedra, seed: seed + i });
    const mat = new THREE.MeshStandardMaterial({ map: repetida(t, Math.max(1, Math.round(w / 12)), Math.max(1, pisos / 16)), roughness: 0.75, metalness: 0.05 });
    const techo = new THREE.MeshStandardMaterial({ color: 0xb9b2a4, roughness: 0.85 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), [mat, mat, techo, techo, mat, mat]);
    const z = frente ? (tramos[0][0] - w) / 2 : 0;
    b.position.set(0, y + h / 2, z); g.add(b);
    // la cornisa de cada tramo
    g.add(caja(w + 0.8, 0.8, w + 0.8, techo, [0, y + h - 0.4, z]));
    y += h;
  }
  const zTop = frente ? (tramos[0][0] - tramos[tramos.length - 1][0]) / 2 : 0;
  const metal = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 0.8, roughness: 0.3 });
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 5, 18, 16), metal); mastil.position.set(0, y + 9, zTop); g.add(mastil);
  const ag = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.4, aguja - 18, 12), metal); ag.position.set(0, y + 18 + (aguja - 18) / 2, zTop); g.add(ag);
  g.alto = y; g.altoTotal = y + aguja; g.frente = tramos[0][0] / 2;
  return sombras(g);
}

// Un edificio normal de pisos, para la calle: ancho a lo largo de x, fondo en z, alto en metros.
export function edificio({ ancho = 14, fondo = 12, alto = 24, piedra = '#c9b79c', seed = 61 } = {}) {
  const t = facadeTexture({ cols: 6, rows: 8, piedra, seed });
  const mat = new THREE.MeshStandardMaterial({ map: repetida(t, Math.max(1, Math.round(ancho / 9)), Math.max(1, Math.round(alto / 24))), roughness: 0.8 });
  const techo = new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.9 });
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, fondo), [mat, mat, techo, techo, mat, mat]); b.position.y = alto / 2; g.add(b);
  g.add(caja(ancho + 0.4, 0.5, fondo + 0.4, techo, [0, alto - 0.25, 0]));
  return sombras(g);
}

// Una ciudad de fondo: n edificios de alturas al azar (con semilla) en un anillo entre r0 y r1 alrededor de centro,
// sin tapar el hueco [x, z, radio] que se le diga (donde va lo importante).
export function ciudad({ n = 60, r0 = 60, r1 = 220, centro = [0, 0], hueco = null, alto = [20, 140], seed = 5 } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const piedras = ['#cfc6b4', '#bfb6a8', '#d8cfc0', '#a9a49c', '#c7bba6'];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = r0 + r() * (r1 - r0);
    const x = centro[0] + Math.cos(a) * d, z = centro[1] + Math.sin(a) * d;
    if (hueco && Math.hypot(x - hueco[0], z - hueco[1]) < hueco[2]) continue;
    const e = edificio({ ancho: 14 + r() * 22, fondo: 14 + r() * 22, alto: alto[0] + r() ** 2 * (alto[1] - alto[0]), piedra: piedras[i % piedras.length], seed: 70 + (i % 5) });
    e.position.set(x, 0, z); e.rotation.y = Math.round(r() * 4) * Math.PI / 2; g.add(e);
  }
  return g;
}

// Una farola de calle (4,5 m), con la luz que se puede encender: g.luz.
export function farola({ alto = 4.5 } = {}) {
  const g = new THREE.Group();
  const hierro = new THREE.MeshStandardMaterial({ color: 0x2c3138, metalness: 0.6, roughness: 0.45 });
  g.add(caja(0.28, 0.4, 0.28, hierro, [0, 0.2, 0]));
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, alto, 14), hierro); p.position.y = alto / 2; g.add(p);
  const brazo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), hierro); brazo.rotation.z = Math.PI / 2; brazo.position.set(0.4, alto - 0.05, 0); g.add(brazo);
  const lampara = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 0.22, 16), hierro); lampara.position.set(0.82, alto - 0.12, 0); g.add(lampara);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfff1cc, emissive: 0xffd58a, emissiveIntensity: 0.4 }));
  bulbo.position.set(0.82, alto - 0.2, 0); g.add(bulbo);
  g.luz = bulbo.material;
  return sombras(g);
}

// Un árbol de dibujos: tronco y copa de bolas.
export function arbol({ alto = 5, copa = 0x4f9a45, seed = 3 } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const madera = new THREE.MeshStandardMaterial({ color: 0x6b4a32, roughness: 0.9 });
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, alto * 0.55, 10), madera); t.position.y = alto * 0.275; g.add(t);
  const hoja = new THREE.MeshStandardMaterial({ color: copa, roughness: 0.85 });
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(alto * (0.18 + r() * 0.08), 2), hoja);
    b.position.set((r() - 0.5) * alto * 0.35, alto * (0.65 + r() * 0.2), (r() - 0.5) * alto * 0.35); g.add(b);
  }
  return sombras(g);
}

// La madera de bancos y mesas: lisa (una textura de vetas hace rayas en zigzag de cerca)
const MADERA = new THREE.MeshStandardMaterial({ color: 0xb07a45, roughness: 0.7 });
const MADERA_OSCURA = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.75 });

// Un banco de parque (1,6 m), de listones de madera sobre patas de hierro.
export function banco() {
  const g = new THREE.Group();
  const hierro = new THREE.MeshStandardMaterial({ color: 0x2c3138, metalness: 0.6, roughness: 0.5 });
  for (const x of [-0.65, 0.65]) { g.add(caja(0.06, 0.45, 0.45, hierro, [x, 0.225, 0])); g.add(caja(0.06, 0.45, 0.06, hierro, [x, 0.65, -0.24])); }
  for (let i = 0; i < 4; i++) g.add(caja(1.6, 0.035, 0.1, MADERA, [0, 0.46, -0.16 + i * 0.11]));
  for (let i = 0; i < 3; i++) { const l = caja(1.6, 0.1, 0.03, MADERA, [0, 0.6 + i * 0.12, -0.27]); l.rotation.x = -0.12; g.add(l); }
  return sombras(g);
}

// Una habitación vista desde dentro: suelo, dos paredes (fondo e izquierda) y una ventana con luz.
// ancho (x), fondo (z), alto. El suelo va de -ancho/2 a ancho/2 y de -fondo a 0 en z (la cámara, en z > 0).
export function habitacion({ ancho = 6, fondo = 5, alto = 2.7, pared = 0xe9dfcf, suelo: tipo = 'parquet' } = {}) {
  const g = new THREE.Group();
  const s = suelo(tipo, Math.max(ancho, fondo) * 2); s.position.z = -fondo / 2; g.add(s);
  const pm = new THREE.MeshStandardMaterial({ color: pared, roughness: 0.95 });
  const fondoM = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), pm); fondoM.position.set(0, alto / 2, -fondo); g.add(fondoM);
  const izq = new THREE.Mesh(new THREE.PlaneGeometry(fondo * 2, alto), pm); izq.rotation.y = Math.PI / 2; izq.position.set(-ancho / 2, alto / 2, 0); g.add(izq);
  const zocalo = new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.6 });
  g.add(caja(ancho, 0.1, 0.02, zocalo, [0, 0.05, -fondo + 0.01]));
  const vent = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.3), new THREE.MeshBasicMaterial({ color: 0xdff0ff })); vent.position.set(ancho * 0.18, 1.55, -fondo + 0.01); g.add(vent);
  const marco = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  for (const [w, h, x, y] of [[1.5, 0.06, 0, 0.68], [1.5, 0.06, 0, -0.68], [0.06, 1.4, 0.72, 0], [0.06, 1.4, -0.72, 0], [0.04, 1.3, 0, 0]]) g.add(caja(w, h, 0.05, marco, [ancho * 0.18 + x, 1.55 + y, -fondo + 0.03]));
  return sombras(g, false);
}

// Una mesa (1,2 × 0,7 m, 0,75 de alto): g.alto es la altura del tablero. color: el del tablero; por defecto un roble
// claro y apagado, para que no compita con lo que se pone encima (el color vivo es para lo importante). Una mesa
// blanca: 0xf1ede6; una oscura: 0x5a4636.
export function mesa({ ancho = 1.2, fondo = 0.7, alto = 0.75, color = 0xd9c4a3, patas = null } = {}) {
  const g = new THREE.Group();
  const tab = new THREE.MeshStandardMaterial({ color, roughness: 0.65 });
  const pm = new THREE.MeshStandardMaterial({ color: patas ?? new THREE.Color(color).multiplyScalar(0.72), roughness: 0.7 });
  g.add(caja(ancho, 0.04, fondo, tab, [0, alto - 0.02, 0]));
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(caja(0.05, alto - 0.04, 0.05, pm, [x * (ancho / 2 - 0.06), (alto - 0.04) / 2, z * (fondo / 2 - 0.06)]));
  g.alto = alto;
  return sombras(g);
}

// Un fondo de estudio de un color (el suelo sube en curva hasta ser pared, sin esquina: «ciclorama»). Para enseñar
// objetos o una idea sola, sin sitio: el color vivo es el fondo. Con makeStage({ cielo: 'estudio', suelo: fondoColor(...) }).
//   color: el del fondo; ancho, fondo y alto en metros; curva: el radio de la curva suelo-pared.
export function fondoColor({ color = 0x7fb2ff, ancho = 30, fondo = 12, alto = 14, curva = 3 } = {}) {
  const s = new THREE.Shape(); // el perfil (z, y): suelo de z = fondo a 0, curva y pared hasta alto
  const pts = [new THREE.Vector2(fondo, 0), new THREE.Vector2(0, 0)];
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; pts.push(new THREE.Vector2(-Math.sin(a) * curva, curva - Math.cos(a) * curva)); }
  pts.push(new THREE.Vector2(-curva, alto));
  const geo = new THREE.BufferGeometry(), pos = [], idx = [];
  for (const [i, p] of pts.entries()) { pos.push(-ancho / 2, p.y, p.x, ancho / 2, p.y, p.x); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.92, side: THREE.DoubleSide }));
  m.receiveShadow = true; m.position.z = -2;
  return m;
}
