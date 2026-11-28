// Lo poco que en este look se pinta en un lienzo: el halo de una luz, la sombra de contacto de una peana y el fondo de
// estudio. Los cubos no llevan textura (son de color liso: materiales.js). Todo con filtrado suave.
import * as THREE from 'three';

export const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const cl = (x) => Math.max(0, Math.min(255, Math.round(x)));
export const mul = (c, k) => [cl(c[0] * k), cl(c[1] * k), cl(c[2] * k), c.length > 3 ? c[3] : 255];
export const mezcla = (a, b, k) => [cl(a[0] + (b[0] - a[0]) * k), cl(a[1] + (b[1] - a[1]) * k), cl(a[2] + (b[2] - a[2]) * k)];

// un canvas cualquiera como textura (suave, con mipmaps si se ve de lejos)
export function aTextura(cv, mip = true) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.generateMipmaps = mip; t.anisotropy = 8;
  return t;
}
const cache = new Map();
const una = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

// el halo cálido de una luz (degradado radial)
export function texHalo(color = [255, 214, 130]) {
  return una('halo' + color, () => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${color},1)`); gr.addColorStop(0.35, `rgba(${color},.45)`); gr.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return aTextura(cv, false);
  });
}
// la sombra de contacto: una mancha oscura muy suave (para debajo de una peana o de algo apoyado)
export function texSombra() {
  return una('sombra', () => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(40,28,20,0.55)'); gr.addColorStop(0.55, 'rgba(40,28,20,0.28)'); gr.addColorStop(1, 'rgba(40,28,20,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return aTextura(cv, true);
  });
}
// el fondo de estudio: un degradado vertical de un color (claro arriba, más hondo abajo) con un foco suave detrás
export function texFondo(arriba, abajo, foco = 0.16) {
  return una('fondo' + arriba + abajo + foco, () => {
    const W = 540, H = 960, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, arriba); gr.addColorStop(1, abajo);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const f = g.createRadialGradient(W / 2, H * 0.48, 0, W / 2, H * 0.48, H * 0.55);
    f.addColorStop(0, `rgba(255,250,240,${foco})`); f.addColorStop(1, 'rgba(255,250,240,0)');
    g.fillStyle = f; g.fillRect(0, 0, W, H);
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,14,10,0.10)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    // un grano finísimo (con semilla) para que el degradado no salga a franjas
    const img = g.getImageData(0, 0, W, H), d = img.data; let a = 12345;
    for (let i = 0; i < d.length; i += 4) { a = (a * 1103515245 + 12345) & 0x7fffffff; const n = ((a >> 16) & 7) - 3.5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(img, 0, 0);
    return aTextura(cv, false);
  });
}
