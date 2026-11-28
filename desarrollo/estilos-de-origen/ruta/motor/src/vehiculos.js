// Los vehículos: furgoneta de reparto, camión, coche y avión, hechos con cajas redondeadas, con luces de verdad
// (faros, frenos e intermitentes que parpadean) y ruedas que giran con la distancia. Miran hacia +x.
//
//   const f = vehiculo('furgoneta', { color: 0x6b4a2f }); scene.add(f);
//   f.poner(tr, d)                                  en la distancia d del trazado, mirando hacia donde va
//   f.luces({ freno: 1, intermitente: 'izquierda', t })
//   const tf = trafico(c, { n: 40 }); scene.add(tf); tf.update(t, { libre: [[x, z, radio]] })
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { azar } from './anim.js';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
const VIDRIO = () => new THREE.MeshStandardMaterial({ color: 0x1d2633, roughness: 0.15, metalness: 0.4 });
const NEGRO = () => mat(0x26272b, { roughness: 0.8 });

// una caja redondeada entre x0..x1, y0..y1, z0..z1
function rbox(g, [x0, x1], [y0, y1], [z0, z1], material, r = 0.03, sombra = true) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), material);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = sombra; m.receiveShadow = true; g.add(m); return m;
}
function rueda(g, x, z, r = 0.075, w = 0.06) {
  const p = new THREE.Group(); p.position.set(x, r, z);
  const llanta = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 20), NEGRO()); llanta.rotation.x = Math.PI / 2; llanta.castShadow = true;
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, w + 0.004, 12), mat(0xc9ccd1, { metalness: 0.6, roughness: 0.3 })); tapa.rotation.x = Math.PI / 2;
  const radio = new THREE.Mesh(new THREE.BoxGeometry(r * 0.9, r * 0.18, w + 0.008), mat(0x8d9096)); // para que se vea girar
  p.add(llanta, tapa, radio); g.add(p); p.r = r; return p;
}
const luz = (color, intensidad = 0) => new THREE.MeshStandardMaterial({ color: 0x222222, emissive: color, emissiveIntensity: intensidad, roughness: 0.3 });

export function vehiculo(tipo = 'furgoneta', { color = 0x6b4a2f, acento = 0xf2b632, techo = null, escala = 1 } = {}) {
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const C = mat(color), ruedas = [], faros = luz(0xfff4d6, 1.2), frenos = luz(0xff2a1f, 0.6);
  const intIzq = luz(0xffa21a, 0), intDer = luz(0xffa21a, 0);
  const pieza = (...a) => rbox(cuerpo, ...a);
  let largo, ancho;
  if (tipo === 'furgoneta') {
    largo = 0.78; ancho = 0.34;
    pieza([-0.39, 0.13], [0.07, 0.52], [-0.17, 0.17], C, 0.035);                       // la caja
    pieza([0.11, 0.39], [0.07, 0.42], [-0.165, 0.165], C, 0.045);                     // la cabina
    pieza([0.33, 0.395], [0.24, 0.4], [-0.145, 0.145], VIDRIO(), 0.02, false);         // el parabrisas
    for (const s of [-1, 1]) pieza([0.17, 0.33], [0.25, 0.39], [s * 0.168 - 0.004, s * 0.168 + 0.004], VIDRIO(), 0.005, false);
    pieza([-0.39, 0.13], [0.5, 0.53], [-0.17, 0.17], mat(techo ?? 0xf3f1ec), 0.02);    // el techo
    pieza([-0.37, 0.1], [0.2, 0.235], [-0.172, 0.172], mat(acento), 0.01, false);      // la franja
    pieza([0.37, 0.405], [0.06, 0.12], [-0.16, 0.16], NEGRO(), 0.02);                  // los parachoques
    pieza([-0.405, -0.37], [0.06, 0.12], [-0.16, 0.16], NEGRO(), 0.02);
    for (const s of [-1, 1]) {
      pieza([0.385, 0.4], [0.16, 0.2], [s * 0.12 - 0.03, s * 0.12 + 0.03], faros, 0.01, false);
      pieza([-0.4, -0.385], [0.16, 0.26], [s * 0.15 - 0.018, s * 0.15 + 0.018], frenos, 0.008, false);
      pieza([0.385, 0.4], [0.16, 0.2], [s * 0.155 - 0.008, s * 0.155 + 0.008], s < 0 ? intIzq : intDer, 0.004, false);
      pieza([-0.4, -0.385], [0.28, 0.31], [s * 0.15 - 0.018, s * 0.15 + 0.018], s < 0 ? intIzq : intDer, 0.004, false);
    }
    const puerta = mat(new THREE.Color(color).multiplyScalar(0.82).getHex());           // las puertas de atrás
    pieza([-0.398, -0.386], [0.12, 0.48], [-0.15, -0.004], puerta, 0.012, false);
    pieza([-0.398, -0.386], [0.12, 0.48], [0.004, 0.15], puerta, 0.012, false);
    pieza([-0.404, -0.394], [0.3, 0.33], [-0.05, 0.05], mat(0xc9ccd1, { metalness: 0.6, roughness: 0.3 }), 0.008, false);
    for (const [x, z] of [[0.25, -0.165], [0.25, 0.165], [-0.25, -0.165], [-0.25, 0.165]]) ruedas.push(rueda(cuerpo, x, z));
  } else if (tipo === 'camion') {
    largo = 1.55; ancho = 0.4;
    pieza([-0.78, 0.4], [0.12, 0.62], [-0.2, 0.2], mat(0xfafafa), 0.03);                // el remolque
    pieza([-0.76, 0.38], [0.22, 0.27], [-0.202, 0.202], mat(acento), 0.01, false);
    pieza([0.44, 0.78], [0.08, 0.52], [-0.19, 0.19], C, 0.05);                          // la cabeza
    pieza([0.72, 0.785], [0.3, 0.48], [-0.17, 0.17], VIDRIO(), 0.02, false);
    pieza([0.76, 0.79], [0.07, 0.13], [-0.18, 0.18], NEGRO(), 0.02);
    for (const s of [-1, 1]) {
      pieza([0.775, 0.79], [0.16, 0.2], [s * 0.14 - 0.03, s * 0.14 + 0.03], faros, 0.01, false);
      pieza([-0.79, -0.775], [0.18, 0.28], [s * 0.17 - 0.02, s * 0.17 + 0.02], frenos, 0.008, false);
      pieza([0.775, 0.79], [0.16, 0.2], [s * 0.18 - 0.008, s * 0.18 + 0.008], s < 0 ? intIzq : intDer, 0.004, false);
    }
    for (const x of [0.6, 0.0, -0.18, -0.58]) for (const z of [-0.19, 0.19]) ruedas.push(rueda(cuerpo, x, z, 0.085, 0.07));
  } else if (tipo === 'coche') {
    largo = 0.58; ancho = 0.27;
    pieza([-0.29, 0.29], [0.05, 0.19], [-0.135, 0.135], C, 0.05);
    pieza([-0.17, 0.12], [0.17, 0.3], [-0.12, 0.12], VIDRIO(), 0.05);
    pieza([-0.15, 0.08], [0.29, 0.31], [-0.112, 0.112], C, 0.02);
    for (const s of [-1, 1]) {
      pieza([0.28, 0.295], [0.11, 0.15], [s * 0.09 - 0.025, s * 0.09 + 0.025], faros, 0.01, false);
      pieza([-0.295, -0.28], [0.12, 0.16], [s * 0.09 - 0.03, s * 0.09 + 0.03], frenos, 0.01, false);
      pieza([-0.295, -0.28], [0.12, 0.16], [s * 0.125 - 0.006, s * 0.125 + 0.006], s < 0 ? intIzq : intDer, 0.004, false);
    }
    for (const [x, z] of [[0.18, -0.12], [0.18, 0.12], [-0.18, -0.12], [-0.18, 0.12]]) ruedas.push(rueda(cuerpo, x, z, 0.06, 0.05));
  } else if (tipo === 'avion') {
    largo = 2.4; ancho = 2.4;
    const B = mat(0xffffff, { roughness: 0.35 });
    const fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.9, 8, 20), B); fus.rotation.z = Math.PI / 2; fus.castShadow = true; cuerpo.add(fus);
    const ala = new THREE.Shape(); ala.moveTo(0.25, 0); ala.lineTo(-0.25, 1.2); ala.lineTo(-0.45, 1.2); ala.lineTo(-0.25, 0); ala.lineTo(-0.45, -1.2); ala.lineTo(-0.25, -1.2); ala.closePath();
    const alas = new THREE.Mesh(new THREE.ExtrudeGeometry(ala, { depth: 0.04, bevelEnabled: false }), B); alas.rotation.x = Math.PI / 2; alas.position.y = 0.02; alas.castShadow = true; cuerpo.add(alas);
    const col = new THREE.Shape(); col.moveTo(-0.7, 0); col.lineTo(-1.1, 0.5); col.lineTo(-1.2, 0.5); col.lineTo(-1.05, 0); col.closePath();
    const cola = new THREE.Mesh(new THREE.ExtrudeGeometry(col, { depth: 0.03, bevelEnabled: false }), mat(color)); cola.position.z = -0.015; cola.position.y = 0.1; cuerpo.add(cola);
    pieza([0.75, 0.95], [-0.02, 0.08], [-0.1, 0.1], VIDRIO(), 0.04, false);
    cuerpo.position.y = 0;
  }
  cuerpo.scale.setScalar(escala);
  g.largo = largo * escala; g.ancho = ancho * escala; g.ruedas = ruedas; g.tipo = tipo;
  g.poner = (tr, d, { y = 0, giro = 0 } = {}) => {
    const p = tr.en(d); g.position.set(p.x, y, p.z); g.rotation.set(0, p.ang + giro, 0);
    for (const w of ruedas) w.rotation.z = -d / (w.r * escala);
    return p;
  };
  g.luces = ({ freno = 0, intermitente = null, t = 0, faro = 1.2 } = {}) => {
    frenos.emissiveIntensity = 0.6 + 3.4 * freno; faros.emissiveIntensity = faro;
    const on = intermitente && Math.sin(t * Math.PI * 2 * 1.6) > 0 ? 4 : 0;
    intIzq.emissiveIntensity = intermitente === 'izquierda' ? on : 0;
    intDer.emissiveIntensity = intermitente === 'derecha' ? on : 0;
  };
  g.luces();
  return g;
}

// el tráfico de fondo: coches por las calles, cada uno por su carril, a su velocidad. Todo sale de t.
//   update(t, { libre: [[x, z, radio], ...] }) esconde los que pasan cerca de esos sitios (el cruce del protagonista)
export function trafico(c, { n = 40, semilla = 3, colores = [0xe9493f, 0x2f7cf6, 0xf2b632, 0x3fb37f, 0xffffff, 0x9aa3ad, 0x2b2f36, 0xf08a3c], calles = null, velocidad = [1.4, 2.4] } = {}) {
  const r = azar(semilla), g = new THREE.Group(), coches = [];
  for (let k = 0; k < n; k++) {
    const vertical = calles ? calles[k % calles.length][0] === 'i' : r() < 0.5;
    const linea = calles ? calles[k % calles.length][1] : Math.floor(r() * ((vertical ? c.nx : c.nz) + 1));
    const sentido = r() < 0.5 ? 1 : -1;
    const v = vehiculo(r() < 0.12 ? 'furgoneta' : 'coche', { color: colores[Math.floor(r() * colores.length)], acento: 0xffffff });
    g.add(v);
    coches.push({ v, vertical, linea, sentido, vel: velocidad[0] + r() * (velocidad[1] - velocidad[0]), fase: r() });
  }
  const largoV = c.nz * c.celda, largoH = c.nx * c.celda, carril = c.calle / 4;
  g.update = (t, { libre = [] } = {}) => {
    for (const k of coches) {
      const L = k.vertical ? largoV : largoH;
      const s = (((k.fase * L + k.vel * t) % L) + L) % L - L / 2;
      let x, z, ang;
      if (k.vertical) { x = c.x(k.linea) - k.sentido * carril; z = c.centro[1] + s * k.sentido; ang = k.sentido > 0 ? -Math.PI / 2 : Math.PI / 2; }
      else { z = c.z(k.linea) + k.sentido * carril; x = c.centro[0] + s * k.sentido; ang = k.sentido > 0 ? 0 : Math.PI; }
      k.v.position.set(x, 0, z); k.v.rotation.set(0, ang, 0);
      k.v.visible = !libre.some(([lx, lz, lr]) => Math.hypot(x - lx, z - lz) < lr);
      for (const w of k.v.ruedas) w.rotation.z = -(k.vel * t) / w.r;
    }
  };
  return g;
}

// una fila de vehículos por un trazado (el tráfico de frente, una cola, un convoy): n vehículos separados 'hueco', a
// 'vel' unidades por segundo; update(t, { para: d, desde }) los mueve, y si hay 'para', se detienen antes de esa
// distancia uno detrás de otro, sin pasarla (un semáforo en rojo, un cruce cortado). Vuelven a empezar al llegar al final (bucle), todo de t.
export function flujo(tr, { n = 8, vel = 2.2, hueco = 1.4, semilla = 9, tipos = ['coche'], colores = [0xe9493f, 0x2f7cf6, 0xf2b632, 0x3fb37f, 0xffffff, 0x9aa3ad, 0x2b2f36, 0xf08a3c], bucle = true } = {}) {
  const r = azar(semilla), g = new THREE.Group(), vs = [];
  for (let k = 0; k < n; k++) {
    const v = vehiculo(tipos[Math.floor(r() * tipos.length)], { color: colores[Math.floor(r() * colores.length)], acento: 0xffffff });
    g.add(v); vs.push({ v, o: k * hueco + (r() - 0.5) * hueco * 0.3 });
  }
  g.vehiculos = vs.map((x) => x.v);
  g.update = (t, { para = null, desde = 0 } = {}) => {
    const L = bucle ? Math.max(tr.largo, n * hueco) : Infinity;
    vs.forEach(({ v, o }, k) => {
      let d = desde + vel * t - o;
      if (bucle) d = ((d % L) + L) % L;
      if (para != null) d = Math.min(d, para - k * 1.05);  // con 'para', nadie pasa: la cola se forma detrás del primero
      v.visible = d >= 0 && d <= tr.largo;
      if (v.visible) { v.poner(tr, d); v.luces({ freno: para != null && Math.abs(d - (para - k * 1.05)) < 0.02 ? 1 : 0, t }); }
    });
  };
  return g;
}
