// La zapatilla de maratón, por capas (un prototipo sin marca). 1 unidad = 10 cm: mide 2,85 de largo; el talón es la x
// negativa y la puntera la positiva; la suela apoya en y = 0. Capas, de abajo arriba: la suela de goma, la espuma de
// abajo, la placa de carbono, la espuma de arriba, la plantilla y el empeine de punto. En el talón, la suela mide
// 0,40 (40 mm): la cota de la norma se pone sobre ella.
import * as THREE from 'three';
import { despiece } from './capas.js';
import { mat } from './materiales.js';
import { silueta, encoger, placa, deformar, muestrear, loft, tubo, uvCaja } from './formas.js';
import { clamp, smooth, lerp } from './anim.js';

// la huella, vista desde arriba: [x, z] (z positivo, el lado de fuera)
const HUELLA = [
  [-1.42, 0.0], [-1.36, 0.25], [-1.14, 0.37], [-0.72, 0.38], [-0.22, 0.37], [0.28, 0.45], [0.64, 0.5], [1.0, 0.45],
  [1.28, 0.3], [1.43, 0.08], [1.41, -0.13], [1.22, -0.34], [0.86, -0.48], [0.5, -0.5], [0.14, -0.4], [-0.26, -0.29],
  [-0.72, -0.34], [-1.13, -0.36], [-1.36, -0.23],
];
const sm = (a, b, x) => smooth(clamp((x - a) / (b - a)));
// la curva de abajo (la puntera sube: el «balancín» de estas zapatillas) y los grosores por capa a lo largo de x
export const SUELO = (x) => 0.16 * Math.pow(sm(0.45, 1.5, x), 1.5) + 0.035 * sm(-1.05, -1.45, x);
const GOMA = 0.02;
export const ESP1 = (x, k = 1) => lerp(0.2, 0.135, sm(-0.9, 0.9, x)) * k;   // espuma de abajo: 0,20 en el talón
const PLACA = 0.018;   // un poco más gruesa que la de verdad, para que se vea en el corte
export const ESP2 = (x, k = 1) => lerp(0.168, 0.13, sm(-0.9, 0.9, x)) * k;  // espuma de arriba
// lo alto de cada capa en x (cerrada): para colocar cosas encima y para la cota
export const ALTO = {
  goma: (x) => SUELO(x) + GOMA,
  esp1: (x) => SUELO(x) + GOMA + ESP1(x),
  placa: (x) => SUELO(x) + GOMA + ESP1(x) + PLACA,
  esp2: (x) => SUELO(x) + GOMA + ESP1(x) + PLACA + ESP2(x),
};
// lo alto del empeine sobre la plantilla, a lo largo de x
const ALTURA = (x) => {
  const K = [[-1.5, 0.62], [-1.25, 0.66], [-0.6, 0.64], [-0.15, 0.45], [0.45, 0.31], [0.95, 0.21], [1.3, 0.12], [1.5, 0.05]];
  for (let i = 0; i < K.length - 1; i++) if (x <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], smooth((x - K[i][0]) / (K[i + 1][0] - K[i][0])));
  return 0.05;
};

// una capa de suela: la huella con grosor 1, doblada a su sitio (abajo en base(x), con grosor(x))
function capaSuela(forma, base, grosor, material, bisel = 0.012) {
  const m = placa(forma, 1, material, { bisel: 0, curvas: 8 });
  deformar(m, (x, y, z) => [x, base(x) + y * grosor(x), z]);
  uvCaja(m.geometry, 1.2);
  return m;
}

export function zapatilla({ color = 0xd4ff3a, espuma = 0xf3f1ea, cordones = 0xf5f5f0, suela = 0x1a1c1f, placaColor = null } = {}) {
  const z = despiece();
  const huella = silueta(HUELLA), media = silueta(HUELLA.map(([x, zz]) => [x * 1.015, zz * 1.06]));
  const dentro = encoger(huella, 0.07);
  // 1. la suela de goma, con su dibujo
  const goma = capaSuela(huella, SUELO, () => GOMA, mat.suela(suela, [6, 3]));
  z.pieza('goma', goma, { abre: 0, interior: 0x2a2c30 });
  // 2. la espuma de abajo (un poco más ancha que el empeine, como la de verdad)
  const e1 = capaSuela(media, (x) => SUELO(x) + GOMA, (x) => ESP1(x), mat.espuma(espuma, [3, 3]));
  z.pieza('espuma1', e1, { abre: 0.26, interior: 0xe9e4d8 });
  // 3. la placa de carbono, de punta a talón, en medio de la espuma
  const pl = capaSuela(dentro, (x) => ALTO.esp1(x), () => PLACA, placaColor ? mat.plastico(placaColor, 0.8) : mat.carbono([6, 2]));
  z.pieza('placa', pl, { abre: 0.56, interior: 0x15171a });
  // 4. la espuma de arriba
  const e2 = capaSuela(media, (x) => ALTO.placa(x), (x) => ESP2(x), mat.espuma(espuma, [3, 3]));
  z.pieza('espuma2', e2, { abre: 0.86, interior: 0xe9e4d8 });
  // 5. la plantilla
  const pt = capaSuela(encoger(huella, 0.04), (x) => ALTO.esp2(x), () => 0.012, mat.tela(0x2c2f35));
  z.pieza('plantilla', pt, { abre: 1.16, interior: 0x3a3d44 });
  // 6. el empeine de punto: secciones de la huella que suben y se cierran por arriba como una barra de pan; en el
  //    cuello no llegan a cerrarse y queda la boca por donde entra el pie
  const base = muestrear(encoger(huella, 0.012), 140), N = 20, secs = [];
  const boca = (x) => sm(-1.5, -1.3, x) * (1 - sm(-0.5, -0.28, x));          // 1 dentro de la boca
  const tope = (x) => (Math.PI / 2) * (1 - 0.5 * boca(x));                    // hasta dónde sube cada punto
  const punto = (x, zz, phi) => {
    const s = Math.sin(phi), c = Math.cos(phi), y0 = ALTO.esp2(x) + 0.006;
    const xr = x - Math.sign(x) * 0.08 * s * s * sm(0.9, 1.45, Math.abs(x));   // puntera y talón, redondeados
    return [xr, zz * Math.pow(c, 0.55) * (1 + 0.05 * s), y0 + ALTURA(x) * Math.pow(s, 0.9)];
  };
  for (let j = 0; j <= N; j++) secs.push({ puntos: base.map(([x, zz]) => punto(x, zz, Math.min((j / N) * Math.PI / 2, tope(x)))) });
  const tej = mat.tejido(color, [10, 3], 40);
  tej.side = THREE.DoubleSide;
  tej.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (!gl_FrontFacing) gl_FragColor.rgb *= 0.28;'); };
  tej.customProgramCacheKey = () => 'empeine';
  const emp = loft(secs, tej, { tapa: false });
  const empeine = new THREE.Group(); empeine.add(emp);
  // el borde acolchado de la boca
  const borde = base.filter(([x]) => boca(x) > 0.5).map(([x, zz]) => punto(x, zz, tope(x)));
  // en orden alrededor de la boca: los del lado de fuera hacia delante, luego los de dentro hacia atrás
  const fuera = borde.filter((p) => p[1] >= 0).sort((a, b) => a[0] - b[0]), dentroB = borde.filter((p) => p[1] < 0).sort((a, b) => b[0] - a[0]);
  const anillo = [...fuera, ...dentroB].map(([x, zz, y]) => [x, y + 0.012, zz]);
  empeine.add(tubo(anillo, 0.032, mat.tela(new THREE.Color(color).multiplyScalar(0.45).getHex()), { lados: 10, segmentos: 120, cerrado: true }));
  // la lengüeta, las dos tiras de los ojales y los cordones, por encima del empeine
  // la altura de verdad del empeine en (x, z): se deshace la cuenta de punto() con el ancho de la huella en esa x
  const lados = [base.filter((q) => q[1] >= 0).sort((a, b) => a[0] - b[0]), base.filter((q) => q[1] < 0).sort((a, b) => a[0] - b[0])];
  const anchoEn = (x, zz) => { const L = lados[zz >= 0 ? 0 : 1]; let i = L.findIndex((q) => q[0] >= x); if (i <= 0) i = 1; const [a, b] = [L[i - 1], L[i]]; return Math.abs(lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1)))); };
  const sobre = (x, zz, h = 0) => { const c = Math.pow(clamp(Math.abs(zz) / (anchoEn(x, zz) * 1.02)), 1 / 0.55); return ALTO.esp2(x) + 0.006 + ALTURA(x) * Math.pow(Math.sqrt(1 - c * c), 0.9) + h; };
  const leng = placa({ w: 0.92, l: 0.3, r: 0.12 }, 0.02, mat.tejido(new THREE.Color(color).multiplyScalar(0.8).getHex(), [6, 2], 40), { bisel: 0.006 });
  deformar(leng, (x, y, zz) => { const X = x + 0.02; return [X, sobre(X, zz, 0.002 + 0.035 * sm(-0.32, -0.48, X)) + y, zz]; });
  empeine.add(leng);
  const tira = mat.tela(new THREE.Color(color).multiplyScalar(0.42).getHex());
  for (const lado of [-1, 1]) {
    const p = [];
    for (let k = 0; k <= 10; k++) { const x = -0.36 + k * 0.088, zz = lado * (0.15 - 0.025 * k / 10); p.push([x, sobre(x, zz, 0.012), zz]); }
    empeine.add(tubo(p, 0.022, tira, { lados: 8, segmentos: 40 }));
  }
  for (let i = 0; i < 6; i++) {
    const x = -0.3 + i * 0.15, ancho = 0.15 - i * 0.004, p = [];
    for (let k = 0; k <= 8; k++) { const zz = -ancho + (2 * ancho * k) / 8; p.push([x + (k / 8 - 0.5) * 0.07 * (i % 2 ? 1 : -1), sobre(x, zz, 0.045 - 0.015 * Math.abs(zz / ancho)), zz]); }
    empeine.add(tubo(p, 0.017, mat.plastico(cordones, 0.3), { lados: 8, segmentos: 24 }));
  }
  // el refuerzo del talón (un poco más oscuro)
  z.pieza('empeine', empeine, { abre: 1.5, interior: new THREE.Color(color).multiplyScalar(0.7).getHex() });
  // dónde se anclan las etiquetas (en el espacio de cada pieza): en el lado de fuera (z positivo), hacia el talón
  z.anclas = {
    empeine: ['empeine', [0.1, ALTO.esp2(0.1) + ALTURA(0.1) * 0.55, 0.36]],
    espuma2: ['espuma2', [-0.6, ALTO.placa(-0.6) + ESP2(-0.6) * 0.5, 0.39]],
    placa: ['placa', [-0.35, ALTO.esp1(-0.35) + PLACA, 0.3]],
    espuma1: ['espuma1', [-0.6, SUELO(-0.6) + GOMA + ESP1(-0.6) * 0.5, 0.39]],
    goma: ['goma', [-0.6, SUELO(-0.6) + GOMA, 0.37]],
  };
  return z;
}
