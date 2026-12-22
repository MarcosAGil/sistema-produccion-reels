import {v} from '#voz';
import {valle,rotulo,suave,rect,perfil,haze} from '../mundo.js';
export const desde=0;
export function dibuja(g,t){
 const u=suave(t/v.duracion),f=suave((u-.04)/.5),a=suave((u-.42)/.55);
 const centro=606-137*f, w=1580-1190*f, techo=524*f-20;
 const x=774-92*u,y=717+29*Math.sin(t*.38);
 valle(g,t,{hora:'brasa',cam:925*u,sol:[774-46*u,717],radio:113});
 const tinta='#130f1d';
 rect(g,0,0,1080,techo,tinta);
 rect(g,0,0,Math.max(0,centro-w),1920,tinta);
 rect(g,centro+w,0,1200,1920,tinta);
 rect(g,0,1900-689*f,1080,800,tinta);
 g.save();g.globalAlpha=f;
 rect(g,centro-136,techo,26,805,tinta);rect(g,centro-w,950,2*w,19,tinta);
 perfil(g,[[3,1205],[927,1205],[1332,1490],[-222,1490]],'#532e2d');
 for(let i=0;i<7;i++)rect(g,0,1212+i*41,1080,2,'#ac6335');
 perfil(g,[[x-42,y],[x+42,y],[896,1490],[20,1490]],'#ffd56748');
 haze(g,x,y,294,'#ffd989ae');haze(g,552,1295,359,'#ffb4579f');
 for(let k=0;k<3;k++){
   const h=1300-47*k-280*(1-suave(2*a-k*.41)),p=215+315*(1-suave(a*1.6));
   rect(g,p,h,490,40,'#683526');rect(g,p,h,490,9,'#ffd497');rect(g,p+465,h+9,25,31,'#af5526');
 }
 g.restore();
}
