import * as K from './kit.js';
import {v} from '/escena/voz.js';
export const DURATION=v.duracion;
function dibuja(g,t){
 K.mancha(520,921,404,{semilla:9});K.sombraSuelo(520,1335,318,{semilla:5});
 const p=Math.min(1,Math.max(0,t/DURATION*2-.45)),u=p*p*(3-2*p),movil='TEMA'==='movil';
 g.save();g.translate(505,973);
 function forma(pts,c){
  g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle='#242238';g.lineWidth=10;g.lineJoin='round';g.stroke()
 }
 if(movil){
  for(let i=0;i<3;i++){
   g.save();g.translate(0,270-u*286*i);
   forma([[-270,-50],[64,-155],[266,5],[-72,126]],['#ee855d','#53ad91','#3a4960'][i]);
   forma([[-270,-50],[-72,126],[266,5],[266,39],[-72,161],[-270,-14]],'#272a48');
   forma([[-208,-47],[62,-132],[200,-5],[-68,85]],['#fdb268','#287974','#a4dcec'][i]);
   g.restore()
  }
 }else{
  forma([[-216,330],[-180,98],[-44,47],[90,77],[197,332]],'#e66c49');
  g.save();g.rotate(-.16+.38*u);
  forma([[-175,-160],[-84,-254],[79,-248],[147,-159],[132,-89],[177,-33],[124,-28],[94,48],[-35,64],[-123,12]],'#ffd4a2');
  const pelo=23*Math.sin(p*5);
  forma([[137,-219],[161,-125],[55,-164],[-41,-107],[-99,11],[-201+pelo,-12],[-176,-109],[-244+pelo,-102],[-190,-228],[-74,-297],[48,-294]],'#252945');
  forma([[37,-112],[112,-132],[101,-78],[40,-86]],'#fffcde');
  g.fillStyle='#1f2840';g.beginPath();g.arc(63+24*u,-105,15,0,7);g.fill();g.restore();
  forma([[-88,152],[55,236],[231,65-192*u],[257,101-177*u],[78,312],[-139,247]],'#f48953');
  forma([[239,-238],[289,-324],[342,-237]],'#ffb342');
  forma([[222,246],[254,211],[330,283],[301,312]],'#704636')
 }
 g.restore()
}
export const SHOTS=[{nombre:'decision',start:0,end:DURATION+.4,dibuja}];
