import * as THREE from 'three';

// Deterministic RNG so every render is identical
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export function tex(c, { repeat = [1, 1], srgb = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Smudgy / scratched steel: used as roughness + color variation
export function steelTextures(seed = 3) {
  const r = rng(seed);
  const S = 1024;
  const [c, g] = canvas(S);
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, S, S);
  // blotches
  for (let i = 0; i < 260; i++) {
    const x = r() * S, y = r() * S, rad = 20 + r() * 120;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const v = r() < 0.5 ? 40 : 200;
    gr.addColorStop(0, `rgba(${v},${v},${v},${0.06 + r() * 0.1})`);
    gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // fine scratches
  for (let i = 0; i < 1400; i++) {
    const x = r() * S, y = r() * S, a = r() * Math.PI, l = 4 + r() * 40;
    g.strokeStyle = `rgba(${r() < .5 ? 230 : 30},${r() < .5 ? 230 : 30},${r() < .5 ? 230 : 30},${0.08 + r() * 0.18})`;
    g.lineWidth = 0.6 + r() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  // pits / dents
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(20,20,20,${0.1 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * S, r() * S, 0.5 + r() * 2.2, 0, 7); g.fill();
  }
  const rough = tex(c);
  // color map: same image remapped lighter
  const [c2, g2] = canvas(S);
  g2.drawImage(c, 0, 0);
  g2.globalCompositeOperation = 'screen';
  g2.fillStyle = 'rgba(150,150,155,1)'; g2.fillRect(0, 0, S, S);
  const color = tex(c2, { srgb: true });
  return { rough, color };
}

// Chainmail: rows of interlinked rings. Returns color, metalness/alpha and bump maps.
export function chainmailTextures(repeat = [10, 10]) {
  const S = 512, N = 8; // rings per tile row
  const step = S / N;
  const [c, g] = canvas(S);
  const [b, gb] = canvas(S);
  g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, S, S);
  gb.fillStyle = '#000'; gb.fillRect(0, 0, S, S);
  const rows = N * 2;
  const rowH = S / rows;
  for (let row = -1; row <= rows + 1; row++) {
    for (let col = -1; col <= N + 1; col++) {
      const x = col * step + (row % 2 ? step / 2 : 0);
      const y = row * rowH;
      const tilt = row % 2 ? 0.45 : -0.45;
      for (const [ctx, isBump] of [[g, false], [gb, true]]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
        // outer shading ring
        ctx.lineWidth = step * 0.17;
        if (isBump) {
          ctx.strokeStyle = '#fff';
        } else {
          const gr = ctx.createLinearGradient(-step * .4, -step * .3, step * .4, step * .3);
          gr.addColorStop(0, '#f2f2f2'); gr.addColorStop(.45, '#9a9a9e'); gr.addColorStop(1, '#4a4a4e');
          ctx.strokeStyle = gr;
        }
        ctx.beginPath(); ctx.ellipse(0, 0, step * 0.42, step * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
        if (isBump) { ctx.lineWidth = step * 0.06; ctx.strokeStyle = '#888'; ctx.stroke(); }
        ctx.restore();
      }
    }
  }
  const color = tex(c, { repeat, srgb: true });
  const bump = tex(b, { repeat });
  return { color, bump };
}

export function woodTexture(seed = 7) {
  const r = rng(seed);
  const [c, g] = canvas(256, 1024);
  g.fillStyle = '#9a6b3f'; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 90; i++) {
    const x = r() * 256;
    g.strokeStyle = `rgba(${r() < .5 ? 70 : 170},${r() < .5 ? 45 : 120},${r() < .5 ? 20 : 70},${0.15 + r() * 0.3})`;
    g.lineWidth = 1 + r() * 4;
    g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.01 + i) * 6, y);
    g.stroke();
  }
  return tex(c, { srgb: true });
}

export function fabricTexture(seed = 11) {
  const r = rng(seed);
  const [c, g] = canvas(256);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) for (let x = 0; x < 256; x += 2) {
    const v = 110 + ((x + y) % 4 ? 20 : -20) + r() * 30;
    g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2);
  }
  return tex(c, { repeat: [6, 6] });
}

export function skinTexture(seed = 5) {
  const r = rng(seed);
  const [c, g] = canvas(256);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const v = 100 + r() * 60;
    g.fillStyle = `rgba(${v},${v},${v},0.5)`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
  return tex(c, { repeat: [3, 3] });
}

// soft radial sprite used for flashes, glows and sparks
export function glowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const [c, g] = canvas(128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.6)')); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- texturas generales (ropa, suelos, edificios) ----------
const _cache = new Map();
const una = (k, f) => { if (!_cache.has(k)) _cache.set(k, f()); return _cache.get(k); };

// vaqueros: sarga en diagonal con desgaste; se tiñe con el color del material
export function denimTexture() {
  return una('denim', () => {
    const r = rng(23), S = 256, [c, g] = canvas(S);
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x += 1) {
      if ((x + y) % 4 < 2) { g.fillStyle = `rgba(255,255,255,${0.10 + r() * 0.08})`; g.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.05})`; g.fillRect(r() * S, r() * S, 1, 6 + r() * 30); }
    return tex(c, { repeat: [3, 3], srgb: true });
  });
}
// punto fino de camiseta o sudadera: casi liso, sin rayas que se vean de lejos
export function knitTexture() {
  return una('knit', () => {
    const r = rng(29), S = 128, [c, g] = canvas(S);
    g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2600; i++) { const v = 112 + r() * 32; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * S, r() * S, 1, 1); }
    return tex(c, { repeat: [10, 10] });
  });
}
// asfalto: gris con grano, manchas y piedrecitas
export function asphaltTexture() {
  return una('asfalto', () => {
    const r = rng(31), S = 512, [c, g] = canvas(S);
    g.fillStyle = '#4a4d52'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 60; i++) {
      const x = r() * S, y = r() * S, rad = 30 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const v = r() < 0.5 ? 30 : 95; gr.addColorStop(0, `rgba(${v},${v},${v + 4},${0.12 + r() * 0.1})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 9000; i++) { const v = 40 + r() * 110; g.fillStyle = `rgba(${v},${v},${v},${0.35 + r() * 0.4})`; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
    return tex(c, { repeat: [8, 8], srgb: true });
  });
}
// baldosas de acera: losas claras con junta y algo de suciedad
export function tilesTexture(color = '#c9c4ba') {
  return una('baldosa' + color, () => {
    const r = rng(37), S = 512, [c, g] = canvas(S), n = 4, L = S / n;
    g.fillStyle = '#8d8981'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = color; g.fillRect(i * L + 3, j * L + 3, L - 6, L - 6);
      const v = r() * 20 - 10; g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 100})`; g.fillRect(i * L + 3, j * L + 3, L - 6, L - 6);
    }
    for (let i = 0; i < 5000; i++) { const v = 90 + r() * 120; g.fillStyle = `rgba(${v},${v},${v - 6},${0.15 + r() * 0.2})`; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
    for (let i = 0; i < 40; i++) {
      const x = r() * S, y = r() * S, rad = 10 + r() * 40, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(60,55,45,${0.08 + r() * 0.1})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    return tex(c, { repeat: [1, 1], srgb: true });
  });
}
// césped visto de cerca: briznas de varios verdes
export function grassTexture() {
  return una('cesped', () => {
    const r = rng(41), S = 512, [c, g] = canvas(S);
    g.fillStyle = '#4f8f3a'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 14000; i++) {
      const x = r() * S, y = r() * S, h = 4 + r() * 10, k = r();
      g.strokeStyle = k < 0.33 ? 'rgba(40,95,35,.7)' : k < 0.66 ? 'rgba(110,170,70,.6)' : 'rgba(150,200,90,.45)';
      g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - h); g.stroke();
    }
    return tex(c, { repeat: [6, 6], srgb: true });
  });
}
// parqué: tablas de madera
export function parquetTexture() {
  return una('parquet', () => {
    const r = rng(43), [c, g] = canvas(512);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      const x = i * 64, y = j * 128 + (i % 2) * 64, base = 150 + r() * 40;
      g.fillStyle = `rgb(${base},${base * 0.68},${base * 0.42})`; g.fillRect(x, y, 64, 128); g.fillRect(x, y - 512, 64, 128);
      for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(80,45,20,${0.1 + r() * 0.15})`; g.lineWidth = 1 + r() * 2; const xx = x + r() * 64; g.beginPath(); g.moveTo(xx, y); g.lineTo(xx + (r() - 0.5) * 6, y + 128); g.stroke(); }
      g.strokeStyle = 'rgba(50,30,15,.6)'; g.lineWidth = 2; g.strokeRect(x, y, 64, 128);
    }
    return tex(c, { repeat: [2, 2], srgb: true });
  });
}
// fachada de rascacielos: piedra clara con columnas de ventanas (las ventanas oscuras y algunas encendidas)
export function facadeTexture({ cols = 8, rows = 16, piedra = '#d8d0c0', vidrio = '#3d6694', seed = 47 } = {}) {
  return una(`fachada${cols}x${rows}${piedra}${vidrio}${seed}`, () => {
    const r = rng(seed), W = 512, H = 1024, [c, g] = canvas(W, H);
    g.fillStyle = piedra; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3000; i++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.04})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3); }
    const cw = W / cols, rh = H / rows;
    for (let i = 0; i < cols; i++) {
      // la franja vertical entre ventanas, un poco más oscura (el relieve Art Déco)
      g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(i * cw + cw * 0.18, 0, cw * 0.64, H);
      for (let j = 0; j < rows; j++) {
        const lit = r() < 0.06, k = r();
        const gr = g.createLinearGradient(0, j * rh, 0, j * rh + rh * 0.62);
        // el cristal refleja el cielo: más claro arriba; alguna ventana encendida
        gr.addColorStop(0, lit ? '#f6d79a' : k < 0.5 ? '#9ccbf2' : '#7fb2e3'); gr.addColorStop(0.55, lit ? '#e8bd72' : vidrio); gr.addColorStop(1, lit ? '#d9a95e' : '#1b2c45');
        g.fillStyle = gr; g.fillRect(i * cw + cw * 0.26, j * rh + rh * 0.16, cw * 0.48, rh * 0.62);
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i * cw + cw * 0.26, j * rh + rh * 0.16, cw * 0.48, 2);
      }
    }
    return tex(c, { repeat: [1, 1], srgb: true });
  });
}
// hormigón o yeso liso con poros
export function concreteTexture() {
  return una('hormigon', () => {
    const r = rng(53), S = 256, [c, g] = canvas(S);
    g.fillStyle = '#9a9a96'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 4000; i++) { const v = 80 + r() * 120; g.fillStyle = `rgba(${v},${v},${v},${0.15 + r() * 0.2})`; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
    return tex(c, { repeat: [4, 4], srgb: true });
  });
}
// relieve de una moneda: el canto con estrías y una cara con un dibujo sencillo (genérica, sin ninguna real)
export function coinFaceTexture() {
  return una('moneda', () => {
    const S = 256, [c, g] = canvas(S);
    g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#d0d0d0'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
    g.strokeStyle = '#a8a8a8'; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 98, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#c4c4c4'; g.beginPath(); g.arc(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82, 6, 0, 7); g.fill(); }
    g.fillStyle = '#c8c8c8'; g.font = 'bold 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', 128, 132);
    return tex(c);
  });
}
