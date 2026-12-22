import * as K from './kit.js';
import {v} from '/escena/voz.js';
export const DURATION=v.duracion;
const dinero='TEMA'==='ahorro';
function collage(t){
 const g=K.E.ctx;
 K.pared('#203d39');
 const p=Math.min(1,t/DURATION*1.6),a=p*p*(3-2*p);
 for(let j=0;j<2;j++){
  g.save();g.translate(522+(j?1:-1)*(104+107*a),955+(1-a)*(j?195:-195)+67*Math.sin(a*Math.PI+j*Math.PI));g.rotate((j?1:-1)*(.35-.28*a));
  K.recorta(K.rect(-190,-235,380,470),j?'#ff8b67':'#ffeba0',{clave:'papel'+j});
  for(let k=0;k<15;k++)for(let i=0;i<3;i++)K.punto(-154+k*22,121+20*i,4+i,'#243830');
  g.fillStyle='#192e2a';g.textAlign='center';g.font='900 96px Figtree';
  g.fillText((dinero?['1 €','365 €']:['09 h','16 h'])[j],0,18,332);g.font='700 54px Figtree';
  g.fillText((dinero?['Un día','Un año']:['Salida','Entrega'])[j],0,83,320);g.restore()
 }
 K.etiqueta(dinero?'Ahorrar':'Envío',514,532,83,{rot:-.042})
}
export const SHOTS=[{nombre:'recortes',start:0,end:DURATION+.4,dibuja:collage}];
