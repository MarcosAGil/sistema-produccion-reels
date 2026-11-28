// Lo que explica sin texto: flechas de bulto, flujos, recorridos, un anillo que resalta y una flecha que señala desde
// arriba. Son el único color de dibujo del look (lo que no se ve: el agua que se va, el dinero que pasa, un paquete que
// viaja), de plástico brillante y con su sombra. Se usan pocos y en lo que la voz explica.
import * as THREE from 'three';
import { clamp, lerp, smooth } from './anim.js';

export const AZUL = 0x2f7cf6, ROJO = 0xe5483b, VERDE = 0x2fae66, AMARILLO = 0xffc83d;
const brillante = (color, op = 1) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, emissive: new THREE.Color(color).multiplyScalar(0.18), transparent: op < 1, opacity: op });

// ---------- una flecha en arco de un punto a otro, que se dibuja de 0 a 1 ----------
//   desde, hasta: [x, y, z]; arco: cuánto sube por el medio (m); grosor: radio del tubo (m)
//   .set(k, op): k de 0 a 1 (hasta dónde llega); op de 0 a 1
export function flecha({ desde, hasta, arco = 0.8, grosor = 0.06, color = AZUL, medio = null } = {}) {
  const A = new THREE.Vector3(...desde), B = new THREE.Vector3(...hasta);
  const M = medio ? new THREE.Vector3(...medio) : A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, arco, 0));
  const curva = new THREE.QuadraticBezierCurve3(A, M, B);
  const m = brillante(color);
  const cuerpo = new THREE.Mesh(new THREE.BufferGeometry(), m); cuerpo.castShadow = true;
  const punta = new THREE.Mesh(new THREE.ConeGeometry(grosor * 2.4, grosor * 5, 24), m); punta.castShadow = true;
  const g = new THREE.Group(); g.add(cuerpo, punta);
  let ultimo = null;
  g.set = (k = 1, op = 1) => {
    k = clamp(k); g.visible = k > 0.01 && op > 0.01;
    m.opacity = op; m.transparent = op < 1;
    const q = Math.round(k * 300);
    if (q === ultimo || !g.visible) return;
    ultimo = q;
    const largo = curva.getLength(), kp = Math.max(0.001, k - (grosor * 4.2) / largo);
    const pts = []; for (let i = 0; i <= 40; i++) pts.push(curva.getPoint((i / 40) * kp));
    const old = cuerpo.geometry; cuerpo.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, grosor, 14, false); old.dispose();
    const p = curva.getPoint(Math.max(0.001, k - (grosor * 2.5) / largo)), d = curva.getTangent(Math.max(0.001, k - 0.01)).normalize();
    punta.position.copy(p); punta.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  };
  g.curva = curva;
  g.set(1);
  return g;
}

// ---------- un flujo: flechas planas y gruesas que se deslizan en una cara (lo que se mueve por dentro de algo) ----------
//   lista: [{ x, y, ang }] en el plano de la cara (ang: hacia dónde, 0 = derecha, -π/2 = abajo); z: la cara
//   tam: el largo de una flecha; .set(t, op)
//   Es un grupo: sus coordenadas son locales. Para pegarlo a algo que se mueve o crece, añádelo como hijo de esa cosa
//   (objeto.add(fl)) y pon la lista en las medidas del objeto: se mueve, gira y crece con él sin recolocar nada.
export function flujo(lista, { z = 0.035, tam = 0.46, color = AZUL } = {}) {
  const e = tam / 0.46, s = new THREE.Shape();
  s.moveTo(0, -0.07 * e); s.lineTo(0.26 * e, -0.07 * e); s.lineTo(0.26 * e, -0.15 * e); s.lineTo(0.46 * e, 0); s.lineTo(0.26 * e, 0.15 * e); s.lineTo(0.26 * e, 0.07 * e); s.lineTo(0, 0.07 * e); s.lineTo(0, -0.07 * e);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.03 * e, bevelEnabled: true, bevelThickness: 0.012 * e, bevelSize: 0.012 * e, bevelSegments: 2 });
  const m = brillante(color, 0.999);
  const g = new THREE.Group();
  const ms = lista.map((f) => { const me = new THREE.Mesh(geo, m); me.rotation.z = f.ang; me.userData.sinAO = true; g.add(me); return { me, f }; });
  g.set = (t, op = 1) => {
    m.opacity = op; g.visible = op > 0.01;
    ms.forEach(({ me, f }, i) => {
      const u = (t * 0.9 + i * 0.37) % 1, d = u * 0.35 * e;
      me.position.set(f.x + Math.cos(f.ang) * d, f.y + Math.sin(f.ang) * d, z);
      me.scale.setScalar(0.85 + Math.sin(Math.PI * u) * 0.15);
    });
  };
  return g;
}

// ---------- un recorrido: una línea de trazos sobre el suelo que se dibuja, y bolitas que viajan por ella ----------
//   puntos: [[x, y, z], ...] (la y, un poco por encima del suelo); bolas: cuántas viajan; vel: vueltas por segundo
//   .set(t, k, op): k de 0 a 1 (cuánto camino está dibujado); las bolas solo van por lo dibujado
export function recorrido({ puntos, color = AZUL, ancho = 0.12, bolas = 3, vel = 0.25, tamBola = null } = {}) {
  const curva = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const largo = curva.getLength(), paso = ancho * 3.2, n = Math.max(2, Math.floor(largo / paso));
  const m = brillante(color);
  const trazos = new THREE.InstancedMesh(new THREE.BoxGeometry(ancho * 1.9, ancho * 0.35, ancho), m, n);
  trazos.castShadow = true; trazos.receiveShadow = true;
  const rb = tamBola ?? ancho * 1.3;
  const bs = new THREE.InstancedMesh(new THREE.SphereGeometry(rb, 18, 12), brillante(0xffffff), Math.max(1, bolas));
  bs.castShadow = true;
  const g = new THREE.Group(); g.add(trazos, bs);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), cero = new THREE.Matrix4().makeScale(0, 0, 0), X = new THREE.Vector3(1, 0, 0);
  g.set = (t, k = 1, op = 1) => {
    g.visible = op > 0.01 && k > 0.005;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      if (u > k) { trazos.setMatrixAt(i, cero); continue; }
      const p = curva.getPointAt(u), d = curva.getTangentAt(u);
      q.setFromUnitVectors(X, d);
      const s = Math.min(1, (k - u) * n * 0.8);
      m4.compose(p, q, new THREE.Vector3(s, s, s)); trazos.setMatrixAt(i, m4);
    }
    trazos.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < bolas; i++) {
      const u = ((t * vel + i / bolas) % 1) * k;
      if (k < 0.05) { bs.setMatrixAt(i, cero); continue; }
      const p = curva.getPointAt(u); p.y += rb * 0.6;
      m4.compose(p, q.identity(), new THREE.Vector3(1, 1, 1)); bs.setMatrixAt(i, m4);
    }
    bs.instanceMatrix.needsUpdate = true;
  };
  g.curva = curva;
  return g;
}

// ---------- un anillo en el suelo que late alrededor de algo (esto es lo importante) ----------
//   en: [x, y, z]; radio (m); .set(t, op)
export function anillo({ en = [0, 0.02, 0], radio = 1, color = AMARILLO, grueso = null } = {}) {
  const m = brillante(color, 0.999);
  const a = new THREE.Mesh(new THREE.TorusGeometry(radio, grueso ?? radio * 0.045, 12, 64), m); a.rotation.x = -Math.PI / 2; a.castShadow = true;
  const onda = new THREE.Mesh(new THREE.TorusGeometry(radio, (grueso ?? radio * 0.045) * 0.6, 8, 64), brillante(color, 0.5)); onda.rotation.x = -Math.PI / 2;
  const g = new THREE.Group(); g.add(a, onda); g.position.set(...en);
  g.set = (t, op = 1) => {
    g.visible = op > 0.01;
    a.scale.setScalar(Math.max(0.001, smooth(op)) * (1 + Math.sin(t * 5) * 0.025));
    const u = (t * 0.8) % 1; onda.scale.setScalar(1 + u * 0.5); onda.material.opacity = (1 - u) * 0.6 * op;
  };
  return g;
}

// ---------- una flecha gorda que señala hacia abajo desde arriba, flotando (aquí, esto) ----------
//   en: el punto que señala; .set(t, k): k de 0 a 1 la hace caer desde arriba
export function senal({ en = [0, 0, 0], tam = 0.6, color = AMARILLO } = {}) {
  const m = brillante(color), g = new THREE.Group(), f = new THREE.Group(); g.add(f); g.position.set(...en);
  const s = new THREE.Shape();
  s.moveTo(-0.18, 1); s.lineTo(0.18, 1); s.lineTo(0.18, 0.45); s.lineTo(0.42, 0.45); s.lineTo(0, 0); s.lineTo(-0.42, 0.45); s.lineTo(-0.18, 0.45); s.lineTo(-0.18, 1);
  const me = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 }), m);
  me.position.z = -0.08; me.castShadow = true; f.add(me); f.scale.setScalar(tam);
  g.set = (t, k = 1) => {
    g.visible = k > 0.01;
    f.position.y = lerp(tam * 4, 0.15 * tam, smooth(k)) + Math.sin(t * 3.2) * 0.08 * tam;
    f.rotation.y = Math.sin(t * 1.1) * 0.5;
  };
  return g;
}

// ---------- un vector de fuerza o de velocidad: una flecha recta y gorda con su nombre (peso, empuje, viento) ----------
//   en: [x, y, z] dónde nace; dir: [x, y, z] hacia dónde; largo (m, proporcional a la fuerza si se compara); grosor;
//   texto: su nombre corto en una pastilla al lado (lado: 1 a la derecha, -1 a la izquierda; tamTexto: escala). Dos fuerzas que se comparan: dos colores (ROJO el peso,
//   AZUL el empuje) y largos distintos. .set(k, op): k de 0 a 1 crece desde su origen; .mira(camara) gira la pastilla.
//   .mira(camara) se llama DESPUÉS de ponCam (si no, mira a la cámara del fotograma anterior).
//   Las fuerzas van DONDE actúan (el empuje, dentro del agua y debajo de lo que flota), nunca sueltas fuera del sitio.
export function vector({ en = [0, 0, 0], dir = [0, 1, 0], largo = 1.5, grosor = 0.1, color = AZUL, texto = '', lado = 1, tamTexto = 1, sombra = false } = {}) {
  const g = new THREE.Group(); g.position.set(...en);
  const d = new THREE.Vector3(...dir).normalize(), eje = new THREE.Group(); eje.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(eje);
  const m = brillante(color);
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(grosor, grosor, 1, 20), m), punta = new THREE.Mesh(new THREE.ConeGeometry(grosor * 2.3, grosor * 4.2, 24), m);
  const base = new THREE.Mesh(new THREE.SphereGeometry(grosor * 1.25, 18, 12), m);
  for (const o of [cuerpo, punta, base]) { o.castShadow = sombra; eje.add(o); }
  let pas = null, cara = null;
  if (texto) {
    const c = document.createElement('canvas'); c.width = 768; c.height = 256; const x = c.getContext('2d');
    x.font = '800 150px Rotulo, sans-serif'; const w = Math.min(740, x.measureText(texto).width + 120);
    x.fillStyle = '#' + new THREE.Color(color).getHexString(); const r = 110, x0 = (768 - w) / 2;
    x.beginPath(); x.roundRect(x0, 18, w, 220, r); x.fill();
    x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, 384, 136);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const alto = Math.max(0.22, grosor * 3.6) * tamTexto;
    pas = new THREE.Group(); cara = new THREE.Mesh(new THREE.PlaneGeometry(alto * 3, alto), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    cara.userData.sinAO = true; pas.add(cara); g.add(pas);
  }
  g.set = (k = 1, op = 1) => {
    k = clamp(k); g.visible = k > 0.01 && op > 0.01;
    const L = Math.max(0.001, largo * k), lc = Math.max(0.001, L - grosor * 4.2);
    cuerpo.scale.y = lc; cuerpo.position.y = lc / 2; punta.position.y = lc + grosor * 2.1;
    for (const o of [cuerpo, punta, base]) { o.material.opacity = op; o.material.transparent = op < 1; }
    if (pas) { pas.position.copy(d.clone().multiplyScalar(L * 0.55)).add(new THREE.Vector3(lado * (grosor * 2 + cara.geometry.parameters.width / 2 + 0.04), 0, 0)); pas.scale.setScalar(Math.max(0.001, smooth(range01(k * 1.4 - 0.4)))); cara.material.opacity = op; }
  };
  g.mira = (camara) => { if (!pas) return; const v = camara.position.clone(); g.worldToLocal(v); pas.rotation.set(0, Math.atan2(v.x - pas.position.x, v.z - pas.position.z), 0); };
  g.set(1);
  return g;
}
const range01 = (x) => Math.max(0, Math.min(1, x));
