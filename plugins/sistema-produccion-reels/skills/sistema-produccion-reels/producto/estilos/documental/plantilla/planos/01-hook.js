import {v} from '#voz';
import {lamina,ruta,ficha,caja,aqua,paso} from '../mundo.js';
export const desde=0;
export function dibuja(g,t){
  const u=paso(t/v.duracion);
  lamina(g,t,{titulo:'Un recorrido',serie:'ATLAS   /   PROCESO',fuente:'Esquema ilustrativo',hitos:['Inicio','Cambio','Final'],u,pinta(g){
    caja(g,0,0,836,450,aqua);
    ruta(g,[[50,320],[220,245],[370,290],[625,180],[805,190]],u);
    ficha(g,42,38,'ETAPA',String(1+Math.round(2*u)))
  }})
}
