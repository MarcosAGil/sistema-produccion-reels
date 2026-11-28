// Productos ya hechos con las piezas del estilo. Sirven de modelo para construir el de cada vídeo: cada uno es un
// despiece() con sus capas, sus materiales y los puntos donde se anclan sus etiquetas (anclas).
// Medidas: 1 unidad = 10 cm.
import * as THREE from 'three';
import { despiece } from './capas.js';
import { mat } from './materiales.js';
import { placa, rectRedondo, caminoRedondo, torno } from './formas.js';
import { lienzo, rotulo } from './texturas.js';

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

export { rotulo };

// la zapatilla de maratón por capas (suela, espumas, placa de carbono, plantilla y empeine de punto): en su archivo
export { zapatilla, SUELO, ALTO } from './zapatilla.js';
