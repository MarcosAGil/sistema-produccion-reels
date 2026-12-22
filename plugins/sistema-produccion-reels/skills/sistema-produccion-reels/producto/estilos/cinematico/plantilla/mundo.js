// Paralaje de ilustración. Unidades de salida, reloj en segundos.
export const l=valor=>Math.min(1,Math.max(0,valor));
export const suave=valor=>{const x=l(valor);return x*x*(3-2*x)};
export const horas={
 alba:['#091931','#32355f','#db6272','#fed18a','#c45e58','#772e52','#331f3f','#151933','#0c1123'],
 noche:['#040818','#0b1831','#155074','#89dbcf','#347a87','#235167','#19354b','#0a2033','#040c18'],
 frio:['#07132a','#1c324f','#90abb9','#ffe0c8','#789bb1','#476e8a','#254264','#142f4d','#061c34'],
 brasa:['#21152b','#3a223a','#af4532','#ffc874','#a84d2a','#72322e','#3d2133','#22152a','#0d0e19']
};
export function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
export function circulo(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
export function perfil(g,pts,c){
 g.fillStyle=c;g.beginPath(); g.moveTo(...pts[0]); for(const p of pts.slice(1)) g.lineTo(...p);g.closePath();g.fill()
}
export function haze(g,x,y,r,c){
 const m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,c);m.addColorStop(1,c.slice(0,7)+'00');
 rect(g,x-r,y-r,2*r,2*r,m)
}
export function encuadre(g,{x=540,y=960,z=1},pinta){
 g.save();g.translate(540,960);g.scale(z,z);g.translate(-x,-y);
 try{pinta(g)}finally{g.restore()}
}
export const azar=i=>{const k=Math.sin(i*42.764+135.74)*45276.123;return k-Math.floor(k)};
export function abeto(g,x,y,alto,c,n=7){
 rect(g,x-alto*.018,y-alto*.81,alto*.036,alto*.84,c);
 for(let i=0;i<n;i++){
   const h=i/n, a=y-alto*(1-h*.68), b=alto*(.058+h*.16);
   perfil(g,[[x,a],[x-b,a+.3*alto],[x,a+.27*alto],[x+b,a+.3*alto]],c);
 }
}
export function cresta(g,y,cam,sem,c,arboles=0){
 const pt=x=>y+Math.sin((x+cam)/223+sem)*82+Math.cos((x+cam)/54+sem)*22+Math.sin((x+cam)*.083)*5;
 const pts=[[-90,2010]];
 for(let x=-90;x<=1180;x+=5)pts.push([x,pt(x)]);
 pts.push([1180,2010]);perfil(g,pts,c);
 if(arboles)for(let k=Math.floor((cam-250)/26);k*26<cam+1290;k++){
  const x=k*26-cam;abeto(g,x,pt(x)+9,(.38+azar(k+sem*13))*arboles,c,5)
 }
}
export function cielo(g,t,{hora='alba',cam=0,sol=[714,777],radio=128}={}){
 const pal=horas[hora], f=g.createLinearGradient(0,120,0,1160);
 for(const [j,k] of [0,.38,.77,1].entries())f.addColorStop(k,pal[j]);
 rect(g,-30,-30,1140,2060,f);
 for(let i=0;i<132;i++)circulo(g,((azar(i)*1200-cam*.01+12000)%1200)-60,azar(i+14)*640,1+azar(i+56)*1.6,'#ffffe99a');
 const x=sol[0]-.05*cam,y=sol[1]+24*Math.sin(t*.38);
 haze(g,x,y,radio*2.7,'#ffd6979a');circulo(g,x,y,radio,'#ffefd2');
 return pal;
}
export function valle(g,t,{cam=140*t,hora='alba',pieza,sol,radio,primerPlano=true}={}){
 const pal=cielo(g,t,{hora,cam,sol,radio});
 for(let k=0;k<4;k++){
   cresta(g,963+k*138,cam*[.13,.28,.54,.91][k],2+k*4,pal[4+k],[0,0,44,106][k]);
   if(k<3)haze(g,190+k*220,1030+k*140,468,pal[3]+'4f')
 }
 if(pieza)pieza(g,t,cam);
 if(primerPlano)cresta(g,1680,cam*1.35,12,pal[8],193);
}
export function rotulo(g,titulo,y=640,tam=100,color='#fff4d9'){
 g.save();g.font='800 '+tam+'px Figtree';g.textAlign='center';
 if(g.measureText(titulo).width>835)g.font='800 '+Math.floor(835*tam/g.measureText(titulo).width)+'px Figtree';
 g.fillStyle=color;g.shadowColor='#080c22';g.shadowBlur=15;g.fillText(titulo,515,y);g.restore()
}
