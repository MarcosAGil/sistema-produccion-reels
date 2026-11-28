// El agua: un volumen de agua que se ve por arriba (olas pequeñas que reflejan el cielo) y por el corte (más oscura
// cuanto más honda, con motas y rayos de luz). Vale para el mar de un bloque, un río, una piscina en un hueco, un
// depósito o un vaso grande. Y el chorro: un líquido que sale de un punto y cae en otro.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U } from './materiales.js';
import * as T from './texturas.js';
import { rejilla, sinIndice } from './formas.js';
import { azar, lerp } from './anim.js';

// los tipos de agua: color de arriba en el corte, color de lo hondo, color de la superficie y cuánto refleja
export const AGUAS = {
  mar: { color: '#2b9bb0', hondo: '#0b2f4a', superficie: '#1d6f86', refleja: 0.9, turbia: 0.4 },
  piscina: { color: '#55c4d6', hondo: '#14607a', superficie: '#2a8fa6', refleja: 0.8, turbia: 0.2 },
  rio: { color: '#4f8f86', hondo: '#183a36', superficie: '#2c5a52', refleja: 0.7, turbia: 0.7 },
  turbia: { color: '#5f8478', hondo: '#1d2b28', superficie: '#2f453f', refleja: 0.55, turbia: 1 },
};

// agua({ x0, x1, z0, z1, suelo, tipo, caras })
//   un rectángulo de agua de x0 a x1 y de z0 (atrás) a z1 (delante); suelo(x, z): la altura del fondo debajo
//   caras: qué cortes se ven ('delante' en z1, 'derecha' en x1, 'izquierda' en x0, 'atras' en z0)
//   claridad: de 0 (turbia, casi opaca: lo normal en un mar) a 1 (muy clara: se ve bien lo que flota o lo que hay
//             dentro, un hielo, un pez, una boya, unas raíces). Con 0,7 o más, lo de dentro se lee a través del corte.
//   .set(nivel, rizo): la altura de la superficie; rizo { x, z, fuerza }: las ondas de algo que cae
// Lo que flota o está dentro se pone a unos centímetros por detrás del corte (z1 - 0,05): se ve a través de él.
export function agua({ x0, x1, z0, z1 = 0, suelo = () => -2, tipo = 'mar', caras = ['delante', 'derecha'], claridad = 0 } = {}) {
  const A = AGUAS[tipo] || AGUAS.mar, O = T.olas();
  const sup = new THREE.MeshPhysicalMaterial({ color: A.superficie, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.94 - claridad * 0.3,
    normalMap: O.normalMap, envMapIntensity: A.refleja, specularIntensity: 1 });
  sup.normalScale.set(0.45, 0.45);
  sup.onBeforeCompile = (sh) => {
    sh.uniforms.uT = U.uT; sh.uniforms.uRizo = { value: new THREE.Vector4(0, 0, 0, 0) };
    sup.userData.sh = sh;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform vec4 uRizo;')
      .replace('#include <normal_fragment_maps>', `
        vec2 q = vNormalMapUv;
        vec3 n1 = texture2D(normalMap, q*1.0 + vec2(uT*0.03, uT*0.02)).xyz*2.-1.;
        vec3 n2 = texture2D(normalMap, q*2.3 - vec2(uT*0.05, -uT*0.04)).xyz*2.-1.;
        vec3 mapN = normalize(vec3((n1.xy + n2.xy)*normalScale, 1.));
        vec2 dq = (q - uRizo.xy) * 4.0; float dr = length(dq);
        float ola = sin(dr*42. - uT*14.) * exp(-dr*2.4) * uRizo.z;
        mapN.xy += normalize(dq + 1e-4) * ola * 0.5;
        normal = normalize(tbn * normalize(mapN));`);
  };
  sup.customProgramCacheKey = () => 'agua-sup';
  const corteMat = new THREE.ShaderMaterial({
    uniforms: { uT: U.uT, top: { value: 0 }, c0: { value: new THREE.Color(A.color) }, c1: { value: new THREE.Color(A.hondo) }, uTurbia: { value: A.turbia }, uClaro: { value: claridad } },
    vertexShader: `varying vec3 vW; void main(){ vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fragmentShader: `uniform float uT, top, uTurbia, uClaro; uniform vec3 c0, c1; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float s = vW.x + vW.z;
        float d = clamp((top - vW.y)/2.2, 0., 1.);
        vec3 c = mix(c0*1.2, c1, pow(d, 0.7));
        float motas = n(vec2(s, vW.y)*vec2(26., 30.) + vec2(uT*0.15, -uT*0.08)) * n(vec2(s, vW.y)*7. - uT*0.05);
        c *= 1. + (motas - 0.4)*0.3*uTurbia;
        float rayo = n(vec2(s*2.2 + vW.y*0.6 + uT*0.12, 0.5)) * n(vec2(s*5.1 - vW.y*0.3 - uT*0.2, 2.5));
        c += vec3(0.16, 0.18, 0.16) * smoothstep(0.25, 0.7, rayo) * (1.-d) * (1.-d);
        c += vec3(0.4) * smoothstep(0.03, 0.0, top - vW.y);
        gl_FragColor = vec4(c, mix(mix(0.78, 0.22, uClaro), mix(0.96, 0.62, uClaro), smoothstep(0., 0.6, d)));
        #include <colorspace_fragment>
      }`,
    transparent: true,
  });
  const ancho = x1 - x0, largo = z1 - z0;
  const superficie = new THREE.Mesh(new THREE.PlaneGeometry(ancho, largo, 1, 1), sup);
  superficie.rotation.x = -Math.PI / 2; superficie.receiveShadow = true; superficie.userData.sinAO = true;
  superficie.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  { const uv = superficie.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ancho / 3, uv.getY(i) * largo / 3); }
  const corte = new THREE.Mesh(new THREE.BufferGeometry(), corteMat); corte.userData.sinAO = true;
  const grupo = new THREE.Group(); grupo.add(superficie, corte);
  const e = 0.004;  // un poco por delante del corte del bloque
  let ultimo = null;
  function set(nivel, rizo = null) {
    superficie.position.y = nivel;
    if (sup.userData.sh) {
      const R = sup.userData.sh.uniforms.uRizo.value;
      if (rizo) R.set((rizo.x - x0) / 3, (rizo.z - z0) / 3, rizo.fuerza ?? 1, 0); else R.set(0, 0, 0, 0);
    }
    corteMat.uniforms.top.value = nivel;
    const k = Math.round(nivel * 500);
    if (k === ultimo) return;
    ultimo = k;
    // los cortes: del suelo a la superficie (donde el suelo queda por encima, no hay agua)
    const alto = (x, z) => Math.min(nivel, suelo(x, z));
    const gs = [];
    const n = 48;
    if (caras.includes('delante')) gs.push(rejilla(n, 1, (u, v) => { const x = lerp(x0, x1, u); return [x, lerp(alto(x, z1), nivel, v), z1 + e]; }, [0, 0, 1]));
    if (caras.includes('atras')) gs.push(rejilla(n, 1, (u, v) => { const x = lerp(x0, x1, u); return [x, lerp(alto(x, z0), nivel, v), z0 - e]; }, [0, 0, -1]));
    if (caras.includes('derecha')) gs.push(rejilla(n, 1, (u, v) => { const z = lerp(z0, z1, u); return [x1 + e, lerp(alto(x1, z), nivel, v), z]; }, [1, 0, 0]));
    if (caras.includes('izquierda')) gs.push(rejilla(n, 1, (u, v) => { const z = lerp(z0, z1, u); return [x0 - e, lerp(alto(x0, z), nivel, v), z]; }, [-1, 0, 0]));
    const old = corte.geometry;
    corte.geometry = gs.length ? mergeGeometries(gs.map((g) => { const x = sinIndice(g); x.deleteAttribute('uv'); return x; })) : new THREE.BufferGeometry();
    old.dispose();
  }
  set(0);
  return { grupo, set, superficie, corte };
}

// ---------- el chorro: un líquido que sale de «desde» en la dirección «dir» y cae en «hasta» ----------
//   .set(t, desde, dir, hasta, op): todo en Vector3; op de 0 a 1 (abre y cierra el grifo). Con gotas al caer.
export function chorro({ grueso = 0.013, color = 0xdfeef5 } = {}) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: U.uT, uOp: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vV = -mv.xyz; vN = normalMatrix*normal; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uT, uOp; varying vec2 vUv; varying vec3 vN, vV;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float fr = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.);
        float flujo = n(vec2(vUv.x*40. - uT*30., vUv.y*6.)) * 0.6 + n(vec2(vUv.x*90. - uT*55., vUv.y*12.))*0.4;
        float raya = smoothstep(0.55, 0.85, flujo);
        vec3 c = mix(vec3(0.5, 0.64, 0.7), vec3(1.), raya*0.85 + fr*0.55);
        float a = (0.22 + fr*0.6 + raya*0.4) * uOp * smoothstep(0., 0.02, vUv.x);
        gl_FragColor = vec4(c*1.15, a);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.userData.sinAO = true; mesh.frustumCulled = false;
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, transparent: true, opacity: 0.8 }), 40);
  gotas.frustumCulled = false; gotas.userData.sinAO = true;
  const m4 = new THREE.Matrix4(), cero = new THREE.Matrix4().makeScale(0, 0, 0);
  function set(t, desde, dir, hasta, op = 1) {
    mesh.visible = gotas.visible = op > 0.01;
    if (!mesh.visible) return;
    mat.uniforms.uOp.value = op;
    const v0 = dir.clone().multiplyScalar(1.6), pts = [], B = hasta.clone(), A = desde.clone();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, p = A.clone().lerp(B, u);
      p.add(v0.clone().multiplyScalar(u * (1 - u) * 0.35)); p.y += Math.sin(Math.PI * u) * 0.12 * (1 - u);
      pts.push(p);
    }
    const old = mesh.geometry; mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, grueso, 10, false); old.dispose();
    for (let i = 0; i < 40; i++) {
      const r = azar(i * 31 + 5), per = 0.35 + r() * 0.25, u = ((t + r() * per) % per) / per;
      const a = r() * Math.PI * 2, vel = 0.25 + r() * 0.5, sube = 0.15 + r() * 0.35;
      const s = (0.006 + r() * 0.01) * (1 - u) * op * (grueso / 0.013);
      m4.compose(new THREE.Vector3(B.x + Math.cos(a) * vel * u * 0.6, B.y + sube * 4 * u * (1 - u) * 0.6, B.z + Math.sin(a) * vel * u * 0.6), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      gotas.setMatrixAt(i, s > 0 ? m4 : cero);
    }
    gotas.instanceMatrix.needsUpdate = true;
  }
  const grupo = new THREE.Group(); grupo.add(mesh, gotas);
  return { grupo, set };
}
