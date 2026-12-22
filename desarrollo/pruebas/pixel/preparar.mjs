import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const destino=fileURLToPath(new URL('../../../plugins/sistema-produccion-reels/skills/sistema-produccion-reels/producto/',import.meta.url));
const focos={ahorro:'Un euro',hielo:'El hielo',mueble:'Montaje',terminal:'Terminal'};
for (const variante of ['consola-monocroma','arcade','aventura-rpg','ciudad-nocturna']){
 for (const [tema,titulo] of Object.entries(focos)){
  const carpeta=join(destino,'proyectos','variante_pixel_'+variante+'_'+tema);
  if(existsSync(carpeta)) continue;
  execFileSync(process.execPath,['_lab/herramientas/clip.mjs','pixel',tema,'--variante',variante],{cwd:destino,env:{...process.env,REELS_LAB:'1'}});
  const src=join(carpeta,'video/escena/src'), file=join(src,'shots.js');
  const muestra=readFileSync(file,'utf8');
  writeFileSync(join(src,'apertura.js'),muestra);
  const cuerpo=readFileSync(new URL('./'+tema+'.js',import.meta.url),'utf8');
  // La acción de la apertura se completa antes del primer corte del plano de contenido.
  const codigo=`
import {SHOTS as recorrido} from './apertura.js';
const inicio=SHOTS[0], base=inicio.dibuja;
const limite=Math.min(inicio.end*.6,1.52);
inicio.dibuja=function(p,lt,T,t,f){
  if(lt>=limite) return base.call(this,p,lt,T,t,f);
  recorrido[0].dibuja(p,lt,limite,t,f);
  K.fija(p);
  K.linea(p,'${titulo}',85,80,{alinea:'centro',color:'#ffffff',contorno:'#111225'});
};
`;
  writeFileSync(file,variante==='consola-monocroma'?cuerpo:cuerpo+codigo);
 }
}
