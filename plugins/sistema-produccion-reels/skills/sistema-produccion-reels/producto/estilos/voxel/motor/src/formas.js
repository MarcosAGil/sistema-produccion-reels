// Las formas base, hechas de bloques: cada una devuelve una lista de coordenadas [[x, y, z], ...] para obra.anade().
// Con ellas se construye cualquier cosa que el kit no tenga: un cubo de hielo (caja), un balón o un planeta (esfera),
// una moneda (disco de pie), una torre o una lata (cilindro), una montaña (piramide), un cable o una viga (linea).
// Todo está en bloques enteros: así se ve el escalón de cubo, que es el look.

const R = Math.round;

// una caja maciza de x0..x1, y0..y1, z0..z1 (incluidos); hueca: true deja solo las paredes (y el suelo y techo)
export function caja(x0, y0, z0, x1, y1, z1, { hueca = false, sinTecho = false } = {}) {
  const L = [];
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    const borde = x === x0 || x === x1 || z === z0 || z === z1 || y === y0 || (y === y1 && !sinTecho);
    if (!hueca || borde) L.push([x, y, z]);
  }
  return L;
}
// las paredes de una caja (sin suelo ni techo): el anillo de cada capa
export function anillo(x0, z0, x1, z1, y0, y1) {
  const L = [];
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++)
    if (x === x0 || x === x1 || z === z0 || z === z1) L.push([x, y, z]);
  return L;
}
// una esfera de radio r (en bloques) con el centro en (cx, cy, cz); hueca: solo la cáscara
export function esfera(r, [cx, cy, cz] = [0, 0, 0], { hueca = false } = {}) {
  const L = [], n = Math.ceil(r);
  for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) for (let x = -n; x <= n; x++) {
    const d = Math.hypot(x, y, z);
    if (d <= r + 0.15 && (!hueca || d > r - 1.1)) L.push([cx + x, cy + y, cz + z]);
  }
  return L;
}
// un cilindro de pie (eje y), de radio r y alto h, con la base en y0
export function cilindro(r, h, [cx, y0, cz] = [0, 0, 0], { hueco = false } = {}) {
  const L = [], n = Math.ceil(r);
  for (let y = 0; y < h; y++) for (let z = -n; z <= n; z++) for (let x = -n; x <= n; x++) {
    const d = Math.hypot(x, z);
    if (d <= r + 0.2 && (!hueco || d > r - 1)) L.push([cx + x, y0 + y, cz + z]);
  }
  return L;
}
// un disco de pie, mirando a la cámara (plano x-y), de radio r y 'grueso' bloques: una moneda, un reloj, una rueda
export function disco(r, [cx, cy, cz] = [0, 0, 0], { grueso = 1, borde = false } = {}) {
  const L = [], n = Math.ceil(r);
  for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
    const d = Math.hypot(x, y);
    if (d <= r + 0.2 && (!borde || d > r - 1)) for (let z = 0; z < grueso; z++) L.push([cx + x, cy + y, cz - z]);
  }
  return L;
}
// una pirámide escalonada: base de lado 'lado' (impar queda centrada), cada capa un bloque más pequeña por lado
export function piramide(lado, [cx, y0, cz] = [0, 0, 0]) {
  const L = [];
  for (let k = 0; lado - 2 * k > 0; k++) {
    const a = -Math.floor(lado / 2) + k, b = a + lado - 2 * k - 1;
    for (let z = a; z <= b; z++) for (let x = a; x <= b; x++) L.push([cx + x, y0 + k, cz + z]);
  }
  return L;
}
// una línea de bloques de A a B (en 3D, sin huecos): un cable, una viga, el rastro de algo que vuela
export function linea([x0, y0, z0], [x1, y1, z1]) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), L = [], vis = new Set();
  for (let i = 0; i <= n; i++) {
    const k = n ? i / n : 0, p = [R(x0 + (x1 - x0) * k), R(y0 + (y1 - y0) * k), R(z0 + (z1 - z0) * k)], s = p.join();
    if (!vis.has(s)) { vis.add(s); L.push(p); }
  }
  return L;
}
// Un camino por puntos de la rejilla (tramos rectos, en el suelo): un proceso que avanza, una ruta, una cinta.
// Devuelve los bloques en orden, del primero al último (con orden 'lista', se construye de principio a fin).
export function camino(puntos, { ancho = 1 } = {}) {
  const L = [], vis = new Set();
  const pon = (x, y, z) => { for (let a = 0; a < ancho; a++) { const p = [x, y, z + a - Math.floor(ancho / 2)], s = p.join(); if (!vis.has(s)) { vis.add(s); L.push(p); } } };
  for (let i = 0; i < puntos.length - 1; i++) {
    const [ax, ay, az] = puntos[i], [bx, by, bz] = puntos[i + 1];
    const n = Math.max(Math.abs(bx - ax), Math.abs(bz - az), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) { const u = n ? k / n : 0; pon(R(ax + (bx - ax) * u), R(ay + (by - ay) * u), R(az + (bz - az) * u)); }
  }
  return L;
}
// Una flecha de bloques que apunta a +x, de 'largo' bloques, con la punta de 'punta' bloques y el palo de 'grueso'.
//   plano: 'frente' (de pie, mirando a la cámara, en x-y) o 'suelo' (tumbada, en x-z)
// Se gira con la obra (obra.grupo.rotation) para que apunte a otro lado. Con orden 'x' crece de la cola a la punta.
export function flecha({ largo = 9, punta = 4, grueso = 1, plano = 'frente' } = {}) {
  const L = [], pal = largo - punta;
  const put = (x, v) => L.push(plano === 'suelo' ? [x, 0, v] : [x, v, 0]);
  for (let x = 0; x < pal; x++) for (let g = 0; g < grueso; g++) put(x, g - Math.floor(grueso / 2));
  for (let k = 0; k < punta; k++) {
    const media = punta - 1 - k + Math.floor(grueso / 2);
    for (let v = -media; v <= media; v++) put(pal + k, v);
  }
  return L;
}
// las coordenadas de un dibujo de frente en rejilla (filas de arriba abajo), para formas a medida: '#' = bloque
export function dibujo(filas, { y0 = 0, z = 0, centrar = true } = {}) {
  const ancho = Math.max(...filas.map((f) => f.length)), dx = centrar ? -Math.floor(ancho / 2) : 0, L = [];
  filas.forEach((f, j) => [...f].forEach((ch, x) => { if (ch !== '.' && ch !== ' ') L.push([x + dx, y0 + filas.length - 1 - j, z]); }));
  return L;
}
