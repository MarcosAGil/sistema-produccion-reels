// Objetos de todos los días, hechos con las formas base y los materiales del kit, a su tamaño real. Son pocos y sirven
// de modelo de CÓMO se hace uno nuevo: un cuerpo principal (cajaR o cil), dos o tres piezas que lo hacen reconocible
// y un material distinto en cada pieza. Todos se apoyan en y = 0 y miran a +z.
import * as THREE from 'three';
import { mat } from './materiales.js';
import { caja, cajaR, cil, esfera, en, grupo, sombras, tubo } from './formas.js';
import { azar } from './anim.js';

// ---------- muebles ----------
export function mesa({ ancho = 1.2, fondo = 0.7, alto = 0.75, madera = 'pino', patas = 0x2a2b2e } = {}) {
  const g = grupo(en(cajaR(ancho, 0.035, fondo, 0.008, mat.madera(madera), 0.8), 0, alto - 0.0175, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(en(cil(0.018, 0.018, alto - 0.035, mat.metal(patas, 0.5), 12), sx * (ancho / 2 - 0.06), (alto - 0.035) / 2, sz * (fondo / 2 - 0.06)));
  return g;
}
export function silla({ color = 0xd9483b, alto = 0.45 } = {}) {
  const m = mat.plastico(color, 0.5), p = mat.metal(0x2a2b2e, 0.5);
  const g = grupo(en(cajaR(0.44, 0.04, 0.42, 0.02, m), 0, alto, 0), en(cajaR(0.44, 0.4, 0.035, 0.02, m), 0, alto + 0.22, -0.2));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(en(cil(0.012, 0.012, alto, p, 10), sx * 0.19, alto / 2, sz * 0.18));
  return g;
}
export function sofa({ ancho = 2, color = 0x6c7a89 } = {}) {
  const t = mat.tela(color), g = grupo();
  g.add(en(cajaR(ancho, 0.22, 0.9, 0.06, t), 0, 0.2, 0));                        // la base
  g.add(en(cajaR(ancho, 0.5, 0.2, 0.08, t), 0, 0.5, -0.35));                     // el respaldo
  for (const sx of [-1, 1]) g.add(en(cajaR(0.18, 0.32, 0.9, 0.07, t), sx * (ancho / 2 - 0.09), 0.42, 0)); // los brazos
  const n = Math.max(2, Math.round(ancho / 0.8));
  for (let i = 0; i < n; i++) g.add(en(cajaR((ancho - 0.36) / n - 0.02, 0.14, 0.66, 0.06, t), -ancho / 2 + 0.18 + ((i + 0.5) * (ancho - 0.36)) / n, 0.38, 0.06));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(en(cil(0.025, 0.02, 0.09, mat.madera('oscura'), 10), sx * (ancho / 2 - 0.1), 0.045, sz * 0.36));
  return g;
}
export function lampara({ alto = 1.6, color = 0xf2efe6, encendida = true } = {}) {
  const g = grupo(en(cil(0.16, 0.18, 0.03, mat.metal(0x2a2b2e, 0.4)), 0, 0.015, 0), en(cil(0.012, 0.012, alto, mat.metal(0x2a2b2e, 0.4), 10), 0, alto / 2, 0));
  g.add(en(cil(0.13, 0.2, 0.26, mat.tela(color), 32), 0, alto + 0.05, 0));
  if (encendida) { const b = esfera(0.05, mat.luz(0xffe2a8, 3)); b.castShadow = false; g.add(en(b, 0, alto, 0)); }
  return g;
}
export function planta({ alto = 0.8, maceta = 0xc96f4a, seed = 3 } = {}) {
  const r = azar(seed), g = grupo(en(cil(0.17, 0.13, 0.3, mat.plastico(maceta, 0.7), 24), 0, 0.15, 0));
  const hoja = mat.plastico(0x3d7a32, 0.6), n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r(), l = alto * (0.45 + r() * 0.5), inc = 0.25 + r() * 0.5;
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), hoja); h.scale.set(0.05, l * 0.5, 0.012);
    h.position.set(Math.sin(a) * Math.sin(inc) * l * 0.45, 0.3 + Math.cos(inc) * l * 0.5, Math.cos(a) * Math.sin(inc) * l * 0.45);
    h.rotation.set(inc, a, 0, 'YXZ');
    sombras(h); g.add(h);
  }
  return g;
}
// una caja de cartón cerrada con su cinta (envíos, mudanzas, almacén)
export function caja_carton({ ancho = 0.45, alto = 0.32, fondo = 0.35, cinta = 0xd8c7a0 } = {}) {
  const g = grupo(en(cajaR(ancho, alto, fondo, 0.008, mat.pintura(0xc59a68)), 0, alto / 2, 0));
  g.add(en(caja(0.06, 0.004, fondo + 0.004, mat.plastico(cinta, 0.3)), 0, alto + 0.001, 0));
  g.add(en(caja(0.06, alto * 0.3, 0.004, mat.plastico(cinta, 0.3)), 0, alto * 0.85, fondo / 2 + 0.001));
  return g;
}

// ---------- calle ----------
export function coche({ color = 0x2f6fd6, largo = 4.2 } = {}) {
  const k = largo / 4.2, pin = new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 });
  const g = grupo(en(cajaR(1.75 * k, 0.62 * k, largo, 0.16 * k, pin), 0, 0.52 * k, 0));
  g.add(en(cajaR(1.55 * k, 0.55 * k, largo * 0.5, 0.18 * k, mat.vidrio(0x1d2830)), 0, 1.05 * k, -0.15 * k));
  g.add(en(cajaR(1.58 * k, 0.06 * k, largo * 0.44, 0.03 * k, pin), 0, 1.33 * k, -0.15 * k));
  const goma = mat.mate(0x17181a, 0.8), llanta = mat.metal(0xb9bec4, 0.3);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const r = cil(0.33 * k, 0.33 * k, 0.24 * k, goma, 24); r.rotation.z = Math.PI / 2; g.add(en(r, sx * 0.8 * k, 0.33 * k, sz * 1.32 * k));
    const l = cil(0.2 * k, 0.2 * k, 0.25 * k, llanta, 16); l.rotation.z = Math.PI / 2; g.add(en(l, sx * 0.81 * k, 0.33 * k, sz * 1.32 * k));
  }
  for (const sx of [-1, 1]) {
    g.add(en(cajaR(0.3 * k, 0.1 * k, 0.04, 0.02, mat.luz(0xfff4dc, 1.5)), sx * 0.6 * k, 0.62 * k, largo / 2));
    g.add(en(cajaR(0.3 * k, 0.1 * k, 0.04, 0.02, mat.luz(0xd23a2a, 0.8)), sx * 0.6 * k, 0.66 * k, -largo / 2));
  }
  return g;
}
export function farola({ alto = 4.2, encendida = false } = {}) {
  const m = mat.metal(0x3a3e44, 0.45);
  const g = grupo(en(cil(0.09, 0.12, 0.4, m), 0, 0.2, 0), en(cil(0.05, 0.07, alto, m, 16), 0, alto / 2, 0));
  g.add(tubo([[0, alto - 0.05, 0], [0, alto + 0.25, 0.1], [0, alto + 0.3, 0.55]], 0.04, m));
  g.add(en(cajaR(0.22, 0.1, 0.5, 0.03, m), 0, alto + 0.26, 0.65));
  g.add(en(caja(0.18, 0.02, 0.44, encendida ? mat.luz(0xffe4b0, 3) : mat.plastico(0xf2f0ea, 0.2)), 0, alto + 0.2, 0.65));
  return g;
}

// ---------- pantallas: móvil, portátil, monitor, tele ----------
// El contenido se dibuja en un canvas 2D en cada segundo: dibuja(ctx, ancho, alto, t). Lo de un tema (la app, el
// mensaje, la gráfica) se dibuja en el proyecto con esa función; sin ella sale una interfaz neutra.
//   .set(t) vuelve a dibujar la pantalla en ese segundo (llámalo en update)
//   escala: un monitor de 0,6 m solo se lee con la cámara a 2 m (y entonces no se ve el bloque). Para un tema de
//   software, la pantalla puede ser un DATO exagerado: escala 3 a 6 (una pantalla del tamaño de una valla, de pie sobre
//   el bloque) o tipo 'valla' (4,2 × 2,4 m sobre dos postes). Así se lee desde el plano general con el corte a la vista.
const TAM = { valla: [4.2, 2.4, 0.12], movil: [0.075, 0.155, 0.008], portatil: [0.32, 0.2, 0.004], monitor: [0.6, 0.34, 0.02], tele: [1.25, 0.71, 0.03] };
export function pantalla({ tipo = 'movil', dibuja = interfaz, carcasa = 0x1c1d20, px = null, escala = 1 } = {}) {
  const [w, h, d] = TAM[tipo] || TAM.movil;
  px = px ?? (tipo === 'valla' || escala > 1.5 ? 1400 : 720);
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round((px * h) / w);
  const ctx = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const brillo = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.05, roughness: 0.15, metalness: 0 });
  const cuerpo = mat.plastico(carcasa, 0.35), g = grupo();
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(w, h), brillo);
  const panel = new THREE.Group();
  if (tipo === 'movil') {
    panel.add(cajaR(w + 0.006, h + 0.006, d, 0.009, cuerpo)); cara.position.z = d / 2 + 0.0004; panel.add(cara);
    panel.position.y = (h + 0.006) / 2; g.add(panel);
  } else if (tipo === 'portatil') {
    g.add(en(cajaR(w + 0.02, 0.012, h + 0.04, 0.006, mat.metal(0xb9bec4, 0.35)), 0, 0.006, 0));
    g.add(en(caja(w * 0.85, 0.001, h * 0.45, mat.mate(0x2a2b2e)), 0, 0.0125, -0.02));
    panel.add(en(cajaR(w + 0.02, h + 0.02, 0.008, 0.006, mat.metal(0xb9bec4, 0.35)), 0, (h + 0.02) / 2, 0));
    cara.position.set(0, (h + 0.02) / 2, 0.0045); panel.add(cara);
    panel.position.z = -(h + 0.04) / 2; panel.rotation.x = -0.25; g.add(panel);
  } else if (tipo === 'valla') {
    // una pantalla grande de pie sobre dos postes de metal (como un panel de información)
    const pm = mat.metal(0x3a3e44, 0.45), alto = 1.1;
    for (const sx of [-1, 1]) g.add(en(cajaR(0.16, alto + h / 2, 0.16, 0.03, pm), sx * w * 0.36, (alto + h / 2) / 2, -d / 2 - 0.08));
    panel.add(en(cajaR(w + 0.14, h + 0.14, d, 0.04, cuerpo), 0, 0, 0));
    cara.position.z = d / 2 + 0.002; panel.add(cara);
    panel.position.set(0, alto + h / 2, 0); g.add(panel);
  } else {
    const pie = tipo === 'tele' ? 0.08 : 0.16;
    g.add(en(cajaR(w * 0.35, 0.02, 0.2, 0.008, mat.metal(0x2a2b2e, 0.4)), 0, 0.01, 0));
    g.add(en(caja(0.04, pie + 0.05, 0.02, mat.metal(0x2a2b2e, 0.4)), 0, (pie + 0.05) / 2, -0.03));
    panel.add(en(cajaR(w + 0.02, h + 0.02, d, 0.006, cuerpo), 0, 0, 0));
    cara.position.z = d / 2 + 0.0005; panel.add(cara);
    panel.position.set(0, pie + h / 2, 0); g.add(panel);
  }
  sombras(g); cara.castShadow = false; cara.userData.sinAO = true;
  g.scale.setScalar(escala);
  let ultimo = null;
  g.set = (t) => { const k = Math.round(t * 30); if (k === ultimo) return; ultimo = k; dibuja(ctx, c.width, c.height, t); tex.needsUpdate = true; };
  g.panel = panel; g.cara = cara; g.medidas = { w: w * escala, h: h * escala };
  g.set(0);
  return g;
}
// una interfaz neutra: cabecera, tarjetas y una barra que se llena (para ver que la pantalla vive)
export function interfaz(x, W, H, t) {
  const u = W / 100;
  x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#2f6fd6'; x.fillRect(0, 0, W, 14 * u);
  x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(6 * u, 5 * u, 30 * u, 4 * u);
  const filas = Math.max(2, Math.floor((H - 20 * u) / (22 * u)));
  for (let i = 0; i < filas; i++) {
    const y = 20 * u + i * 22 * u;
    x.fillStyle = '#ffffff'; x.fillRect(6 * u, y, 88 * u, 18 * u);
    x.fillStyle = ['#d9483b', '#2f8f6b', '#f2b84b', '#7b4fc9'][i % 4]; x.beginPath(); x.arc(14 * u, y + 9 * u, 5 * u, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#c9ccd2'; x.fillRect(24 * u, y + 5 * u, 50 * u, 3 * u); x.fillRect(24 * u, y + 10 * u, 34 * u, 3 * u);
  }
  const k = (t * 0.35) % 1;
  x.fillStyle = '#dfe3ea'; x.fillRect(6 * u, H - 10 * u, 88 * u, 3 * u);
  x.fillStyle = '#2f6fd6'; x.fillRect(6 * u, H - 10 * u, 88 * u * k, 3 * u);
}

// un terminal (texto monoespaciado sobre fondo oscuro): para dibuja() de una pantalla. lineas: [[texto, color], ...]
// o una función (t) => lineas; la última línea puede ir escribiéndose: escribe = [texto, desde, hasta] (segundos).
// Letra: JetBrains Mono (Mono, en motor/fonts con su licencia OFL). Úsala así:
//   pantalla({ tipo: 'valla', dibuja: (x, W, H, t) => consola(x, W, H, t, { lineas, escribe: ['> hola', 0.2, 1.4] }) })
export function consola(x, W, H, t, { lineas = [], escribe = null, cursor = true, tam = 7, fondo = '#101317', barra = '#1f232a' } = {}) {
  const u = W / 100, L = typeof lineas === 'function' ? lineas(t) : lineas, lh = tam * 1.45 * u;
  x.fillStyle = fondo; x.fillRect(0, 0, W, H);
  x.fillStyle = barra; x.fillRect(0, 0, W, 7 * u);
  ['#e5483b', '#ffc83d', '#2fae66'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc((4 + i * 4) * u, 3.5 * u, 1.3 * u, 0, 7); x.fill(); });
  x.font = `500 ${tam * u}px Mono, monospace`; x.textBaseline = 'middle';
  let y = 7 * u + lh * 0.9;
  const todas = [...L];
  if (escribe) { const [txt, a, b] = escribe; const n = Math.round(txt.length * Math.min(1, Math.max(0, (t - a) / (b - a)))); todas.unshift([txt.slice(0, n), '#f2f2ee', true]); }
  for (const [txt, col = '#c9ced6', activa] of todas) {
    x.fillStyle = col; x.fillText(txt, 4 * u, y);
    if (activa && cursor && Math.floor(t * 2.5) % 2 === 0) { const w = x.measureText(txt).width; x.fillRect(4 * u + w + 0.6 * u, y - tam * 0.5 * u, tam * 0.55 * u, tam * u); }
    y += lh; if (y > H) break;
  }
}

// ---------- dinero: una moneda y un billete genéricos (sin diseño de ninguna moneda real) ----------
// moneda({ radio, grueso, color: 'oro' | 'plata' | 'bimetal', valor }): de canto en y (tumbada), con su cordón y la
// cifra en relieve. Para que se lea en un bloque de 6 a 14 m, como DATO: radio de 0,3 a 0,6 m (ver la guía, escala).
const texMoneda = new Map();
function caraMoneda(valor) {
  if (texMoneda.has(valor)) return texMoneda.get(valor);
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = '#b8b8b8'; x.lineWidth = 14; x.beginPath(); x.arc(256, 256, 218, 0, 7); x.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillStyle = '#c4c4c4'; x.beginPath(); x.arc(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190, 10, 0, 7); x.fill(); }
  x.fillStyle = '#d8d8d8'; x.font = '800 210px Rotulo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(valor), 256, 268);
  const g = x.getImageData(0, 0, 512, 512).data, alto = new Float32Array(512 * 512);
  for (let i = 0; i < alto.length; i++) alto[i] = g[i * 4] / 255;
  const n = document.createElement('canvas'); n.width = n.height = 512; const y = n.getContext('2d'), img = y.createImageData(512, 512), d = img.data;
  const A = (i, j) => alto[Math.min(511, Math.max(0, j)) * 512 + Math.min(511, Math.max(0, i))];
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const dx = (A(i + 1, j) - A(i - 1, j)) * 3, dy = (A(i, j + 1) - A(i, j - 1)) * 3, l = Math.hypot(dx, dy, 1), k = (j * 512 + i) * 4; d[k] = (-dx / l * 0.5 + 0.5) * 255; d[k + 1] = (dy / l * 0.5 + 0.5) * 255; d[k + 2] = (1 / l * 0.5 + 0.5) * 255; d[k + 3] = 255; }
  y.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(n); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  texMoneda.set(valor, t); return t;
}
export function moneda({ radio = 0.4, grueso = null, color = 'bimetal', valor = '1' } = {}) {
  const gr = grueso ?? radio * 0.12, oro = mat.oro(), plata = mat.plata(), g = grupo();
  const nm = caraMoneda(valor);
  const caraM = (base) => { const m = base.clone(); m.normalMap = nm; m.normalScale = new THREE.Vector2(1.2, 1.2); return m; };
  const ext = color === 'plata' ? plata : oro, int = color === 'oro' ? oro : plata;
  // el canto, con su cordón (estrías)
  const canto = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, gr, 96, 1, true), mat.metal(color === 'plata' ? 0xdfe3e8 : 0xf0c058, 0.3)); g.add(canto);
  // las dos caras: un disco con la cifra en relieve; si es bimetálica, el centro de otro metal
  for (const lado of [1, -1]) {
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(radio, 96), caraM(ext)); tapa.rotation.x = -lado * Math.PI / 2; tapa.position.y = lado * gr / 2; g.add(tapa);
    if (color === 'bimetal') { const cen = new THREE.Mesh(new THREE.CircleGeometry(radio * 0.64, 72), caraM(int)); cen.rotation.x = -lado * Math.PI / 2; cen.position.y = lado * (gr / 2 + 0.0015); g.add(cen);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.645, gr * 0.06, 8, 72), ext); aro.rotation.x = Math.PI / 2; aro.position.y = lado * gr / 2; g.add(aro); }
    const borde = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.97, gr * 0.12, 8, 96), ext); borde.rotation.x = Math.PI / 2; borde.position.y = lado * gr / 2; g.add(borde);
  }
  sombras(g); g.radio = radio; g.grueso = gr;
  return g;
}
// una pila de monedas tumbadas (n), con un poco de desorden; .set(k): cuántas hay (de 0 a 1, crecen desde abajo)
export function pila({ n = 10, radio = 0.4, color = 'bimetal', seed = 1 } = {}) {
  const r = azar(seed), g = grupo(), ms = [];
  for (let i = 0; i < n; i++) { const m = moneda({ radio, color }); m.position.set((r() - 0.5) * radio * 0.08, m.grueso * (i + 0.5) * 1.02, (r() - 0.5) * radio * 0.08); m.rotation.y = r() * 6; g.add(m); ms.push(m); }
  g.set = (k = 1) => ms.forEach((m, i) => { m.visible = i < Math.round(k * n); });
  g.alto = n * ms[0].grueso * 1.02;
  return g;
}
// un billete genérico: papel con un color, una cifra y una banda; ancho en metros (0,14 de verdad; como dato, 1 a 3)
export function billete({ ancho = 1.4, color = '#5aa06a', valor = '10' } = {}) {
  const alto = ancho * 0.52, c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * 0.52);
  const x = c.getContext('2d'), W = c.width, H = c.height;
  x.fillStyle = color; x.fillRect(0, 0, W, H);
  const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0.15)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 10; x.strokeRect(22, 22, W - 44, H - 44);
  for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 2; x.beginPath(); x.ellipse(W * 0.62, H * 0.5, 40 + i * 6, 20 + i * 4, 0, 0, 7); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(W * 0.3, 0, 26, H);
  x.fillStyle = '#ffffff'; x.font = `800 ${H * 0.42}px Rotulo, sans-serif`; x.textBaseline = 'middle'; x.fillText(String(valor), W * 0.06, H * 0.36);
  x.font = `800 ${H * 0.16}px Rotulo, sans-serif`; x.textAlign = 'right'; x.fillText(String(valor), W * 0.94, H * 0.82);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, normalMap: (() => { const n = mat.tela(0xffffff).normalMap; return n; })(), normalScale: new THREE.Vector2(0.15, 0.15) });
  const geo = new THREE.BoxGeometry(ancho, 0.004 * (ancho / 0.14) * 0.1 + 0.002, alto, 24, 1, 12);
  // una curva suave (el papel no está plano)
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin((p.getX(i) / ancho + 0.5) * Math.PI) * ancho * 0.03);
  geo.computeVertexNormals();
  const b = new THREE.Mesh(geo, m); b.castShadow = b.receiveShadow = true;
  return grupo(b);
}

// ---------- una estantería que se monta: dos laterales, baldas, un fondo y sus tornillos ----------
// estanteria({ ancho, alto, fondo, baldas, madera }): .piezas = [{ o, sitio: [x, y, z], giro }] para montarla (cada pieza
// sale de un sitio y llega al suyo); .set(k) la monta toda de 0 (piezas en el suelo, en un montón) a 1 (montada).
// .tuerce(k): se va de lado (montada a medias o mal). Mira a +z, apoyada en y = 0.
export function estanteria({ ancho = 0.9, alto = 1.8, fondo = 0.34, baldas = 4, madera = 'pino', fondoColor = 0xe9e2d4, seed = 2 } = {}) {
  const M = mat.madera(madera), F = mat.pintura(fondoColor), g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const gr = 0.025, piezas = [], r = azar(seed);
  const pon = (o, sitio, dePie = false) => { cuerpo.add(o); piezas.push({ o, sitio, dePie }); };
  pon(cajaR(gr, alto, fondo, 0.004, M, 0.6), [-ancho / 2 + gr / 2, alto / 2, 0], true);
  pon(cajaR(gr, alto, fondo, 0.004, M, 0.6), [ancho / 2 - gr / 2, alto / 2, 0], true);
  for (let i = 0; i < baldas; i++) pon(cajaR(ancho - gr * 2, gr, fondo - 0.01, 0.004, M, 0.6), [0, 0.06 + (i * (alto - 0.1)) / (baldas - 1), 0]);
  pon(caja(ancho, alto, 0.006, F, 0.6), [0, alto / 2, -fondo / 2 + 0.003], 'fondo');
  // el montón del suelo: cada pieza tumbada, apilada
  piezas.forEach((p, i) => { p.suelo = [(r() - 0.5) * 0.2, 0.02 + i * 0.03, 0.6 + (r() - 0.5) * 0.1]; p.giroSuelo = p.dePie === 'fondo' ? [Math.PI / 2, r() * 0.3, 0] : p.dePie ? [0, r() * 0.3, Math.PI / 2] : [0, r() * 0.3, 0]; });
  // los tornillos de las baldas (pequeños, de latón)
  const tor = mat.oro(0xd9b158, 0.3);
  for (let i = 0; i < baldas; i++) for (const sx of [-1, 1]) { const t = en(cil(0.008, 0.008, 0.004, tor, 8), sx * (gr / 2 + 0.001), 0.06 + (i * (alto - 0.1)) / (baldas - 1) - alto / 2, 0.1); t.rotation.z = Math.PI / 2; piezas[sx < 0 ? 0 : 1].o.add(t); }
  sombras(g);
  g.piezas = piezas;
  g.set = (k = 1, desde = null) => piezas.forEach((p, i) => {
    const a = i / piezas.length * 0.7, u = Math.min(1, Math.max(0, (k - a) / 0.3)), e = u * u * (3 - 2 * u), s0 = desde ? desde(p, i) : p.suelo;
    p.o.position.set(s0[0] + (p.sitio[0] - s0[0]) * e, s0[1] + (p.sitio[1] - s0[1]) * e + Math.sin(Math.PI * e) * 0.35, s0[2] + (p.sitio[2] - s0[2]) * e);
    p.o.rotation.set(p.giroSuelo[0] * (1 - e), p.giroSuelo[1] * (1 - e) + Math.sin(Math.PI * e) * 0.4, p.giroSuelo[2] * (1 - e));
  });
  g.tuerce = (k = 1) => { cuerpo.rotation.z = -0.16 * k; cuerpo.position.x = 0.04 * k; };
  g.set(1);
  return g;
}

// ---------- un bloque de hielo: cantos redondeados, translúcido, con burbujas dentro ----------
// lado (m); .material para cambiarlo (de agua a hielo: color y opacidad)
export function hielo({ lado = 1, redondeo = 0.09, burbujas = 40, seed = 3 } = {}) {
  const m = mat.hielo().clone(), g = grupo(), r = azar(seed);
  const cubo = cajaR(lado, lado, lado, lado * redondeo, m, 0.5); cubo.userData.sinAO = true; cubo.castShadow = false; g.add(cubo);   // translúcido: no hace sombra de bloque
  const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, transparent: true, opacity: 0.55, emissive: 0xdfefff, emissiveIntensity: 0.25 });
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), bm, burbujas); im.userData.sinAO = true;
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < burbujas; i++) { const s = lado * (0.006 + r() ** 3 * 0.03); m4.compose(new THREE.Vector3((r() - 0.5) * lado * 0.7, (r() - 0.5) * lado * 0.7, (r() - 0.5) * lado * 0.7), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m4); }
  g.add(im); g.material = m; g.cubo = cubo; g.burbujas = im;
  return g;
}

// la lista de lo que hay, para las muestras
export const OBJETOS = { mesa, silla, sofa, lampara, planta, caja_carton, coche, farola, estanteria };
// (aquí no hay más objetos a propósito: lo de un tema se hace en el proyecto con las formas base, como estos. Moneda,
// billete, estantería y hielo están porque salen en muchísimos temas: dinero, muebles, frío.)
