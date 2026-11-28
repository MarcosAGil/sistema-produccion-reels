// Los materiales: de verdad (MeshStandard/MeshPhysical con color, relieve y rugosidad), nunca un color plano en algo más
// grande que una mano. La tierra del corte lleva sus capas (como una tarta) y la humedad que se extiende.
import * as THREE from 'three';
import * as T from './texturas.js';

// ---------- las capas del suelo, de arriba abajo (y del techo de cada una, en metros; el césped está en y = 0) ----------
export const CAPAS = [
  { nombre: 'tierra vegetal', techo: 0.0, color: '#3a2a1e' },
  { nombre: 'tierra parda', techo: -0.38, color: '#7a5434' },
  { nombre: 'arena', techo: -1.55, color: '#c2a476' },
  { nombre: 'arcilla', techo: -1.95, color: '#94573a' },
  { nombre: 'piedras', techo: -3.6, color: '#8a8173' },
  { nombre: 'roca', techo: -5.0, color: '#575049' },
];

// Lo que comparten todos los materiales que se mueven con el tiempo (la humedad, las olas, el viento).
export const U = {
  uT: { value: 0 },
  uHueco: { value: new THREE.Vector4(-4, 4, -1.2, -1.8) },   // x0, x1, fondo en x0, fondo en x1
  uFondoZ: { value: -4 },                                     // la pared de atrás del agujero
  uHumedo: { value: new THREE.Vector4(0, 0, -0.2, 0) },        // radio, cantidad, nivel de arriba, (libre)
  uSol: { value: new THREE.Vector3(-0.45, 0.8, 0.55) },
};

const GLSL_RUIDO = /* glsl */`
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y); }
float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += vn(p)*a; p = p*2.03 + 7.1; a *= .5; } return s; }
`;

// sRGB (hex) a lineal, para los colores que entran al shader
const lin = (hex) => new THREE.Color(hex);
const capasGLSL = () => {
  const n = CAPAS.length;
  const cols = CAPAS.map((c) => { const k = lin(c.color); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; });
  let s = `vec3 colorCapa(float y){\n  vec3 c = ${cols[0]};\n`;
  for (let i = 1; i < n; i++) s += `  c = mix(c, ${cols[i]}, smoothstep(${(CAPAS[i].techo + 0.03).toFixed(3)}, ${(CAPAS[i].techo - 0.03).toFixed(3)}, y));\n`;
  return s + '  return c;\n}\n';
};

// ---------- la tierra: capas por altura, detalle y relieve en tres proyecciones (sirve para paredes, suelo, montón y terrones) ----------
// opts.capas: false = tierra suelta de un solo color (el montón, los terrones), que toma el color de la capa de arriba
export function tierra({ capas = true, tono = '#6b4a30', escala = 0.5, humedad = true } = {}) {
  const t = T.tierra();
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, metalness: 0, map: t.map, normalMap: t.normalMap });
  m.normalScale.set(1.2, 1.2);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uEsc: { value: escala }, uTono: { value: lin(tono) } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 wp4 = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4;
        #endif
        wp4 = modelMatrix * wp4; vWP = wp4.xyz;
        vec3 n0 = objectNormal;
        #ifdef USE_INSTANCING
          n0 = mat3(instanceMatrix) * n0;
        #endif
        vWN = normalize(mat3(modelMatrix) * n0);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWP; varying vec3 vWN;
        uniform float uEsc, uT; uniform vec3 uTono; uniform vec4 uHueco, uHumedo; uniform float uFondoZ;
        ${GLSL_RUIDO}
        ${capasGLSL()}
        vec3 pesos(vec3 n){ vec3 b = pow(abs(n), vec3(4.)); return b / (b.x+b.y+b.z); }
        float mojado(vec3 p){
          if (uHumedo.y <= 0.) return 0.;
          float x0 = uHueco.x, x1 = uHueco.y;
          float fondo = mix(uHueco.z, uHueco.w, clamp(p.z/uFondoZ, 0., 1.));
          vec3 q = vec3(max(max(x0-p.x, p.x-x1), 0.), 0., max(max(uFondoZ-p.z, p.z-0.02), 0.));
          float dy = p.y < fondo ? (fondo-p.y)*0.75 : (p.y > uHumedo.z ? (p.y-uHumedo.z)*1.8 : 0.);
          float d = length(vec3(q.x, dy, q.z)) + (fb(p.xy*1.7+p.z) - 0.5)*0.35;
          return uHumedo.y * (1. - smoothstep(uHumedo.x*0.72, uHumedo.x, d));
        }`)
      .replace('#include <map_fragment>', `
        vec3 bw = pesos(vWN);
        vec2 uvX = vWP.zy*uEsc, uvY = vWP.xz*uEsc, uvZ = vWP.xy*uEsc;
        float det = texture2D(map, uvX).r*bw.x + texture2D(map, uvY).r*bw.y + texture2D(map, uvZ).r*bw.z;
        ${capas ? `float yo = vWP.y + (fb(vWP.xz*0.35 + vWP.x*0.2)-0.5)*0.34 + (vn(vWP.xz*6.)-0.5)*0.05;
        vec3 base = colorCapa(yo);
        // raíces finas en la tierra vegetal, más claras
        float raiz = smoothstep(0.93, 0.99, vn(vec2(vWP.x*9., vWP.y*1.6 + vWP.z*3.))) * step(-0.42, yo);
        base = mix(base, vec3(0.32, 0.24, 0.16), raiz*0.7);` : `vec3 base = uTono * (0.8 + fb(vWP.xz*2.)*0.4);`}
        float mo = ${humedad ? 'mojado(vWP)' : '0.'};
        base *= mix(1., 0.34, mo) * (1. - 0.25*smoothstep(0.55, 0.9, mo)*smoothstep(1.0, 0.9, mo));
        diffuseColor.rgb *= base * det * 1.32;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness * mix(1., 0.38, mo) * (0.92 + det*0.1);`)
      .replace('#include <normal_fragment_maps>', `
        {
          vec3 n = normalize(vWN);
          vec3 tx = texture2D(normalMap, uvX).xyz*2.-1.; vec3 ty = texture2D(normalMap, uvY).xyz*2.-1.; vec3 tz = texture2D(normalMap, uvZ).xyz*2.-1.;
          tx.xy *= normalScale; ty.xy *= normalScale; tz.xy *= normalScale;
          tx = vec3(tx.xy + n.zy, abs(tx.z)*n.x);
          ty = vec3(ty.xy + n.xz, abs(ty.z)*n.y);
          tz = vec3(tz.xy + n.xy, abs(tz.z)*n.z);
          vec3 wn = normalize(tx.zyx*bw.x + ty.xzy*bw.y + tz.xyz*bw.z);
          normal = normalize((viewMatrix * vec4(wn, 0.)).xyz);
        }`);
  };
  m.customProgramCacheKey = () => `tierra-${capas}-${humedad}`;
  return m;
}

// ---------- el césped de arriba: textura de briznas y las rayas del cortacésped (en x, de 1,4 m) ----------
export function cesped({ rayas = 1.4, rayasZ = false } = {}) {
  const t = T.cesped();
  const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: 0.88, metalness: 0, color: 0xffffff });
  m.normalScale.set(0.9, 0.9);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRaya = { value: rayas };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP2 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP2; uniform float uRaya;\n${GLSL_RUIDO}`)
      .replace('#include <map_fragment>', `
        vec4 tg = texture2D(map, vWP2.xz/1.5);
        vec4 tg2 = texture2D(map, vWP2.xz/7.3 + 0.37);
        float r = sin(${rayasZ ? 'vWP2.z' : 'vWP2.x'} / uRaya * 3.14159);
        float raya = smoothstep(-0.25, 0.25, r);
        float manchas = fb(vWP2.xz*0.18);
        vec3 c = mix(tg.rgb, tg2.rgb, 0.35) * mix(0.78, 1.12, raya) * (0.85 + manchas*0.3);
        c = mix(c, c*vec3(1.06, 1.02, 0.82), smoothstep(0.55, 0.8, manchas)*0.5);
        diffuseColor.rgb *= c;`)
      .replace('#include <normal_fragment_maps>', `
        vec3 mapN = texture2D(normalMap, vWP2.xz/1.5).xyz*2.-1.; mapN.xy *= normalScale;
        normal = normalize(tbn * mapN);`);
  };
  m.customProgramCacheKey = () => 'cesped' + rayasZ;
  return m;
}

// UV del mundo (para cajas y planos: cada cara a su tamaño real); escala = metros por repetición
export function uvMundo(geo, escala = 1) {
  geo.computeBoundingBox();
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv.setXY(i, u / escala, v / escala);
  }
  uv.needsUpdate = true;
  return geo;
}

export const mats = {};
export function crearMateriales() {
  if (mats.listo) return mats;
  const re = T.revoco(), te = T.tejas(), ba = T.baldosas(), ma = T.madera('pino'), mg = T.madera('gris'), co = T.corteza();
  mats.revoco = new THREE.MeshStandardMaterial({ color: 0xf3efe8, map: re.map, normalMap: re.normalMap, roughness: 0.92 });
  mats.zocalo = new THREE.MeshStandardMaterial({ color: 0xb8b2a8, map: re.map, normalMap: re.normalMap, roughness: 0.95 });
  mats.tejas = new THREE.MeshStandardMaterial({ color: 0xffffff, map: te.map, normalMap: te.normalMap, roughness: 0.78 });
  mats.tejas.normalScale.set(1.4, 1.4);
  mats.baldosas = new THREE.MeshStandardMaterial({ color: 0xc9c4bb, map: ba.map, normalMap: ba.normalMap, roughness: 0.85 });
  mats.madera = new THREE.MeshStandardMaterial({ map: ma.map, normalMap: ma.normalMap, roughness: 0.75, color: 0xe8d8c4 });
  mats.vallas = new THREE.MeshStandardMaterial({ map: mg.map, normalMap: mg.normalMap, roughness: 0.85, color: 0xd9c9b0 });
  mats.corteza = new THREE.MeshStandardMaterial({ map: co.map, normalMap: co.normalMap, roughness: 0.95 });
  mats.marco = new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.45, metalness: 0 });
  mats.persiana = new THREE.MeshStandardMaterial({ color: 0x5b7f95, roughness: 0.55, map: mg.map });
  mats.vidrio = new THREE.MeshPhysicalMaterial({ color: 0x2c3b46, roughness: 0.02, metalness: 0.15, reflectivity: 0.9, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.6 });
  mats.canalon = new THREE.MeshStandardMaterial({ color: 0xe9e9e4, roughness: 0.35, metalness: 0.1 });
  mats.ladrillo = new THREE.MeshStandardMaterial({ color: 0xa65a3c, map: re.map, normalMap: te.normalMap, roughness: 0.9 });
  mats.acero = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.38, metalness: 0.92 });
  mats.mangueraVerde = new THREE.MeshPhysicalMaterial({ color: 0x1f7a2e, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25, normalMap: T.estrias().normalMap });
  mats.laton = new THREE.MeshStandardMaterial({ color: 0xc9a14a, roughness: 0.28, metalness: 0.95 });
  mats.plasticoNegro = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.5 });
  mats.tierraSuelta = tierra({ capas: false, tono: '#5a3d27', humedad: false });
  mats.tierraCorte = tierra();
  mats.piedra = tierra({ capas: false, tono: '#8b847a', humedad: false, escala: 2.5 });
  mats.cesped = cesped();
  mats.listo = true;
  return mats;
}
