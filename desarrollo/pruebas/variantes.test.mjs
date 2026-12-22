import { test } from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../plugins/sistema-produccion-reels/skills/sistema-produccion-reels/producto/',import.meta.url));
const {validar,disponibles}=await import(join(root,'motor/lib/variantes.mjs'));
const {completo,casos,temas}=await import(join(root,'_lab/herramientas/casos.mjs'));
const leer=f=>JSON.parse(fs.readFileSync(f));
const padre=leer(join(root,'estilos/pixel/look.json'));
const ficha=disponibles('pixel',true).find(f=>f.id==='consola-monocroma');
test('T01 y T02. Compatibilidad y entradas sin efectos secundarios',t=>{
  const dir=fs.mkdtempSync(join(tmpdir(),'reels-cli-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  for (const f of ['motor','estilos','guiones','package.json']) fs.cpSync(join(root,f),join(dir,f),{recursive:true,filter:f=>!['node_modules','pruebas','ejemplo','muestras','variantes-internas'].includes(f.split('/').pop())});
  const run=args=>spawnSync(process.execPath,['motor/nuevo.mjs',...args],{cwd:dir,encoding:'utf8',env:{...process.env,REELS_LAB:'1'}});
  for(const args of [['--estilo','pixel','--variante'],['--estilo','pixel','--estilo','comic'],['--estilo','constructor'],['--estilo','../pixel'],['--variante','x'],['--estilo','pixel','--variante','../consola-monocroma'],['--variante','x','--variante','y'],['--guion','no-existe'],['--guion','../AGENTS'],['--guion','LEEME']])assert.notEqual(run(['Caso',...args]).status,0);
  assert.ok(JSON.parse(run(['--listar-variantes','--estilo','pixel']).stdout).some(v=>v.id===ficha.id));
  assert.equal(fs.existsSync(join(dir,'proyectos')),false);
  let total=0;
  for(const id of fs.readdirSync(join(dir,'estilos'))){
    const f=join(dir,'estilos',id,'look.json');
    if(!fs.existsSync(f)||id.startsWith('_')) continue;
    const d=leer(f);if(d.estado!=='aprobado')continue;
    total++;
    for(const guion of ['explicativo','historia','momento']){
      const r=run([id+' '+guion,'--estilo',id,'--guion',guion]);
      if(!d.guiones.includes(guion)){assert.notEqual(r.status,0);continue;}
      assert.equal(r.status,0,r.stderr);
      const g=leer(join(r.stdout.trim(),'guion.json'));
      assert.equal(g.estilo,id);assert.equal(g.guion,guion);assert.ok(!('variante' in g));
    }
  }
  assert.ok(total>=34);
  const a=['Piloto','--estilo','pixel','--variante',ficha.id];
  const r=run(a);assert.equal(r.status,0,r.stderr);
  assert.notEqual(run(a).status,0);
  const proyecto=r.stdout.trim();
  assert.equal(fs.realpathSync(join(proyecto,'..','..')),fs.realpathSync(dir));
  fs.unlinkSync(join(dir,'estilos/pixel/variantes',ficha.id,'plantilla.js'));
  const previos=fs.readdirSync(join(dir,'proyectos'));
  assert.notEqual(run(['Sin recurso',...a.slice(1)]).status,0);
  assert.deepEqual(fs.readdirSync(join(dir,'proyectos')),previos);
  fs.renameSync(join(dir,'estilos/pixel/variantes'),join(dir,'variantes-retiradas'));
  assert.equal(leer(join(proyecto,'video/escena/variante.json')).id,ficha.id);
  assert.ok(!fs.readdirSync(join(dir,'proyectos')).some(k=>k.startsWith('.')));
});
test('T02. Declaraciones no compatibles',()=>{
  for(const cambio of [{id:'../x'},{guiones:['inventado']},{estilo:'otro'},{parametros:{}},{parametros:{...ficha.parametros,paleta:['#ffffff','#333333','#000000','#777777']}},{extra:1}]){
    assert.throws(()=>validar({...ficha,...cambio},padre));
  }
});
test('T04. Cuatro tonos deterministas sobre todo el rango y sin cambiar alfa',async()=>{
  const {prepararConsola}=await import(join(root,'estilos/pixel/motor/src/tratamiento.js'));
  const convertir=prepararConsola(ficha.parametros);
  const m=Uint8ClampedArray.from({length:256*4},(_,k)=>k%4===3?255:k>>2);
  const n=m.slice();convertir(m,16,16);convertir(n,16,16);assert.deepEqual(m,n);
  const colores=new Set();
  for(let i=0;i<m.length;i+=4){assert.equal(m[i+3],255);colores.add('#'+Buffer.from(m.slice(i,i+3)).toString('hex'));}
  assert.deepEqual(colores,new Set(ficha.parametros.paleta.map(c=>c.toLowerCase())));
});
test('La puerta exige temas únicos, medición, seis capturas y revisión completa',()=>{
  const lista=temas.map(tema=>({tema,render:true,fotos:Array(6),medidas:{duracion:5},defectos:[]}));
  assert.ok(completo(lista,[]));
  for (const d of [{tema:'hielo'},{fotos:[]},{medidas:{duracion:0}},{render:false},{defectos:['vacío']}]){
    assert.ok(!completo([{...lista[0],...d},...lista.slice(1)],[]));
  }
  assert.ok(!completo(lista,[{}]));assert.ok(!completo(lista.slice(1),[]));
});
