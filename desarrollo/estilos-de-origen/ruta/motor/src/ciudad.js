// La ciudad: calles en cuadrícula, manzanas blancas con aceras, parques, árboles, rayas, pasos de cebra y un río si se
// pide. Toda sale de una semilla: la misma semilla da la misma ciudad en todos los planos (el mismo sitio).
//
//   const c = ciudad({ semilla: 7, nx: 14, nz: 18 });   scene.add(c.grupo);
//   c.nodo(i, j)            el cruce de la calle vertical i con la horizontal j: [x, z]
//   c.manzana(i, j)         la manzana entre las calles i..i+1 y j..j+1: { x, z, tipo, alto }
//   c.portal(i, j, lado)    la puerta de esa manzana que da a la calle del lado 'n' | 's' | 'e' | 'o': { puerta, bordillo }
//   c.camino(paradas, { evita: 'izquierda' })   la ruta por las calles que pasa por esas paradas (cruces [i, j]):
//                           una lista de esquinas [x, z] para trazado() (rutas.js)
//
// El norte es z negativo. Se circula por la derecha.
import * as THREE from 'three';
import { azar } from './anim.js';

export const PALETA = {
  asfalto: 0xd2d8e0, acera: 0xfbfaf7, raya: 0xffffff, parque: 0xc9e6b5, plaza: 0xeee6d6,
  edificios: [0xffffff, 0xffffff, 0xfdfbf7, 0xfbf7f0, 0xf6f8fb, 0xfff6ef, 0xf3f6f1],
  techo: 0xeceff3, arboles: [0x86c96c, 0x74bb5c, 0x9bd27f], tronco: 0x9a7b5c,
  agua: 0x8cc4f0, orilla: 0xdbe4dc,
};

export function ciudad(o = {}) {
  const {
    semilla = 7, nx = 14, nz = 18, celda = 4, calle = 1.3, centro = [0, 0], alto = [0.45, 1.5], torres = 0.06,
    parques = 0.06, especiales = {}, rio = null, rayas = true, pasos = true, arbolesCalle = 0.35, paleta = PALETA,
  } = o;
  const r = azar(semilla);
  const g = new THREE.Group();
  const b = celda - calle;                                   // el lado de una manzana
  const x = (i) => centro[0] + (i - nx / 2) * celda;
  const z = (j) => centro[1] + (j - nz / 2) * celda;
  const W = nx * celda, D = nz * celda;
  const rioZ = rio ? (xx) => z(rio.j ?? Math.floor(nz / 2)) + (rio.amplitud ?? 2) * Math.sin(xx * 0.12 + (rio.fase ?? 0.6)) : null;
  const rioAncho = rio ? rio.ancho ?? 1.8 : 0;

  // el suelo: asfalto que sigue más allá de la ciudad (la niebla se lo come)
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(W + 600, D + 600), new THREE.MeshStandardMaterial({ color: paleta.asfalto, roughness: 1 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(centro[0], 0, centro[1]); suelo.receiveShadow = true; g.add(suelo);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
  const caja = new THREE.BoxGeometry(1, 1, 1); caja.translate(0, 0.5, 0);
  const lista = (geo, mat, items, sombra = true, recibe = true) => {
    if (!items.length) return null;
    const m = new THREE.InstancedMesh(geo, mat, items.length);
    items.forEach((it, k) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), it.ry || 0);
      m4.compose(p3.set(it.x, it.y || 0, it.z), q, s3.set(it.sx, it.sy, it.sz));
      m.setMatrixAt(k, m4);
      if (it.c != null) m.setColorAt(k, col.set(it.c));
    });
    m.castShadow = sombra; m.receiveShadow = recibe; g.add(m); return m;
  };

  // el río (con su orilla) y los puentes de cada calle vertical
  if (rio) {
    const cinta = (hw, y, color) => {
      const pos = [], idx = [], n = 240, x0 = centro[0] - W / 2 - 200, x1 = centro[0] + W / 2 + 200;
      for (let k = 0; k <= n; k++) {
        const xx = x0 + (x1 - x0) * k / n, zz = rioZ(xx), dz = (rioZ(xx + 0.01) - rioZ(xx - 0.01)) / 0.02, l = Math.hypot(1, dz);
        pos.push(xx - hw * dz / l, y, zz + hw / l, xx + hw * dz / l, y, zz - hw / l);
        if (k) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.6, side: THREE.DoubleSide })); m.receiveShadow = true; g.add(m);
    };
    cinta(rioAncho + 0.7, 0.012, paleta.orilla);
    cinta(rioAncho, 0.02, paleta.agua);
    const puentes = [];
    for (let i = 0; i <= nx; i++) puentes.push({ x: x(i), z: rioZ(x(i)), y: 0.0, sx: calle + 0.3, sy: 0.08, sz: rioAncho * 2 + 1.6, c: paleta.acera });
    lista(caja, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), puentes);
  }

  // las manzanas
  const manzanas = new Map(), aceras = [], parquesPad = [], plazas = [], lotes = [], techos = [], cosas = [], copas = [], troncos = [];
  const arbol = (ax, az, rr) => {
    copas.push({ x: ax, y: rr * 0.85 + 0.12, z: az, sx: rr, sy: rr * 0.92, sz: rr, c: paleta.arboles[Math.floor(r() * paleta.arboles.length)] });
    troncos.push({ x: ax, y: 0, z: az, sx: 0.05, sy: 0.2, sz: 0.05, c: paleta.tronco });
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = x(i) + celda / 2, cz = z(j) + celda / 2, key = `${i},${j}`;
    if (rio && Math.abs(cz - rioZ(cx)) < rioAncho + b / 2 + 0.5) { manzanas.set(key, { i, j, x: cx, z: cz, tipo: 'rio', alto: 0 }); continue; }
    const tipo = especiales[key] || (r() < parques ? 'parque' : 'casas');
    const m = { i, j, x: cx, z: cz, tipo, alto: 0 };
    manzanas.set(key, m);
    const pad = { x: cx, y: 0, z: cz, sx: b, sy: 0.07, sz: b };
    if (tipo === 'parque') {
      parquesPad.push(pad);
      const n = 6 + Math.floor(r() * 6);
      for (let k = 0; k < n; k++) arbol(cx + (r() - 0.5) * (b - 0.7), cz + (r() - 0.5) * (b - 0.7), 0.24 + r() * 0.18);
      continue;
    }
    if (tipo === 'plaza') { plazas.push(pad); continue; }
    aceras.push(pad);
    if (tipo === 'vacio') continue;
    // la manzana en 1, 2 o 4 edificios; algunos con algo encima
    const rr = r(), ins = 0.22, s = b - ins * 2, h2 = s / 2 - 0.07;
    let partes;
    if (rr < 0.22) partes = [[0, 0, s, s]];
    else if (rr < 0.55) partes = r() < 0.5 ? [[-s / 4 - 0.04, 0, h2, s], [s / 4 + 0.04, 0, h2, s]] : [[0, -s / 4 - 0.04, s, h2], [0, s / 4 + 0.04, s, h2]];
    else partes = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, c]) => [a * (s / 4 + 0.04), c * (s / 4 + 0.04), h2, h2]);
    for (const [dx, dz, w, d] of partes) {
      const alta = r() < torres, h = alta ? alto[1] * 1.6 + r() * alto[1] : alto[0] + r() * (alto[1] - alto[0]);
      const c = paleta.edificios[Math.floor(r() * paleta.edificios.length)];
      lotes.push({ x: cx + dx, z: cz + dz, sx: w, sy: h, sz: d, c });
      techos.push({ x: cx + dx, y: h, z: cz + dz, sx: w - 0.1, sy: 0.035, sz: d - 0.1, c: paleta.techo });
      if (r() < 0.45) cosas.push({ x: cx + dx + (r() - 0.5) * w * 0.4, y: h, z: cz + dz + (r() - 0.5) * d * 0.4, sx: 0.18 + r() * 0.2, sy: 0.08 + r() * 0.08, sz: 0.18 + r() * 0.2, c: 0xf2f1ee });
      m.alto = Math.max(m.alto, h);
    }
    // árboles en la acera, a un lado o a dos
    if (r() < arbolesCalle) {
      const lado = Math.floor(r() * 4);
      for (let k = -1; k <= 1; k++) {
        const e = k * (b / 3), o2 = b / 2 - 0.13;
        const [ax, az] = [[cx + e, cz - o2], [cx + e, cz + o2], [cx - o2, cz + e], [cx + o2, cz + e]][lado];
        arbol(ax, az, 0.17 + r() * 0.06);
      }
    }
  }
  for (const [key, tipo] of Object.entries(especiales)) if (!manzanas.has(key)) manzanas.set(key, { tipo });
  const blanco = (c, rough = 1) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
  lista(caja, blanco(paleta.acera), aceras, false);
  lista(caja, blanco(paleta.parque), parquesPad, false);
  lista(caja, blanco(paleta.plaza), plazas, false);
  const edificios = lista(caja, blanco(0xffffff, 0.9), lotes);
  lista(caja, blanco(0xffffff), techos, false);
  lista(caja, blanco(0xffffff), cosas);
  lista(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), copas);
  lista(caja, blanco(0xffffff), troncos, false);

  // las rayas del centro de cada calle y los pasos de cebra de cada cruce
  const marcas = [];
  if (rayas) {
    for (let i = 0; i <= nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < 4; k++) {
      const zz = z(j) + calle / 2 + 0.45 + k * (b - 0.6) / 4 + 0.1;
      if (rio && Math.abs(zz - rioZ(x(i))) < rioAncho + 0.5) continue;
      marcas.push({ x: x(i), y: 0.004, z: zz, sx: 0.05, sy: 0.004, sz: 0.36 });
    }
    for (let j = 0; j <= nz; j++) for (let i = 0; i < nx; i++) for (let k = 0; k < 4; k++)
      marcas.push({ x: x(i) + calle / 2 + 0.45 + k * (b - 0.6) / 4 + 0.1, y: 0.004, z: z(j), sx: 0.36, sy: 0.004, sz: 0.05 });
  }
  if (pasos) {
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      const cx = x(i), cz = z(j), o2 = calle / 2 + 0.2;
      for (let k = -2; k <= 2; k++) {
        const e = k * 0.2;
        marcas.push({ x: cx + e, y: 0.004, z: cz - o2, sx: 0.1, sy: 0.004, sz: 0.3 }, { x: cx + e, y: 0.004, z: cz + o2, sx: 0.1, sy: 0.004, sz: 0.3 },
          { x: cx - o2, y: 0.004, z: cz + e, sx: 0.3, sy: 0.004, sz: 0.1 }, { x: cx + o2, y: 0.004, z: cz + e, sx: 0.3, sy: 0.004, sz: 0.1 });
      }
    }
  }
  const mRaya = new THREE.MeshStandardMaterial({ color: paleta.raya, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  lista(caja, mRaya, marcas, false);

  // ---- lo que se le pregunta a la ciudad ----
  const nodo = (i, j) => [x(i), z(j)];
  const manzana = (i, j) => manzanas.get(`${i},${j}`) || { i, j, x: x(i) + celda / 2, z: z(j) + celda / 2, tipo: 'fuera', alto: 0 };
  // la puerta de una manzana que da a un lado; el bordillo es donde para el vehículo (en su carril, por la derecha)
  const portal = (i, j, lado = 's', desliza = 0) => {
    const m = manzana(i, j), o2 = b / 2, carril = calle / 4;
    const L = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] }[lado];
    const along = [L[1], L[0]];
    const puerta = [m.x + L[0] * o2 + along[0] * desliza, m.z + L[1] * o2 + along[1] * desliza];
    const bordillo = [m.x + L[0] * (o2 + carril), m.z + L[1] * (o2 + carril)];
    bordillo[0] += along[0] * desliza; bordillo[1] += along[1] * desliza;
    return { puerta, bordillo, lado, manzana: m };
  };

  // la ruta por las calles: Dijkstra por los cruces, con el rumbo, para poder castigar los giros.
  //   evita: 'izquierda' (cada giro a la izquierda cuesta como 'castigo' calles de más) o 'derecha'
  //   paradas: cruces [i, j]; devuelve las esquinas [x, z] y los giros { nodo, tipo }
  function camino(paradas, { evita = null, castigo = 6, giroCuesta = 0.15, cerradas = [] } = {}) {
    const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];           // N, E, S, O (en i, j)
    const cerrado = new Set(cerradas.map(([a, c, d, e]) => `${a},${c}>${d},${e}`));
    const dentro = (i, j) => i >= 0 && i <= nx && j >= 0 && j <= nz;
    const tramo = (A, B, h0) => {
      const K = (i, j, h) => `${i},${j},${h}`;
      const dist = new Map(), prev = new Map(), cola = [];
      const hs = h0 == null ? [0, 1, 2, 3] : [h0];
      for (const h of hs) { dist.set(K(A[0], A[1], h), 0); cola.push([0, A[0], A[1], h]); }
      let fin = null;
      while (cola.length) {
        cola.sort((p, q2) => p[0] - q2[0]);
        const [dd, i, j, h] = cola.shift();
        if (dd > (dist.get(K(i, j, h)) ?? Infinity)) continue;
        if (i === B[0] && j === B[1]) { fin = K(i, j, h); break; }
        for (let nh = 0; nh < 4; nh++) {
          if ((nh + 2) % 4 === h && !(i === A[0] && j === A[1] && h0 == null)) continue; // sin media vuelta
          const ni = i + DIRS[nh][0], nj = j + DIRS[nh][1];
          if (!dentro(ni, nj) || cerrado.has(`${i},${j}>${ni},${nj}`) || cerrado.has(`${ni},${nj}>${i},${j}`)) continue;
          let c = 1;
          const giro = nh === h ? 0 : (nh === (h + 1) % 4 ? 'derecha' : nh === (h + 3) % 4 ? 'izquierda' : 'vuelta');
          if (giro && !(i === A[0] && j === A[1] && h0 == null)) c += giro === evita ? castigo : giro === 'vuelta' ? 40 : giroCuesta;
          const k = K(ni, nj, nh), nd = dd + c;
          if (nd < (dist.get(k) ?? Infinity)) { dist.set(k, nd); prev.set(k, K(i, j, h)); cola.push([nd, ni, nj, nh]); }
        }
      }
      if (!fin) throw new Error(`No hay camino de ${A} a ${B}`);
      const nodos = []; let k = fin;
      while (k) { const [i, j, h] = k.split(',').map(Number); nodos.unshift([i, j, h]); k = prev.get(k); }
      return nodos;
    };
    let nodos = [], h = null;
    for (let p = 0; p < paradas.length - 1; p++) {
      const t = tramo(paradas[p], paradas[p + 1], h);
      nodos = nodos.concat(p ? t.slice(1) : t);
      h = t[t.length - 1][2];
    }
    // esquinas: el primero, cada cambio de rumbo y el último
    const esquinas = [nodo(nodos[0][0], nodos[0][1])], giros = [];
    for (let k2 = 1; k2 < nodos.length - 1; k2++) {
      const a = nodos[k2][2], c = nodos[k2 + 1][2];
      if (a !== c) {
        esquinas.push(nodo(nodos[k2][0], nodos[k2][1]));
        giros.push({ nodo: [nodos[k2][0], nodos[k2][1]], tipo: c === (a + 1) % 4 ? 'derecha' : c === (a + 3) % 4 ? 'izquierda' : 'vuelta' });
      }
    }
    esquinas.push(nodo(nodos[nodos.length - 1][0], nodos[nodos.length - 1][1]));
    esquinas.giros = giros; esquinas.calles = nodos.length - 1;
    return esquinas;
  }

  return { grupo: g, edificios, nodo, manzana, portal, camino, x, z, celda, calle, b, nx, nz, W, D, centro, rioZ };
}
