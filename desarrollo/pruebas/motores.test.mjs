import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import vm from 'node:vm';
const estilos=new URL('../../plugins/sistema-produccion-reels/skills/sistema-produccion-reels/producto/estilos/',import.meta.url);
const modulo = ruta=>new URL(ruta,estilos);
registerHooks({resolve(id,ctx,next){return id==='three'?{url:modulo('kit/node_modules/three/build/three.module.js').href,shortCircuit:true}:next(id,ctx)}});
test('Tipografía conserva acentos, signos, millares y unidades',async()=>{
 const {grupos}=await import(modulo('tipografia/motor/src/grupos.js'));
 assert.deepEqual(grupos('¿Qué cambió? 1.250,50 €'),['¿Qué','cambió?','1.250,50 €']);
 assert.deepEqual(grupos('Pesa 12 500 kg.'),['Pesa','12 500 kg.']);
});
test('El objeto de cómic cruza tres paneles sin saltos',()=>{
 const window={Comic:{}};
 vm.runInNewContext(fs.readFileSync(modulo('comic/motor/src/camara.js'),'utf8'),{window});
 const f=t=>Array.from(window.Comic.cruce([[0,205,900],[1,520,760],[2,842,910]],t,88));
 assert.deepEqual(f(1),[520,760]);assert.deepEqual(f(.5),[362.5,742]);
 assert.deepEqual(f(3),[842,910]);assert.ok(f(.9999)[0]<f(1)[0]);
 assert.throws(()=>window.Comic.cruce([[1,0,0],[1,3,7]],1));
});
test('Despiece real. Al rearmar se recuperan las posiciones iniciales',async()=>{
 const THREE=await import('three');
 const {despiece,cicloMontaje}=await import(modulo('estudio/motor/src/capas.js'));
 const z=despiece();
 const grupos=[-1,1].map(n=>z.pieza(String(n),new THREE.Object3D(),{abre:[n,0,0]}));
 const medir=t=>{cicloMontaje(z,t,[0,1,2,3],{encaja:true});return grupos.map(x=>x.position.toArray())};
 const inicio=medir(0);
 assert.deepEqual(medir(1.5),[[-1,0,0],[1,0,0]]);assert.deepEqual(medir(3),inicio);
 const m=medir(.7);medir(2.4);assert.deepEqual(medir(.7),m);
});
test('Rebote. El apoyo no atraviesa el suelo y el volumen se conserva',async()=>{
 const {Mesh,SphereGeometry}=await import('three');
 const m=new Mesh(new SphereGeometry(.5));
 const {reboteApoyado}=await import(modulo('caramelo/motor/src/anim.js'));
 for(let i=0;i<241;i++){
  const {altura}=reboteApoyado(m,i/60,1,{altura:.5});
  assert.ok(Math.abs(m.scale.x*m.scale.y*m.scale.z-1)<1e-6);
  assert.ok(Math.abs(m.position.y-m.scale.y*.5-altura)<1e-6 && altura>=0);
 }
 assert.ok(Math.abs(m.scale.y-1)<.01)
});
test('Documental recorre distancias y conserva proporciones',async()=>{
 const {cortar,proyectar}=await import(modulo('documental/plantilla/mundo.js'));
 assert.deepEqual(cortar([[0,0],[0,0],[0,2],[8,2]],.5).at(-1),[3,2]);
 assert.deepEqual(proyectar([[0,0],[10,10]],100,80),[[10,80],[90,0]]);
});
test('Profesor alterna parlamentos, silencio y un narrador único',async()=>{
 const {crearProfesor}=await import(modulo('profesor/motor/src/profesor.js'));
 const voz={palabras:[{inicio:0,fin:.6,texto:'aaa',hablante:'ana'},{inicio:.8,fin:1.5,texto:'aaa',hablante:'leo'}]};
 const actor=id=>{
  const valores={};
  const caja={querySelector:n=>({setAttribute:(k,v)=>valores[n+k]=v})};
  const figura=crearProfesor(caja,voz,id);
  const nombre=id?'pf-'+id+'-':'pf-';
  assert.ok(caja.innerHTML.includes('id="'+nombre+'bocaFondo"'));
  return t=>{figura.en(t);return valores['#'+nombre+'bocaFondod']!=='M0 0'}
 };
 const a=actor('ana'),b=actor('leo'),todos=actor();
 assert.deepEqual([.2,.7,1.1].map(t=>[a(t),b(t),todos(t)]),[[true,false,true],[false,false,false],[false,true,true]]);
});
test('La caché acepta un JPEG con la cadena SVG en un comentario binario',async()=>{
 const {leerFotograma}=await import(modulo('../motor/lib/imagen-escena.mjs'));
 const {createCanvas}=await import(modulo('../node_modules/@napi-rs/canvas/index.js'));
 const canvas=createCanvas(90,160);
 const g=canvas.getContext('2d');g.fillStyle='#ff3300';g.fillRect(0,0,90,160);
 const jpg=canvas.toBuffer('image/jpeg',96);
 const conComentario=Buffer.concat([jpg.subarray(0,2),Buffer.from([255,254,0,6]),Buffer.from('<svg'),jpg.subarray(2)]);
 const img=await leerFotograma(conComentario);
 assert.equal(img.width,90);assert.equal(img.height,160);
 g.drawImage(img,0,0);
 assert.ok(g.getImageData(3,3,1,1).data[0]>240);
 await assert.rejects(leerFotograma(Buffer.from('datos incompletos')));
});
