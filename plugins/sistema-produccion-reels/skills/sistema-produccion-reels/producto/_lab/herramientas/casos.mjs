// Cada prueba identifica por separado el motor, el tratamiento y el tema.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const temas = ['ahorro', 'hielo', 'mueble', 'terminal'];
export function idSeguro(id) {
  if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw Error('Identificador no válido');
  return id;
}
export function nombreCaso(look, tema, variante) {
  const padre = idSeguro(look), banco = idSeguro(tema);
  return variante === undefined ? `prueba-${padre}-${banco}` : `variante_${padre}_${idSeguro(variante)}_${banco}`;
}
export function casos(raiz, look, variante) {
  return temas.map(tema => {
    const dir = join(raiz, 'proyectos', nombreCaso(look, tema, variante));
    const leer = f => JSON.parse(readFileSync(f, 'utf8'));
    const guion = join(dir, 'guion.json');
    if (!existsSync(guion)) return { tema, dir, error: 'falta el proyecto de prueba' };
    const g = leer(guion), banco = leer(join(raiz, '_lab', 'banco', tema + '.json'));
    const anterior = join(raiz,'_lab','banco-historico',tema+'.json');
    const historico = !variante && existsSync(anterior) && JSON.stringify(g.frases)===JSON.stringify(leer(anterior).frases);
    const coincide = g.prueba === true && g.estilo === look && g.variante === variante &&
      (historico || JSON.stringify(g.frases) === JSON.stringify(banco.frases));
    return { tema, dir, historico, error: coincide ? null : 'el guion no coincide con estilo, variante o tema' };
  });
}
export function completo(clips, parecidos) {
  return clips.length === temas.length && temas.every(t => clips.some(c => c.tema === t &&
    c.render && c.fotos?.length === 6 && c.medidas.duracion > 0 && !c.defectos.length)) && !parecidos.length;
}
