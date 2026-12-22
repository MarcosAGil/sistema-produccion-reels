import {v} from '#voz';
import {valle,cielo,rotulo,suave,rect,perfil,circulo,haze,encuadre,azar} from '../mundo.js';
export const desde=0;
const caso='TEMA';
const negro='#091723',claro='#fff3c9';
function monedas(g,t,u){
 valle(g,t,{hora:'brasa',cam:920*u,sol:[283,936],primerPlano:false});
 rect(g,0,1330,1080,620,negro);
 for(let i=0;i<5;i++){
  const n=Math.floor(suave((u-i*.08)/.65)*(4+i*4));
  for(let j=0;j<n;j++){
    const x=103+i*166,y=1306-j*22;
    rect(g,x,y,145,22,'#441820');rect(g,x+3,y+1,139,17,'#bd6637');
    rect(g,x+12,y+1,13,16,'#ffd991');rect(g,x+108,y+1,19,16,'#e59847');
    rect(g,x+4,y,137,3,'#ffecb6')
  }
 }
 rotulo(g,(1+Math.round(364*suave((u-.24)/.7)))+' €',697,174)
}
function agua(g,t,u){
 valle(g,t,{hora:'frio',cam:680*u,sol:[300,819]});
 rect(g,0,1080,1080,840,'#123b54');
 for(let i=0;i<105;i++)rect(g,azar(i)*1080+Math.sin(t*2+i)*42,1080+azar(i+7)*834,80*azar(i+1),3,'#a8def03a');
 const x=350+352*u, y=1051+Math.sin(t*2.7)*15, s=.72+.35*suave(u);
 g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.16+.1*Math.sin(t*1.6));
 perfil(g,[[-180,-107],[29,-198],[224,-110],[22,-28]],'#edfeff');
 perfil(g,[[-180,-107],[22,-28],[22,213],[-170,139]],'#96ddf7');
 perfil(g,[[22,-28],[224,-110],[209,135],[22,213]],'#65a7c7');
 for(let j=0;j<20;j++)circulo(g,-130+312*azar(j),80*azar(j+100),3+azar(j+15)*5,'#fff9');
 g.restore();rect(g,0,1080,1080,840,'#06203c89'); rect(g,0,1080,1080,4,'#a7f3ff');
 rotulo(g,u>.52?'Menor densidad':'El hielo',630,95)
}
function ventana(g,x){
 rect(g,0,0,x,1920,negro);rect(g,x+707,0,1300,1920,negro);
 rect(g,0,0,1080,548,negro);rect(g,0,1244,1080,737,negro);
 rect(g,x+331,545,23,700,negro);rect(g,x,844,713,17,negro)
}
function taller(g,t,u){
 valle(g,t,{hora:'alba',cam:800*u});
 ventana(g,210-110*u);
 g.save();g.translate(530,1302);g.transform(1,0,.13*suave((u-.7)/.2),1,0,0);
 const d=285-72*suave(u*2);
 for(const x of [-d,d]){
  rect(g,x-23,-551,46,572,'#723222');rect(g,x-18,-551,12,572,'#f49c56')
 }
 for(let n=0;n<3;n++){
  const y=-n*235-31-140*(1-suave(2.6*u-.55*n));
  rect(g,-192,y,384,32,'#bc633a');rect(g,-192,y,384,7,'#ffbc78')
 }
 g.restore();rotulo(g,u>.78?'Un poco torcido':'El taller',693,85)
}
function teclado(g,t,u){
 valle(g,t,{hora:'noche',cam:420*u,sol:[725,759]});
 ventana(g,220+u*100);
 const s=suave(t/v.t('intro'));
 encuadre(g,{z:1+.16*u},()=>{
  rect(g,122,813,834,483,negro);rect(g,142,833,794,441,'#0e2931');
  const a='› ordenar';rotulo(g,a.slice(0,1+Math.floor(s*(a.length-1))),1025,90,'#77f1cf');
  for(let j=0;j<6;j++){
    const f=suave((t-v.t('intro'))*1.1-.18*j);
    rect(g,212+j*110,1120,93,65,f>.5?'#77f1cf':'#183940')
  }
  perfil(g,[[122,1296],[956,1296],[1072,1415],[6,1415]],'#29404f');
  for(let j=0;j<3;j++)for(let i=0;i<11;i++)rect(g,153+i*71-j*3,1315+j*28,62,20,negro)
 })
 if(s>.98)haze(g,550,1075,453,'#60eddb40')
}
export function dibuja(g,t){
 ({ahorro:monedas,hielo:agua,mueble:taller,terminal:teclado})[caso](g,t,Math.min(1,t/(v.duracion-.4)))
}
