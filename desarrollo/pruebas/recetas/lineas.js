import * as l from '#estilos/lineas/kit/index.js';
import {v} from '#voz';
export const desde=0;
const reloj='TEMA'==='ahorro';
export function dibuja(g,t){
 const a=Math.max(0,Math.min(1,(t/v.duracion-.18)*1.65)),u=a*a*(3-2*a);
 l.fondo(g,{luz:{y:980},foco:{x:510,y:844,r:710,al:.23,color:'56,230,206'}});
 g.save();g.translate(510,940);g.lineCap='round';g.lineJoin='round';g.lineWidth=15;
 function curva(f,h,c='#f6ede6'){
  g.beginPath();
  for(let j=0;j<=96;j++){
   const r=j/96,[x,y]=f(r),[xx,yy]=h(r);
   g.lineTo(x+(xx-x)*u,y+(yy-y)*u)
  }g.strokeStyle=c;g.stroke()
 }
 const seg=(x,y,X,Y)=>r=>[x+(X-x)*r,y+(Y-y)*r];
 const arco=(ini,r)=>k=>[312*Math.cos(ini+r*k),312*Math.sin(ini+r*k)];
 if(reloj){
  curva(seg(-320,-115,320,-115),arco(Math.PI,Math.PI));
  curva(seg(0,-195,0,208),seg(0,-221,0,0),'#4fffee');
  curva(seg(-165,208,165,208),seg(0,0,156,95),'#4fffee');
  for(const s of [-1,1]){
   curva(r=>[s*(242+106*Math.cos(Math.PI*r)),66+92*Math.sin(Math.PI*r)],arco(s<0?Math.PI/2:0,Math.PI/2));
   for(const d of [-1,1])curva(seg(s*242,-115,s*242+d*106,66),seg(s*311,0,s*268,0))
  }
 }else{
  curva(seg(-290,-191,0,0),seg(-232,15,-52,189));
  curva(seg(0,0,-290,191),seg(-52,189,263,-188));
  curva(seg(39,194,312,194),arco(Math.PI/2,2*Math.PI),'#4fffee')
 }
 g.restore()
}
