import '../../motor/lib/subtitulos.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {valle,rotulo,horas} from './plantilla/mundo.js';
import {writeFileSync} from 'node:fs';
const c=createCanvas(1080,1920),g=c.getContext('2d');
Object.keys(horas).forEach((hora,i)=>{
 g.save();g.translate(i%2*540,Math.floor(i/2)*960);g.scale(.5,.5);
 g.beginPath();g.rect(0,0,1080,1920);g.clip();
 valle(g,i+.3,{hora});rotulo(g,hora.toUpperCase());g.restore()
});
writeFileSync(new URL('./muestras.jpg',import.meta.url),c.toBuffer('image/jpeg',93));
