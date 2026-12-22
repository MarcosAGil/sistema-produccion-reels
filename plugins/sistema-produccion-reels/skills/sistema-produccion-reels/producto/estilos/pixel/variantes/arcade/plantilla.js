// Reemplaza el plano de muestra por los del guion. El reloj está en segundos.
import * as K from './kit/index.js';
import {seleccion} from './seleccion.js';
export const DURATION=5;
export const SHOTS=[{
  nombre:'recorrido',start:0,end:DURATION,
  dibuja(p,lt,T){
    const u=Math.min(1,lt/(T*.85));
    const meta=seleccion.parametros.meta;
    K.cielo(p,'noche'); K.estrellas(p,lt); K.rejilla(p,lt,{paso:15});
    K.suelo(p,184,'piedra');
    const x=20+138*u, n=Math.floor(u*5);
    for(let i=n+1;i<=5;i++){
      const cx=20+Math.round(138*i/5);
      K.bola(p,cx,147,4,7,'oro');
      K.charco(p,cx,185,20,'#ffb733',.5)
    }
    K.persona(p,x,183,{...K.GENTE[0],alto:47,t:lt,pose:n===5?'celebra':'corre'});
    if(n) K.fx(p,'chispas',lt-n*T*.17,x,147);
    K.marcadorDoble(p,{t:lt,ultimo:n*T*.17,puntos:Math.round(n*meta/5),meta})
  }
}];
