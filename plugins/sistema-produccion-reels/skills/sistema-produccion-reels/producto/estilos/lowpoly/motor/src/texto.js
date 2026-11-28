// texto.js: la letra del look y todo lo que va pegado a la pantalla (el «HUD», como en un juego de PlayStation).
// La letra es de píxel (5 × 7, con tildes, ñ, ¿ y ¡) y se dibuja en la misma imagen pequeña de 360 × 640 que el 3D:
// cada píxel de la letra es un píxel gordo de la pantalla. Nunca letras suaves dentro de la imagen.
// La base de la letra (A-Z, 0-9) es de claude-animation-skills (MIT, LICENCIA-claude-animation-skills.txt); el resto,
// los signos, las tildes y los iconos, son de este look.
import * as THREE from 'three';

const G = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'], J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.###.', '#...#', '#....', '.###.', '....#', '#...#', '.###.'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'], X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'], Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], 3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], 9: ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  '-': ['....', '....', '....', '####', '....', '....', '....'], '.': ['.', '.', '.', '.', '.', '.', '#'], ',': ['..', '..', '..', '..', '..', '.#', '#.'],
  ':': ['.', '.', '#', '.', '.', '#', '.'], ';': ['..', '..', '.#', '..', '..', '.#', '#.'], '!': ['#', '#', '#', '#', '#', '.', '#'], '¡': ['#', '.', '#', '#', '#', '#', '#'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'], '¿': ['..#..', '.....', '..#..', '.#...', '#....', '#...#', '.###.'],
  '%': ['##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##'], '€': ['..###', '.#...', '####.', '.#...', '####.', '.#...', '..###'],
  '$': ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'], '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['....', '....', '####', '....', '####', '....', '....'], '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  '(': ['..#', '.#.', '#..', '#..', '#..', '.#.', '..#'], ')': ['#..', '.#.', '..#', '..#', '..#', '.#.', '#..'],
  '*': ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'], '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.####'], '_': ['....', '....', '....', '....', '....', '....', '####'],
  "'": ['#', '#', '.', '.', '.', '.', '.'], '"': ['#.#', '#.#', '...', '...', '...', '...', '...'], '·': ['.', '.', '.', '#', '.', '.', '.'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'], '×': ['.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....'],
  '<': ['...#', '..#.', '.#..', '#...', '.#..', '..#.', '...#'], '>': ['#...', '.#..', '..#.', '...#', '..#.', '.#..', '#...'],
  '→': ['......', '...#..', '....#.', '######', '....#.', '...#..', '......'], '←': ['......', '..#...', '.#....', '######', '.#....', '..#...', '......'],
  '↑': ['..#..', '.###.', '#.#.#', '..#..', '..#..', '..#..', '..#..'], '↓': ['..#..', '..#..', '..#..', '..#..', '#.#.#', '.###.', '..#..'],
  'º': ['.#.', '#.#', '.#.', '...', '...', '...', '...'], '°': ['.#.', '#.#', '.#.', '...', '...', '...', '...'],
};
// tildes: la letra de base y la marca encima (en las dos filas de arriba)
const MARCA = { agudo: ['...#.', '..#..'], tilde: ['.##.#', '#..#.'], dieresis: ['.....', '.#.#.'] };
const TILDES = { 'Á': ['A', 'agudo'], 'É': ['E', 'agudo'], 'Í': ['I', 'agudo'], 'Ó': ['O', 'agudo'], 'Ú': ['U', 'agudo'], 'Ñ': ['N', 'tilde'], 'Ü': ['U', 'dieresis'] };

// Lo que ocupa un texto, en píxeles de la imagen pequeña (s = tamaño: cada píxel de la letra son s × s)
export function medida(str, s = 2) {
  let w = 0;
  for (const ch of String(str).toUpperCase()) { const gl = G[(TILDES[ch] || [ch])[0]]; w += ch === ' ' ? 3 : gl ? gl[0].length + 1 : 4; }
  return { ancho: Math.max(0, w - 1) * s, alto: 7 * s };
}
// Dibuja el texto en un contexto 2D de píxel (x, y: esquina de arriba a la izquierda de la letra sin tilde)
export function letras(g, str, x, y, s, color) {
  g.fillStyle = color;
  for (const ch of String(str).toUpperCase()) {
    if (ch === ' ') { x += 3 * s; continue; }
    const [base, marca] = TILDES[ch] || [ch], gl = G[base];
    if (!gl) { x += 4 * s; continue; }
    const w = gl[0].length;
    gl.forEach((fila, j) => { for (let i = 0; i < w; i++) if (fila[i] === '#') g.fillRect(x + i * s, y + j * s, s, s); });
    if (marca) MARCA[marca].forEach((fila, j) => { for (let i = 0; i < 5; i++) if (fila[i] === '#') g.fillRect(x + (i - (5 - w) / 2 | 0) * s, y + (j - 3) * s, s, s); });
    x += (w + 1) * s;
  }
}

// Los iconos: dibujos de 7 a 9 píxeles. k = contorno, a = color principal, b = brillo, c = sombra.
export const ICONOS = {
  bien: ['.......kk', '......kak', 'kk...kak.', 'kak.kak..', '.kakak...', '..kak....', '...k.....'],
  mal: ['kk...kk', 'kak.kak', '.kakak.', '..kak..', '.kakak.', 'kak.kak', 'kk...kk'],
  corazon: ['.kkk.kkk.', 'kabakaaak', 'kbaaaaaak', 'kaaaaaaak', '.kaaaaak.', '..kaaak..', '...kak...', '....k....'],
  estrella: ['....k....', '...kak...', 'kkkaaakkk', 'kaaaaaaak', '.kaaaaak.', '..kaaak..', '.kaakaak.', '.kak.kak.', '.kk...kk.'],
  moneda: ['..kkkk..', '.kbbaak.', 'kbaaaack', 'kaaccack', 'kaacaack', 'kaaaacck', '.kaccck.', '..kkkk..'],
  reloj: ['..kkkkk..', '.kbbbbbk.', 'kbbbkbbbk', 'kbbbkbbbk', 'kbbbkkkbk', 'kbbbbbbbk', 'kbbbbbbbk', '.kbbbbbk.', '..kkkkk..'],
  alerta: ['....k....', '...kak...', '...kak...', '..kakak..', '..kakak..', '.kaaaaak.', '.kaakaak.', 'kkkkkkkkk'],
  rayo: ['...kk', '..kak', '.kak.', 'kaakk', 'kkaak', '.kak.', 'kak..', 'kk...'],
  lupa: ['.kkkk...', 'kbbaak..', 'kbaaak..', 'kaaaak..', '.kkkkk..', '....kak.', '.....kak', '......kk'],
  bombilla: ['.kkkkk.', 'kbbaaak', 'kbaaaak', 'kaaaaak', '.kaaak.', '..kak..', '.kkkkk.', '.kccck.', '..kkk..'],
  casa: ['....k....', '...kak...', '..kaaak..', '.kaaaaak.', 'kkkkkkkkk', '.kbbbbbk.', '.kbbkbbk.', '.kkkkkkk.'],
  persona: ['..kkk..', '.kaaak.', '.kaaak.', '..kkk..', '.kbbbk.', 'kbbbbbk', 'kbbbbbk', 'kkkkkkk'],
};
const tono = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
export function icono(g, nombre, x, y, s = 3, color = '#ffd23f') {
  const d = ICONOS[nombre]; if (!d) throw new Error(`No hay icono «${nombre}». Hay: ${Object.keys(ICONOS).join(', ')}`);
  const P = { k: '#140c08', a: color, b: tono(color, 1.35), c: tono(color, 0.65) };
  d.forEach((fila, j) => { for (let i = 0; i < fila.length; i++) if (P[fila[i]]) { g.fillStyle = P[fila[i]]; g.fillRect(x + i * s, y + j * s, s, s); } });
  return { ancho: d[0].length * s, alto: d.length * s };
}

// La zona buena del HUD (píxeles pequeños): fuera de lo que tapa Instagram y por encima de los subtítulos (y 415 a
// 445). hud.etiqueta se mete sola dentro; lo demás (texto, cifra, ventana) lo colocas tú dentro de ella.
export const ZONA = { x0: 20, x1: 316, y0: 100, y1: 410 };
// Colores de los rótulos
export const TINTA = { amarillo: '#fff21a', blanco: '#ffffff', crema: '#f7ecd0', negro: '#140c08', rojo: '#ff5a44', verde: '#7cf05a', azul: '#5ab4ff', rosa: '#ff8ac8', naranja: '#ffa040' };
const VENTANAS = {
  azul: { arriba: '#2a44a8', abajo: '#0c1440', borde: '#e8ecff', sombra: '#05081c', tinta: '#ffffff' },
  crema: { arriba: '#f7efda', abajo: '#e2d2ac', borde: '#2b2b2b', sombra: '#5c3f2c', tinta: '#1c1410' },
  negro: { arriba: '#262a30', abajo: '#0a0b0d', borde: '#c8c8c8', sombra: '#000000', tinta: '#fff21a' },
  rojo: { arriba: '#d7473a', abajo: '#7a1e18', borde: '#ffe2bc', sombra: '#2a0806', tinta: '#ffffff' },
  verde: { arriba: '#3e8a4a', abajo: '#173a20', borde: '#e2ffd0', sombra: '#06140a', tinta: '#ffffff' },
};

// El HUD de un fotograma. main.js lo limpia antes de cada update y se lo pasa al plano: update(lt, t, hud).
// Todas las medidas en píxeles de la imagen pequeña: x de 0 a 360, y de 0 a 640 (× 3 en el vídeo).
// La zona buena: x de 20 a 316, y de 100 a 410 (los subtítulos van hacia y 430; Instagram tapa por arriba de y 90,
// por debajo de y 480 y a la derecha de x 316 desde y 350).
export class Hud {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.g.imageSmoothingEnabled = false; this.camara = null; }
  limpia() { this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.globalAlpha = 1; this.g.clearRect(0, 0, this.c.width, this.c.height); }
  // dónde cae en la pantalla un punto del mundo: { x, y, delante }
  proyecta(p) {
    const c = this.camara; c.updateMatrixWorld(); c.updateProjectionMatrix();
    const v = (p.isVector3 ? p.clone() : new THREE.Vector3(...p)).project(c);
    return { x: Math.round((v.x + 1) / 2 * this.c.width), y: Math.round((1 - v.y) / 2 * this.c.height), delante: v.z < 1 };
  }
  // texto(str, x, y, { tam: 3, color, borde, alinear: 'izq'|'centro'|'der', sombra: true, op })
  // Con borde de 1 píxel oscuro alrededor y una sombra abajo: se lee sobre cualquier fondo.
  texto(str, x, y, o = {}) {
    const s = o.tam ?? 3, g = this.g, { ancho } = medida(str, s);
    const x0 = Math.round(o.alinear === 'centro' ? x - ancho / 2 : o.alinear === 'der' ? x - ancho : x), y0 = Math.round(y);
    g.globalAlpha = o.op ?? 1;
    const b = o.borde ?? TINTA.negro;
    if (b) {
      if (o.sombra !== false) letras(g, str, x0 + 1, y0 + 2, s, b);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) letras(g, str, x0 + dx, y0 + dy, s, b);
    }
    letras(g, str, x0, y0, s, o.color ?? TINTA.blanco);
    g.globalAlpha = 1;
    return { x: x0, y: y0, ancho, alto: 7 * s };
  }
  // ventana(x, y, ancho, alto, { estilo: 'azul'|'crema'|'negro'|'rojo'|'verde', op, abre: 0..1 })
  // La caja de diálogo de los juegos de rol: degradado en bandas, borde claro de 1 px, esquinas mordidas, sombra dura.
  ventana(x, y, w, h, o = {}) {
    const E = VENTANAS[o.estilo || 'azul'], g = this.g, k = o.abre ?? 1;
    if (k <= 0) return;
    const hh = Math.max(4, Math.round(h * k)), yy = Math.round(y + (h - hh) / 2);
    x = Math.round(x); w = Math.round(w);
    g.globalAlpha = o.op ?? 1;
    g.fillStyle = E.sombra; g.fillRect(x + 3, yy + 3, w, hh);
    const bandas = Math.max(2, Math.round(hh / 6));
    const c0 = new THREE.Color(E.arriba), c1 = new THREE.Color(E.abajo), c = new THREE.Color();
    for (let i = 0; i < bandas; i++) { c.copy(c0).lerp(c1, i / (bandas - 1)); g.fillStyle = '#' + c.getHexString(); const a = Math.round(i * hh / bandas), b = Math.round((i + 1) * hh / bandas); g.fillRect(x, yy + a, w, b - a); }
    g.fillStyle = E.borde;
    g.fillRect(x + 2, yy, w - 4, 1); g.fillRect(x + 2, yy + hh - 1, w - 4, 1); g.fillRect(x, yy + 2, 1, hh - 4); g.fillRect(x + w - 1, yy + 2, 1, hh - 4);
    g.fillRect(x + 1, yy + 1, 1, 1); g.fillRect(x + w - 2, yy + 1, 1, 1); g.fillRect(x + 1, yy + hh - 2, 1, 1); g.fillRect(x + w - 2, yy + hh - 2, 1, 1);
    g.fillStyle = E.sombra; g.fillRect(x + 3, yy + hh - 3, w - 6, 1); g.fillRect(x + w - 3, yy + 3, 1, hh - 6);
    g.globalAlpha = 1;
    return E;
  }
  // dialogo(str, x, y, ancho, k, { estilo, tam: 2, nombre }): una ventana con el texto que se va escribiendo
  // (k de 0 a 1: la parte escrita). Parte las líneas sola. Con nombre, una pestaña encima (quién habla).
  dialogo(str, x, y, w, k = 1, o = {}) {
    const s = o.tam ?? 2, pad = 8, lineas = partir(str, w - pad * 2, s), alto = lineas.length * 10 * s + pad * 2 - 3 * s;
    const E = this.ventana(x, y, w, alto, o);
    let quedan = Math.floor(String(str).length * Math.min(1, k) + 0.001);
    lineas.forEach((l, i) => { const v = l.slice(0, Math.max(0, quedan)); quedan -= l.length + 1; if (v) this.texto(v, x + pad, y + pad + i * 10 * s, { tam: s, color: o.color ?? E.tinta, borde: o.estilo === 'crema' ? null : TINTA.negro, sombra: false }); });
    if (k >= 1 && o.cursor !== false && Math.floor((o.t ?? 0) * 3) % 2 === 0) { this.g.fillStyle = E.tinta; this.g.fillRect(x + w - pad - 2 * s, y + alto - pad + s, 3 * s, 2 * s); }
    if (o.nombre) { const m = medida(o.nombre, 2); this.ventana(x + 6, y - 22, m.ancho + 14, 20, { estilo: o.estiloNombre || 'crema' }); this.texto(o.nombre, x + 13, y - 16, { tam: 2, color: '#1c1410', borde: null }); }
    return { alto };
  }
  // cifra(valor, x, y, { tam: 8, color: amarillo, alinear: 'centro', prefijo, sufijo, decimales, ventana }):
  // un número grande de arcade, con un bisel de 3 píxeles hacia abajo. Para que cuente, pásale el valor del segundo t.
  // ventana: 'negro' (o 'azul'...) la pone dentro de una ventana: úsala siempre que debajo haya un dibujo con detalle.
  // Una cifra que cambia de valor mantiene el mismo estilo de principio a fin (cambia el número, no la ventana); si
  // quieres marcar el remate, solo el valor final cambia de color.
  // y es el borde de arriba del número: con ventana, la ventana empieza 1,2 × tam más arriba (no la subas de y 100).
  cifra(valor, x, y, o = {}) {
    const s = o.tam ?? 8, dec = o.decimales ?? 0;
    const n = typeof valor === 'number' ? valor.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : String(valor);
    const str = `${o.prefijo ?? ''}${n}${o.sufijo ?? ''}`, { ancho } = medida(str, s);
    const x0 = Math.round(o.alinear === 'izq' ? x : o.alinear === 'der' ? x - ancho : x - ancho / 2), y0 = Math.round(y), g = this.g;
    // ventana: 'negro' | 'azul' | ... pone una ventana detrás (con un dibujo con mucho detalle debajo, siempre)
    if (o.ventana) { const pad = Math.max(6, Math.round(s * 1.2)); this.ventana(x0 - pad, y0 - pad, ancho + pad * 2 + 4, 7 * s + pad * 2 + 4, { estilo: o.ventana, op: o.op, abre: o.abre }); }
    g.globalAlpha = o.op ?? 1;
    const fondo = o.fondo ?? '#140c08', bisel = o.bisel ?? tono(o.color ?? TINTA.amarillo, 0.45);
    for (let d = 3; d >= 1; d--) letras(g, str, x0 + d, y0 + d, s, bisel);
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2], [-2, 2], [2, 2], [4, 4]]) letras(g, str, x0 + dx, y0 + dy, s, fondo);
    for (let d = 3; d >= 1; d--) letras(g, str, x0 + d, y0 + d, s, bisel);
    letras(g, str, x0, y0, s, o.color ?? TINTA.amarillo);
    g.globalAlpha = 1;
    return { x: x0, ancho, alto: 7 * s };
  }
  // linea(x0, y0, x1, y1, color, grosor): una línea de píxeles, sin suavizar
  linea(x0, y0, x1, y1, color = TINTA.blanco, gr = 1) {
    const g = this.g; g.fillStyle = color; x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let i = 0; i < 2000; i++) { g.fillRect(x0 - (gr >> 1), y0 - (gr >> 1), gr, gr); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  // flecha(x0, y0, x1, y1, { color, grosor: 3, k }): una flecha de píxeles que crece de 0 a k (de 0 a 1)
  flecha(x0, y0, x1, y1, o = {}) {
    const k = o.k ?? 1; if (k <= 0) return;
    const gr = o.grosor ?? 3, col = o.color ?? TINTA.amarillo, xe = x0 + (x1 - x0) * k, ye = y0 + (y1 - y0) * k;
    const a = Math.atan2(ye - y0, xe - x0), L = 5 * gr, pts = (d) => [xe - L * Math.cos(a + d), ye - L * Math.sin(a + d)];
    const [ax, ay] = pts(0.6), [bx, by] = pts(-0.6);
    for (const [c, ex] of [[TINTA.negro, 2], [col, 0]]) {
      this.linea(x0, y0, xe, ye, c, gr + ex); this.linea(xe, ye, ax, ay, c, gr + ex); this.linea(xe, ye, bx, by, c, gr + ex);
    }
  }
  // etiqueta(str, punto, { dx: 40, dy: -50, tam: 2, estilo: 'crema', k }): un rótulo unido con una línea a una cosa del
  // mundo (punto: [x, y, z] o Vector3). En el punto, un cuadrito que parpadea. k de 0 a 1: la línea crece y el rótulo se abre.
  etiqueta(str, punto, o = {}) {
    const p = this.proyecta(punto); if (!p.delante) return;
    const k = o.k ?? 1; if (k <= 0) return;
    const s = o.tam ?? 2, m = medida(str, s), W = m.ancho + 12, H = m.alto + 10, Z = ZONA;
    // si no cabe por un lado, se va al otro: en horizontal y en vertical (nunca por encima de y 100 ni por debajo
    // de y 410, donde están Instagram y los subtítulos); y al final se mete dentro de la zona buena
    let dx = o.dx ?? 40, dy = o.dy ?? -50;
    if (dx >= 0 && p.x + dx + W > Z.x1) dx = -Math.abs(dx); else if (dx < 0 && p.x + dx - W < Z.x0) dx = Math.abs(dx);
    if (dy < 0 && p.y + dy - H / 2 < Z.y0) dy = Math.abs(dy); else if (dy > 0 && p.y + dy + H / 2 > Z.y1) dy = -Math.abs(dy);
    const lx = p.x + dx * Math.min(1, k * 2), ly = p.y + dy * Math.min(1, k * 2);
    let x = dx >= 0 ? lx : lx - W, y = ly - H / 2;
    x = Math.max(Z.x0, Math.min(Z.x1 - W, x)); y = Math.max(Z.y0, Math.min(Z.y1 - H, y));
    const ex = Math.max(x, Math.min(x + W, lx)), ey = Math.max(y, Math.min(y + H, ly));
    this.linea(p.x, p.y, ex, ey, TINTA.negro, 3); this.linea(p.x, p.y, ex, ey, o.color ?? TINTA.blanco, 1);
    this.g.fillStyle = TINTA.negro; this.g.fillRect(p.x - 3, p.y - 3, 6, 6);
    this.g.fillStyle = Math.floor((o.t ?? 0) * 4) % 2 ? TINTA.amarillo : TINTA.blanco; this.g.fillRect(p.x - 2, p.y - 2, 4, 4);
    if (k > 0.45) {
      const ab = Math.min(1, (k - 0.45) / 0.3);
      const E = this.ventana(x, y, W, H, { estilo: o.estilo || 'crema', abre: ab });
      if (ab >= 1) this.texto(str, x + 6, y + 5, { tam: s, color: E.tinta, borde: o.estilo === 'crema' || !o.estilo ? null : TINTA.negro, sombra: false });
    }
  }
  // barra(x, y, ancho, alto, valor 0..1, { color, fondo, segmentos: 10 }): una barra de vida o de carga, a trozos
  barra(x, y, w, h, v, o = {}) {
    const g = this.g, n = o.segmentos ?? 10, col = o.color ?? TINTA.verde;
    g.fillStyle = TINTA.negro; g.fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle = o.fondo ?? '#3a2a1f'; g.fillRect(x, y, w, h);
    const lleno = Math.round(n * Math.max(0, Math.min(1, v))), sw = (w - (n - 1) * 2) / n;
    for (let i = 0; i < lleno; i++) { const xi = Math.round(x + i * (sw + 2)); g.fillStyle = col; g.fillRect(xi, y, Math.round(sw), h); g.fillStyle = tono(col, 1.4); g.fillRect(xi, y, Math.round(sw), Math.max(1, h / 4 | 0)); g.fillStyle = tono(col, 0.6); g.fillRect(xi, y + h - Math.max(1, h / 4 | 0), Math.round(sw), Math.max(1, h / 4 | 0)); }
  }
  icono(nombre, x, y, o = {}) { const s = o.tam ?? 3, d = ICONOS[nombre]; return icono(this.g, nombre, Math.round(o.centro ? x - d[0].length * s / 2 : x), Math.round(o.centro ? y - d.length * s / 2 : y), s, o.color); }
  // trama(k, color): cubre la pantalla con una trama de Bayer (de 0 a 1). Es el fundido del look (main.js la usa).
  trama(k, color = '#000000') {
    if (k <= 0) return; const g = this.g, BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], c = 4;
    g.fillStyle = color; if (k >= 1) { g.fillRect(0, 0, this.c.width, this.c.height); return; }
    for (let y = 0; y < this.c.height; y += c) for (let x = 0; x < this.c.width; x += c) if ((BY[((x / c) & 3) + ((y / c) & 3) * 4] + 0.5) / 16 < k) g.fillRect(x, y, c, c);
  }
}
// parte un texto en líneas que caben en ancho (píxeles pequeños)
export function partir(str, ancho, s) {
  const out = []; let l = '';
  for (const w of String(str).split(/\s+/)) { const p = l ? l + ' ' + w : w; if (medida(p, s).ancho > ancho && l) { out.push(l); l = w; } else l = p; }
  if (l) out.push(l); return out;
}

// Un cartel del mundo: una textura con texto de píxel (para un letrero, una etiqueta en una caja, una pantalla, un
// rótulo de tienda). cartel('ABIERTO', { fondo: '#f1ece0', tinta: '#1c1c1c', borde: '#2b2b2b', tam: 2, linea: '#3f8f3c' })
// Devuelve la textura; su tamaño en píxeles, en tex.userData ({ ancho, alto }): úsalo para la proporción del plano.
export function cartel(str, o = {}) {
  const s = o.tam ?? 2, lineas = String(str).split('\n'), pad = 4 * s / 2 + 3;
  const W = Math.max(...lineas.map((l) => medida(l, s).ancho)) + pad * 2, H = lineas.length * 10 * s - 3 * s + pad * 2 + (o.linea ? 6 : 0);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = o.fondo ?? '#f1ece0'; g.fillRect(0, 0, W, H);
  if (o.borde !== null) { g.fillStyle = o.borde ?? '#2b2b2b'; g.fillRect(0, 0, W, 2); g.fillRect(0, H - 2, W, 2); g.fillRect(0, 0, 2, H); g.fillRect(W - 2, 0, 2, H); }
  lineas.forEach((l, i) => letras(g, l, Math.round((W - medida(l, s).ancho) / 2), pad + i * 10 * s, s, o.tinta ?? '#1c1c1c'));
  if (o.linea) { g.fillStyle = o.linea; g.fillRect(3, H - 8, W - 6, 3); }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  t.userData = { ancho: W, alto: H };
  return t;
}

// consola({ ancho, alto, lineas, fondo, titulo }): una pantalla de texto (un terminal, un chat, una lista, un aviso) con
// letra de píxel de tam 1 (6 píxeles por letra: 96 de ancho = 15 letras por línea). Devuelve una textura viva:
//   const pc = consola({ lineas: [{ texto: '> HAZ EL INFORME', t0: 0.2, t1: 1.4 }, { texto: 'LISTO', t0: 2, color: '#7cf05a' }] });
//   monitor({ pantalla: pc.tex }) ... y en update: pc.pinta(t)
// Cada línea se escribe letra a letra entre t0 y t1 (sin t1, sale de golpe en t0). Con cursor parpadeante al final de
// la última línea escrita. Escribe palabras de verdad, cortas y en mayúsculas: una pantalla con rayas no se entiende.
export function consola(o = {}) {
  const W = o.ancho ?? 96, Hh = o.alto ?? 64, fondo = o.fondo ?? '#0c1018', L = o.lineas ?? [], barra = o.titulo !== false;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  const pinta = (tt) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, Hh);
    let y = 3;
    if (barra) { g.fillStyle = '#2a3040'; g.fillRect(0, 0, W, 6); [['#d7473a', 2], ['#fff21a', 6], ['#7cae4a', 10]].forEach(([c, x]) => { g.fillStyle = c; g.fillRect(x, 2, 2, 2); }); y = 9; }
    let ultimo = null;
    for (const l of L) {
      if (tt < (l.t0 ?? 0)) break;
      const k = l.t1 == null ? 1 : Math.max(0, Math.min(1, (tt - l.t0) / (l.t1 - l.t0)));
      const v = String(l.texto).toUpperCase().slice(0, Math.round(String(l.texto).length * k));
      if (l.fondo) { g.fillStyle = l.fondo; g.fillRect(1, y - 1, W - 2, 9); }
      letras(g, v, 3, y, 1, l.color ?? '#e8f0ff');
      ultimo = { x: 3 + medida(v, 1).ancho + 1, y }; y += 9;
    }
    if (o.cursor !== false && ultimo && Math.floor(tt * 3) % 2 === 0) { g.fillStyle = '#7cf05a'; g.fillRect(ultimo.x, ultimo.y, 4, 7); }
    if (o.extra) o.extra(g, W, Hh, tt);
    t.needsUpdate = true;
  };
  pinta(0);
  return { tex: t, g, pinta };
}