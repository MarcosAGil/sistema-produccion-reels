// Registro de variantes locales. Los parámetros son datos, el código vive en el motor.
import { cpSync, existsSync, lstatSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { RAIZ, leerJson, escribirJson } from './comun.mjs';

const exigir = (ok, mensaje) => { if (!ok) throw Error(mensaje); };
export function identificador(valor) {
  exigir(typeof valor === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor), 'Identificador de estilo o variante no válido.');
  return valor;
}
const mismasClaves = (obj, claves) => obj && typeof obj === 'object' &&
  Object.keys(obj).sort().join('|') === [...claves].sort().join('|');
export function validar(ficha, padre) {
  exigir(mismasClaves(ficha,['id','nombre','estilo','version','estado','guiones','parametros']), 'Ficha de variante incompleta o con claves desconocidas.');
  identificador(ficha.id);
  exigir(ficha.estilo === padre.id && typeof ficha.nombre === 'string' && ficha.nombre.trim(), 'Nombre o estilo de variante incorrecto.');
  exigir(['aprobado','candidato','aparcado'].includes(ficha.estado) && typeof ficha.version==='string' && /^\d+\.\d+\.\d+$/.test(ficha.version), 'Versión o estado no válido.');
  exigir(Array.isArray(ficha.guiones) && ficha.guiones.length && ficha.guiones.every(g => padre.guiones.includes(g)), 'Guion incompatible con el estilo.');
  const p = ficha.parametros;
  switch (ficha.estilo + '/' + ficha.id) {
    case 'pixel/arcade':
      exigir(mismasClaves(p,['meta']) && Number.isInteger(p.meta) && p.meta>=1 && p.meta<=9999,'Meta incorrecta.');
      break;
    case 'pixel/aventura-rpg':
      exigir(mismasClaves(p,['pasoCamaraPx']) && [1,2,4].includes(p.pasoCamaraPx),'Paso incorrecto.');
      break;
    case 'pixel/ciudad-nocturna':
      exigir(mismasClaves(p,['velocidad']) && Number.isFinite(p.velocidad) && p.velocidad>=1 && p.velocidad<=30,'Velocidad incorrecta.');
      break;
    case 'pixel/consola-monocroma':
      exigir(mismasClaves(p,['paleta','pasoCamaraPx','luz']) && p.luz==='trama' && Number.isSafeInteger(p.pasoCamaraPx) && p.pasoCamaraPx >= 1 && p.pasoCamaraPx <= 8,'Parámetros de consola incorrectos.');
      exigir(Array.isArray(p.paleta) && p.paleta.length===4,'Se necesitan cuatro tonos.');
      let anterior = -1;
      for(const color of p.paleta) {
        exigir(typeof color==='string' && /^#[0-9a-f]{6}$/i.test(color),'Color no válido.');
        const [r,g,b] = color.slice(1).match(/../g).map(x=>parseInt(x,16));
        const luz = r*.2126 + g*.7152 + b*.0722;
        exigir(luz>anterior,'Los tonos deben ir de oscuro a claro.');
        anterior=luz;
      }
      break;
    default: throw Error('Tratamiento sin soporte en este motor.');
  }
  return ficha;
}
export function disponibles(estilo, laboratorio=false) {
  const base=join(RAIZ,'estilos',identificador(estilo)), dir=join(base,'variantes');
  if (!existsSync(dir)) return [];
  exigir(!lstatSync(dir).isSymbolicLink() && realpathSync(dir).startsWith(realpathSync(join(RAIZ,'estilos'))+sep),'Ruta de variantes no válida.');
  const padre=leerJson(join(base,'look.json'));
  return readdirSync(dir,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>{
    const f=join(dir,identificador(x.name),'variante.json');
    exigir(!lstatSync(f).isSymbolicLink(),'No se admiten enlaces a fichas externas.');
    const d=leerJson(f);
    exigir(d.id===x.name,'El id de la variante debe coincidir con su carpeta.');
    return d;
  }).filter(v=>v.estado==='aprobado'||(laboratorio && v.estado==='candidato')).map(v=>validar(v,padre));
}
export function materializar(dir, ficha, padre, escena) {
  const destino=join(dir,'video',...(escena?['escena']:[]));
  const datos={...ficha,esquema:1,versionEstilo:padre.version,semilla:1};
  escribirJson(join(destino,'variante.json'),datos);
  if (ficha.estilo==='pixel') {
    const plano=join(RAIZ,'estilos',ficha.estilo,'variantes',ficha.id,'plantilla.js');
    exigir(existsSync(plano) && lstatSync(plano).isFile(), 'Falta la plantilla local de la variante.');
    cpSync(plano,join(destino,'src','shots.js'));
    writeFileSync(join(destino,'src','seleccion.js'), `const respuesta = await fetch(new URL('../variante.json', import.meta.url));
if (!respuesta.ok) throw Error('No se pudo cargar la variante de Pixel.');
export const seleccion = await respuesta.json();
`);
  }
}
