// El bloque de mundo: el corazón del look. Un trozo de suelo de verdad, cortado como una tarta, que flota en el aire.
// La cara de delante (el corte) está en z = 0 y mira a +z; el bloque va hacia atrás hasta z = -fondo; la superficie está
// en y = 0 (o en relieve(x, z) si es un monte) y el bloque baja hasta y = -alto. Las cuatro caras del corte enseñan sus
// capas (CAPAS en materiales.js), medidas desde la superficie de encima.
//
//   const B = diorama({ ancho: 12, fondo: 8, alto: 3, capas: CAPAS.suelo, superficie: 'cesped' });
//   scene.add(B.grupo);  B.centro → [0, -alto/2, -fondo/2]
//
// Con hueco (un agujero abierto hacia el corte: se ve por dentro), B.set(k) lo cava de 0 a 1 y B.fondoHueco(z) da su
// fondo. El hueco va en un bloque plano (sin relieve). Cada bloque lleva su propia humedad (B.humedo: radio, cantidad,
// nivel de arriba, libre) y su propio hueco: puede haber varios bloques con hueco en la misma escena.
//
// Un sitio cerrado bajo el suelo (un sótano, un garaje, un aljibe, la sala de máquinas de debajo de una casa):
//   hueco: { x0, x1, z0, hondo, paredes: 'hormigon', losa: 0.3 }
// paredes de hormigón (o 'ladrillo', 'azulejo', 'tierra' o un material) en vez de tierra, y una losa de 0,3 m que lo
// tapa por arriba (se ve su canto en el corte). Para que no quede negro: luzInterior() de luz.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearMateriales, tierra, uvMundo, CAPAS, U } from './materiales.js';
import { rejilla, sinIndice } from './formas.js';
import { briznas, piedrasCorte } from './naturaleza.js';
import * as T from './texturas.js';
import { clamp, lerp, smooth } from './anim.js';

// lo que puede ir encima: el nombre de un material del kit (o un material tuyo)
const SUPERFICIES = { cesped: 'cesped', tierra: 'tierraSuelta', arena: 'arena', asfalto: 'asfalto', baldosas: 'baldosas', acera: 'acera',
  tarima: 'tarima', hormigon: 'hormigon', nieve: 'nieve', azulejo: 'azulejo' };
const ESCALAS = { asfalto: 2, baldosas: 1.2, acera: 1.2, tarima: 1.2, hormigon: 2, nieve: 2, azulejo: 0.6 };

// diorama({ ancho, fondo, alto, capas, superficie, relieve, hueco, hierba, piedras, roca })
//   capas: un perfil de CAPAS (suelo, calle, forjado, playa, monte) o una lista propia
//   superficie: 'cesped' | 'tierra' | 'arena' | 'asfalto' | 'baldosas' | 'acera' | 'tarima' | 'hormigon' | 'nieve' |
//               'azulejo' | 'ladera' (coloreada por altura con las capas de techo > 0: prado, roca, nieve) | un material
//   relieve(x, z): la altura de la superficie (un monte, una duna); sin él, plana en y = 0
//   hueco: { x0, x1, z0, hondo, hondoAtras, paredes, losa } un agujero de x0 a x1, del corte (z = 0) hasta z0
//          (negativo), de «hondo» metros junto al corte a «hondoAtras» al fondo; paredes: 'tierra' (lo normal) |
//          'hormigon' | 'ladrillo' | 'azulejo' | un material; losa: el grosor de una losa que lo tapa (un sótano)
//   hierba: briznas por m² encima (si es césped; 0: solo la textura); piedras: las que asoman en el corte
//   roca: el color de la roca que asoma en lo empinado de una ladera
export function diorama({ ancho = 12, fondo = 8, alto = 3, capas = CAPAS.suelo, superficie = 'cesped', relieve = null, hueco = null,
  hierba = 700, piedras = true, roca = '#77716b', seed = 1 } = {}) {
  const M = crearMateriales();
  const grupo = new THREE.Group();
  const X0 = -ancho / 2, X1 = ancho / 2, Z0 = -fondo, Y0 = -alto;
  const sup = relieve || (() => 0);
  const fino = alto < 1.2;
  // los uniforms de ESTE bloque (su hueco y su humedad)
  const propios = { uHueco: { value: new THREE.Vector4(-4, 4, -1.2, -1.8) }, uFondoZ: { value: -4 }, uHumedo: { value: new THREE.Vector4(0, 0, -0.2, 0) } };
  const matCorte = tierra({ capas, ondula: fino ? 0.04 : 1, humedad: !!hueco, propios });
  const PAREDES = { hormigon: 'hormigon', ladrillo: 'ladrillo', azulejo: 'azulejo', baldosas: 'baldosas' };
  const conParedes = hueco && hueco.paredes && hueco.paredes !== 'tierra';
  const matParedes = conParedes ? (hueco.paredes.isMaterial ? hueco.paredes : M[PAREDES[hueco.paredes] || 'hormigon']) : null;
  const ladera = superficie === 'ladera';
  const matSup = superficie && superficie.isMaterial ? superficie
    : ladera ? tierra({ capas, pendiente: roca, humedad: false })
    : M[SUPERFICIES[superficie] || 'cesped'];
  const escSup = ESCALAS[superficie] || 1;

  const corte = new THREE.Mesh(new THREE.BufferGeometry(), matCorte);
  corte.castShadow = corte.receiveShadow = true;
  const encima = new THREE.Mesh(new THREE.BufferGeometry(), matSup);
  encima.receiveShadow = true; encima.castShadow = !!relieve;
  grupo.add(corte, encima);
  const paredesHueco = new THREE.Mesh(new THREE.BufferGeometry(), matParedes || matCorte);
  paredesHueco.castShadow = paredesHueco.receiveShadow = true;
  if (conParedes) grupo.add(paredesHueco);

  const NX = Math.ceil(ancho * (relieve ? 5 : 1.5)), NZ = Math.ceil(fondo * (relieve ? 5 : 1.5)), NY = relieve ? 10 : 3;
  const supA = (p) => sup(p[0], p[2]);
  // las caras que no cambian: atrás, los lados y abajo (con la superficie de encima como referencia de sus capas)
  const caras = [
    rejilla(NZ, NY, (u, v) => { const z = lerp(Z0, 0, u); return [X0, lerp(Y0, sup(X0, z), v), z]; }, [-1, 0, 0], supA),
    rejilla(NZ, NY, (u, v) => { const z = lerp(Z0, 0, u); return [X1, lerp(Y0, sup(X1, z), v), z]; }, [1, 0, 0], supA),
    rejilla(NX, NY, (u, v) => { const x = lerp(X0, X1, u); return [x, lerp(Y0, sup(x, Z0), v), Z0]; }, [0, 0, -1], supA),
    rejilla(2, 2, (u, v) => [lerp(X0, X1, u), Y0, lerp(Z0, 0, v)], [0, -1, 0], () => 0),
  ].map((g) => { const x = sinIndice(g); x.deleteAttribute('uv'); return x; });

  // la superficie de encima (con el hueco abierto si lo hay), una vez
  if (relieve) {
    encima.geometry = rejilla(NX, NZ, (u, v) => { const x = lerp(X0, X1, u), z = lerp(Z0, 0, v); return [x, sup(x, z), z]; }, [0, 1, 0]);
    uvMundo(encima.geometry, escSup);
  } else {
    const s = new THREE.Shape();
    if (hueco) { s.moveTo(X0, 0); s.lineTo(hueco.x0, 0); s.lineTo(hueco.x0, -hueco.z0); s.lineTo(hueco.x1, -hueco.z0); s.lineTo(hueco.x1, 0); s.lineTo(X1, 0); }
    else { s.moveTo(X0, 0); s.lineTo(X1, 0); }
    s.lineTo(X1, fondo); s.lineTo(X0, fondo); s.lineTo(X0, 0);
    const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
    encima.geometry = uvMundo(g, escSup);
  }

  // la cara del corte y el hueco, para una profundidad k (0 = sin cavar, 1 = entero)
  let ultimo = null, fondoF = () => 0;
  const ruido = T.fbm(5 + seed, 4, 3);
  function set(k = 1) {
    if (!hueco) {
      if (ultimo !== null) return;
      ultimo = 1;
      const frente = rejilla(NX, NY, (u, v) => { const x = lerp(X0, X1, u); return [x, lerp(Y0, sup(x, 0), v), 0]; }, [0, 0, 1], supA);
      corte.geometry = mergeGeometries([frente, ...caras].map((g) => { const x = sinIndice(g); if (x.attributes.uv) x.deleteAttribute('uv'); return x; }));
      return;
    }
    k = Math.max(0.02, Math.min(1, k));
    const kk = Math.round(k * 2000);
    if (kk === ultimo) return;
    ultimo = kk;
    const H = hueco, fD = -H.hondo * k, fA = -(H.hondoAtras ?? H.hondo) * k;
    const fondo = (z) => lerp(fD, fA, clamp(z / H.z0));
    fondoF = fondo;
    const bulto = (x, z, a) => (ruido(x / 16 + 0.5, z / 16 + 0.5) - 0.5) * a;
    const s = new THREE.Shape();
    s.moveTo(X0, Y0); s.lineTo(X1, Y0); s.lineTo(X1, 0); s.lineTo(H.x1, 0); s.lineTo(H.x1, fD); s.lineTo(H.x0, fD); s.lineTo(H.x0, 0); s.lineTo(X0, 0); s.lineTo(X0, Y0);
    const frente = new THREE.ShapeGeometry(s);
    const nx = 28, nz = 40, ny = 10, suave = (u) => Math.sin(Math.PI * clamp(u));
    const suelo = rejilla(nx, nz, (u, v) => { const x = lerp(H.x0, H.x1, u), z = lerp(0, H.z0, v); return [x, fondo(z) + bulto(x * 3, z * 3, 0.14) * suave(u) * smooth(v * 6), z]; }, [0, 1, 0]);
    const atras = rejilla(nx, ny, (u, v) => { const x = lerp(H.x0, H.x1, u), y = lerp(fondo(H.z0), 0, v); return [x, y, H.z0 + bulto(x * 4, y * 4 + 9, 0.12) * suave(u) * suave(v)]; }, [0, 0, 1]);
    const izq = rejilla(nz, ny, (u, v) => { const z = lerp(0, H.z0, u), y = lerp(fondo(z), 0, v); return [H.x0 + bulto(z * 4 + 3, y * 4, 0.12) * suave(u) * suave(v), y, z]; }, [1, 0, 0]);
    const der = rejilla(nz, ny, (u, v) => { const z = lerp(0, H.z0, u), y = lerp(fondo(z), 0, v); return [H.x1 + bulto(z * 4 + 7, y * 4, 0.12) * suave(u) * suave(v), y, z]; }, [-1, 0, 0]);
    const conSup = (g) => { const x = sinIndice(g); if (x.attributes.uv) x.deleteAttribute('uv'); x.setAttribute('aSup', new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count), 1)); return x; };
    const old = corte.geometry;
    if (conParedes) {
      // las paredes del hueco, con su material (lisas: sin los bultos de la tierra cavada)
      const lisas = [
        rejilla(2, 2, (u, v) => [lerp(H.x0, H.x1, u), fondo(lerp(0, H.z0, v)), lerp(0, H.z0, v)], [0, 1, 0]),
        rejilla(2, 2, (u, v) => [lerp(H.x0, H.x1, u), lerp(fondo(H.z0), 0, v), H.z0], [0, 0, 1]),
        rejilla(2, 2, (u, v) => [H.x0, lerp(fondo(lerp(0, H.z0, u)), 0, v), lerp(0, H.z0, u)], [1, 0, 0]),
        rejilla(2, 2, (u, v) => [H.x1, lerp(fondo(lerp(0, H.z0, u)), 0, v), lerp(0, H.z0, u)], [-1, 0, 0]),
      ].map((g) => uvMundo(sinIndice(g), 1.5));
      const og = paredesHueco.geometry; paredesHueco.geometry = mergeGeometries(lisas); og.dispose();
      corte.geometry = mergeGeometries([conSup(frente), ...caras]);
    } else corte.geometry = mergeGeometries([...[frente, suelo, atras, izq, der].map(conSup), ...caras]);
    old.dispose();
  }
  if (hueco) {
    propios.uHueco.value.set(hueco.x0, hueco.x1, -hueco.hondo, -(hueco.hondoAtras ?? hueco.hondo));
    propios.uFondoZ.value = hueco.z0;
  }
  set(1);
  // la losa que tapa un hueco por arriba (un sótano): hormigón con la superficie del bloque encima
  if (hueco && hueco.losa) {
    const g = hueco.losa, w = hueco.x1 - hueco.x0, d = -hueco.z0;
    const losa = new THREE.Mesh(uvMundo(new THREE.BoxGeometry(w, g, d), 1.5), [M.hormigon, M.hormigon, matSup, M.hormigon, M.hormigon, M.hormigon]);
    losa.position.set((hueco.x0 + hueco.x1) / 2, -g / 2, hueco.z0 / 2); losa.castShadow = losa.receiveShadow = true;
    grupo.add(losa);
  }

  // la hierba: un campo encima y un fleco que cae por los cuatro bordes del corte (y por los del hueco)
  const dentro = (x, z) => hueco && x > hueco.x0 - 0.012 && x < hueco.x1 + 0.012 && z > hueco.z0 - 0.012;
  if (superficie === 'cesped' && hierba !== false) {
    const zonas = [];
    if (hierba > 0) zonas.push({ x0: X0, x1: X1, z0: Z0, z1: 0, densidad: hierba, altura: relieve ? sup : undefined });
    const fleco = { densidad: 2600, alto: 0.09, cae: 0.85, inclina: 0.4, altura: relieve ? sup : undefined };
    zonas.push({ ...fleco, x0: X0, x1: X1, z0: -0.02, z1: 0.035 }, { ...fleco, x0: X0, x1: X1, z0: Z0 - 0.035, z1: Z0 + 0.02 },
      { ...fleco, x0: X0 - 0.035, x1: X0 + 0.02, z0: Z0, z1: 0 }, { ...fleco, x0: X1 - 0.02, x1: X1 + 0.035, z0: Z0, z1: 0 });
    if (hueco) for (const xb of [hueco.x0, hueco.x1]) zonas.push({ x0: xb - 0.035, x1: xb + 0.035, z0: hueco.z0, z1: 0, densidad: 2600, alto: 0.09, inclina: 0.3, libre: () => false });
    grupo.add(briznas({ zonas, evita: dentro, seed: 3 + seed }));
  }
  // las piedras que asoman en el corte, en la capa de piedras o grava si la hay
  if (piedras && !fino) {
    const capa = capas.find((c) => /piedra|grava/.test(c.nombre)), i = capa ? capas.indexOf(capa) : -1;
    const banda = capa ? [capa.techo, capas[i + 1] ? capas[i + 1].techo : capa.techo - 1.4] : [-99, -99];
    const op = { banda, hasta: Y0 + 0.15, max: Math.round(ancho * alto * 4), seed: 9 + seed };
    grupo.add(piedrasCorte({ ...op, x0: X0 + 0.15, x1: X1 - 0.15, evita: (x, y) => hueco && x > hueco.x0 - 0.2 && x < hueco.x1 + 0.2 && y > -hueco.hondo - 0.15 }));
    const lado = piedrasCorte({ ...op, x0: 0.15, x1: fondo - 0.15, max: Math.round(fondo * alto * 4), seed: 19 + seed });
    lado.rotation.y = Math.PI / 2; lado.position.x = X1; grupo.add(lado);
  }
  return {
    grupo, set, fondoHueco: (z) => fondoF(z), sup, ancho, fondo, alto, humedo: propios.uHumedo.value,
    X0, X1, Z0, centro: [0, -alto / 2, -fondo / 2], encima, corte,
  };
}
