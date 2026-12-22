import * as THREE from 'three';
import {camara,pon} from './camara.js';
import {contacto} from './escenario.js';
import {v} from '/escena/voz.js';
export const DURATION=v.duracion, FADES=[], CAPTIONS=[];
const hielo='TEMA'==='hielo';
function masa({makeStage}){
 const scene=makeStage({tam:2}), camera=camara(28);
 const geo=new THREE.SphereGeometry(1,84,60);
 const pos=geo.attributes.position, base=pos.array.slice();
 const piel=new THREE.MeshStandardMaterial({color:hielo?0x4abadd:0xdd5534,roughness:.96});
 const m=new THREE.Mesh(geo,piel);m.castShadow=true;scene.add(m);
 const s=contacto(.96,.54);scene.add(s);
 return {scene,camera,update(t){
  const u=Math.floor(t*12)/12/DURATION;
  const k=Math.min(1,Math.max(0,(u-.13)*1.8)),a=k*k*(3-2*k);
  const h=1-.28*Math.sin(Math.PI*k)**2;
  let bajo=Infinity;
  for(let i=0;i<pos.count;i++){
   const [x,y,z]=base.subarray(3*i,3*i+3);
   const huella=1+.016*Math.sin(74*Math.hypot(x-.3,y-.23)+.4*Math.cos(21*z))+.009*Math.sin(18*y+6*x);
   const r=hielo?Math.pow(x**8+y**8+z**8,-1/8)*.83:1;
   const hombro=1/(1+Math.exp((x+.45)*92));
   
   const canto=Math.max(.001,(Math.abs(y)**6+Math.abs(z)**6)**(1/6));
   const cuerpo=(.16+.38*hombro)*Math.min(1,Math.sqrt(1-x*x)/.24);
   const xx=hielo?x*r:1.47*x;
   const yy=hielo?y*r:y*cuerpo*(1+hombro*.63)/canto;
   const zz=hielo?z*r:z*cuerpo*.82/canto;
   const altura=huella*h*(y+(yy-y)*a);bajo=Math.min(bajo,altura);
   pos.setXYZ(i,huella*(x+(xx-x)*a)/Math.sqrt(h),altura,huella*(z+(zz-z)*a)/Math.sqrt(h));
  }
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  m.position.y=-bajo;s.position.y=.008;s.set(0);
  const ang=-.55+1.06*t/DURATION;pon(camera,{pos:[14*Math.sin(ang),4,14*Math.cos(ang)],mira:[0,.9,0],fov:28});
  return {bloom:.04,vineta:.14}
 }}
}
export const SHOTS=[{start:0,end:DURATION+.4,build:masa}];
