// El estudio y su luz: un fondo sin esquinas que se funde con el suelo, una mancha de luz donde se apoya el producto,
// una luz principal con sombra suave desde arriba a la izquierda, un contraluz de color que dibuja el borde y unos
// paneles de luz que se reflejan en lo que brilla. Es siempre el mismo sitio: lo que cambia de un vídeo a otro es la
// paleta (el color del fondo y del contraluz) y el producto.
import * as THREE from 'three';

// las paletas: centro y borde del fondo, el suelo, el contraluz y el color de los acentos (números, puntos, cotas)
export const PALETAS = {
  grafito: { centro: 0x2c3036, borde: 0x08090b, suelo: 0x15171a, contra: 0xffd2b4, acento: '#F08A5D' },
  noche:   { centro: 0x1d2c47, borde: 0x04060b, suelo: 0x0e1420, contra: 0x8fc8ff, acento: '#5DB8F0' },
  brasa:   { centro: 0x3a2420, borde: 0x0b0605, suelo: 0x1a1110, contra: 0xffb27a, acento: '#FF7A45' },
  musgo:   { centro: 0x23332c, borde: 0x050807, suelo: 0x101714, contra: 0xd6ffb4, acento: '#9BE15D' },
  hueso:   { centro: 0xe9e6e1, borde: 0x9d9a95, suelo: 0xd8d4ce, contra: 0xffffff, acento: '#E8562A', claro: true },
};

// El fondo: una esfera con un degradado según hacia dónde mira la cámara (más claro detrás del producto, oscuro hacia
// los bordes y hacia arriba), sin una sola costura.
function fondoMaterial(P) {
  return new THREE.ShaderMaterial({
    uniforms: { centro: { value: new THREE.Color(P.centro) }, borde: { value: new THREE.Color(P.borde) }, suelo: { value: new THREE.Color(P.suelo) }, dir: { value: new THREE.Vector3(0, 0, -1) } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = (modelMatrix*vec4(position,1.)).xyz - cameraPosition; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 centro, borde, suelo, dir; varying vec3 vDir;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec3 d = normalize(vDir);
        vec3 f = normalize(vec3(dir.x, 0.0, dir.z));
        float frente = max(dot(normalize(vec3(d.x, d.y * 1.6, d.z)), f), 0.0);
        float luz = pow(frente, 3.0) * smoothstep(-0.35, 0.05, d.y) * (1.0 - smoothstep(0.25, 0.9, d.y));
        vec3 c = mix(borde, centro, luz);
        c = mix(c, suelo, smoothstep(0.0, -0.25, d.y) * 0.85);
        c += (h(gl_FragCoord.xy) - 0.5) / 255.0 * 1.5;   // sin escalones en el degradado
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, toneMapped: false,
  });
}

// La mancha de luz del suelo, donde se apoya el producto.
function manchaTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let MANCHA = null;

// Los reflejos: un cuarto oscuro con tres paneles de luz (arriba, a la izquierda y una tira a la derecha). Es lo que
// se ve reflejado en el metal, el vidrio y el plástico brillante.
let ENV = null;
export function entorno(renderer) {
  if (ENV) return ENV;
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0c0d10, side: THREE.BackSide })));
  const panel = (w, h, pos, k, color = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(10, 6, [-5, 10, 5], 3.0);        // la caja de luz principal, arriba a la izquierda
  panel(2.2, 12, [10, 3, -3], 2.0);      // la tira del contraluz
  panel(14, 2, [0, 5, -11], 0.8);        // una línea suave al fondo
  panel(6, 6, [0, -6, 8], 0.12);         // el rebote del suelo
  ENV = pm.fromScene(s, 0.03).texture;
  return ENV;
}

// makeStage: el estudio de un plano. tam es lo que mide el producto (para la sombra y la mancha de luz).
//   paleta    una de PALETAS o una propia { centro, borde, suelo, contra, acento }
//   suelo     false para que el producto flote en el vacío (sin suelo ni sombra)
//   foco      la mancha de luz bajo el producto (true, o su radio)
//   luz       la intensidad de la luz principal; sol: de dónde viene
export function makeStage({ renderer, paleta = 'grafito', tam = 3, suelo = true, foco = true, luz = 2.4, sol = [-4, 9, 6], contra = 1.5, niebla = true } = {}) {
  const P = typeof paleta === 'string' ? PALETAS[paleta] : { ...PALETAS.grafito, ...paleta };
  const scene = new THREE.Scene();
  scene.environment = entorno(renderer);
  scene.environmentIntensity = P.claro ? 0.9 : 0.75;
  const fondo = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24), fondoMaterial(P));
  fondo.frustumCulled = false; fondo.renderOrder = -10;
  scene.add(fondo); scene.userData.fondo = fondo; scene.userData.paleta = P;
  if (niebla) scene.fog = new THREE.Fog(new THREE.Color(P.suelo).lerp(new THREE.Color(P.borde), 0.4), tam * 6, tam * 22);
  if (suelo) {
    const sm = new THREE.MeshPhysicalMaterial({ color: P.suelo, roughness: 0.42, metalness: 0, clearcoat: 0, specularIntensity: 0 });
    sm.envMap = scene.environment; sm.envMapIntensity = 0.25;   // sin barniz ni brillo propio (solo el reflejo suave del entorno): con la cámara baja, el brillo de la luz principal
    // sale como una mancha blanca enorme detrás del producto
    const piso = new THREE.Mesh(new THREE.CircleGeometry(tam * 40, 96), sm);
    piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso); scene.userData.suelo = piso;
    if (foco) {
      MANCHA = MANCHA || manchaTex();
      const r = (foco === true ? 1.6 : foco) * tam;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: MANCHA, color: new THREE.Color(P.centro).multiplyScalar(P.claro ? 0.35 : 0.9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.renderOrder = -5; scene.add(m); scene.userData.mancha = m;
    }
  }
  scene.add(new THREE.HemisphereLight(0xe6ecff, P.suelo, P.claro ? 0.7 : 0.45));
  const key = new THREE.DirectionalLight(0xfff6ee, luz);
  key.position.set(...sol.map((x) => x * tam / 3)); key.castShadow = suelo;
  key.shadow.mapSize.set(2048, 2048);
  const c = key.shadow.camera, s = tam * 1.4; c.left = c.bottom = -s; c.right = c.top = s; c.near = 0.1; c.far = tam * 12;
  key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02 * tam / 3; key.shadow.radius = 6; key.shadow.blurSamples = 16;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(P.contra, contra); rim.position.set(tam * 2.6, tam * 1.2, -tam * 2.2); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(P.contra, contra * 0.45); rim2.position.set(-tam * 2.8, tam * 0.6, -tam * 1.8); scene.add(rim2);
  scene.userData.key = key; scene.userData.rim = rim;
  return scene;
}

// que todo lo que hay en un grupo dé y reciba sombra
export function sombras(o, recibe = true) {
  o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = recibe; } });
  return o;
}
