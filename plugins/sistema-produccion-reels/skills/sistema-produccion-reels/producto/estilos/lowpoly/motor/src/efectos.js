// efectos.js: lo que se mueve encima de las cosas para explicar. Partículas de píxel (nieve, pétalos, chispas, polvo,
// confeti, lluvia), flechas y caminos en 3D para los procesos, columnas para las cifras, ondas, destellos y letreros.
// Todo tiene .update(t) o .set(...): se calcula desde t, sin guardar nada.
import * as THREE from 'three';
import { caja, cilindro, cono, plano, tronco, grupo, pon, m } from './figuras.js';
import { mate, brillo, PALETA } from './materiales.js';
import { cartel } from './texto.js';
import { azar, clamp, tramo, rebote } from './anim.js';

// particulas({ tipo, n, caja: [x0, x1, y0, y1, z0, z1], semilla, color })
//   tipo: 'nieve' | 'petalos' | 'chispas' | 'polvo' | 'confeti' | 'lluvia' | 'burbujas'
// Cuadraditos planos de pocos píxeles que miran a la cámara (.update(t, camara)). Caen en bucle dentro de la caja.
export function particulas(o = {}) {
  const tipo = o.tipo ?? 'nieve', r = azar(o.semilla ?? 11), n = o.n ?? 80;
  const [x0, x1, y0, y1, z0, z1] = o.caja ?? [-3, 3, 0, 3.5, -3, 1];
  const COL = { nieve: [0xf4f7ff], petalos: [0xf4b8c8, 0xf8d0dc], chispas: [0xfff21a, 0xffa040, 0xffffff], polvo: [0xd9be8f, 0xc8ab7b], confeti: [0xd7473a, 0xfff21a, 0x3b6fb6, 0x7cae4a, 0xf4b8c8], lluvia: [0x9fc4e0], burbujas: [0xcfeaff] }[tipo];
  const tam = { nieve: 0.035, petalos: 0.06, chispas: 0.03, polvo: 0.05, confeti: 0.06, lluvia: 0.015, burbujas: 0.05 }[tipo];
  const g = new THREE.Group(), ps = [];
  const geo = tipo === 'lluvia' ? new THREE.PlaneGeometry(tam, tam * 14) : new THREE.PlaneGeometry(tam, tam * (tipo === 'confeti' || tipo === 'petalos' ? 0.7 : 1));
  const mats = (o.color ? [o.color] : COL).map((c) => brillo(c, { side: THREE.DoubleSide }));
  for (let i = 0; i < n; i++) {
    const me = new THREE.Mesh(geo, mats[i % mats.length]); g.add(me);
    ps.push({ me, x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), ph: r(), sp: 0.5 + r() * 0.5, w: r() * 6.28, s: 0.7 + r() * 0.6 });
  }
  const H = y1 - y0;
  g.update = (t, camara) => {
    for (const p of ps) {
      let y, x = p.x, z = p.z;
      if (tipo === 'chispas' || tipo === 'burbujas') { const k = ((t * p.sp * 0.8 + p.ph) % 1); y = y0 + k * H; x += 0.15 * Math.sin(t * 2 + p.w) * k; p.me.scale.setScalar(p.s * (1 - k * 0.7)); }
      else {
        const v = { nieve: 0.45, petalos: 0.3, polvo: 0.12, confeti: 0.7, lluvia: 6 }[tipo];
        y = y1 - (((t * v * p.sp + p.ph * H) % H) + H) % H;
        x += (tipo === 'lluvia' ? 0 : 0.18) * Math.sin(t * 1.3 + p.w); z += (tipo === 'lluvia' ? 0 : 0.1) * Math.cos(t * 1.1 + p.w);
        p.me.scale.setScalar(p.s);
      }
      p.me.position.set(x, y, z);
      if (camara && tipo !== 'petalos' && tipo !== 'confeti') p.me.quaternion.copy(camara.quaternion);
      else p.me.rotation.set(t * 2.1 + p.w, t * 1.7 + p.w * 2, p.w);
    }
  };
  return g;
}

// flecha3d({ largo, grueso, color }): una flecha gorda de 4 lados que apunta a +x. .set(k) la hace crecer (0 a 1).
export function flecha3d(o = {}) {
  const L = o.largo ?? 1.2, G = o.grueso ?? 0.12, c = o.color ?? PALETA.amarillo, g = new THREE.Group();
  const cuerpo = grupo(g); pon(caja(1, G, G, c, { ao: 0.2 }), cuerpo, [0.5, -G / 2, 0]);
  const punta = grupo(g); pon(cono(G * 1.6, G * 3, c, { lados: 4, ao: 0.2 }), punta, [0, 0, 0], [0, 0, -Math.PI / 2]);
  g.set = (k = 1) => { const lc = Math.max(0.001, (L - G * 3) * clamp(k)); cuerpo.scale.x = lc; punta.position.x = lc; g.visible = k > 0; return g; };
  return g.set(1);
}
// camino(puntos, { color, paso, alto }): una ruta de cuadraditos en el suelo entre varios puntos ([[x, z], ...]).
// .set(k, t) enciende la ruta hasta k (0 a 1); un pulso brillante corre por la parte encendida.
export function camino(puntos, o = {}) {
  const g = new THREE.Group(), paso = o.paso ?? 0.25, c = o.color ?? PALETA.amarillo, apag = mate(o.apagado ?? 0x5c4a3a), enc = brillo(c), luz = brillo(0xffffff);
  const marcas = [];
  let total = 0; const tramos = [];
  for (let i = 1; i < puntos.length; i++) { const [ax, az] = puntos[i - 1], [bx, bz] = puntos[i], d = Math.hypot(bx - ax, bz - az); tramos.push({ ax, az, bx, bz, d, d0: total }); total += d; }
  for (let s = 0; s <= total; s += paso) {
    const tr = tramos.find((x) => s <= x.d0 + x.d + 1e-6) || tramos[tramos.length - 1], k = (s - tr.d0) / tr.d;
    const me = new THREE.Mesh(new THREE.BoxGeometry(paso * 0.5, 0.03, paso * 0.5), apag);
    me.position.set(tr.ax + (tr.bx - tr.ax) * k, (o.alto ?? 0) + 0.015, tr.az + (tr.bz - tr.az) * k); me.rotation.y = Math.atan2(tr.bx - tr.ax, tr.bz - tr.az);
    g.add(me); marcas.push({ me, s: s / total });
  }
  g.set = (k = 1, t = 0) => { for (const x of marcas) x.me.material = x.s > k ? apag : Math.abs(((t * 0.8) % 1) * k - x.s) < 0.04 ? luz : enc; return g; };
  g.largo = total;
  // dónde está el punto que va a k (0 a 1) del camino: [x, z]
  g.punto = (k) => { const s = clamp(k) * total, tr = tramos.find((x) => s <= x.d0 + x.d + 1e-6) || tramos[tramos.length - 1], q = (s - tr.d0) / tr.d; return [tr.ax + (tr.bx - tr.ax) * q, tr.az + (tr.bz - tr.az) * q]; };
  return g.set(1);
}
// columnas(valores, { colores, ancho, alto, hueco }): una gráfica de barras de cajas. .set(k) las hace crecer
// (de 0 a 1, cada una un poco después de la anterior). .cima(i) da la punta de la columna i (para poner su cifra).
export function columnas(valores, o = {}) {
  const g = new THREE.Group(), A = o.ancho ?? 0.4, H = o.alto ?? 1.6, hueco = o.hueco ?? 0.18, max = Math.max(...valores);
  const cols = o.colores ?? [PALETA.rojo, PALETA.amarillo, PALETA.azul, PALETA.verde, PALETA.naranja, PALETA.morado];
  const bs = valores.map((v, i) => { const x = (i - (valores.length - 1) / 2) * (A + hueco); const b = pon(caja(A, 1, A, cols[i % cols.length], { ao: 0.25 }), g, [x, 0, 0]); return { b, h: (v / max) * H, x }; });
  g.set = (k = 1) => { bs.forEach((x, i) => { const q = rebote(tramo(k, i * 0.12, i * 0.12 + 0.6), 1.4); x.b.scale.y = Math.max(0.001, x.h * q); x.b.visible = q > 0.001; }); return g; };
  g.cima = (i) => { g.updateMatrixWorld(true); return new THREE.Vector3(bs[i].x, bs[i].b.scale.y, 0).applyMatrix4(g.matrixWorld); };
  return g.set(1);
}
// onda({ radio, color, dura }): un anillo de 8 lados que se abre en el suelo. .update(t, t0, dura)
//   dura: lo que tarda en abrirse y apagarse (0,8 s por defecto; 0,3 a 0,5 para un golpe seco). Si hay un corte cerca,
//   que acabe antes: t0 + dura < el corte.
export function onda(o = {}) {
  const me = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 8), brillo(o.color ?? 0xffffff, { transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  me.rotation.x = -Math.PI / 2; me.position.y = 0.02; const R = o.radio ?? 1.2, D = o.dura ?? 0.8;
  me.update = (t, t0, dura = D) => { const k = (t - t0) / dura; me.visible = k >= 0 && k < 1; me.scale.setScalar(Math.max(0.01, R * Math.sqrt(Math.max(0, k)))); me.material.opacity = 1 - k; };
  return me;
}
// destello({ tam, color, dura, pareja }): un brillo de cuatro puntas finas que se afilan (✦), con el centro blanco, que
// mira a la cámara. .update(t, t0, camara). Se lee como «brilla», «nuevo», «limpio», «ya está». Siempre derecho
// (puntas arriba, abajo y a los lados) y PEQUEÑO: tam 0,08 a 0,18 m al lado de las cosas (unos 10 a 24 píxeles
// pequeños en pantalla). Grande o girado se lee como una X de «mal». pareja: true añade uno más pequeño al lado,
// que sale un poco después (dos brillos se leen mejor que uno).
const _estrella = (T) => {
  const R = T / 2, r = R * 0.13, pts = [];
  for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + i * Math.PI / 4, q = i % 2 ? r : R; pts.push(new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q)); }
  return new THREE.ShapeGeometry(new THREE.Shape(pts));
};
export function destello(o = {}) {
  const g = new THREE.Group(), T = o.tam ?? 0.12, D = o.dura ?? 0.5;
  const c = brillo(o.color ?? 0xfff6c0, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const centro = brillo(0xffffff, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const una = (tam, pos) => {
    const q = new THREE.Group(); q.position.set(...pos); g.add(q);
    q.add(new THREE.Mesh(_estrella(tam), c));
    const m2 = new THREE.Mesh(new THREE.PlaneGeometry(tam * 0.16, tam * 0.16), centro); m2.position.z = 0.001; m2.rotation.z = Math.PI / 4; q.add(m2);
    return q;
  };
  const a = una(T, [0, 0, 0]), b = o.pareja ? una(T * 0.55, [T * 0.75, T * 0.55, 0]) : null;
  g.renderOrder = 5;
  g.update = (t, t0, camara) => {
    const f = (x) => { const k = (t - t0 - x) / D; return k >= 0 && k < 1 ? Math.sin(Math.PI * k) : 0; };
    const sa = f(0), sb = b ? f(D * 0.35) : 0;
    g.visible = sa > 0 || sb > 0;
    a.scale.setScalar(Math.max(0.01, sa)); if (b) b.scale.setScalar(Math.max(0.01, sb));
    c.opacity = Math.min(1, Math.max(sa, sb) * 1.6); centro.opacity = c.opacity;
    if (camara) g.quaternion.copy(camara.quaternion);
  };
  return g;
}
// letrero(texto, { alto, poste, ...lo de cartel(): fondo, tinta, borde, tam, linea }): un cartel en el mundo con su
// texto de píxel. alto: lo que mide el cartel (m). poste: true lo pone sobre un palo de 1,6 m. Mira a +z.
export function letrero(str, o = {}) {
  const t = cartel(str, o), h = o.alto ?? 0.5, w = h * t.userData.ancho / t.userData.alto, g = new THREE.Group();
  const y = o.poste ? 1.6 : 0;
  pon(caja(w + 0.06, h + 0.06, 0.05, o.marco ?? PALETA.carbon, { ao: 0 }), g, [0, y - 0.03, -0.03]);
  pon(plano(w, h, mate(0xffffff, { map: t }), { seg: 1 }), g, [0, y + h / 2, 0.001]);
  if (o.poste) pon(cilindro(0.04, 1.6, PALETA.carbon, { lados: 4 }), g, [0, 0, -0.05]);
  g.ancho = w; return g;
}
// humo({ n, color }): cubitos que suben, crecen y se van (una chimenea, algo que se quema, vapor). .update(t)
export function humo(o = {}) {
  const g = new THREE.Group(), r = azar(o.semilla ?? 4), n = o.n ?? 10, cs = [];
  const mt = mate(o.color ?? 0xd8d0c8, { transparent: true });
  for (let i = 0; i < n; i++) { const c = pon(caja(0.18, 0.18, 0.18, mt, { ao: 0 }), g); cs.push({ c, ph: i / n, dx: (r() - 0.5) * 0.4, rot: r() * 3 }); }
  g.update = (t) => { for (const x of cs) { const k = (t * 0.35 + x.ph) % 1; x.c.position.set(x.dx * k, k * 2.2, x.dx * 0.5 * k); x.c.scale.setScalar(0.4 + k * 1.6); x.c.rotation.set(x.rot + k, x.rot * 2 + k, 0); } mt.opacity = 0.85; };
  return g;
}
