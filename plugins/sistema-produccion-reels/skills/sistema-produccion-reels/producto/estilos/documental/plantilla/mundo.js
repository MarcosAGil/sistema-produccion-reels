// Motor de atlas. Todas las coordenadas del dibujo son locales a la lámina.
export const tinta='#122f35', papel='#efe8d4', lacre='#c73421', aqua='#80bbaf', crema='#fffbec';
export const limitar=x=>Math.min(1,Math.max(0,x));
export function paso(x){const u=limitar(x);return u*u*(3-2*u)}
export function caja(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
export function punto(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
export function linea(g,puntos,c=tinta,ancho=4,cerrar=false){
  if(!puntos.length)return;
  g.beginPath();g.moveTo(...puntos[0]);
  for(const p of puntos.slice(1)) g.lineTo(...p);
  g.lineJoin='round';g.lineCap='round';
  if(cerrar){g.closePath();g.fillStyle=c;g.fill()}
  else {g.strokeStyle=c;g.lineWidth=ancho;g.stroke()}
}
export function texto(g,s,x,y,n,color=tinta,max=840,alinear='left'){
  g.save();g.textAlign=alinear;g.font='800 '+n+'px Figtree';g.fillStyle=color;
  if(g.measureText(s).width>max)g.font='800 '+Math.floor(n*max/g.measureText(s).width)+'px Figtree';
  g.fillText(s,x,y);g.restore()
}
// Interpolación por longitud real, incluidos puntos consecutivos coincidentes.
export function cortar(puntos,u){
  if(!puntos.length)throw Error('Ruta sin origen');
  const largos=puntos.slice(1).map(([x,y],i)=>Math.hypot(x-puntos[i][0],y-puntos[i][1]));
  let queda=limitar(u)*largos.reduce((a,b)=>a+b,0);
  const tramo=[puntos[0]];
  for(const [i,l] of largos.entries()){
    if(!l)continue;
    const [x,y]=puntos[i],[a,b]=puntos[i+1],f=Math.min(1,queda/l);
    tramo.push([x+(a-x)*f,y+(b-y)*f]);
    if(f<1)break;
    queda-=l
  }
  return tramo
}
export function ruta(g,puntos,u,color=lacre){
  const tramo=cortar(puntos,u), [x,y]=tramo.at(-1);
  linea(g,tramo,crema,22);linea(g,tramo,color,12);
  punto(g,x,y,23,crema);punto(g,x,y,16,color);punto(g,x,y,6,crema);
  return [x,y]
}
export function proyectar(puntos,w=790,h=370){
  const xs=puntos.map(p=>p[0]),ys=puntos.map(p=>p[1]);
  const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
  const escala=Math.min(w/(b-a||1),h/(d-c||1));
  return puntos.map(([x,y])=>[w/2+(x-(a+b)/2)*escala,h/2+((c+d)/2-y)*escala]);
}
export function ficha(g,x,y,etiqueta,valor,w=290){
  caja(g,x+7,y+8,w,115,'#00000026');caja(g,x,y,w,115,crema);
  caja(g,x,y,9,115,lacre);texto(g,etiqueta,x+21,y+41,36,lacre,w-34);
  texto(g,valor,x+21,y+94,48,tinta,w-34)
}
export function lupa(g,x,y,radio,zoom,pinta){
  g.save();g.beginPath();g.arc(x,y,radio,0,Math.PI*2);g.clip();
  g.translate(x,y);g.scale(zoom,zoom);g.translate(-x,-y);pinta(g);g.restore();
  g.strokeStyle=crema;g.lineWidth=12;g.beginPath();g.arc(x,y,radio,0,Math.PI*2);g.stroke();
  g.strokeStyle=tinta;g.lineWidth=4;g.stroke()
}
export function cronologia(g,hitos,u){
  const fin=840*limitar(u);
  caja(g,0,0,840,4,'#122f3544');caja(g,0,0,fin,5,lacre);
  hitos.forEach((s,i)=>{
    const x=840*i/Math.max(1,hitos.length-1);
    punto(g,x,2,12,x<=fin?lacre:tinta);
    texto(g,s,x,60,37,tinta,215,i===0?'left':i===hitos.length-1?'right':'center')
  });
  punto(g,fin,2,17,lacre);punto(g,fin,2,7,crema)
}
export function lamina(g,t,{titulo,serie,fuente,hitos,u,pinta,fondo=papel,oscuro=false}){
  const textoBase=oscuro?crema:tinta;
  caja(g,0,0,1080,1920,fondo);
  caja(g,0,0,1080,490,'#10282c');
  caja(g,90,270,82,8,lacre);
  caja(g,187,270,739,2,'#90aca8');
  // Marcas de registro, fuera del rectángulo de lectura.
  for(let i=0;i<1920;i+=20)caja(g,16,i,i%100?8:28,2,oscuro?'#ffffff38':'#122f3544');
  for(let i=0;i<1080;i+=30)caja(g,i,1490,2,420,oscuro?'#ffffff0d':'#122f350c');
  g.save();g.translate(90,0);
  caja(g,0,511,836,4,textoBase);
  texto(g,serie,0,572,40,textoBase,600);
  texto(g,'FIG. '+(serie.split('/').at(-1).trim().match(/^\d+$/)?.[0] || '01'),836,572,38,oscuro?aqua:lacre,200,'right');
  texto(g,titulo,0,688,110,textoBase,836);
  g.save();g.translate(0,727);g.beginPath();g.rect(-18,-10,880,476);g.clip();pinta(g,t,u);g.restore();
  caja(g,-15,1216,870,108,papel);
  g.save();g.translate(0,1240);cronologia(g,hitos,u);g.restore();
  texto(g,fuente,0,1393,37,textoBase,832);
  g.restore()
}
