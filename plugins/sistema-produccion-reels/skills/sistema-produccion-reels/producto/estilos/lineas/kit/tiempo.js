// El reloj de lo que tiembla y gira: para que algo vivo (un temblor, un giro, una bandera) llegue quieto al corte.

// Un tiempo que corre normal hasta a, frena suave entre a y b y desde b se queda parado. Pásalo en lugar de t a lo que
// se mueve solo (temblor, giro): frena(t, Tfin - 0.6, Tfin - 0.2) deja el plano quieto antes del corte.
export function frena(t, a, b) {
  if (t <= a) return t;
  const d = b - a, s = Math.min(t, b) - a;
  return a + s - (s * s) / (2 * d);
}

// Lo que lleva recorrido algo que arranca en a, va a su marcha y frena hasta pararse en b (en «segundos de marcha»:
// multiplícalo por la velocidad). sube: lo que tarda en coger la marcha; baja: lo que tarda en pararse.
// Para algo que gira: giro = 4 * marcha(t, Tarranca, Tpara, { sube: 0.4, baja: 0.5 }).
export function marcha(t, a, b, o = {}) {
  const d = Math.max(0.01, b - a), sube = Math.min(o.sube ?? 0.35, d / 2), baja = Math.min(o.baja ?? 0.45, d - sube);
  if (t <= a) return 0;
  const s = Math.min(t, b) - a, crucero = d - sube - baja;
  if (s <= sube) return (s * s) / (2 * sube);
  if (s <= sube + crucero) return sube / 2 + (s - sube);
  const r = s - sube - crucero;
  return sube / 2 + crucero + r - (r * r) / (2 * baja);
}

// Cuántas letras de n se han escrito en t, tecleando de a a b a saltos irregulares (como una persona). Entero.
export function tecleo(n, t, a, b, semilla = 5) {
  if (t <= a) return 0;
  if (t >= b) return n;
  let s = semilla;
  const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let acu = 0; const pesos = [];
  for (let i = 0; i < n; i++) { const p = 0.5 + az() * (az() < 0.15 ? 2.4 : 0.9); acu += p; pesos.push(acu); }
  const q = ((t - a) / (b - a)) * acu;
  let i = 0; while (i < n && pesos[i] <= q) i++;
  return i;
}

// El parpadeo de un cursor: 1 encendido, 0 apagado, con un borde suave. periodo: 1 s. Encendido mientras se escribe.
export const parpadeo = (t, periodo = 1) => { const f = (t / periodo) % 1; return f < 0.55 ? 1 : f < 0.6 ? 1 - (f - 0.55) / 0.05 : f < 0.95 ? 0 : (f - 0.95) / 0.05; };
