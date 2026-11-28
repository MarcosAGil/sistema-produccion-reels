// Cifras hechas objeto: lo que un número es en el estudio. Columnas que crecen (comparar cantidades), una rejilla de
// cubos (una parte de un todo: 37 de cada 100) y un anillo que se llena (un porcentaje, un tiempo, un progreso).
// Son piezas del mismo estudio que un producto: material satinado o metal, sombra y contraluz. La cifra exacta va
// encima con cifra() o etiqueta() (etiquetas.js); la pieza solo da el tamaño.
//
//   const c = columnas([0.4, 0.75, 1], { resalta: 2 }); scene.add(c.grupo); c.pon(u); c.cima(2) -> Vector3
//   const r = rejilla(10, 10, { cuantos: 37 }); r.pon(u)
//   const a = anillo({ radio: 1.4 }); a.pon(0.62 * u)
import * as THREE from 'three';
import { clamp, easeOut, range, backOut } from './anim.js';
import { mat } from './materiales.js';
import { placa } from './formas.js';

const GRIS = 0x8e959f;

// columnas: valores de 0 a 1 (de alto); alto: lo que mide la de 1. resalta: el índice que va en el color de acento.
// material(i, color) para cambiarlo (por defecto, plástico satinado). Crecen escalonadas con u.
export function columnas(valores, { alto = 3, ancho = 0.7, hueco = 0.4, resalta = -1, color = GRIS, acento = 0xf08a5d, material = null, escalon = 0.12 } = {}) {
  const grupo = new THREE.Group(), n = valores.length, paso = ancho + hueco, cols = [];
  valores.forEach((v, i) => {
    const c = i === resalta ? acento : color;
    const m = material ? material(i, c) : mat.mate(c, 0.5);
    const p = placa({ w: ancho, l: ancho, r: ancho * 0.12 }, 1, m, { bisel: Math.min(0.06, ancho * 0.08) });
    p.castShadow = p.receiveShadow = true;
    const g = new THREE.Group(); g.add(p); g.position.x = (i - (n - 1) / 2) * paso; grupo.add(g);
    cols.push({ g, p, v });
  });
  const pon = (u) => cols.forEach(({ p, v }, i) => {
    const k = backOut(range(u, i * escalon, i * escalon + 0.6), 0.6);
    p.scale.y = Math.max(0.002, v * alto * k); p.visible = k > 0.001;
  });
  pon(1);
  // lo alto de una columna (con lo que ha crecido) en el mundo: para su cifra o su etiqueta
  const cima = (i) => { grupo.updateMatrixWorld(true); const c = cols[i]; return c.g.localToWorld(new THREE.Vector3(0, c.p.scale.y, 0)); };
  return { grupo, pon, cima, ancho: n * paso - hueco };
}

// rejilla: filas × cols cubos redondeados; cuantos (los primeros, de abajo arriba y de izquierda a derecha) van del
// color de acento. pon(u): aparecen todos y luego se encienden los de acento, uno detrás de otro.
export function rejilla(cols = 10, filas = 10, { lado = 0.26, hueco = 0.06, cuantos = 0, color = 0x3a3f48, acento = 0xf08a5d, vertical = true } = {}) {
  const grupo = new THREE.Group(), N = cols * filas, paso = lado + hueco;
  const geo = new THREE.BoxGeometry(lado, lado, lado * 0.5);
  const base = new THREE.InstancedMesh(geo, mat.mate(color, 0.4), N), luz = new THREE.InstancedMesh(geo, mat.mate(acento, 0.6), N);
  base.castShadow = luz.castShadow = true; grupo.add(base, luz);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const sitio = (i) => { const c = i % cols, f = Math.floor(i / cols); return vertical ? [(c - (cols - 1) / 2) * paso, f * paso + lado / 2, 0] : [(c - (cols - 1) / 2) * paso, lado * 0.25, ((filas - 1) / 2 - f) * paso]; };
  if (!vertical) q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const pon = (u, k = cuantos) => {
    for (let i = 0; i < N; i++) {
      const a = backOut(range(u, (i / N) * 0.4, (i / N) * 0.4 + 0.2), 1.5);
      const on = i < k ? easeOut(range(u, 0.5 + (i / Math.max(1, k)) * 0.4, 0.55 + (i / Math.max(1, k)) * 0.4)) : 0;
      p.set(...sitio(i));
      s.setScalar(Math.max(0.0001, a * (1 - on))); m4.compose(p, q, s); base.setMatrixAt(i, m4);
      s.setScalar(Math.max(0.0001, a * on)); m4.compose(p, q, s); luz.setMatrixAt(i, m4);
    }
    base.instanceMatrix.needsUpdate = luz.instanceMatrix.needsUpdate = true;
  };
  pon(1);
  return { grupo, pon, ancho: cols * paso, alto: filas * paso };
}

// anillo: un aro de pie que se llena desde arriba en el sentido de las agujas (fraccion de 0 a 1). El aro de fondo
// queda oscuro; el lleno es metal del color de acento y brilla un poco.
export function anillo({ radio = 1.4, grosor = 0.16, color = 0xf08a5d, fondo = 0x2a2e35 } = {}) {
  const grupo = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.TorusGeometry(radio, grosor * 0.8, 24, 128), mat.mate(fondo, 0.3)); grupo.add(aro);
  const m = new THREE.MeshPhysicalMaterial({ color, metalness: 0.5, roughness: 0.3, clearcoat: 1, emissive: color, emissiveIntensity: 0.25 });
  const lleno = new THREE.Mesh(new THREE.TorusGeometry(radio, grosor, 24, 128, 0.001), m); grupo.add(lleno);
  const tapas = [0, 1].map(() => { const b = new THREE.Mesh(new THREE.SphereGeometry(grosor, 20, 14), m); grupo.add(b); return b; });
  grupo.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  let ultima = -1;
  const pon = (f) => {
    f = clamp(f); if (Math.abs(f - ultima) < 1e-4) return; ultima = f;
    const arco = Math.max(0.001, f * Math.PI * 2);
    lleno.geometry.dispose(); lleno.geometry = new THREE.TorusGeometry(radio, grosor, 24, Math.max(8, Math.round(128 * f)), arco);
    // empieza arriba y va en el sentido de las agujas
    lleno.rotation.z = Math.PI / 2 - arco; lleno.rotation.y = 0;
    tapas[0].position.set(0, radio, 0); tapas[1].position.set(Math.sin(arco) * radio, Math.cos(arco) * radio, 0);
    lleno.visible = tapas[0].visible = tapas[1].visible = f > 0.002;
  };
  pon(0);
  return { grupo, pon, radio };
}
