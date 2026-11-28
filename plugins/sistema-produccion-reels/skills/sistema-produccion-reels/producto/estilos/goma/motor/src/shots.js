// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look goma: UN plano mínimo que enseña cómo se usa
// el kit sobre cualquier guion (decorado, una cosa que cobra vida, el compás, el gesto en la palabra clave y un
// cartel). No es de ningún tema: en cada vídeo se borra y se escriben los planos de ese vídeo con los segundos de su
// voz (lee estilos/goma/GUIA.md, sobre todo «El lenguaje visual» y «Cómo se dibuja algo nuevo»).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(3).t('palabra'), v.frase(1).palabras (cada una con su .inicio), v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr, iris } (mira main.js). Todo sale de t; nada se guarda
// de un fotograma al siguiente. main.js ya pone el tiempo en doses, el hervor de la línea y la película encima.
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const L = K.LOOK;
export const DURATION = v.duracion;

// el segundo de la palabra clave de la primera frase (si no se encuentra tal cual, un poco después de que empiece)
const f1 = v.frase(1);
const clave = (() => { try { return f1.t(f1.clave); } catch { return f1.inicio + 0.6; } })();

// ============ PLANO ÚNICO: un escenario y una cosa con vida que reacciona en la palabra clave ============
function plano(g, lt, T, t) {
  // 1. La cámara de teatro: quieta, con un empuje lento (6-12 %) hacia lo que importa.
  const c = K.deriva(lt, T, K.cam(540, 1000, 1), K.cam(540, 1030, 1.08));
  K.conCamara(g, c, (g) => {
    // 2. El decorado: aguadas grises de en medio, quietas (no hierven). Pared con motivo + suelo hasta abajo.
    K.pared(g, -200, 1240, { color: L.g2, motivo: 'rombos' });
    K.suelo(g, 1240, { motivo: 'damero' });
    K.foco(g, 540, 1300, 640, 0.8);
    // 3. La cosa principal, grande (media pantalla) y viva desde el fotograma 0: un volumen base (aquí una caja; en tu
    //    vídeo, lo que diga la voz) que cobra vida con cobra(): respira con el compás, piernas, guantes y cara.
    //    En la palabra clave: se agacha, aguanta y salta (anticipa) y cambia de ánimo.
    const a = K.anticipa(t, clave, 0.22, 0.4), salto = 120 * Math.sin(Math.PI * Math.min(1, a.p)) * (t > clave ? 1 : 0);
    K.sombraSuelo(g, 540, 1330, 360, salto);
    K.conEscala(g, 540, 1330, a.sx, a.sy, (g) => K.cobra(g, 540, 1330, {
      ancho: 380, alto: 400, salto, animo: t > clave ? 'risa' : 'contento', mira: [0.3, -0.2],
      brazos: t > clave ? [[-150, -170], [150, -170]] : [[-120, 110], [140, -60]], manos: ['abierta', t > clave ? 'abierta' : 'señala'],
      cuerpo: (g, x, base, w, h) => K.caja(g, x, base, w * 0.92, h, 120, { color: L.g1 }),
    }));
    if (t > clave) K.notas(g, 800, 900);
  });
  // 4. El rótulo va fuera de la cámara, en la pantalla, y SALTA en su palabra (nunca se funde). Dentro de la zona
  //    útil (y 510-1440, x 60-950) y nunca en la franja de los subtítulos (y 318-482).
  K.cartel(g, f1.clave || 'la clave', 540, 600, K.salta(t, clave - 0.05), { tam: 60 });
}

export const SHOTS = [
  { nombre: 'escenario', start: 0, end: DURATION + 1, dibuja: plano },
];
