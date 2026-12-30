import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { surfaceFinish } from '../src/models/visual-style.js';
import { SCULPTED_IDS,cloneSculptedModel,cloneSculptedTroop,applyAssetQuality } from '../src/models/sculpted-assets.js';
import { createTacticalTroopFactory } from '../src/models/tactical-troops.js';
import { updateTacticalPose } from '../src/animations/tactical.js';
const assets={},loader=new GLTFLoader();
for(const id of SCULPTED_IDS){
 const bytes=await readFile(new URL('../public/models/'+id+'.glb',import.meta.url));
 assets[id]=(await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
}
for(const id of SCULPTED_IDS.filter(id=>id!=='keep'))test('Blender '+id+' is a colored, animated real GLB asset',()=>{
 const scene=new THREE.Scene(),make=createTacticalTroopFactory({THREE,scene,IS_MOBILE:true,COLORS:[0xe34a55,0x31b56b],sculptedAssets:assets});
 const model=make(0,0,id),other=make(1,1,id);
 assert.equal(model.userData.sculpted,true);
 assert.equal(other.userData.sculpted,true);
 assert.notEqual(model.userData.parts,other.userData.parts);
 let tris=0,meshes=0,colored=0;
 model.userData.rig.traverse(o=>{if(o.isMesh){meshes++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;colored+=!!o.geometry.attributes.color;assert.ok(o.material.isMeshBasicMaterial);}});
 assert.equal(colored,meshes);assert.ok(tris>2500&&tris<9000);assert.ok(meshes<=46);assert.ok(model.userData.rig.getObjectByName('face'),'every sculpted class has a human face');if(['balloon','horse','tank','dragon'].includes(id))assert.ok(model.userData.parts.operator,'human crew on mount/vehicle');
 make.applyQuality(model,true);
 let glowing=0;model.userData.rig.traverse(o=>{if(o.isMesh&&o.material.emissiveIntensity>1.1&&o.material.emissive?.getHex()!==0)glowing++;});assert.ok(glowing>0,'class accent exists on the unit itself');
 model.userData.rig.traverse(o=>{if(o.isMesh){assert.ok(o.material.isMeshStandardMaterial);const expected=surfaceFinish(o.material.name);if(o.material.name){assert.equal(o.material.metalness,expected.metalness);assert.equal(o.material.roughness,expected.roughness);}else assert.ok(o.material.emissiveIntensity>1);}});
 for(let i=0;i<30;i++)updateTacticalPose({THREE,warrior:model,time:i/30,delta:1/30,walking:i<15,phase:i*.3,idle:i*.1});
 model.updateMatrixWorld(true);model.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
 let bound=new THREE.Box3().setFromObject(model);assert.ok(bound.max.y<2.5&&bound.min.y>-.1);
 make.applyQuality(model,false);model.userData.rig.traverse(o=>{if(o.isMesh)assert.ok(o.material.isMeshBasicMaterial);});
});
test('kingdom keep is a real multi-material reusable model with baked vertex colors',()=>{
 const a=cloneSculptedModel({THREE,template:assets.keep,color:0xf0c343}),b=cloneSculptedModel({THREE,template:assets.keep,color:0x31b56b});
 const aa=[],bb=[];a.traverse(o=>{if(o.isMesh)aa.push(o);});b.traverse(o=>{if(o.isMesh)bb.push(o);});
 assert.ok(aa.length>=10&&aa.length<=16);assert.ok(aa.every(o=>o.geometry.attributes.color&&o.material.isMeshBasicMaterial));
 assert.ok(aa.some((o,i)=>o.geometry===bb[i].geometry&&!o.material.color.equals(bb[i].material.color)));
 for(const o of aa){assert.ok(applyAssetQuality(o,true));assert.ok(o.material.isMeshStandardMaterial);}
});
test('missing or incomplete assets keep the earlier procedural animated models',()=>{
 const scene=new THREE.Scene(),make=createTacticalTroopFactory({THREE,scene,IS_MOBILE:true,COLORS:[0xf0c343],sculptedAssets:{wizard:new THREE.Group()}});
 const model=make(0,0,'wizard');assert.equal(model.userData.sculpted,false);assert.ok(model.userData.parts.staff);
});
