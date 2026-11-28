// Lo que comparten los planos de este vídeo: el estudio (azul noche, con el acento naranja de las etiquetas), los
// colores de la zapatilla y los nombres de sus capas.
import { acento } from './etiquetas.js';

export const PALETA = { centro: 0x1d2c47, borde: 0x04060b, suelo: 0x0e1420, contra: 0x8fc8ff, acento: '#F08A5D' };
export const ROJO = '#ff4d3d';
export const COLOR = { empeine: 0xd4ff3a, espuma: 0xf3f1ea, placa: 0x15171a };

// el estudio de todos los planos: tam es lo que mide lo que se enseña (la zapatilla mide 2,85)
export function estudio(makeStage, o = {}) {
  const scene = makeStage({ paleta: PALETA, tam: 2.8, ...o });
  acento(PALETA.acento);
  return scene;
}

export const NOMBRES = { empeine: 'Empeine', espuma2: 'Espuma', placa: 'Placa de carbono', espuma1: 'Espuma', goma: 'Suela de goma', plantilla: 'Plantilla' };
