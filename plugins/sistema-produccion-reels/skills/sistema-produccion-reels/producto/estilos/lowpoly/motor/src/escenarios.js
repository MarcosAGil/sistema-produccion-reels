// escenarios.js: los sitios. Un suelo de textura pequeña, una habitación de juego de rol, una calle, un campo con
// colinas y una peana de estudio. Todos se pierden en la niebla de mundo(): no hace falta construir hasta el horizonte.
import * as THREE from 'three';
import { caja, cilindro, cono, plano, prisma, grupo, pon, sombra, m } from './figuras.js';
import { mate, brillo, encendido, PALETA, oscurece } from './materiales.js';
import { textura, repetida, cieloVentana } from './texturas.js';
import { arbol, farola, casa } from './objetos.js';
import { azar } from './anim.js';

// suelo(tipo, tam, { color, paso }): un suelo de tam × tam metros, partido en caras de 1 m (para que la textura no se
// doble), con la textura repetida cada «paso» metros (1,6 por defecto, como en la fuente).
// tipo: hormigon, madera, parquet, baldosa, damero, hierba, tierra, asfalto, nieve, agua, ladrillo, carton...
export function suelo(tipo = 'hormigon', tam = 30, o = {}) {
  const paso = o.paso ?? 1.6, n = Math.min(48, Math.ceil(tam));
  const s = plano(tam, tam, mate(o.color ?? 0xffffff, { map: repetida(tipo, tam / paso, tam / paso) }), { seg: n });
  s.rotation.x = -Math.PI / 2; return s;
}

// habitacion({ ancho, fondo, alto, suelo, pared, zocalo, ventana, techo, cielo, colorPared })
// Tres paredes (la de delante no está: por ahí mira la cámara), suelo y, si quieres, techo. Centrada en el origen;
// la pared del fondo está en z = -fondo/2. Ventana: true pone dos con un cielo de tarde (o cielo: cieloVentana([...])).
export function habitacion(o = {}) {
  const W = o.ancho ?? 6, D = o.fondo ?? 5, H = o.alto ?? 2.8, g = new THREE.Group();
  g.add(suelo(o.suelo ?? 'parquet', Math.max(W, D) + 0.5, { paso: o.paso ?? 1.2 }));
  const pared = mate(o.colorPared ?? 0xffffff, { map: repetida(o.pared ?? 'yeso', W / 1.6, H / 1.6) });
  const zoc = o.zocalo !== false ? mate(0xffffff, { map: repetida('zocalo', W / 1.6, 1) }) : null;
  const muro = (w, x, z, ry) => {
    pon(plano(w, H, pared, { seg: Math.ceil(w) }), g, [x, H / 2, z], [0, ry, 0]);
    if (zoc) pon(plano(w, 0.9, zoc, { seg: Math.ceil(w) }), g, [x + Math.sin(ry) * 0.01, 0.45, z + Math.cos(ry) * 0.01], [0, ry, 0]);
  };
  muro(W, 0, -D / 2, 0); muro(D, -W / 2, 0, Math.PI / 2); muro(D, W / 2, 0, -Math.PI / 2);
  if (zoc) pon(caja(W, 0.06, 0.05, PALETA.marron), g, [0, 0.9, -D / 2 + 0.03]);
  if (o.ventana !== false) {
    const cv = brillo(0xffffff, { map: o.cielo ?? cieloVentana() });
    for (const x of [-W * 0.27, W * 0.27]) {
      pon(plano(1.3, 1.0, cv, { seg: 1 }), g, [x, 1.75, -D / 2 + 0.01]);
      for (const [w, h, px_, py] of [[1.46, 0.08, 0, 0.54], [1.46, 0.08, 0, -0.54], [0.08, 1.16, -0.69, 0], [0.08, 1.16, 0.69, 0], [0.05, 1.0, 0, 0], [1.3, 0.05, 0, 0.18]])
        pon(caja(w, h, 0.06, PALETA.marron), g, [x + px_, 1.75 + py - h / 2, -D / 2 + 0.03]);
    }
  }
  if (o.techo) pon(plano(W, D, mate(0xffffff, { map: repetida('techo', W / 1.2, D / 1.2) }), { seg: Math.ceil(W) }), g, [0, H, 0], [Math.PI / 2, 0, 0]);
  g.ancho = W; g.fondo = D; g.alto = H; return g;
}

// calle({ largo, ancho, casas }): asfalto con raya, dos aceras y casas a los lados que se pierden en la niebla. A lo
// largo de z. Las aceras están a x = ±(ancho/2 + 1).
export function calle(o = {}) {
  const L = o.largo ?? 60, A = o.ancho ?? 6, g = new THREE.Group(), r = azar(o.semilla ?? 3);
  const as = plano(A, L, mate(0xffffff, { map: repetida('asfalto', A / 1.6, L / 1.6) }), { seg: 6 }); as.rotation.x = -Math.PI / 2; g.add(as);
  for (let z = -L / 2; z < L / 2; z += 3) pon(plano(0.15, 1.5, brillo(0xf0eadb), { seg: 1 }), g, [0, 0.005, z], [-Math.PI / 2, 0, 0]);
  for (const s of [1, -1]) {
    pon(caja(2, 0.15, L, mate(0xffffff, { map: repetida('hormigon', 2 / 1.6, L / 1.6) }), { ao: 0.2 }), g, [s * (A / 2 + 1), 0, 0]);
    pon(plano(8, L, mate(0xffffff, { map: repetida('hierba', 5, L / 1.6) }), { seg: 4 }), g, [s * (A / 2 + 6), 0.01, 0], [-Math.PI / 2, 0, 0]);
    if (o.casas !== false) for (let z = -L / 2 + 4; z < L / 2; z += 7 + r() * 3) {
      const c = casa({ color: [PALETA.crema, 0xe9dcc0, 0xbfd8e0, 0xf4c4a8, 0xd8e8c0][(r() * 5) | 0], tejado: [PALETA.rojo, 0x6a4a8a, 0x3e5a3c, 0x8a5a34][(r() * 4) | 0], luz: o.luz });
      pon(c, g, [s * (A / 2 + 5.5), 0, z], [0, -s * Math.PI / 2, 0]);
      if (r() < 0.6) pon(arbol({ tipo: r() < 0.5 ? 'redondo' : 'pino', alto: 2.5 + r() }), g, [s * (A / 2 + 2.6), 0, z + 3]);
    }
    for (let z = -L / 2 + 6; z < L / 2; z += 12) pon(farola({ encendida: o.luz }), g, [s * (A / 2 + 0.5), 0.15, z], [0, s > 0 ? Math.PI : 0, 0]);
  }
  return g;
}

// campo({ tam, arboles, nieve, colinas }): hierba (o nieve), colinas de pocas caras al fondo y árboles sueltos
export function campo(o = {}) {
  const T = o.tam ?? 60, g = new THREE.Group(), r = azar(o.semilla ?? 5);
  g.add(suelo(o.nieve ? 'nieve' : 'hierba', T));
  if (o.colinas !== false) for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r(), d = T * 0.35 + r() * 6, h = 3 + r() * 5;
    const col_ = pon(cono(4 + r() * 5, h, o.nieve ? 0xe8eef2 : [0x5e8a34, 0x6f9e3e, 0x4f7a2c][i % 3], { lados: 5, ao: 0.4 }), g, [Math.sin(a) * d, -0.2, -Math.abs(Math.cos(a)) * d]);
    col_.rotation.y = r() * 3;
  }
  const n = o.arboles ?? 14;
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * T * 0.6, z = -2 - r() * T * 0.3; if (Math.abs(x) < 2.5 && z > -6) continue; pon(arbol({ tipo: r() < 0.6 ? 'pino' : 'redondo', alto: 2.2 + r() * 2, nieve: o.nieve }), g, [x, 0, z]); }
  return g;
}

// peana({ radio, alto, color, suelo }): el estudio. Un suelo de damero que se pierde en la niebla y una peana redonda
// de 6 lados en el centro (encima, a peana.alto, lo que se enseña). Con mundo({ luz: 'estudio' }).
export function peana(o = {}) {
  const g = new THREE.Group(), h = o.alto ?? 0.25, R = o.radio ?? 0.9;
  g.add(suelo(o.suelo ?? 'damero', 40, { paso: 1.2, color: o.colorSuelo }));
  pon(cilindro(R, h, o.color ?? PALETA.hueso, { lados: 6, ao: 0.35 }), g);
  pon(cilindro(R + 0.08, 0.05, o.color2 ?? PALETA.oro, { lados: 6, ao: 0 }), g, [0, h - 0.07, 0]);
  g.add(sombra(R * 1.25));
  g.alto = h; return g;
}

// horizonte({ radio, n, color }): siluetas de edificios en círculo, para una ciudad lejana en la niebla
export function horizonte(o = {}) {
  const g = new THREE.Group(), r = azar(o.semilla ?? 9), R = o.radio ?? 28, n = o.n ?? 36;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, h = 3 + r() * 10, w = 2 + r() * 3;
    pon(caja(w, h, w, o.color ?? [0x9e8f80, 0x8a7d70, 0xb0a090][i % 3], { ao: 0.5 }), g, [Math.sin(a) * R, 0, Math.cos(a) * R], [0, a, 0]);
  }
  return g;
}
