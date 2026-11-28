// Cosas de todos los días hechas con las formas base. No son «los objetos del look»: son el MODELO de cómo se
// construye cualquier cosa nueva en caramelo (mira GUIA.md, «Cómo se dibuja algo nuevo»): dos o tres formas blandas,
// un material por pieza, ningún detalle fino, todo redondo. Cada función devuelve un grupo con el origen en la base,
// mirando a +z, con sombra. Medidas a escala de juguete: una persona mide 2.
import * as THREE from 'three';
import { C, mat } from './materiales.js';
import { cajaBlanda, capsula, churro, dona, esfera, gota, grupo, hacerGelatina, pastilla, torno } from './formas.js';
import { hinchar, icono, palabra, ICONOS } from './hinchado.js';
import { sombras } from './escenario.js';

// un móvil: una almohada de plástico con la pantalla encendida (pantalla: una textura de interfaz.js) y una cámara de bolita
export function movil({ color = C.lila, pantalla = null, alto = 1.3 } = {}) {
  const w = alto * 0.5, d = alto * 0.085;
  const cuerpo = cajaBlanda(w, alto, d, w * 0.2, mat.plastico(color));
  const g = grupo(cuerpo);
  const cristal = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.84, alto * 0.88), pantalla ? mat.pantalla(pantalla) : mat.plastico(C.noche));
  redondear(cristal.geometry, w * 0.84, alto * 0.88, w * 0.14);
  cristal.position.set(0, alto / 2, d / 2 + 0.003); g.add(cristal);
  const cam = esfera(w * 0.06, mat.tinta(), { pos: [w * 0.28, alto * 0.86, -d / 2 - 0.01], achatar: 1 }); g.add(cam);
  g.userData.pantalla = cristal;
  return sombras(g);
}
// una pantalla grande (un monitor, una tele, una tableta en su pie): ancho, alto de la pantalla y la textura. La carcasa,
// de un pastel con color (lila por defecto): una carcasa nube sobre el estudio claro se pierde (blanco sobre blanco)
export function monitor({ color = C.lila, pantalla = null, ancho = 2.4, alto = 1.5, pie = true } = {}) {
  const g = new THREE.Group(), y0 = pie ? 0.55 : 0, d = 0.14;
  const marco = cajaBlanda(ancho, alto, d, 0.12, mat.plastico(color)); marco.position.y = y0; g.add(marco);
  const cristal = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 0.92, alto * 0.88), pantalla ? mat.pantalla(pantalla) : mat.plastico(C.noche));
  redondear(cristal.geometry, ancho * 0.92, alto * 0.88, 0.07);
  cristal.position.set(0, y0 + alto / 2, d / 2 + 0.004); g.add(cristal);
  if (pie) {
    g.add(capsula(0.09, 0.45, mat.plastico(color), { pos: [0, 0.08, -0.02] }));
    g.add(pastilla(0.42, 0.1, mat.plastico(color)));
  }
  g.userData.pantalla = cristal;
  return sombras(g);
}
// una taza (perfil que gira y un asa de churro)
export function taza({ color = C.melocoton, alto = 0.6 } = {}) {
  const r = alto * 0.48;
  const vaso = torno([[0, 0], [r * 0.85, 0.005], [r * 0.98, alto * 0.12], [r, alto * 0.7], [r * 1.04, alto], [r * 0.9, alto * 0.99], [r * 0.86, alto * 0.25], [0, alto * 0.22]], mat.plastico(color));
  const asa = churro([[r * 0.92, alto * 0.78, 0], [r * 1.55, alto * 0.72, 0], [r * 1.6, alto * 0.38, 0], [r * 0.95, alto * 0.28, 0]], alto * 0.07, mat.plastico(color));
  const cafe = pastilla(r * 0.88, 0.02, mat.gominola(0x8a5a4a, 0.5), { pos: [0, alto * 0.84, 0] });
  return sombras(grupo(vaso, asa, cafe));
}
// una casa (una caja blanda con tejado de almohada, puerta y ventana)
export function casa({ color = C.nube, tejado = C.fresa, alto = 1.6 } = {}) {
  const w = alto * 0.95, h = alto * 0.6, d = alto * 0.8;
  const paredes = cajaBlanda(w, h, d, 0.12, mat.satinado(color));
  const t = new THREE.Shape(); t.moveTo(-w * 0.62, 0); t.lineTo(w * 0.62, 0); t.lineTo(0, alto * 0.48); t.closePath();
  const techo = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: d * 0.9, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 6 }), mat.gominola(tejado, 0.8));
  techo.position.set(0, h - 0.02, -d * 0.45);
  const puerta = cajaBlanda(w * 0.22, h * 0.62, 0.06, 0.05, mat.plastico(C.lavanda), { pos: [-w * 0.16, 0, d / 2] });
  const ventana = cajaBlanda(w * 0.22, w * 0.22, 0.05, 0.05, mat.luz(C.mantequilla, 0.9), { pos: [w * 0.2, h * 0.35, d / 2] });
  return sombras(grupo(paredes, techo, puerta, ventana));
}
// una planta en su maceta (hojas de gota)
export function planta({ maceta = C.melocoton, hoja = C.menta, alto = 1.2 } = {}) {
  const r = alto * 0.22;
  const m = torno([[0, 0], [r * 0.8, 0], [r, alto * 0.32], [r * 1.08, alto * 0.36], [r * 0.95, alto * 0.37], [0, alto * 0.35]], mat.plastico(maceta));
  const g = grupo(m), mh = mat.gominola(hoja, 0.7);
  [[0, 0.3, 0], [0.55, 0.15, 0.3], [-0.6, 0.2, 0.2], [0.3, 0.1, -0.5], [-0.25, 0.25, -0.45]].forEach(([a, b, c], i) => {
    const h = gota(r * 0.42, mh, { punta: 2.6 }); h.position.set(0, alto * 0.33, 0);
    h.rotation.set(b + c * 0.4, i * 1.3, a); h.scale.set(1, 1, 0.55); g.add(h);
  });
  return sombras(g);
}
// un árbol de piruleta (tronco de cápsula y copa de bolas)
export function arbol({ copa = C.menta, tronco = C.melocoton, alto = 2.2 } = {}) {
  const g = grupo(capsula(alto * 0.07, alto * 0.45, mat.satinado(tronco)));
  const mc = mat.gominola(copa, 0.7);
  for (const [x, y, z, r] of [[0, 0.62, 0, 0.3], [0.2, 0.55, 0.08, 0.2], [-0.2, 0.57, 0.05, 0.22], [0.05, 0.78, -0.05, 0.2]]) g.add(esfera(alto * r, mc, { pos: [x * alto, y * alto - alto * r, z * alto] }));
  return sombras(g);
}
// una moneda (de canto, de pie; tumbada: { tumbada: true }). De canto rueda con m.gira(ang) y rodar() de anim.js
//   cara: un texto corto en relieve en las dos caras ('1 €', '5', '%'): para una moneda GRANDE que se tiene que leer
//   (la protagonista de un plano), no para las de un montón. tinta: el color del relieve (gominola: es el vivo del plano)
export function moneda({ color = 0xf2c46b, r = 0.45, tumbada = false, cara = '', tinta = C.chicle, grueso = 0.24 } = {}) {
  const h = r * grueso, m = mat.metal(color, 0.2);
  const cuerpo = pastilla(r, h, m, { borde: h * 0.45 });
  const g = grupo(cuerpo);
  if (cara) {
    // un aro gordo en el canto de cada cara y el texto en relieve bajo (grosor 0,5), centrado: de frente se lee
    g.add(dona(r * 0.8, h * 0.16, m, { pos: [0, h - h * 0.2, 0] }));
    const ab = dona(r * 0.8, h * 0.16, m); ab.rotation.x = Math.PI; ab.position.y = h * 0.2; g.add(ab);
    const mt = mat.gominola(tinta);
    for (const lado of [1, -1]) {
      const p = palabra(cara, { alto: r * 0.68, material: mt, grosor: 0.5 });
      const a = p.userData.medidas;
      p.position.y = -a.alto / 2;            // el centro del texto en el centro de la cara
      const piv = new THREE.Group(); piv.add(p);
      piv.rotation.x = -Math.PI / 2 * lado; if (lado < 0) piv.rotation.z = Math.PI;
      piv.position.y = lado > 0 ? h * 0.92 : h * 0.08;
      g.add(piv);
    }
  } else {
    g.add(dona(r * 0.72, h * 0.12, m, { pos: [0, h - h * 0.15, 0] }));
    g.add(pastilla(r * 0.32, h * 1.18, m, { borde: h * 0.3 }));
  }
  // de canto: e.gira(ang) la hace girar sobre su eje (para que ruede: e.position.x = x; e.gira(-rodar(x - x0, r)))
  if (!tumbada) { g.rotation.x = Math.PI / 2; const e = new THREE.Group(); g.position.y = r; g.position.z = -h / 2; e.add(g); e.gira = (a) => { g.rotation.y = a; return e; }; e.radio = r; e.grueso = h; return sombras(e); }
  return sombras(g);
}
// una caja (un paquete con su cinta)
export function caja({ color = C.melocoton, cinta = C.lila, lado = 1 } = {}) {
  const b = cajaBlanda(lado, lado * 0.8, lado, lado * 0.12, mat.satinado(color));
  const c1 = cajaBlanda(lado * 1.02, lado * 0.82, lado * 0.16, lado * 0.06, mat.plastico(cinta), { pos: [0, -0.01, 0] });
  const c2 = cajaBlanda(lado * 0.16, lado * 0.82, lado * 1.02, lado * 0.06, mat.plastico(cinta), { pos: [0, -0.01, 0] });
  return sombras(grupo(b, c1, c2));
}
// un sillón (asiento, respaldo y brazos de almohada)
export function sillon({ color = C.lavanda, cojin = C.nube, ancho = 1.6 } = {}) {
  const mt = mat.satinado(color), d = ancho * 0.62;
  const g = grupo(
    cajaBlanda(ancho, 0.42, d, 0.14, mt),                                                         // la base
    cajaBlanda(ancho * 0.78, 0.16, d * 0.8, 0.08, mat.satinado(cojin), { pos: [0, 0.4, d * 0.08] }), // el cojín
    cajaBlanda(ancho, 0.95, 0.26, 0.13, mt, { pos: [0, 0.3, -d / 2 + 0.13] }),                    // el respaldo
  );
  for (const s of [-1, 1]) { const b = capsula(0.15, d * 0.62, mt); b.rotation.x = Math.PI / 2; b.position.set(s * (ancho / 2 - 0.08), 0.5, -d * 0.31 - 0.15); g.add(b); }   // los brazos
  return sombras(g);
}
// una bombilla (vidrio esmerilado con su luz y su rosca): la idea, lo que se enciende. encendida de 0 a 1
export function bombilla({ alto = 1, encendida = 1 } = {}) {
  const r = alto * 0.36;
  const rosca = torno([[0, 0], [r * 0.45, 0], [r * 0.5, alto * 0.08], [r * 0.46, alto * 0.12], [r * 0.5, alto * 0.16], [r * 0.46, alto * 0.2], [r * 0.5, alto * 0.25], [0, alto * 0.26]], mat.cromo());
  const vidrio = esfera(r, mat.vidrio(0xfff6e0, 0.2), { pos: [0, alto * 0.22, 0] });
  const nucleo = esfera(r * 0.38, mat.luz(C.mantequilla, 2.2 * encendida), { pos: [0, alto * 0.22 + r * 0.62, 0] });
  const g = grupo(rosca, vidrio, nucleo); g.userData.nucleo = nucleo;
  return sombras(g);
}

// una tecla: un cojín de gominola con su símbolo hinchado encima (un icono: 'intro', 'borrar', 'play'... o un texto
// corto: 'A', 'Esc', '⌘' no: solo letras de Nunito). Devuelve el grupo con .tecla (el cojín, ya con gelatina de abombado
// bajo, para pulsarla con gelatina(g.tecla, s)) y .simbolo (lo que va encima; súbelo con g.pulsa(s)).
//   const k = tecla({ simbolo: 'intro', ancho: 1.6 });  en cada fotograma: k.pulsa(s)  (s < 0 = hundida)
export function tecla({ simbolo = 'intro', color = C.chicle, tinta = C.nube, ancho = 1.2, fondo = null, alto = null, inclina = 0 } = {}) {
  const d = fondo ?? ancho * 0.8, h = alto ?? Math.min(ancho, d) * 0.36;
  const cojin = sombras(cajaBlanda(ancho, h, d, Math.min(ancho, d) * 0.22, mat.gominola(color)));
  hacerGelatina(cojin, h, { abomba: 0.18 });
  const lado = Math.min(ancho, d) * 0.58;
  // el símbolo es un relieve bajo (grosor 0,45) y de material plástico: un globo gordo tumbado se ve de canto como una
  // mancha derretida. Va tumbado y centrado en la cara de arriba (inclina: radianes hacia la cámara; 0 lo normal). Una
  // tecla se mira desde arriba (elev 0,8 o más): de lado, el símbolo tumbado no se lee.
  const ms = mat.plastico(tinta);
  const sim = ICONOS[simbolo] ? icono(simbolo, { alto: lado, material: ms, grosor: 0.45 }) : palabra(simbolo, { alto: lado * 0.62, material: ms, grosor: 0.45 });
  const piv = new THREE.Group(), giro = new THREE.Group(); giro.add(sim); piv.add(giro);
  const hd = sim.userData.medidas?.alto ?? lado;   // centrado en la cara de arriba
  giro.rotation.x = -Math.PI / 2 + inclina; giro.position.z = hd * 0.5 * Math.cos(inclina) + d * 0.05;
  const g = grupo(cojin, piv);
  g.tecla = cojin; g.simbolo = piv;
  g.pulsa = (s = 0) => { cojin.traverse((c) => { if (c.userData.gel) c.userData.gel.gS.value = s; }); piv.position.y = h * (1 + s) + lado * 0.02; return g; };
  return sombras(g.pulsa(0));
}
// un teclado: una almohada de plástico con filas de teclas pequeñas (cojines pastel sin símbolo) y huecos para las
// teclas grandes que pongas tú encima. filas × columnas; devuelve el grupo con .teclas (para que boten al escribir).
export function teclado({ color = C.nube, teclas = [C.lila, C.crema], filas = 3, columnas = 7, lado = 0.34 } = {}) {
  const paso = lado * 1.22, w = columnas * paso + lado * 0.5, d = filas * paso + lado * 0.5;
  const base = cajaBlanda(w, lado * 0.45, d, lado * 0.2, mat.plastico(color));
  const g = grupo(base), lista = [];
  for (let f = 0; f < filas; f++) for (let c = 0; c < columnas; c++) {
    const k = cajaBlanda(lado, lado * 0.34, lado, lado * 0.28, mat.plastico(teclas[(f + c) % teclas.length]));
    k.position.set(-w / 2 + lado * 0.25 + paso * (c + 0.5), lado * 0.4, -d / 2 + lado * 0.25 + paso * (f + 0.5)); g.add(k); lista.push(k);
  }
  g.teclas = lista; g.ancho = w; g.fondo = d;
  return sombras(g);
}
// una mesa: tablero de almohada y cuatro patas de cápsula (modelo de mueble: piezas gordas, un material por pieza)
export function mesa({ color = C.melocoton, patas = C.crema, ancho = 1.8, fondo = 1.0, alto = 0.95 } = {}) {
  const gr = 0.16, tab = cajaBlanda(ancho, gr, fondo, gr * 0.45, mat.satinado(color), { pos: [0, alto - gr, 0] });
  const g = grupo(tab), mp = mat.satinado(patas);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(capsula(0.08, alto - gr - 0.12, mp, { pos: [sx * (ancho / 2 - 0.18), 0, sz * (fondo / 2 - 0.16)] }));
  g.alto = alto;
  return sombras(g);
}
// una estantería: dos laterales y 'baldas' baldas. Cada pieza es un hijo con el origen en su base y .userData.base
// (su sitio), para montarla pieza a pieza o torcerla. g.torcer(u, lado) la ladea hacia un lado (u de 0 a 1: un mueble mal
// montado): los laterales se inclinan, las baldas bajan de un lado y la de arriba se suelta un poco.
export function estanteria({ color = C.melocoton, baldas = 3, ancho = 1.5, alto = 2.1, fondo = 0.5, balda = C.crema } = {}) {
  const gr = 0.14, ml = mat.satinado(color), mb = mat.satinado(balda);
  const g = new THREE.Group(), lados = [], tablas = [];
  for (const s of [-1, 1]) { const l = cajaBlanda(gr, alto, fondo, 0.06, ml, { pos: [s * (ancho / 2 - gr / 2), 0, 0] }); g.add(l); lados.push(l); }
  for (let i = 0; i < baldas; i++) { const y = 0.12 + (i * (alto - 0.3)) / Math.max(1, baldas - 1); const b = cajaBlanda(ancho - gr * 2 + 0.02, 0.13, fondo * 0.94, 0.05, mb, { pos: [0, y, 0] }); g.add(b); tablas.push(b); }
  g.children.forEach((c) => { c.userData.base = c.position.toArray(); });
  g.lados = lados; g.baldas = tablas; g.ancho = ancho; g.alto = alto;
  // lado: hacia dónde se ladea (1 = derecha, -1 = izquierda). u puede pasar de 1 (más torcido).
  g.torcer = (u = 1, lado = 1) => {
    const a = 0.16 * u * lado;
    lados.forEach((l) => { l.rotation.z = -a; l.position.x = l.userData.base[0]; l.position.y = l.userData.base[1]; });
    tablas.forEach((b, i) => {
      const y = b.userData.base[1];
      b.position.set(b.userData.base[0] + Math.sin(a) * y, y * Math.cos(a), b.userData.base[2]);
      b.rotation.z = -a * 0.5 + (i === tablas.length - 1 ? -0.2 * u * lado : i % 2 ? 0.08 * u * lado : 0);
    });
    return g;
  };
  return sombras(g);
}

// las esquinas redondas de una pantalla plana (PlaneGeometry), para que case con su marco
function redondear(geo, w, h, r) {
  const p = geo.attributes.position;
  // la pantalla es un rectángulo con esquinas: se cambia por un ShapeGeometry con las mismas uv
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  const sg = new THREE.ShapeGeometry(s, 12), sp = sg.attributes.position, uv = new Float32Array(sp.count * 2);
  for (let i = 0; i < sp.count; i++) { uv[2 * i] = (sp.getX(i) - x) / w; uv[2 * i + 1] = (sp.getY(i) - y) / h; }
  geo.setAttribute('position', sp); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(sg.index); geo.deleteAttribute('normal'); geo.computeVertexNormals();
  return p;
}
