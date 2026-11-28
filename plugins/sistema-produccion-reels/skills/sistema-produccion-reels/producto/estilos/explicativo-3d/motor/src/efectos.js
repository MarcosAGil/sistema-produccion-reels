// Efectos: el aire que corre, astillas y polvo, una onda en el suelo, flechas de fuerza, rótulos con cifras y estelas.
// Todos se mueven con una función de t (el tiempo desde que empiezan): nada se guarda de un fotograma al siguiente.
import * as THREE from 'three';
import { rng, canvas, tex, glowTexture } from './texturas.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Líneas de aire alrededor de algo que cae o corre: n trazos finos y blancos que pasan a lo largo de dir.
// set(t, vel, op): vel en m/s (cuanto más rápido, más largos), op de 0 a 1. Se pegan a un objeto con obj.add(l).
// Si la velocidad cambia, usa pasa(recorrido, vel, op) con los metros recorridos hasta ese segundo: con set(t, vel) las
// líneas saltan de sitio en cuanto cambia vel.
export function lineasAire({ n = 26, radio = 0.05, largo = 0.4, dir = [0, 1, 0], seed = 7, color = 0xffffff } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const d = new THREE.Vector3(...dir).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const L = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    const a = r() * Math.PI * 2, rr = radio * (0.6 + r() * 0.9);
    L.push({ m, x: Math.cos(a) * rr, z: Math.sin(a) * rr, fase: r(), grosor: 0.6 + r() * 0.8 });
    g.add(m);
  }
  g.quaternion.copy(q);
  g.pasa = (recorrido, vel = 1, op = 1) => {
    for (const l of L) {
      const len = largo * clamp(vel / 10, 0.15, 2.5) * (0.5 + l.grosor * 0.5);
      const y = ((((l.fase + recorrido / (largo * 4)) % 1) + 1) % 1) * largo * 3 - largo * 1.5;
      l.m.position.set(l.x, y, l.z); l.m.scale.set(radio * 0.012 * l.grosor, len, radio * 0.012 * l.grosor);
      l.m.material.opacity = op * 0.55 * Math.sin(clamp((y + largo * 1.5) / (largo * 3)) * Math.PI);
    }
  };
  g.set = (t, vel = 1, op = 1) => g.pasa(t * vel, vel, op);
  g.set(0, 0, 0);
  return g;
}

// Astillas o trocitos (de acera, de madera, de cristal): mallas pequeñas que salen disparadas y caen con gravedad.
// update(t): t desde el golpe. suelo: la altura a la que se paran.
// forma: 'astilla' (tetraedros: acera, madera, cristal roto) o 'gota' (gotas redondas que se estiran con la velocidad:
// una salpicadura de agua, con material: mat.agua()).
export function astillas({ n = 40, color = 0xbdb8ad, tam = 0.006, velocidad = 1.6, abre = 1, dir = [0, 1, 0], gravedad = -9.8, suelo = 0, seed = 11, material = null, forma = 'astilla' } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const m0 = material || new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const d = new THREE.Vector3(...dir).normalize();
  const P = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(forma === 'gota' ? new THREE.SphereGeometry(tam * (0.4 + r() * 1.0), 12, 8) : new THREE.TetrahedronGeometry(tam * (0.4 + r() * 1.2), 0), m0);
    m.castShadow = true;
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(abre).add(d).normalize().multiplyScalar(velocidad * (0.3 + r() * 0.9));
    P.push({ m, v, giro: new THREE.Vector3(r() * 20 - 10, r() * 20 - 10, r() * 20 - 10) });
    g.add(m);
  }
  g.update = (t) => {
    for (const p of P) {
      const tt = Math.max(0, t);
      let y = p.v.y * tt + 0.5 * gravedad * tt * tt;
      const yAbs = g.position.y + y;
      if (yAbs < suelo) y = suelo - g.position.y;
      p.m.position.set(p.v.x * tt, y, p.v.z * tt);
      const k = yAbs < suelo ? 0.4 : tt;
      if (forma === 'gota') { // la gota se estira en la dirección en que va y se aplasta al llegar al suelo
        const vy = p.v.y + gravedad * tt, vel = Math.hypot(p.v.x, vy, p.v.z), est = yAbs < suelo ? 0.35 : 1 + Math.min(1.2, vel * 0.25);
        p.m.scale.set(yAbs < suelo ? 1.8 : 1, est, yAbs < suelo ? 1.8 : 1);
        if (yAbs >= suelo) p.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(p.v.x, vy, p.v.z).normalize()); else p.m.rotation.set(0, 0, 0);
      } else p.m.rotation.set(p.giro.x * k, p.giro.y * k, p.giro.z * k);
      p.m.visible = t >= 0;
    }
  };
  g.update(-1);
  return g;
}

// Una nube de polvo que se abre y se desvanece (sprites suaves). update(t): t desde que empieza.
let _polvoTex;
export function polvo({ n = 14, color = 0xd8d2c4, radio = 0.25, dura = 1.2, seed = 13 } = {}) {
  _polvoTex = _polvoTex || glowTexture('rgba(255,255,255,0.9)');
  const r = rng(seed), g = new THREE.Group(), S = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: _polvoTex, color, transparent: true, depthWrite: false, opacity: 0 }));
    const a = r() * Math.PI * 2;
    S.push({ s, dx: Math.cos(a), dz: Math.sin(a), up: 0.2 + r() * 0.6, k: 0.6 + r() * 0.8 });
    g.add(s);
  }
  g.update = (t) => {
    for (const p of S) {
      const u = clamp(t / dura), e = 1 - (1 - u) ** 3;
      p.s.position.set(p.dx * radio * e * p.k, p.up * radio * e, p.dz * radio * e * p.k);
      p.s.scale.setScalar(radio * (0.3 + e * 0.9) * p.k);
      p.s.material.opacity = t < 0 ? 0 : 0.55 * (1 - u) * Math.min(1, t * 12);
    }
  };
  g.update(-1);
  return g;
}

// Una onda que se abre en el suelo (o en cualquier plano) desde un golpe. update(t). color rojo: la fuerza.
export function ondaSuelo({ radio = 0.6, color = 0xff3b30, dura = 0.8 } = {}) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2;
  m.update = (t) => {
    const u = clamp(t / dura), e = 1 - (1 - u) ** 2;
    m.scale.setScalar(0.001 + radio * e); m.material.opacity = t < 0 ? 0 : 0.9 * (1 - u);
  };
  m.update(-1);
  return m;
}

// Una flecha gorda en 3D que señala una fuerza o un sentido (la del aire que frena, la del peso que tira).
// Apunta a +y; se gira con quaternion. set(largo, op).
export function flechaFuerza({ color = 0xff3b30, grosor = 0.02 } = {}) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.35, transparent: true });
  const palo = new THREE.Mesh(new THREE.CylinderGeometry(grosor, grosor, 1, 16), m);
  const punta = new THREE.Mesh(new THREE.ConeGeometry(grosor * 2.6, grosor * 6, 20), m);
  g.add(palo, punta);
  g.set = (largo = 0.3, op = 1) => {
    const lp = Math.max(0.001, largo - grosor * 6);
    palo.scale.y = lp; palo.position.y = lp / 2; punta.position.y = lp + grosor * 3;
    m.opacity = op; g.visible = op > 0.01;
  };
  g.set(0.3, 1);
  return g;
}

// Un rótulo en el mundo: una cifra o una palabra corta en una pastilla, siempre de cara a la cámara.
// set(texto, op). alto: alto del rótulo en metros. Usa la fuente de los subtítulos (Montserrat Bold).
export function rotulo({ alto = 0.1, color = '#ffffff', fondo = 'rgba(16,20,30,0.78)', borde = null } = {}) {
  const [c, x] = canvas(1024, 256);
  const t = tex(c, { srgb: true });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false }));
  s.renderOrder = 20;
  let ultimo = null;
  s.set = (texto, op = 1) => {
    s.material.opacity = op; s.visible = op > 0.01;
    if (texto === ultimo) return;
    ultimo = texto;
    x.clearRect(0, 0, 1024, 256);
    x.font = '700 150px Cap, sans-serif';
    const w = Math.min(1000, x.measureText(texto).width + 110);
    x.fillStyle = fondo; x.beginPath(); x.roundRect((1024 - w) / 2, 28, w, 200, 100); x.fill();
    if (borde) { x.strokeStyle = borde; x.lineWidth = 10; x.stroke(); }
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, 512, 136);
    t.needsUpdate = true;
  };
  s.scale.set(alto * 4, alto, 1);
  // pegado a la pantalla: x, y de -1 a 1 (como en la imagen: 0, 0 es el centro; y = -0.55, los subtítulos), a 1 m de la
  // cámara (o a 'dist', la distancia del foco, para que el desenfoque no lo emborrone); altoPantalla, la parte del alto
  // de la pantalla que ocupa. Llamar en cada update, después de place().
  const _v = new THREE.Vector3();
  s.pantalla = (c, x, y, altoPantalla = 0.07, dist = 1) => {
    c.updateMatrixWorld(true); c.updateProjectionMatrix();
    _v.set(x, y, 0.5).unproject(c).sub(c.position).normalize();
    s.position.copy(c.position).addScaledVector(_v, dist);
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(c.fov) / 2) * altoPantalla * dist;
    s.scale.set(h * 4, h, 1);
  };
  s.set('', 0);
  return s;
}

// Una estela de copias que se quedan atrás (como en una foto de exposición larga): crea n copias de obj (clone) y
// set(posiciones, op) las pone donde estuvo (de más vieja a más nueva), cada vez más transparentes.
export function estela(obj, n = 6) {
  const g = new THREE.Group(), C = [];
  for (let i = 0; i < n; i++) {
    const c = obj.clone(true);
    c.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.castShadow = false; } });
    C.push(c); g.add(c);
  }
  g.set = (estados, op = 1) => {
    C.forEach((c, i) => {
      const e = estados[i];
      c.visible = !!e && op > 0.01;
      if (!e) return;
      c.position.copy(e.pos); if (e.quat) c.quaternion.copy(e.quat);
      const a = op * 0.45 * ((i + 1) / (n + 1));
      c.traverse((o) => { if (o.isMesh) o.material.opacity = a; });
    });
  };
  return g;
}

// Un destello: un brillo que se enciende y se apaga en el golpe. update(t) con t desde el golpe.
export function destello({ color = 0xfff1d0, tam = 0.2, dura = 0.25 } = {}) {
  _polvoTex = _polvoTex || glowTexture('rgba(255,255,255,0.9)');
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
  s.update = (t) => { const u = t < 0 ? 1 : clamp(t / dura); s.material.opacity = t < 0 ? 0 : (1 - u) ** 2; s.scale.setScalar(tam * (0.4 + u)); };
  s.update(-1);
  return s;
}

// ---------- brillos, chispas, trazos y la onda de un impacto ----------
let _glow;
// Un brillo redondo (sprite): una luz lejana, lo que cae visto desde lejos, el punto que hay que mirar.
export function glowSprite(color = 0xffffff, size = 1) {
  _glow = _glow || glowTexture();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: _glow, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
  s.scale.setScalar(size);
  return s;
}

// Chispas que saltan de un golpe (con semilla). update(t) con t desde el golpe; dir: hacia dónde salen.
export function sparks(count = 60, { speed = 2.5, spread = 1, gravity = -6, life = 0.6, color = [1, 0.75, 0.3], size = 0.02, seed = 9, dir = new THREE.Vector3(0, 0, 1) } = {}) {
  const r = rng(seed);
  _glow = _glow || glowTexture();
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size, map: _glow, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  const V = [], Lf = [];
  const d = dir.clone().normalize();
  for (let i = 0; i < count; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(spread).add(d).normalize().multiplyScalar(speed * (0.3 + r() * 0.9));
    V.push(v); Lf.push(life * (0.4 + r() * 0.8));
  }
  pts.update = (t) => {
    for (let i = 0; i < count; i++) {
      const tt = Math.max(0, t), v = V[i];
      pos[i * 3] = v.x * tt; pos[i * 3 + 1] = v.y * tt + 0.5 * gravity * tt * tt; pos[i * 3 + 2] = v.z * tt;
      const a = t < 0 ? 0 : Math.max(0, 1 - tt / Lf[i]);
      col[i * 3] = color[0] * a * 3; col[i * 3 + 1] = color[1] * a * 3; col[i * 3 + 2] = color[2] * a * 3;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  };
  pts.update(-1);
  return pts;
}

// Un trazo que brilla entre dos puntos (algo muy rápido, un rayo, una conexión). set(a, b, radio, op).
export function streak(color = 0xfff2dd) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const tmp = new THREE.Vector3();
  m.set = (a, b, r = 0.003, op = 0.7) => {
    m.position.copy(a).add(b).multiplyScalar(0.5);
    tmp.subVectors(b, a); const L = tmp.length();
    m.scale.set(r, Math.max(L, 1e-4), r);
    if (L > 1e-5) m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tmp.normalize());
    m.material.opacity = op; m.visible = op > 0.001 && L > 1e-4;
  };
  return m;
}

// ---------- la onda roja de un impacto sobre una superficie ----------
const NOISE = `
float h3(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
// rippleOverlay(malla): pinta encima de esa malla anillos rojos desde uCenter (en sus coordenadas). En cada update:
//   u = o.material.uniforms; u.uCenter.value.set(...); u.uRadius.value (hasta dónde llega); u.uAmp.value (0-1); u.uTime.value = t
export function rippleOverlay(target) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uCenter: { value: new THREE.Vector3() }, uRadius: { value: 0 }, uAmp: { value: 0 },
      uTime: { value: 0 }, uRings: { value: 160 }, uSpot: { value: 0.04 }, uBlot: { value: 0 }, uSpotAmp: { value: 1 },
    },
    vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: NOISE + `
      uniform vec3 uCenter; uniform float uRadius,uAmp,uTime,uRings,uSpot,uBlot,uSpotAmp; varying vec3 vPos;
      void main(){
        float d = distance(vPos,uCenter);
        float front = 1.0 - smoothstep(uRadius*0.75, uRadius, d);
        float wob = n3(vPos*30.0)*0.012;
        float rings = pow(0.5+0.5*sin((d+wob*0.4)*uRings - uTime*9.0), 7.0);
        float fall = mix(1.0, 0.45, clamp(d/max(uRadius,1e-3),0.,1.));
        float bl = smoothstep(0.55, 0.8, n3(vPos*22.0 + vec3(0.,uTime*0.3,0.))*0.7 + n3(vPos*60.0)*0.3);
        float core = exp(-d*d/(uSpot*uSpot));
        float a = (rings*0.85*fall)*front*uAmp + bl*uBlot*front + core*uSpotAmp*uAmp;
        a = clamp(a,0.,1.);
        vec3 c = mix(vec3(0.9,0.05,0.06), vec3(1.0,0.45,0.42), core*0.6 + rings*0.25);
        gl_FragColor = vec4(c*(1.0+core*0.8), a*0.88);
      }`,
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.FrontSide,
  });
  const m = new THREE.Mesh(target.geometry, mat);
  m.renderOrder = 5;
  target.add(m);
  return m;
}

// los mismos, con su nombre en castellano
// Una superficie de agua que ondula (la de un vaso, un cubo, un estanque o el mar visto de cerca): un disco (o un
// rectángulo con forma: 'caja') que se mueve con ondas suaves desde t, y anillos que se abren desde un punto (algo que
// cae o que flota). radio en metros (o ancho y fondo); material: mat.agua() por defecto.
//   set(t, { onda = 1, golpe = null }): onda, cuánto se mueve (0 quieta); golpe: { x, z, t0 } un anillo que se abre
//   desde (x, z) en el segundo t0. Origen en el centro de la superficie; se pone a la altura del nivel del agua.
export function superficieAgua({ radio = 0.1, ancho = null, fondo = null, forma = 'disco', color = 0x1f6fd0, material = null, alto = 0.004 } = {}) {
  const geo = forma === 'caja' ? new THREE.PlaneGeometry(ancho ?? radio * 2, fondo ?? radio * 2, 48, 48) : new THREE.CircleGeometry(radio, 64, 0, Math.PI * 2);
  if (forma !== 'caja') { // más vértices dentro del disco para que la onda se vea redonda
    const g2 = new THREE.PlaneGeometry(radio * 2, radio * 2, 56, 56), p = g2.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.hypot(x, y); if (d > radio) { p.setX(i, x * radio / d); p.setY(i, y * radio / d); } }
    geo.copy(g2);
  }
  geo.rotateX(-Math.PI / 2);
  const base = Float32Array.from(geo.attributes.position.array);
  const m = new THREE.Mesh(geo, material || new THREE.MeshPhysicalMaterial({ color, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.9, emissive: color, emissiveIntensity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  m.receiveShadow = true; m.renderOrder = 1;
  const L = Math.max(ancho ?? radio * 2, fondo ?? radio * 2);
  m.set = (t, { onda = 1, golpe = null } = {}) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2];
      let y = onda * alto * (Math.sin(x / L * 18 + t * 2.1) * 0.5 + Math.sin(z / L * 14 - t * 1.7) * 0.5);
      if (golpe) { const dt = t - golpe.t0; if (dt > 0) { const d = Math.hypot(x - golpe.x, z - golpe.z), fr = d - dt * L * 0.9; y += alto * 3 * Math.exp(-dt * 2.2) * Math.exp(-fr * fr / (L * L * 0.004)) * Math.cos(fr / L * 60); } }
      p.setY(i, y);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  m.set(0);
  return m;
}

export const brillo = glowSprite, chispas = sparks, trazo = streak, ondaImpacto = rippleOverlay;
