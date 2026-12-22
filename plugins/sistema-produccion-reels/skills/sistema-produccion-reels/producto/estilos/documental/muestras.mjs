import '../../motor/lib/subtitulos.mjs';
import { createCanvas } from '@napi-rs/canvas';
import {writeFileSync} from 'node:fs';
import {caja,punto,linea,ficha,lupa,ruta,cronologia,texto,tinta,lacre,papel,crema,aqua} from './plantilla/mundo.js';
const c=createCanvas(1080,1800),g=c.getContext('2d');
caja(g,0,0,1080,1800,papel);
texto(g,'Documental gráfico',85,138,84);
for(const [i,t] of ['Ruta por distancia','Ficha con origen','Detalle óptico','Cronología'].entries()){
  g.save();g.translate(96,248+392*i);
  texto(g,'0'+(i+1)+'   /   '+t,0,0,41,lacre);
  caja(g,0,38,874,256,crema);
  if(i===0)ruta(g,[[50,205],[287,116],[560,193],[809,99]],1);
  if(i===1){caja(g,0,38,874,256,aqua);ficha(g,58,98,'SALIDA','Estación');ficha(g,478,98,'LLEGADA','Centro')}
  if(i===2){
    function detalle(k){caja(k,0,38,874,256,tinta);for(let n=0;n<21;n++)punto(k,38+n*40,177+Math.sin(n*.8)*21,n===10?13:7,n===10?lacre:aqua)}
    detalle(g);lupa(g,438,171,103,2,detalle)
  }
  if(i===3){g.translate(18,143);cronologia(g,['Origen','Escala','Destino'],.62)}
  g.restore()
}
writeFileSync(new URL('./muestras.jpg',import.meta.url),c.toBuffer('image/jpeg',92))
