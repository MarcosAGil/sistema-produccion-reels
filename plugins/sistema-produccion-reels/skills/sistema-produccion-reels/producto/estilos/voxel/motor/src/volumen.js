// Lo transparente de una pieza: un cristal grande, un volumen de agua y una vitrina. Con cubos sueltos de 'cristal' o
// de 'agua', una pared de 9 × 4 se lee como una rejilla (entre cubo y cubo se ven las caras de dentro). Aquí cada cosa
// es UNA caja o UN plano liso: un cristal de maqueta con su canto claro y un brillo suave en diagonal.
//
//   const v = cristalPlano(an, al)                    un cristal de an × al bloques, con el canto claro por fuera
//   const a = agua(an, al, fo)                        un volumen de agua (estanque, depósito, vaso, río) que sube y baja
//     a.raiz (ponla donde vaya: su cara de abajo en y = 0), a.nivel(h) (la altura del agua, de 0 a al o más)
//   const p = vitrina(an, al, fo, { tapa, suelo })    cuatro (o cinco) cristales planos: pecera, escaparate, botella
//     p.raiz (su cara de abajo en y = 0)
// Lo transparente se dibuja después de lo sólido (renderOrder): el agua (1), el hielo (2) y el cristal (3). No pongas
// dos superficies transparentes en el mismo plano: deja 0,02 bloques entre el agua y el cristal (si no, salen motas).
import * as THREE from 'three';
import { aTextura } from './texturas.js';
import { COLORES } from './materiales.js';

const lienzo = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };

// ---------------------------------------------------------------- cristal plano
// Casi transparente, con un canto claro y fino por fuera y un brillo suave en diagonal. marco: un color para un canto
// más grueso (de ventana o de escaparate), o null.
export function cristalPlano(an, al, { marco = null, brillos = true, opacidad = 0.12 } = {}) {
  const px = 48, W = Math.max(8, Math.round(an * px)), H = Math.max(8, Math.round(al * px)), cv = lienzo(W, H), g = cv.getContext('2d');
  g.fillStyle = `rgba(214,236,240,${opacidad})`; g.fillRect(0, 0, W, H);
  if (brillos) {
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0.18, 'rgba(255,255,255,0)'); gr.addColorStop(0.26, 'rgba(255,255,255,0.32)'); gr.addColorStop(0.31, 'rgba(255,255,255,0)');
    gr.addColorStop(0.36, 'rgba(255,255,255,0.18)'); gr.addColorStop(0.39, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  const b = marco ? 6 : 3;
  g.strokeStyle = marco ? (COLORES[marco] || marco) : 'rgba(246,252,252,0.9)'; g.lineWidth = b * 2;
  g.beginPath(); g.roundRect(0, 0, W, H, 6); g.stroke();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(an, al), new THREE.MeshStandardMaterial({ map: aTextura(cv, true), transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.2 }));
  m.renderOrder = 3;
  return m;
}

// ---------------------------------------------------------------- agua de una pieza
// Un volumen de agua de an × al × fo bloques con su cara de abajo en y = 0 (en raiz). nivel(h) lo sube o lo baja
// (un depósito que se llena, un vaso que se vacía). La superficie, un tono más clara.
// opacidad: 0,72 (se ve lo de dentro); color: otro líquido (zumo, aceite, café): un nombre de la paleta o '#rrggbb'.
export function agua(an, al, fo, { opacidad = 0.72, color = '#3f97ad', tonos = null } = {}) {
  const base = new THREE.Color(COLORES[tonos?.[0]] || tonos?.[0] || COLORES[color] || color);
  const raiz = new THREE.Group();
  const lado = new THREE.MeshStandardMaterial({ color: base, transparent: true, opacity: opacidad, depthWrite: false, roughness: 0.25, side: THREE.DoubleSide });
  const arriba = new THREE.MeshStandardMaterial({ color: base.clone().offsetHSL(0, -0.05, 0.16), transparent: true, opacity: Math.min(1, opacidad + 0.1), depthWrite: false, roughness: 0.15, side: THREE.DoubleSide });
  const caja = new THREE.Mesh(new THREE.BoxGeometry(an, al, fo), [lado, lado, arriba, lado, lado, lado]);
  caja.renderOrder = 1; caja.receiveShadow = true; raiz.add(caja);
  const yo = {
    raiz, caja, an, al, fo, alto: al,
    nivel(h) {
      h = Math.max(0, h); yo.alto = h; caja.visible = h > 0.01;
      caja.scale.y = Math.max(0.001, h / al); caja.position.y = h / 2;
      return yo;
    },
  };
  return yo.nivel(al);
}

// ---------------------------------------------------------------- vitrina
// Una caja de cristal de una pieza por cara: una pecera, un escaparate, una botella, un tarro, una urna. an × al × fo
// bloques por fuera, con su cara de abajo en y = 0. tapa: true pone la de arriba; suelo: true la de abajo.
// Lo que va dentro (agua, objetos) se pone en el mismo sitio, 0,02 bloques más pequeño por cada lado.
export function vitrina(an, al, fo, { tapa = false, suelo = false, marco = null } = {}) {
  const raiz = new THREE.Group();
  const pon = (w, h, x, y, z, ry = 0, rx = 0) => { const p = cristalPlano(w, h, { marco }); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); raiz.add(p); return p; };
  pon(an, al, 0, al / 2, fo / 2); pon(an, al, 0, al / 2, -fo / 2);
  pon(fo, al, an / 2, al / 2, 0, Math.PI / 2); pon(fo, al, -an / 2, al / 2, 0, Math.PI / 2);
  if (tapa) pon(an, fo, 0, al, 0, 0, -Math.PI / 2);
  if (suelo) pon(an, fo, 0, 0.001, 0, 0, -Math.PI / 2);
  return { raiz, an, al, fo };
}
