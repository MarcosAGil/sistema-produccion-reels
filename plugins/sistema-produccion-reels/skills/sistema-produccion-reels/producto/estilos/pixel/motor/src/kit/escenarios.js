// Ingredientes opcionales de escena. El autor decide cuándo aparece una interfaz.
import { hex, camara, fija } from './pantalla.js';
import { cielo, estrellas, ciudad, suelo, charco } from './fondos.js';
import { linea } from './letra.js';
import { panel, barra } from './interfaz.js';
import { persona, GENTE } from './figuras.js';
const color=hex;
const osc='#12132a',oro='#ffcf49',cyan='#5eebeb',blanco='#fff9dc';
const clamp=x=>Math.max(0,Math.min(1,x));

export function marcadorDoble(p,{puntos,meta,ronda=1,t,ultimo=-10}){
  fija(p);
  panel(p,12,48,145,28,{borde:cyan});
  const salto=clamp((t-ultimo)*3);
  linea(p,'R'+ronda,18,51,{color:oro});
  linea(p,String(puntos).padStart(4,'0'),72,51-Math.round(2*Math.sin(salto*Math.PI)),{alinea:'centro',color:blanco});
  linea(p,'/'+meta,150,51,{alinea:'der',color:cyan});
  barra(p,19,66,130,5,clamp(puntos/Math.max(1,meta)),{segmentos:10,rampa:'verde'});
}
export function paseo(p,t,u,{paso=1,ropa='azul'}={}){
  const avance=Math.round(220*clamp(u)/paso)*paso;
  const x=22+avance,cam=Math.round(clamp((x-78)/132)*132);
  camara(p,cam,0);
  const r=(x,y,w,h,c)=>p.rect(x,y,w,h,color(c));
  r(-10,0,350,330,'#254a43');
  for(let i=0;i<22;i++) for(let j=0;j<21;j++){
    const a=16*i,b=16*j,n=(i*89+j*17+i*j)%13;
    r(a,b,16,16,n>6?'#497c49':'#427246');
    r(a+n,b+5,2,2,'#83ad53');
    if(n===4)r(a+7,b+11,3,2,oro)
  }
  r(0,138,340,43,'#9b7955');r(0,142,340,35,'#d7ad72');
  for(let i=0;i<50;i++)r((i*47)%319,145+i%7*4,4,2,'#be885b');
  for(const a of [14,48,84,119,155,190,224,260,292]){
    r(a,97,5,29,'#53382a');r(a-10,74,25,40,'#254a43');
    r(a-7,71,20,36,'#367453');r(a-4,69,12,16,'#81b64f')
  }
  r(198,100,94,85,'#453450');r(202,104,86,77,'#835348');
  for(let j=0;j<6;j++)r(203,114+j*12,84,2,'#5d4141');
  for(const a of [205,284])r(a,104,4,77,'#cd8958');
  const personaje=()=>persona(p,x,155,{...GENTE[0],ropa,alto:33,pose:u<1?'anda':'saluda',t});
  if(x>=198)personaje();
  // El tejado retrocede a partir del umbral.
  const y=95-Math.round(78*clamp((x-196)/34));
  for(let j=0;j<13;j++){
    r(211-j,y+j*6,67+2*j,6,'#48283d');r(211-j,y+j*6,67+2*j,4,j%2?'#b54845':'#d36247')
  }
  if(x<198)personaje();
  // Arco en primer término: los postes ocultan al caminante durante el cruce.
  for(const a of [105,133]){r(a,110,8,56,osc);r(a+1,111,4,54,'#b7673a')}
  r(97,103,52,10,osc);r(99,104,48,5,'#ef7a43');
  fija(p);
}
export function avenida(p,t,{velocidad=11}={}){
  const dx=Math.round(t*velocidad);
  fija(p);cielo(p,'noche');estrellas(p,t,{desplaza:dx*.2});
  ciudad(p,180,t,{capa:0,desplaza:dx*.4,luz:cyan});
  suelo(p,180,'piedra',{t});
  for(let i=-1;i<6;i++){
    const x=i*59-(dx%59),c=(i+Math.floor(dx/59))%2?'#ff477c':'#40f3dd';
    p.rect(x,89,6,93,color(osc));p.rect(x+2,94,2,62,color(c));
    p.rect(x-7,89,20,5,color(c));
    charco(p,x,187,39,c,.7);
    for(let n=0;n<41;n++){
      const ond=Math.round(3*Math.sin(n*2+t*5)),w=3+(n*13)%7;
      p.rect(x+ond-Math.floor(w/2),184+3*n,w,1,color(c),.82-n*.017)
    }
  }
  for(let j=0;j<42;j++)p.rect((j*91+Math.floor(t*13))%180,(j*71+Math.floor(t*149))%320,1,4,color('#b5ddff'),.26);
}
