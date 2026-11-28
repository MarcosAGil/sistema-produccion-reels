// Los materiales del look: casi todo es blanco mate, como cartón pluma o yeso; un solo color, el acento, para lo que
// importa en cada plano. El resto de colores son neutros (hueso, gris, balsa) y sirven para separar piezas blancas
// entre sí, no para decorar.
//
//   mat('blanco')            el material de una palabra de COLOR (se reutiliza: el mismo objeto para todos)
//   mat(0xff8800)            un color suelto (con cuidado: el look tiene un solo color vivo)
//   mat('acento', { brillo: 0.3 })   que se encienda un poco (lo que se señala, una pantalla, una luz)
//   pinta(objeto, 'acento')  cambia el material de un objeto y de todo lo que lleva dentro
//
// COLOR (para three.js) y CSS (para la capa 2D) tienen las mismas palabras.
import * as THREE from 'three';

export const COLOR = {
  blanco: 0xffffff,      // casi todo: paredes, muebles, personas, edificios, máquinas
  hueso: 0xf1ece3,       // lo blanco que tiene que separarse de lo blanco: un cajón, una puerta, un tejado, el pelo
  gris: 0xd5d9de,        // lo que está apagado o detrás: lo que ya pasó, lo que no cuenta, una pantalla sin nada
  grisOscuro: 0x8c939c,  // poco y pequeño: ranuras, ruedas, bisagras
  tinta: 0x23272e,       // muy poco: la pantalla apagada de un móvil, el hueco de una puerta
  balsa: 0xe2c79c,       // la madera de balsa de las maquetas: la peana, un tablero, un detalle cálido
  cristal: 0xcfe3f6,     // ventanas y vidrio, translúcido
  acento: 0x2f7cf6,      // EL color: lo que importa en el plano (uno o dos objetos), el camino, la cifra
  acentoClaro: 0xa8c7fa, // el acento rebajado: el resto de un grupo cuando uno va en acento, una zona
  contra: 0xef3b33,      // solo para «lo que no»: lo que falla, lo tachado, la otra opción. Una vez por plano como mucho
  bien: 0x1fa35a,        // solo para «lo que sí» frente a un «no» rojo en el mismo plano
};
export const CSS = Object.fromEntries(Object.entries(COLOR).map(([k, v]) => [k, '#' + v.toString(16).padStart(6, '0')]));

const RUGOSO = { blanco: 0.88, hueso: 0.9, gris: 0.85, grisOscuro: 0.6, tinta: 0.35, balsa: 0.8, cristal: 0.15, acento: 0.5, acentoClaro: 0.6, contra: 0.5, bien: 0.5 };
const cache = new Map();
export function mat(c = 'blanco', { brillo = 0, rugosidad, opacidad = 1, doble = false } = {}) {
  const key = `${c}|${brillo}|${rugosidad}|${opacidad}|${doble}`;
  if (cache.has(key)) return cache.get(key);
  const color = typeof c === 'string' ? COLOR[c] ?? new THREE.Color(c).getHex() : c;
  const m = new THREE.MeshStandardMaterial({
    color, roughness: rugosidad ?? RUGOSO[c] ?? 0.75, metalness: 0,
    emissive: brillo ? color : 0x000000, emissiveIntensity: brillo,
    transparent: opacidad < 1 || c === 'cristal', opacity: c === 'cristal' ? Math.min(opacidad, 0.55) : opacidad,
    side: doble ? THREE.DoubleSide : THREE.FrontSide,
  });
  if (c === 'cristal') m.depthWrite = false;
  cache.set(key, m); return m;
}
// un material propio (no se comparte): para lo que cambia de color o de opacidad con el tiempo
export const matPropio = (c = 'blanco', o = {}) => { const m = mat(c, o).clone(); return m; };

// cambia el material de un objeto y de todo lo que lleva dentro (menos lo marcado con userData.fijo)
export function pinta(obj, c, o = {}) {
  const m = typeof c === 'object' && c.isMaterial ? c : mat(c, o);
  obj.traverse((x) => { if (x.isMesh && !x.userData.fijo) x.material = m; });
  return obj;
}

// pasa de un color a otro (k de 0 a 1) en un material propio: lo que se enciende cuando la voz lo nombra
export function encender(material, de, a, k, { brillo = 0.25 } = {}) {
  const A = new THREE.Color(typeof de === 'string' ? COLOR[de] : de), B = new THREE.Color(typeof a === 'string' ? COLOR[a] : a);
  material.color.copy(A).lerp(B, k);
  material.emissive.copy(B); material.emissiveIntensity = brillo * k;
}
