// Reemplaza el plano de muestra por los del guion. El reloj está en segundos.
import * as K from './kit/index.js';
import {seleccion} from './seleccion.js';
export const DURATION=5;
export const SHOTS=[{
  nombre:'recorrido',start:0,end:DURATION,
  dibuja(p,lt,T){
    const u=Math.min(1,lt/(T*.85));
    K.avenida(p,lt,seleccion.parametros);
    K.persona(p,55+Math.round(u*57),183,{...K.GENTE[2],alto:61,pose:'anda',t:lt,luz:{color:'#48ffce',lado:[1,-1]}})
  }
}];
