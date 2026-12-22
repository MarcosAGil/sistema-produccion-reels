import {valle,rotulo,suave} from '../mundo.js';
import {v} from '#voz';
export const desde=0;
export function dibuja(g,t){
  valle(g,t,{hora:'alba',cam:920*suave(t/v.duracion)});
  rotulo(g,v.frase(1).clave||'El viaje');
}
