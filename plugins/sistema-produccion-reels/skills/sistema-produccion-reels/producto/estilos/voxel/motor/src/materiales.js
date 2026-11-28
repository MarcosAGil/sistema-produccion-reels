// Los materiales del look: cubos de color liso, mate, con la arista redondeada (un bisel pequeño que recoge la luz).
// Nada de texturas: el detalle sale de la forma y de los tres tonos de cada material (base, claro y oscuro), que se
// reparten bloque a bloque con semilla (la misma pieza sale igual en cada fotograma).
//
//   material(tipo)        el material con su color (para una pieza suelta: un mango, un marco, un pie)
//   materialTonos(tipo)   el mismo en blanco, para mallas que llevan el color por bloque (Obra, quietos)
//   tonoDe(tipo, x, y, z) el color de UN bloque (uno de sus tres tonos)
//   CUBO                  la geometría del cubo del look (1 × 1 × 1, arista redondeada)
//
// Tipos: un nombre de la PALETA (crema, coral, petroleo, mostaza, menta...), un nombre de material (suelo, piedra,
// madera, hielo, agua, cristal, metal, oro, luz...) o cualquier '#rrggbb'.
// Lo que brilla (luz, cristal, oro) puede encenderse: encender('cristal', 1) (de 0 a 1, en cada fotograma).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const CUBO = new RoundedBoxGeometry(1, 1, 1, 2, 0.07);
export const CUBO_DURO = new THREE.BoxGeometry(1, 1, 1);

// La paleta del look: colores de estudio, ni chillones ni grises. Una escena usa cuatro o cinco, no todos.
export const PALETA = {
  crema: '#f3e4c8', arena: '#e3c697', coral: '#ee6f57', terracota: '#c9583f', melocoton: '#f4a37a',
  mostaza: '#e8b23a', pistacho: '#b9d27a', menta: '#8ccfae', salvia: '#5f9e83', petroleo: '#1f6170',
  noche: '#173c47', celeste: '#8fc3d6', polvo: '#7f9fc4', lila: '#a68bc9', rosa: '#f09cad',
  hueso: '#faf5ea', niebla: '#c9cfcf', grafito: '#3b4249', tinta: '#22303a', nogal: '#8a5a3c', roble: '#d1a06c',
};
// los nombres de siempre, llevados a la paleta (rojo es coral, azul es petróleo...)
export const COLORES = {
  ...PALETA,
  rojo: PALETA.coral, naranja: PALETA.melocoton, amarillo: PALETA.mostaza, lima: PALETA.pistacho, verde: PALETA.salvia,
  turquesa: '#3fa49c', cian: '#6cc3c9', azul: '#3f7fa8', morado: PALETA.lila, blanco: PALETA.hueso, gris: '#a3a9ab',
  negro: PALETA.tinta, marron: PALETA.nogal,
};
// Los materiales con nombre: su color base y lo que tienen de especial
const MAT = {
  suelo: { c: '#efe0c4' }, peana: { c: '#e4cfa9' },
  hierba: { c: PALETA.menta }, tierra: { c: '#d89a72' }, piedra: { c: '#cfc6b8' }, roca: { c: '#b9b0a3' },
  grava: { c: '#aaa197' }, arena: { c: PALETA.arena }, nieve: { c: '#f7f3ec' },
  madera: { c: PALETA.roble }, oscura: { c: '#a4704c' }, tronco: { c: PALETA.nogal }, hojas: { c: PALETA.salvia },
  hojasLejos: { c: '#a9cdb8' }, ladrillo: { c: '#d97a5c' },
  hielo: { c: '#c4e6ee', op: 0.86 }, agua: { c: '#3f97ad', op: 0.72 },
  cristal: { c: '#e2f1f3', op: 0.28, brilla: '#ffb45a' }, metal: { c: '#cfd5d8', metal: 0.35, rugoso: 0.45 },
  oro: { c: PALETA.mostaza, brilla: '#ffcf55', base: 0.06, rugoso: 0.5 }, luz: { c: '#ffd88a', brilla: '#ffc46a', base: 0.85 },
};

const cache = new Map(), cacheT = new Map();
const baseDe = (tipo) => {
  if (MAT[tipo]) return MAT[tipo];
  const h = COLORES[tipo] || tipo;
  if (!/^#[0-9a-f]{6}$/i.test(h)) throw new Error(`No hay ningún bloque «${tipo}». Usa un nombre de la PALETA, un material de materiales.js o '#rrggbb'.`);
  return { c: h };
};
function crea(tipo, blanco) {
  const d = baseDe(tipo);
  const m = new THREE.MeshStandardMaterial({ color: blanco ? 0xffffff : d.c, roughness: d.rugoso ?? 0.82, metalness: d.metal ?? 0 });
  if (d.op != null) Object.assign(m, { transparent: true, opacity: d.op, depthWrite: false });
  if (d.brilla) { m.emissive = new THREE.Color(d.brilla); m.emissiveIntensity = d.base ?? 0; }
  return m;
}
export function material(tipo) { if (!cache.has(tipo)) cache.set(tipo, crea(tipo, false)); return cache.get(tipo); }
export function materialTonos(tipo) { if (!cacheT.has(tipo)) cacheT.set(tipo, crea(tipo, true)); return cacheT.get(tipo); }

// los tres tonos de un tipo: base, uno más claro y uno más oscuro (en el color, no en gris)
const tonosCache = new Map();
export function tonos(tipo) {
  if (!tonosCache.has(tipo)) {
    const b = new THREE.Color(baseDe(tipo).c);
    tonosCache.set(tipo, [b, b.clone().offsetHSL(0, 0.02, 0.035), b.clone().offsetHSL(0.006, 0.03, -0.045)]);
  }
  return tonosCache.get(tipo);
}
const h3 = (x, y, z) => { let h = Math.imul(Math.round(x * 2) | 0, 374761393) ^ Math.imul(Math.round(y * 2) | 0, 668265263) ^ Math.imul(Math.round(z * 2) | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// el tono de un bloque: 64 % base, 18 % claro, 18 % oscuro (lo transparente, siempre su base)
export function tonoDe(tipo, x, y, z) {
  const T = tonos(tipo); if (baseDe(tipo).op != null) return T[0];
  const r = h3(x, y, z); return r < 0.64 ? T[0] : r < 0.82 ? T[1] : T[2];
}
// enciende (0 a 1) un tipo que brilla: luz, cristal (ventanas), oro
export function encender(tipo, k) {
  const d = baseDe(tipo), tope = tipo === 'cristal' ? 1.2 : tipo === 'oro' ? 0.6 : 2;
  for (const m of [material(tipo), materialTonos(tipo)]) if (m.emissive) m.emissiveIntensity = (d.base ?? 0) + k * tope;
}
export const esTransparente = (tipo) => baseDe(tipo).op != null;
export const TIPOS = Object.keys(MAT);
