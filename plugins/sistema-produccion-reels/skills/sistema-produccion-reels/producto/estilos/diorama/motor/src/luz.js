// La luz del look diorama: un cielo de verdad que también ilumina (entorno por PMREM), un sol con sombras suaves, la luz
// de relleno, la niebla del aire y, por debajo del horizonte, un mar de nubes claro: el bloque de mundo flota en el
// aire. Tres cielos: «dia» (lo normal), «tarde» (sol bajo y cálido) y «nublado» (luz blanda, para lo serio).
import * as THREE from 'three';
import { U } from './materiales.js';

export const CIELOS = {
  dia: { cenit: '#3d7cc6', medio: '#86b4df', horizonte: '#e6eff5', bajo: '#78aad8', nube: '#ffffff', sol: '#fff1d8',
    luz: 0xfff0dc, fuerza: 3.1, cieloLuz: 0xcfe3ff, sueloLuz: 0x6a6250, relleno: 0.35, sol0: [-0.45, 0.8, 0.55] },
  tarde: { cenit: '#3a5a98', medio: '#c49a8f', horizonte: '#ffd4a3', bajo: '#c9a3a6', nube: '#ffe3c8', sol: '#ffc98a',
    luz: 0xffc58a, fuerza: 2.9, cieloLuz: 0xffdcc4, sueloLuz: 0x5a4a3c, relleno: 0.32, sol0: [-0.72, 0.38, 0.5] },
  nublado: { cenit: '#8f9eae', medio: '#b8c3cd', horizonte: '#dfe4e8', bajo: '#aeb9c4', nube: '#eef1f3', sol: '#f4f1ea',
    luz: 0xf4f0ea, fuerza: 1.9, cieloLuz: 0xe0e6ec, sueloLuz: 0x6a665e, relleno: 0.55, sol0: [-0.3, 0.85, 0.45] },
};

function materialCielo(C, { nubes = true } = {}) {
  const c = (h) => new THREE.Color(h);
  return new THREE.ShaderMaterial({
    uniforms: { cenit: { value: c(C.cenit) }, medio: { value: c(C.medio) }, horizonte: { value: c(C.horizonte) },
      bajo: { value: c(C.bajo) }, colNube: { value: c(C.nube) }, colSol: { value: c(C.sol) }, uSol: U.uSol, uT: U.uT,
      uNubes: { value: nubes ? 1 : 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = (modelMatrix*vec4(position,1.)).xyz - cameraPosition; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 cenit, medio, horizonte, bajo, colNube, colSol, uSol; uniform float uNubes, uT; varying vec3 vD;
      float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y); }
      float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 6; i++){ s += vn(p)*a; p = p*2.02 + 3.7; a *= .5; } return s; }
      void main(){
        vec3 d = normalize(vD); float y = d.y;
        vec3 col = y > 0. ? mix(mix(horizonte, medio, smoothstep(0.0, 0.2, y)), cenit, smoothstep(0.15, 0.85, y))
                          : mix(horizonte, bajo, smoothstep(0., -0.35, y));
        vec3 s = normalize(uSol); float cs = max(dot(d, s), 0.);
        col += colSol * (pow(cs, 600.) * 6. + pow(cs, 24.) * 0.25 + pow(cs, 4.) * 0.06);
        if (uNubes > 0.) {
          if (y > 0.0) {
            vec2 p = d.xz / (y + 0.12) * 1.6 + vec2(uT*0.004, 0.);
            float n = fb(p + vec2(3.1, 1.7)); float n2 = fb(p*2.3 - 5.);
            float nube = smoothstep(0.5, 0.78, n) * smoothstep(0.0, 0.12, y);
            vec3 cn = mix(colNube*0.84, colNube, smoothstep(0.4, 0.8, n2) + cs*0.3);
            col = mix(col, cn, nube * 0.85);
          } else {
            // el mar de nubes de abajo: el bloque flota por encima
            vec2 p = d.xz / (-y + 0.1) * 1.6 + vec2(uT*0.006, 0.);
            float n = fb(p*0.8 + 11.); float n2 = fb(p*2.6 + 3.);
            float lomo = smoothstep(0.44, 0.6, n);
            float luz = smoothstep(0.25, 0.85, n2*0.7 + (n - 0.5)*1.4 + cs*0.2);
            vec3 cn = mix(mix(bajo, colNube, 0.45), colNube*1.04, luz);
            col = mix(col, cn, lomo * smoothstep(0.0, -0.06, y) * 0.95);
          }
        }
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
}

// makeStage se crea con el renderer (para el entorno). Lo llama cada plano: makeStage({ ... }) da una escena con
//   cielo: 'dia' | 'tarde' | 'nublado'; sol: [x, y, z] de dónde viene la luz (si no, el del cielo);
//   sombra: metros que cubre la sombra alrededor de sombraEn (el bloque entero: su medio ancho más 2);
//   niebla: la densidad del aire; entornoLuz: cuánto ilumina el cielo (0,75).
export function crearEscenario(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envs = {};
  const entorno = (nombre) => {
    if (envs[nombre]) return envs[nombre];
    const C = CIELOS[nombre], es = new THREE.Scene();
    const m = materialCielo(C, { nubes: false }); m.toneMapped = false;
    es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 64, 32), m));
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(48, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.bajo).multiplyScalar(0.55) }));
    suelo.rotation.x = -Math.PI / 2; suelo.position.y = -6; es.add(suelo);
    return (envs[nombre] = pmrem.fromScene(es, 0.02, 0.1, 200).texture);
  };
  return function makeStage({ cielo = 'dia', sol = null, fuerza = null, sombra = 14, niebla = 0.004, entornoLuz = 0.75 } = {}) {
    const C = CIELOS[cielo] || CIELOS.dia;
    const scene = new THREE.Scene();
    scene.environment = entorno(cielo in CIELOS ? cielo : 'dia');
    scene.environmentIntensity = entornoLuz;
    const dir = sol || C.sol0;
    U.uSol.value.set(...dir).normalize();
    const domo = new THREE.Mesh(new THREE.SphereGeometry(600, 64, 32), materialCielo(C));
    domo.frustumCulled = false; domo.renderOrder = -10; domo.userData.sinAO = true;
    scene.add(domo); scene.userData.cielo = domo;
    scene.fog = new THREE.FogExp2(new THREE.Color(C.horizonte).multiplyScalar(0.92), niebla);
    const key = new THREE.DirectionalLight(C.luz, fuerza ?? C.fuerza);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    const c = key.shadow.camera; c.left = c.bottom = -sombra; c.right = c.top = sombra; c.near = 1; c.far = 160;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
    scene.add(key, key.target);
    const relleno = new THREE.HemisphereLight(C.cieloLuz, C.sueloLuz, C.relleno); scene.add(relleno);
    scene.userData.key = key; scene.userData.relleno = relleno;
    // mueve el sol (pasan las horas) y centra su sombra en lo que se ve
    scene.userData.ponSol = (d, centro = [0, 0, 0]) => {
      U.uSol.value.set(...d).normalize();
      key.target.position.set(...centro);
      key.position.copy(key.target.position).addScaledVector(U.uSol.value, 70);
    };
    scene.userData.ponSol(dir);
    return scene;
  };
}

// ---------- la luz de un sitio cerrado (un sótano bajo una losa, una nave, el interior de una máquina) ----------
// Debajo de una losa no llega el sol y todo queda negro: esto pone una luz de verdad (sin sombra, para no pesar) y la
// tira o el plafón que la da, a la vista.
//   en: [x, y, z] dónde está la luz (pegada al techo); color; fuerza (de 6 a 20); alcance (m);
//   tira: [largo, ancho] de la pieza que luce (o null: solo la luz). .set(k): de 0 (apagada) a 1
export function luzInterior({ en = [0, -0.4, -2], color = 0xfff1d8, fuerza = 12, alcance = 9, tira = [1.6, 0.12] } = {}) {
  const g = new THREE.Group(); g.position.set(...en);
  const l = new THREE.PointLight(color, fuerza, alcance, 1.4); l.position.y = -0.12; g.add(l);
  let pieza = null;
  if (tira) {
    const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, roughness: 0.4 });
    pieza = new THREE.Mesh(new THREE.BoxGeometry(tira[0], 0.03, tira[1]), m); pieza.userData.sinAO = true; g.add(pieza);
  }
  g.luz = l;
  g.set = (k = 1) => { l.intensity = fuerza * k; if (pieza) pieza.material.emissiveIntensity = 0.1 + 2.1 * k; };
  return g;
}
