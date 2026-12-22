import {v} from '#voz';
import {lamina,ruta,ficha,caja,punto,linea,texto,aqua,papel,crema,lacre,tinta,paso,limitar} from '../mundo.js';
export const desde=0;
const titulos=['¿Verde?','El color estelar','Una pista','El remanente','A escala','En órbita','Sodio','Luz filtrada','Verde','Restos planetarios','Otra mirada'];
const notas=['Una estrella inusual','El color de la luz','La pista está en la atmósfera','Tras la vida de la estrella','Esquema de tamaño relativo','Fragmentos alrededor del núcleo','Elemento químico Na','Espectro ilustrativo','La luz que vemos','El material deja una huella','Ilustración esquemática'];
const colores=['#f05844','#ffcb59','#fffbe6','#9bbef5'];
function astro(g,x,y,r,color,t){
 const grad=g.createRadialGradient(x,y,0,x,y,1.76*r);
 grad.addColorStop(0,crema);grad.addColorStop(.52,color);grad.addColorStop(.57,color+'a0');grad.addColorStop(1,color+'00');
 caja(g,x-2*r,y-2*r,4*r,4*r,grad);
 for(let j=0;j<24;j++){
  const a=j*2.39+t*.19,rr=r*(.54+.35*Math.sin(j+2*t));
  punto(g,x+rr*Math.cos(a),y+rr*Math.sin(a),r*.035,'#ffffff3c')
 }
}
function orbita(g,t,u,fin){
 g.save();g.translate(413,220);g.rotate(-.27);
 for(let i=0;i<4;i++){g.beginPath();g.ellipse(0,0,180+68*i,60+23*i,0,0,7);g.strokeStyle='#92cbcf62';g.lineWidth=3;g.stroke()}
 const rocas=frente=>{for(let j=1;j<=32;j++){
   const a=j*1.73+t*(.4+j%4*.11),r=(180+(j%4)*68)*(1-.9*paso(u*1.45-j%5*.1));
   if((Math.sin(a)>0)===frente)punto(g,Math.cos(a)*r,Math.sin(a)*r*.34,5+j%6,j%3?papel:'#f8a35a')
 }};
 rocas(false);astro(g,0,0,84+12*u,fin?'#60e988':'#9bd8f8',t);rocas(true);g.restore()
}
export function dibuja(g,t){
 let i=0;while(i+1<v.frases.length&&v.frases[i+1].corte<=t)i++;
 const f=v.frases[i], u=limitar((t-f.corte)/((v.frases[i+1]?.corte||v.duracion)-f.corte));
 lamina(g,t,{titulo:titulos[i],serie:'OBSERVATORIO   /   '+String(i+1).padStart(2,'0'),hitos:['Luz','Origen','Resultado'],fuente:notas[i],oscuro:true,fondo:'#081e2a',u:(i+u)/11,pinta(g){
   caja(g,0,0,836,455,'#061424');
   for(let j=0;j<204;j++)punto(g,(j*237.6+t*(1+j%4))%836,(j*j*17.82)%455,1+j%3,'#c6e8f4a8');
   if(i===1){colores.forEach((c,j)=>astro(g,112+203*j,226,56+25*paso(4*u-j),c,t));return}
   if(i===4){astro(g,220,214,124+u*6,'#a1cbff',t);punto(g,605,214,124,'#46789e');punto(g,560,175,65,aqua);
    texto(g,'Estrella',220,415,39,crema,290,'center');texto(g,'Tierra',605,415,39,crema,290,'center');return}
   if(i===5||i===9){orbita(g,t,u,i===9);return}
   if(i===6){caja(g,64,52,312,348,'#ecb053');texto(g,'11',90,110,43);texto(g,'Na',88,310,191);
    for(let n=0;n<11;n++){const a=t+n*2.4,r=n<2?48:n<10?102:164;punto(g,610+r*Math.cos(a),224+r*Math.sin(a),13,'#ecb053')}
    punto(g,610,224,29,crema);return}
   if(i===7||i===8){
    const pal=['#8562da','#4486ff','#4fd6f4','#62f18e','#ffe645','#ffa441','#ff6f52'];
    pal.forEach((c,n)=>{const h=n===5?128*(1-.98*(i===8?1:paso(u*1.65))):128;caja(g,52+105*n,182-h,99,h,c)});
    astro(g,418,328,80+u*12,i===8||u>.65?'#5aff83':'#ffe6ad',t);return}
   astro(g,420,223,i===3?179-123*paso(u):156+u*35,i===3?'#ffeecc':'#6bf78d',t);
   if(i===2){ruta(g,[[64,84],[212,84],[332,157]],paso(u*2));ficha(g,476,278,'CAPA','Exterior',321)}
 }})
}
