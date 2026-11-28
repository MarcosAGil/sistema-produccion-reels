// Los caminos: lo que va de un sitio a otro y se dibuja mientras la voz lo cuenta. Un trazado por el suelo (con las
// esquinas redondeadas), la cinta que lo pinta, la cabeza que lo va dibujando, la flecha 3D que salta en arco de una
// cosa a otra (un paso que lleva al siguiente, una causa y su efecto) y el flujo de piezas que viajan por un camino (lo
// que entra en una máquina, la gente que cruza, el dinero que va de una cuenta a otra). Todo se mide en distancia o en
// una fracción de 0 a 1: el plano dice cuánto va dibujado en cada segundo.
//
//   const tr = trazado([[-2, 1], [0, 1], [0, -2]]);           esquinas [x, z] sobre el suelo
//   const ci = cinta(tr, { color: COLOR.acento }); scene.add(ci);   ci.tramo(0, d)   (de 0 a d dibujada)
//   tr.en(d) -> { x, z, ang, dx, dz }   tr.largo   tr.giros -> [{ d, tipo: 'izquierda' | 'derecha' }]
//   const f = flecha3d([-1, 0.5, 0], [1, 0.5, 0], { alto: 0.8 }); scene.add(f);   f.crecer(u)  (u de 0 a 1)
//   const fl = flujo(tr, { n: 6, forma: 'caja' }); scene.add(fl);  fl.update(t)
import * as THREE from 'three';

// esquinas [[x, z], ...] -> una línea pareja, con las esquinas redondeadas y, si se pide, corrida a la derecha (lado)
export function trazado(esquinas, { lado = 0, radio = 0.7, paso = 0.04, curva = false } = {}) {
  let P = esquinas.map((p) => [p[0], p[1]]);
  // los giros, antes de redondear: el signo del giro en cada esquina
  const giros0 = [];
  for (let k = 1; k < P.length - 1; k++) {
    const a = [P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]], c = [P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]];
    const cr = a[0] * c[1] - a[1] * c[0];
    if (Math.abs(cr) > 1e-6) giros0.push({ k, tipo: cr > 0 ? 'derecha' : 'izquierda' });
  }
  if (lado) {
    // cada tramo, corrido a su derecha; en las esquinas, el inglete
    const dir = (a, c) => { const dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
    const der = (d) => [-d[1], d[0]];
    const Q = [];
    for (let k = 0; k < P.length; k++) {
      const d1 = k > 0 ? der(dir(P[k - 1], P[k])) : null, d2 = k < P.length - 1 ? der(dir(P[k], P[k + 1])) : null;
      if (!d1) Q.push([P[k][0] + d2[0] * lado, P[k][1] + d2[1] * lado]);
      else if (!d2) Q.push([P[k][0] + d1[0] * lado, P[k][1] + d1[1] * lado]);
      else { const m = 1 + d1[0] * d2[0] + d1[1] * d2[1]; Q.push([P[k][0] + (d1[0] + d2[0]) * lado / m, P[k][1] + (d1[1] + d2[1]) * lado / m]); }
    }
    P = Q;
  }
  // redondear las esquinas (curva: true la convierte entera en una curva suave, para carreteras y vuelos)
  let fina = [P[0]];
  const marcas = [];
  if (curva) {
    fina = [];
    for (let k = 0; k < P.length - 1; k++) {
      const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)];
      for (let s = 0; s < 24; s++) {
        const u = s / 24, f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
        fina.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    fina.push(P[P.length - 1]);
  } else {
    for (let k = 1; k < P.length - 1; k++) {
      const A = P[k - 1], B = P[k], C = P[k + 1];
      const lab = Math.hypot(A[0] - B[0], A[1] - B[1]), lbc = Math.hypot(C[0] - B[0], C[1] - B[1]);
      const rr = Math.min(radio, lab / 2, lbc / 2);
      const c1 = [B[0] + (A[0] - B[0]) / lab * rr, B[1] + (A[1] - B[1]) / lab * rr], c2 = [B[0] + (C[0] - B[0]) / lbc * rr, B[1] + (C[1] - B[1]) / lbc * rr];
      fina.push(c1);
      for (let s = 1; s < 12; s++) {
        const u = s / 12, a = [c1[0] + (B[0] - c1[0]) * u, c1[1] + (B[1] - c1[1]) * u], c = [B[0] + (c2[0] - B[0]) * u, B[1] + (c2[1] - B[1]) * u];
        fina.push([a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u]);
      }
      fina.push(c2);
      marcas.push({ k, en: fina.length - 7 });
    }
    fina.push(P[P.length - 1]);
  }
  // muestras a paso fijo, con su distancia acumulada
  const pts = [fina[0]], dd = [0];
  let resto = 0;
  for (let k = 1; k < fina.length; k++) {
    const a = fina[k - 1], c = fina[k], seg = Math.hypot(c[0] - a[0], c[1] - a[1]);
    let s = paso - resto;
    while (s <= seg) { pts.push([a[0] + (c[0] - a[0]) * s / seg, a[1] + (c[1] - a[1]) * s / seg]); dd.push(dd[dd.length - 1] + paso); s += paso; }
    resto = seg - (s - paso);
  }
  const ultimo = fina[fina.length - 1], lp = pts[pts.length - 1];
  const extra = Math.hypot(ultimo[0] - lp[0], ultimo[1] - lp[1]);
  if (extra > 1e-4) { pts.push(ultimo); dd.push(dd[dd.length - 1] + extra); }
  const largo = dd[dd.length - 1];
  const en = (d) => {
    d = Math.max(0, Math.min(largo, d));
    let lo = 0, hi = dd.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (dd[m] <= d) lo = m; else hi = m; }
    const u = (d - dd[lo]) / ((dd[hi] - dd[lo]) || 1), a = pts[lo], c = pts[hi];
    // el rumbo, mirando un poco alrededor (sin saltos en las esquinas)
    const A = pts[Math.max(0, lo - 2)], C = pts[Math.min(pts.length - 1, hi + 2)];
    let dx = C[0] - A[0], dz = C[1] - A[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    return { x: a[0] + (c[0] - a[0]) * u, z: a[1] + (c[1] - a[1]) * u, dx, dz, ang: Math.atan2(-dz, dx) };
  };
  // la distancia de cada giro (el centro de su curva)
  const giros = giros0.map((gq) => {
    const m = marcas.find((mm) => mm.k === gq.k);
    const d = m ? dd[Math.min(dd.length - 1, Math.round(cuentaEnIdx(m.en)))] : 0;
    return { d: m ? d : distanciaA(P[gq.k]), tipo: gq.tipo };
  });
  function cuentaEnIdx(fi) { // índice de muestra más cercano a fina[fi]
    const f = fina[fi]; let best = 0, bd = Infinity;
    for (let k = 0; k < pts.length; k += 1) { const e = (pts[k][0] - f[0]) ** 2 + (pts[k][1] - f[1]) ** 2; if (e < bd) { bd = e; best = k; } }
    return best;
  }
  function distanciaA(p) { let best = 0, bd = Infinity; for (let k = 0; k < pts.length; k++) { const e = (pts[k][0] - p[0]) ** 2 + (pts[k][1] - p[1]) ** 2; if (e < bd) { bd = e; best = k; } } return dd[best]; }
  return { pts, dd, largo, en, giros, cerca: distanciaA, esquinas: P };
}

// la cinta del camino sobre el suelo (y: su altura; sobre una peana, la altura de la peana más 0,01), con su borde blanco; tramo(a, b) dibuja de la distancia a a la b
export function cinta(tr, { color = 0x2f7cf6, ancho = 0.34, borde = 0.09, y = 0.012, discontinua = 0, opacidad = 1, orden = 3 } = {}) {
  const g = new THREE.Group();
  const capa = (hw, yy, c, ord) => {
    const pos = [], idx = [], N = tr.pts.length;
    for (let i = 0; i < N; i++) {
      const a = tr.pts[Math.max(0, i - 1)], b = tr.pts[Math.min(N - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      pos.push(tr.pts[i][0] - tz * hw, yy, tr.pts[i][1] + tx * hw, tr.pts[i][0] + tz * hw, yy, tr.pts[i][1] - tx * hw);
      if (i && (!discontinua || Math.floor(tr.dd[i] / discontinua) % 2 === 0)) { const k = (i - 1) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
      else if (i) idx.push(0, 0, 0, 0, 0, 0); // hueco: triángulos vacíos, para que el índice siga a la distancia
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: opacidad < 1, opacity: opacidad, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -ord, polygonOffsetUnits: -ord * 4 }));
    m.renderOrder = ord; g.add(m); return m;
  };
  const capas = [];
  if (borde) capas.push(capa(ancho / 2 + borde, y, 0xffffff, orden));
  capas.push(capa(ancho / 2, y + 0.002, color, orden + 1));
  g.capas = capas;
  g.color = (c) => capas[capas.length - 1].material.color.set(c);
  g.opacidad = (o) => capas.forEach((m) => { m.material.transparent = true; m.material.opacity = o * (m === capas[0] ? 1 : opacidad); m.visible = o > 0.001; });
  g.tramo = (a, b) => {
    const i0 = Math.max(0, idxDe(a)), i1 = Math.max(i0, idxDe(b));
    capas.forEach((m) => m.geometry.setDrawRange(i0 * 6, (i1 - i0) * 6));
  };
  const idxDe = (d) => { let lo = 0, hi = tr.dd.length - 1; if (d <= 0) return 0; if (d >= tr.largo) return hi; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tr.dd[m] <= d) lo = m; else hi = m; } return lo; };
  g.tramo(0, tr.largo);
  return g;
}

// la cabeza que dibuja el camino: un punto blanco con el color dentro y un latido en el suelo
export function cabeza(color = 0x2f7cf6, tam = 1, y = 0.012) {
  const g = new THREE.Group();
  const disco = (r, c, y, o) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = o; g.add(m); return m; };
  const late = disco(0.5 * tam, color, y + 0.005, 6), fuera = disco(0.36 * tam, 0xffffff, y + 0.01, 7), dentro = disco(0.25 * tam, color, y + 0.015, 8);
  g.poner = (tr, d, t) => {
    const p = tr.en(d); g.position.set(p.x, 0, p.z);
    const f = (t * 1.4) % 1; late.scale.setScalar(0.8 + f * 1.1); late.material.opacity = 0.35 * (1 - f);
  };
  g.color = (c) => { late.material.color.set(c); dentro.material.color.set(c); };
  void fuera;
  return g;
}


// una flecha 3D en arco de un punto a otro [x, y, z]: un tubo del color que crece con su punta. crecer(u), u de 0 a 1.
//   alto: lo que sube el arco por encima de la recta (0 = recta); grosor: el radio del tubo
export function flecha3d(desde, hasta, { alto = 0.6, grosor = 0.05, color = 0x2f7cf6, punta = 2.6, lados = 16, tramos = 64 } = {}) {
  const g = new THREE.Group();
  const A = new THREE.Vector3(...desde), B = new THREE.Vector3(...hasta);
  const M = A.clone().add(B).multiplyScalar(0.5); M.y += alto;
  const curva = new THREE.QuadraticBezierCurve3(A, M, B);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, emissive: color, emissiveIntensity: 0.12 });
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, tramos, grosor, lados, false), mat);
  tubo.castShadow = true; g.add(tubo);
  const cono = new THREE.Mesh(new THREE.ConeGeometry(grosor * punta, grosor * punta * 2.2, 28), mat);
  cono.castShadow = true; g.add(cono);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(grosor * 1.6, 20, 14), mat); bola.position.copy(A); bola.castShadow = true; g.add(bola);
  const porTramo = lados * 6, largoPunta = grosor * punta * 2.2;
  const L = curva.getLength();
  g.curva = curva;
  g.crecer = (u) => {
    u = Math.max(0, Math.min(1, u));
    g.visible = u > 0.001;
    // el tubo acaba donde empieza la punta
    const uTubo = Math.max(0, u - largoPunta / L * 0.9);
    tubo.geometry.setDrawRange(0, Math.floor(uTubo * tramos) * porTramo);
    const p = curva.getPointAt(Math.max(0.001, u)), d = curva.getTangentAt(Math.max(0.001, u));
    cono.position.copy(p).addScaledVector(d, -largoPunta / 2);
    cono.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    const e = Math.min(1, u * 8); cono.scale.setScalar(e); bola.scale.setScalar(e);
  };
  g.crecer(1);
  return g;
}

// piezas que viajan por un trazado (o por la curva de una flecha3d), una detrás de otra: lo que entra en una máquina,
// la gente que cruza, el dinero que pasa. update(t, { para }) las mueve; con para (una distancia) se paran antes, en cola.
//   forma: 'caja' | 'bola' | 'moneda' | una función que devuelve un Object3D; color: el de todas (o colores: lista)
export function flujo(camino, { n = 6, vel = 0.8, hueco = 0.6, forma = 'caja', tam = 0.18, color = 0xffffff, colores = null, y = 0, bucle = true } = {}) {
  const g = new THREE.Group(), piezas = [];
  const curva = camino.curva || null, largo = curva ? curva.getLength() : camino.largo;
  const en = (d) => {
    if (curva) { const p = curva.getPointAt(Math.max(0, Math.min(1, d / largo))); const t2 = curva.getTangentAt(Math.max(0, Math.min(1, d / largo))); return { x: p.x, y: p.y, z: p.z, ang: Math.atan2(-t2.z, t2.x) }; }
    const p = camino.en(d); return { x: p.x, y, z: p.z, ang: p.ang };
  };
  for (let k = 0; k < n; k++) {
    const c = colores ? colores[k % colores.length] : color;
    let o;
    if (typeof forma === 'function') o = forma(k);
    else {
      const mat = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
      const geo = forma === 'bola' ? new THREE.SphereGeometry(tam / 2, 24, 16).translate(0, tam / 2, 0)
        : forma === 'moneda' ? new THREE.CylinderGeometry(tam / 2, tam / 2, tam * 0.18, 32).translate(0, tam * 0.09, 0)
        : new THREE.BoxGeometry(tam, tam, tam).translate(0, tam / 2, 0);
      o = new THREE.Mesh(geo, mat); o.castShadow = true;
    }
    g.add(o); piezas.push(o);
  }
  g.piezas = piezas;
  g.update = (t, { para = null } = {}) => {
    const vuelta = Math.max(largo, n * hueco);           // con bucle, cada pieza vuelve a entrar al acabar
    piezas.forEach((o, k) => {
      let d = t * vel - k * hueco;
      if (bucle) d = ((d % vuelta) + vuelta) % vuelta;
      if (para != null) d = Math.min(d, para - k * hueco);
      const dentro = d >= 0 && d <= largo;
      o.visible = dentro;
      if (!dentro) return;
      const p = en(d); o.position.set(p.x, p.y, p.z); o.rotation.y = p.ang;
    });
  };
  g.update(0);
  return g;
}
