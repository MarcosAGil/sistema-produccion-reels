import {v} from '#voz';
import {haze,cresta,rotulo,suave,azar,circulo,rect,perfil} from '../mundo.js';
export const desde=0;
const gradiente=['#f16835','#ffcc56','#fffbea','#6aacf6'];
function estrella(g,x,y,r,c,t){
  haze(g,x,y,r*2.7,c+'b0');
  circulo(g,x,y,r,c);
  haze(g,x-r*.28,y-r*.36,r*1.29,'#fffbd9ed');
  for(let n=0;n<65;n++){
    const a=azar(n+72)*6.28, d=r*(.94+.08*Math.sin(2*t+n));
    circulo(g,x+Math.sin(a)*d,y+Math.cos(a)*d,r*.039,c+'96');
  }
}
export function dibuja(g,t){
 let i=0;while(i+1<v.frases.length&&v.frases[i+1].corte<=t)i++;
 const f=v.frases[i], u=suave((t-f.corte)/((v.frases[i+1]?.corte||v.duracion)-f.corte)),cam=92*t;
 const valle=i===0||i===10||i===2,verde='#39fdaa';
 const cielo=g.createLinearGradient(0,0,0,1780);
 cielo.addColorStop(0,'#02031b');cielo.addColorStop(.55,'#112450');cielo.addColorStop(1,valle?'#66dabe':'#411f50');
 rect(g,0,0,1080,1920,cielo);
 for(let j=0;j<410;j++){
   const x=(azar(j)*1140+12000-cam*(.01+.1*azar(j+90)))%1140-30;
   const y=380+azar(j*3)*1460;
   circulo(g,x,y,1+2*azar(j+57),'#d0e9ffae');
 }
 if(valle){
   estrella(g,580-100*u,860-135*u,108+42*Math.sin(Math.PI*u),verde,t);
   for(let j=0;j<4;j++)cresta(g,1120+157*j,cam*[.13,.28,.54,.91][j],2+j*4,['#184566','#123353','#101d37','#08091b'][j],[0,20,78,217][j]);
 }else if(i===1){
   gradiente.forEach((c,j)=>estrella(g,172+j*233,1080-70*j,36+58*suave(u*4-j),c,t));
 }else if(i===4){
   estrella(g,330,940,255-82*u,'#72bcff',t);
   circulo(g,755,955,173,'#538ed7');circulo(g,711,901,99,'#72c2bb');
   rotulo(g,'Como la Tierra',1360,80);
 }else if(i===7||i===8){
   const b=i===7?u:1;
   estrella(g,515,905,193+44*u,b>.77?verde:'#fff3ae',t);
   for(let j=0;j<80;j++){
     g.globalAlpha=j>=54&&j<69?1-b:1;
     rect(g,113+j*10,1310,10,89,'hsl('+(280-3.5*j)+',88%,61%)');
   }
   g.globalAlpha=1;
 }else if(i===3){
   estrella(g,514,925,315-235*u,'#ffd3a0',t);
   g.strokeStyle='#ffae64';g.lineWidth=7;g.beginPath();g.arc(514,925,315+325*u,0,7);g.stroke();
 }else{
   const roca=frente=>{for(let j=0;j<42;j++){
     let a=t*(.72+azar(j)*.43)+j*2.32, r=(300+249*azar(j))*(1-suave(1.33*u-j%5*.08)*.93);
     if((Math.sin(a)>0)!==frente)continue;
     const x=521+Math.cos(a)*r,y=934+Math.sin(a)*r*.45-(x-520)*.35,d=8+azar(j*2)*28;
     perfil(g,[[x-d,y],[x,y-d],[x+d,y-d*.5],[x+d*.4,y+d]],j%3?'#ffc089':'#956269');
   }};
   roca(false);estrella(g,521,934,138+32*u,i===9?verde:'#76aaff',t);roca(true);
   if(i===6)rotulo(g,'Na  ·  Sodio',1410,109)
 }
}
