// Objetos de todos los días, hechos con las formas base (formas.js) y los materiales del look. No son de ningún tema:
// son el modelo de CÓMO se construye un objeto nuevo (míralos antes de hacer el tuyo) y sirven tal cual de atrezo.
// Medidas reales: 1 unidad = 10 cm. Todos se apoyan en y = 0 y están centrados en x y z.
//
//   movil()       un móvil por capas (un despiece() con anclas): se abre, se resalta, se corta
//   pila()        una pila cilíndrica por capas concéntricas: para cortes
//   portatil()    un portátil con su pantalla viva (interfaz.js); .abrir(u) levanta la tapa
//   caja()        una caja de cartón con sus solapas y su cinta; .abrir(u) abre las solapas
//   moneda(), monedas(n)   una moneda y una torre de monedas que crece (.pon(cuantas))
//   taza()        una taza de cerámica con asa
//   mesa(), silla()        muebles de madera a la medida de un maniquí (figuras.js)
import * as THREE from 'three';
import { despiece } from './capas.js';
import { mat } from './materiales.js';
import { placa, rectRedondo, caminoRedondo, torno, tubo } from './formas.js';
import { lienzo } from './texturas.js';
import { clamp, easeInOut, easeOut, range } from './anim.js';

const sombra = (o) => { o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };

// ---------------------------------------------------------------- el móvil, por piezas
// Tumbado boca arriba, centrado en el origen. Capas, de abajo arriba: trasera, placa y batería, marco, pantalla, cristal.
// opciones: hora y fecha de la pantalla de bloqueo; color de la trasera; acento (la franja de la batería).
export function movil({ hora = '9:41', fecha = 'sábado, 1 de noviembre', trasera = 0x3b4250, acento = '#F08A5D' } = {}) {
  const W = 0.72, L = 1.5, R = 0.12;
  const z = despiece();
  // la trasera, con el imán de carga
  const tr = new THREE.Group();
  tr.add(placa({ w: W, l: L, r: R }, 0.014, new THREE.MeshPhysicalMaterial({ color: trasera, roughness: 0.42, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.5 }), { bisel: 0.004 }));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.012, 12, 72), mat.aluminio()); aro.rotation.x = Math.PI / 2; aro.scale.z = 0.5; aro.position.set(0, 0.02, 0.07); tr.add(aro);
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.008, 64), mat.cobre(0xb87f4e)); bob.position.set(0, 0.018, 0.07); tr.add(bob);
  z.pieza('trasera', tr, { abre: 0 });
  // por dentro: la batería y la placa con sus chips y cámaras
  const dentro = new THREE.Group();
  const batT = lienzo(520, 760, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2a2d33'); g.addColorStop(1, '#1b1d21'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 3; x.strokeRect(24, 24, w - 48, h - 48);
    x.fillStyle = '#d9d6d0'; x.font = '600 46px Inter'; x.fillText('Li-ion', 60, 120);
    x.fillStyle = acento; x.fillRect(60, h - 110, 70, 8);
  });
  const bat = placa({ w: 0.54, l: 0.79, r: 0.05 }, 0.032, new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: batT, roughness: 0.55, metalness: 0.2 }), { bisel: 0.004 });
  bat.position.set(0.035, 0.014, 0.25); bat.name = 'bateria'; dentro.add(bat);
  const pcb = placa({ w: 0.61, l: 0.51, r: 0.06 }, 0.012, mat.circuito(), { bisel: 0.003 });
  pcb.position.set(0.01, 0.014, -0.45); dentro.add(pcb);
  const caja = (w, h, d, m, x, y, zz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, zz); dentro.add(b); return b; };
  const blindaje = mat.aluminio(0xb8bcc2), chip = mat.plastico(0x16181b, 0.6);
  caja(0.21, 0.016, 0.19, blindaje, 0.11, 0.034, -0.47); caja(0.12, 0.01, 0.12, chip, 0.11, 0.046, -0.47);
  caja(0.11, 0.014, 0.08, blindaje, -0.12, 0.032, -0.31); caja(0.08, 0.012, 0.1, chip, 0, 0.032, -0.6);
  for (const [x, zz] of [[-0.2, -0.57], [-0.2, -0.51], [-0.26, -0.51]]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.036, 40), mat.aluminio(0x6d7178)); c.position.set(x, 0.04, zz); dentro.add(c);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.004, 40), new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.05, clearcoat: 1, iridescence: 0.7 })); l.position.set(x, 0.06, zz); dentro.add(l);
  }
  z.pieza('dentro', dentro, { abre: 0.32 });
  // el marco
  const marco = placa(rectRedondo(W + 0.012, L + 0.012, R + 0.006, caminoRedondo(W - 0.044, L - 0.044, R - 0.02)), 0.08, mat.titanio(), { bisel: 0.008 });
  z.pieza('marco', marco, { abre: 0.61 });
  // la pantalla, encendida
  const scrT = lienzo(720, 1500, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1230'); g.addColorStop(0.55, '#3a2470'); g.addColorStop(1, '#ef7d4f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const r = x.createRadialGradient(w * 0.7, h * 0.78, 10, w * 0.7, h * 0.78, w * 0.9); r.addColorStop(0, 'rgba(255,190,140,.55)'); r.addColorStop(1, 'rgba(255,190,140,0)'); x.fillStyle = r; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '500 40px Inter'; x.globalAlpha = 0.85; x.fillText(fecha, w / 2, 250); x.globalAlpha = 1;
    x.font = '700 230px Inter'; x.fillText(hora, w / 2, 470);
    x.fillStyle = '#000'; x.beginPath(); x.roundRect(w / 2 - 110, 40, 220, 64, 32); x.fill();
  }, { repetir: [1, 1] });
  const pant = new THREE.Group();
  pant.add(placa({ w: W - 0.024, l: L - 0.024, r: R - 0.012 }, 0.01, mat.plastico(0x050506, 0.7), { bisel: 0.002 }));
  const vidrioPant = placa({ w: W - 0.06, l: L - 0.06, r: R - 0.03 }, 0.002, mat.pantalla(scrT), { bisel: 0 }); vidrioPant.position.y = 0.0105; pant.add(vidrioPant);
  pant.position.y = 0.068;
  z.pieza('pantalla', pant, { abre: 0.9, interior: 0x2a2f38 });
  // el cristal de delante
  const cr = new THREE.Group();
  const cm = placa({ w: W - 0.008, l: L - 0.008, r: R - 0.004 }, 0.01, mat.vidrio(), { bisel: 0.004 });
  cr.add(cm);
  cr.add(new THREE.LineSegments(new THREE.EdgesGeometry(cm.geometry, 30), new THREE.LineBasicMaterial({ color: 0xcfd6de, transparent: true, opacity: 0.5 })));
  cr.position.y = 0.08;
  z.pieza('cristal', cr, { abre: 1.18, interior: null });
  // dónde se anclan las etiquetas de cada capa (en el espacio de la pieza)
  z.anclas = {
    cristal: ['cristal', [W / 2 - 0.004, 0.01, -0.24]],
    pantalla: ['pantalla', [W / 2 - 0.016, 0.01, -0.14]],
    marco: ['marco', [W / 2 + 0.006, 0.06, -0.02]],
    placa: ['dentro', [0.27, 0.03, -0.58]],
    bateria: ['dentro', [0.3, 0.046, 0.08]],
    trasera: ['trasera', [W / 2, 0.014, 0.18]],
  };
  z.medidas = { W, L };
  return z;
}

// ---------------------------------------------------------------- una pila (torno + capas concéntricas): para cortes
// De fuera adentro: la funda, el cátodo, el separador, el ánodo y el clavo colector. Sin datos: solo la forma.
export function pila({ alto = 0.5, radio = 0.07 } = {}) {
  const z = despiece({ eje: [1, 0, 0] });
  const capa = (r0, r, m, nombre, abre, interior) => {
    const perfil = [[r0 + 0.0001, 0], [r, 0], [r, alto], [r0 + 0.0001, alto], [r0 + 0.0001, 0]];
    const g = new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 72);
    z.pieza(nombre, new THREE.Mesh(g, m), { abre, interior });
  };
  capa(0.06 * radio / 0.07, radio, mat.aluminio(0x2b2f36), 'funda', 0, 0x6b7280);
  capa(0.035 * radio / 0.07, 0.06 * radio / 0.07, mat.plastico(0x2a2a2a, 0.1), 'catodo', 0, 0x3a3a3a);
  capa(0.03 * radio / 0.07, 0.035 * radio / 0.07, mat.tela(0xe8e2d0), 'separador', 0, 0xe8e2d0);
  capa(0.006 * radio / 0.07, 0.03 * radio / 0.07, mat.plastico(0x9aa0a6, 0.2), 'anodo', 0, 0xc0c4c8);
  const tapa = torno([[0, alto], [0.02, alto], [0.02, alto + 0.012], [0, alto + 0.012]], mat.acero(), { suave: false });
  z.pieza('polo', tapa, { abre: 0 });
  return z;
}



// ---------------------------------------------------------------- el portátil
// Cerrado mide 3,1 × 2,15; la tapa gira sobre la bisagra de atrás. pantalla: una textura (pantallaViva().textura) o
// un color. abrir(u): 0 cerrado, 1 abierto a 105°.
export function portatil({ pantalla = null, color = 0xb9bdc4, ancho = 3.1, fondo = 2.15 } = {}) {
  const grupo = new THREE.Group(), al = mat.aluminio(color);
  const base = placa({ w: ancho, l: fondo, r: 0.12 }, 0.07, al, { bisel: 0.02 }); grupo.add(base);
  // el teclado: una placa oscura hundida y las teclas en rejilla, y el panel táctil
  const tecl = placa({ w: ancho * 0.86, l: fondo * 0.42, r: 0.04 }, 0.012, mat.plastico(0x15171a, 0.3), { bisel: 0.003 });
  tecl.position.set(0, 0.066, -fondo * 0.14); grupo.add(tecl);
  const tg = new THREE.BoxGeometry(ancho * 0.86 / 14 * 0.82, 0.012, fondo * 0.42 / 6 * 0.78), tm = mat.plastico(0x202328, 0.5);
  const teclas = new THREE.InstancedMesh(tg, tm, 14 * 6), m4 = new THREE.Matrix4();
  for (let i = 0; i < 14; i++) for (let j = 0; j < 6; j++) { m4.makeTranslation((i - 6.5) * ancho * 0.86 / 14, 0.082, -fondo * 0.14 + (j - 2.5) * fondo * 0.42 / 6); teclas.setMatrixAt(i * 6 + j, m4); }
  grupo.add(teclas);
  const pad = placa({ w: ancho * 0.36, l: fondo * 0.26, r: 0.05 }, 0.004, mat.aluminio(new THREE.Color(color).multiplyScalar(0.92).getHex()), { bisel: 0.002 });
  pad.position.set(0, 0.068, fondo * 0.3); grupo.add(pad);
  // la tapa: gira alrededor de la bisagra (z = -fondo/2, y = 0,07)
  const bisagra = new THREE.Group(); bisagra.position.set(0, 0.07, -fondo / 2); grupo.add(bisagra);
  const tapa = placa({ w: ancho, l: fondo, r: 0.12 }, 0.05, al, { bisel: 0.015 }); tapa.rotation.x = Math.PI; tapa.position.set(0, 0.05, fondo / 2);
  const tapaG = new THREE.Group(); tapaG.add(tapa);
  const marco = placa({ w: ancho - 0.06, l: fondo - 0.06, r: 0.09 }, 0.006, mat.plastico(0x050506, 0.8), { bisel: 0 }); marco.position.set(0, -0.006, fondo / 2); tapaG.add(marco);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(ancho - 0.2, fondo - 0.22), pantalla && pantalla.isTexture ? mat.pantalla(pantalla) : mat.luz(pantalla ?? 0x1b2030, 0.6));
  scr.rotation.x = Math.PI / 2; scr.position.set(0, -0.0075, fondo / 2 + 0.01); tapaG.add(scr);
  bisagra.add(tapaG);
  sombra(grupo);
  const abrir = (u) => { bisagra.rotation.x = -easeInOut(clamp(u)) * (105 / 180) * Math.PI; };
  abrir(1);
  // el centro de la pantalla en el mundo (para una etiqueta o para que la cámara la mire)
  const centroPantalla = () => { grupo.updateMatrixWorld(true); return scr.localToWorld(new THREE.Vector3()); };
  return { grupo, abrir, pantalla: scr, centroPantalla, medidas: { ancho, fondo } };
}

// ---------------------------------------------------------------- la caja de cartón
// w × l de planta y h de alto (por defecto 4 × 3 × 2,6). Cuatro solapas arriba; cinta: la tira de cinta del cierre.
// abrir(u): 0 cerrada (con su cinta), 1 las cuatro solapas abiertas. rotulo: texto impreso en un lado (o null).
export function caja({ w = 4, l = 3, h = 2.6, color = 0xc49a6c, cinta = true, rotulo = null } = {}) {
  const grupo = new THREE.Group(), m = mat.carton(color), e = 0.05;
  const pared = (ww, hh) => placa({ w: ww, l: hh, r: 0.01 }, e, m, { bisel: 0.008 });
  const fondoP = pared(w, l); grupo.add(fondoP);
  // cada pared es una placa puesta de pie (rotation.x = 90°: su grosor mira a +z de su grupo) y girada hacia dentro
  for (const [x, z, ancho, giro] of [[0, l / 2 - e, w, 0], [0, -l / 2 + e, w, Math.PI], [w / 2, 0, l, -Math.PI / 2], [-w / 2, 0, l, Math.PI / 2]]) {
    const p = pared(ancho, h); p.rotation.x = Math.PI / 2;
    const g = new THREE.Group(); g.add(p); g.rotation.y = giro; g.position.set(x, h / 2, z);
    grupo.add(g);
  }
  if (rotulo) {
    const tx = lienzo(512, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(40,24,10,0.82)'; g.font = '700 64px InterTight'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(rotulo, W / 2, H / 2); g.lineWidth = 6; g.strokeStyle = 'rgba(40,24,10,0.6)'; g.strokeRect(30, 40, W - 60, H - 80); });
    const r = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, w * 0.3), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.9 }));
    r.position.set(0, h * 0.5, l / 2 + 0.004); grupo.add(r);
  }
  // las solapas: cada una gira sobre su borde de arriba
  const solapas = [];
  for (const [x, z, ancho, largo, eje, s] of [[0, l / 2, w, l / 2, 'x', 1], [0, -l / 2, w, l / 2, 'x', -1], [w / 2, 0, l, w / 2, 'z', -1], [-w / 2, 0, l, w / 2, 'z', 1]]) {
    const piv = new THREE.Group(); piv.position.set(x, h, z);
    const sp = placa({ w: eje === 'x' ? ancho : largo, l: eje === 'x' ? largo : ancho, r: 0.01 }, e * 0.9, m, { bisel: 0.006 });
    if (eje === 'x') sp.position.set(0, 0, -s * largo / 2); else sp.position.set(s * largo / 2, 0, 0);
    piv.add(sp); grupo.add(piv); solapas.push({ piv, eje, s });
  }
  let tira = null;
  if (cinta) { tira = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, l + 0.9), mat.plastico(0xd8b47a, 0.8)); tira.material.transparent = true; tira.material.opacity = 0.85; tira.position.set(0, h + e + 0.006, 0); grupo.add(tira); }
  sombra(grupo);
  const abrir = (u) => {
    solapas.forEach(({ piv, eje, s }, i) => {
      const k = easeOut(range(u, i < 2 ? 0.25 : 0, i < 2 ? 1 : 0.75)) * Math.PI * 0.62;
      if (eje === "x") piv.rotation.x = s * k; else piv.rotation.z = s * k;
    });
    if (tira) tira.visible = u < 0.02;
  };
  abrir(0);
  return { grupo, abrir, medidas: { w, l, h }, arriba: () => { grupo.updateMatrixWorld(true); return grupo.localToWorld(new THREE.Vector3(0, h, 0)); } };
}

// ---------------------------------------------------------------- monedas
// Una moneda de canto con su borde estriado y su relieve (radio 0,12: 24 mm). bimetal: el centro de otro metal.
export function moneda({ radio = 0.12, grueso = 0.022, color = 0xe8b24a, centro = null } = {}) {
  const g = new THREE.Group();
  const cuerpo = torno([[0, 0], [radio * 0.97, 0], [radio, grueso * 0.15], [radio, grueso * 0.85], [radio * 0.97, grueso], [0, grueso]], mat.oro(color), { suave: false, lados: 64 });
  g.add(cuerpo);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.86, grueso * 0.12, 8, 64), mat.oro(new THREE.Color(color).multiplyScalar(0.9).getHex()));
  for (const y of [grueso * 1.0, 0]) { const a = aro.clone(); a.rotation.x = Math.PI / 2; a.position.y = y; g.add(a); }
  if (centro != null) { const c = new THREE.Mesh(new THREE.CylinderGeometry(radio * 0.62, radio * 0.62, grueso * 1.04, 48), mat.acero(centro)); c.position.y = grueso / 2; g.add(c); }
  return sombra(g);
}
// Una torre de n monedas; pon(cuantas) enseña las primeras (puede ser decimal: la última cae desde arriba).
export function monedas(n = 20, o = {}) {
  const grupo = new THREE.Group(), una = moneda(o), gr = (o.grueso ?? 0.022) * 1.02, lista = [];
  for (let i = 0; i < n; i++) { const m = una.clone(); m.position.y = i * gr; m.rotation.y = i * 1.7; m.position.x = Math.sin(i * 2.3) * 0.006; grupo.add(m); lista.push(m); }
  const pon = (cuantas) => lista.forEach((m, i) => { const k = clamp(cuantas - i); m.visible = k > 0; m.position.y = i * gr + (1 - easeOut(k)) * 0.8; });
  pon(n);
  return { grupo, pon, alto: (k = n) => k * gr, n };
}

// ---------------------------------------------------------------- la taza
export function taza({ color = 0xf1efe9, liquido = 0x3b2418 } = {}) {
  const g = new THREE.Group();
  g.add(torno([[0, 0], [0.3, 0], [0.34, 0.03], [0.4, 0.85], [0.37, 0.86], [0.31, 0.06], [0, 0.06]], mat.ceramica(color), { lados: 64 }));
  const asa = tubo([[0.38, 0.7, 0], [0.58, 0.68, 0], [0.62, 0.45, 0], [0.52, 0.25, 0], [0.36, 0.22, 0]], 0.04, mat.ceramica(color)); g.add(asa);
  if (liquido != null) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.36, 48), mat.plastico(liquido, 0.9)); l.rotation.x = -Math.PI / 2; l.position.y = 0.72; g.add(l); }
  return sombra(g);
}

// ---------------------------------------------------------------- muebles (a la medida de un maniquí de 17,5)
export function mesa({ w = 12, l = 7, h = 7.5, color = 0xb07a4f } = {}) {
  const g = new THREE.Group();
  const tab = placa({ w, l, r: 0.3 }, 0.35, mat.madera(color, [2, 1]), { bisel: 0.08 }); tab.position.y = h - 0.35; g.add(tab);
  const pm = mat.mate(0x2a2c30, 0.3);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, h - 0.35, 20), pm); p.position.set(sx * (w / 2 - 0.8), (h - 0.35) / 2, sz * (l / 2 - 0.7)); g.add(p); }
  g.userData.alto = h;
  return sombra(g);
}
export function silla({ alto = 4.6, color = 0xb07a4f } = {}) {
  const g = new THREE.Group(), m = mat.madera(color), pm = mat.mate(0x2a2c30, 0.3);
  const asiento = placa({ w: 4.4, l: 4.2, r: 0.4 }, 0.3, m, { bisel: 0.08 }); asiento.position.y = alto - 0.3; g.add(asiento);
  const resp = placa({ w: 4.2, l: 3.6, r: 0.5 }, 0.25, m, { bisel: 0.08 }); resp.rotation.x = Math.PI / 2 - 0.12; resp.position.set(0, alto + 2.3, -1.95); g.add(resp);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, alto - 0.3, 16), pm); p.position.set(sx * 1.85, (alto - 0.3) / 2, sz * 1.75); g.add(p); }
  for (const sx of [1, -1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.8, 12), pm); p.position.set(sx * 1.85, alto + 1.6, -1.9); p.rotation.x = -0.12; g.add(p); }
  g.userData.alto = alto;
  return sombra(g);
}
