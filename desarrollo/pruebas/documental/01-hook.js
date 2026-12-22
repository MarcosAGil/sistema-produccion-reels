import {v} from '#voz';
import {lamina,ruta,ficha,caja,punto,linea,texto,aqua,papel,crema,lacre,tinta,paso,lupa,limitar} from '../mundo.js';
export const desde=0;
const caso='TEMA';
const fichas={
  ahorro:['Un euro al día','CUENTAS   /   01','Ejemplo de 365 días, sin intereses',['Día 1','Día 183','Día 365']],
  hielo:['Agua y hielo','FÍSICA   /   02','Misma masa, distinto volumen',['Líquido','Congelación','Flotación']],
  mueble:['Hecho a mano','TALLER   /   03','Esquema de montaje',['Piezas','Unión','Resultado']],
  terminal:['Una orden','SISTEMAS   /   04','Sesión simulada',['Escritura','Envío','Respuesta']],
  paquete:['En reparto','TRAYECTO   /   05','Simulación sin escala. Previsto a las 13 h',['09 h','12 h','16 h']]
};
function cuentas(g,u){
  caja(g,0,0,836,455,crema);
  const dia=1+Math.floor(u*364);
  for(let i=0;i<365;i++){
    const x=27+i%25*17,y=38+Math.floor(i/25)*25;
    caja(g,x,y,12,19,i<dia?lacre:'#d9d4c2')
  }
  texto(g,dia+' €',790,215,132,tinta,318,'right');
  linea(g,[[493,260],[790,260]],tinta);
  texto(g,'AHORRADOS',790,323,42,tinta,320,'right');
}
function agua(g,u){
  caja(g,0,0,836,455,'#d7eae3');
  const a=paso(u*1.6), y=116+54*a,ancho=180+a*51;
  const pintar=()=>{
    caja(g,0,194,836,261,'#478897');
    for(let i=0;i<9;i++)caja(g,0,194+29*i,836,30,'rgba(8,47,63,'+i/16+')');
    g.save();g.translate(304,y);g.rotate(-0.15*a);
    caja(g,-ancho/2,0,ancho,205,crema);
    linea(g,[[-ancho/2,0],[-38,-54],[ancho/2+68,-54],[ancho/2,0]],'#fff',1,true);
    linea(g,[[ancho/2,0],[ancho/2+68,-54],[ancho/2+68,150],[ancho/2,205]],aqua,1,true);
    for(let i=0;i<14;i++)linea(g,[[-96,20+i*13],[90,5+i*13]],'#c5e0dc',3);
    g.restore();
    caja(g,0,194,836,261,'#1261784a');
    for(let i=0;i<8;i++)punto(g,70+i*90,440-((i*71+u*204)%214),8+i%4,'#a9dadd');
    linea(g,[[0,194],[836,194]],crema,6)
  };
  pintar();lupa(g,300,194,95+u*44,1.3,pintar);
  ficha(g,500,35,'VOLUMEN',a>.45?'Aumenta':'Inicial',300);
  if(u>.5)ficha(g,500,278,'DENSIDAD','Disminuye',300)
}
function montar(g,u){
  const k=paso((u-.1)/.8);
  caja(g,0,0,836,455,'#192e33');
  for(let i=0;i<836;i+=26) caja(g,i,0,1,455,'#ffffff22');
  for(let i=0;i<455;i+=26) caja(g,0,i,836,1,'#ffffff22');
  g.save();g.translate(300,227);g.transform(1,0,.13*paso((u-.85)/.15),1,0,0);
  for(let lado of [-1,1]){
    let x=lado*(230-k*90);
    caja(g,x-13,-185,26,370,'#e1a568');
    caja(g,x-7,-185,4,370,'#fbd296');
    for(let y=-155;y<=155;y+=155)punto(g,x,y,5,tinta)
  }
  for(let n=-1;n<=1;n++){
    const y=n*155;
    caja(g,-128+(1-k)*50*n,y-10,256,20,crema);
    caja(g,-128+(1-k)*50*n,y+7,256,5,'#c38b54');
  }
  g.restore();
  linea(g,[[424,78],[540,62],[582,110]],lacre,6);
  ficha(g,558,105,'UNIÓN','03 / 06',235);
  texto(g,k>.99?'Montado':'En curso',558,336,54,crema,245);
}
function orden(g,t,u){
  caja(g,0,0,836,455,tinta);
  const fase=paso((t-v.t('intro'))/.62);
  caja(g,0,432,836*limitar(t/v.t('intro')),22,aqua);
  if(fase>0){
    caja(g,0,242,836*fase,183,aqua);
    if(fase>.9)texto(g,'SALIDA',800,355,39,tinta,184,'right')
  }
  const cmd='echo "Hola"';
  for(let i=0;i<3;i++)punto(g,42+i*37,35,10,[lacre,papel,aqua][i]);
  linea(g,[[0,73],[836,73]],'#44605e',3);
  const n=Math.floor(limitar(t/v.t('intro'))*cmd.length);
  texto(g,'› '+cmd.slice(0,n),46,201,72,crema,715);
  if(t<v.t('intro')) caja(g,Math.min(700,107+n*39),218,34,8,aqua);
  else{
    const j=paso((t-v.t('intro'))/.75);
    ruta(g,[[56,240],[56,341],[148,341]],j,tinta);
    if(j>.8)texto(g,'Hola',182,365,84,tinta)
  }
}
function mapa(g,u){
  caja(g,0,0,836,455,'#d3cbb3');
  g.save();g.beginPath();g.rect(0,0,836,455);g.clip();
  g.translate(415,226);g.rotate(-.27);g.translate(-415+30*u,-226);
  for(let x=-100;x<1000;x+=77)for(let y=-200;y<680;y+=59){
    caja(g,x,y,70,53,((x+y)%3)?crema:'#b1c69f');
    caja(g,x+6,y+6,53,32,'#d9d3ba')
  }
  linea(g,[[-50,110],[200,142],[444,362],[866,385]],'#5d9fa3',49);
  g.restore();
  ruta(g,[[60,373],[219,323],[202,258],[485,180],[505,240],[686,190],[670,133],[779,98]],u);
  ficha(g,32,28,'SALIDA','Almacén',282);
  if(u>.39 && u<.88)ficha(g,230,290,'PARADA','12 h',260);
  ficha(g,482,300,'LLEGADA',u>.92?'16 h (+3 h)':'En ruta',332)
}
export function dibuja(g,t){
  const u=limitar(t/(v.duracion-.6)),[titulo,serie,fuente,hitos]=fichas[caso];
  const oscuro=caso==='terminal'||caso==='mueble';
  lamina(g,t,{titulo,serie,fuente,hitos,u,oscuro,fondo:oscuro?(caso==='terminal'?'#102124':'#294953'):caso==='hielo'?'#b9d4d1':papel,
    pinta(g){({ahorro:()=>cuentas(g,u),hielo:()=>agua(g,u),mueble:()=>montar(g,u),terminal:()=>orden(g,t,u),paquete:()=>mapa(g,u)})[caso]()}
  })
}
