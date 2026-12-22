// Reemplaza el plano de muestra por los del guion. El reloj está en segundos.
import * as K from './kit/index.js';
import {seleccion} from './seleccion.js';
export const DURATION=5;
export const SHOTS=[{
  nombre:'recorrido',start:0,end:DURATION,
  dibuja(p,lt,T){
    const u=Math.min(1,lt/(T*.85));
    K.paseo(p,lt,u,{paso:seleccion.parametros.pasoCamaraPx});
    K.marcadorDoble(p,{t:lt,puntos:Math.floor(u*10),meta:10});
  }
}];
