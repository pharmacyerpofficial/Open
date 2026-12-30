import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { bakeStaticLightAtlas,createBakedLighting,BAKE_FLOOR } from '../src/models/baked-lighting.js';
import { GRAPHICS_PRESETS,resolveGraphicsPreset } from '../src/graphics-quality.js';
test('Baked HD is mobile default and does not require float targets, HDR or real-time post-processing',()=>{
 assert.equal(resolveGraphicsPreset(null,true,false),'baked');
 const p=GRAPHICS_PRESETS.baked;assert.ok(p.baked);
 for(const key of ['hdr','ao','reflection','bloom','grade'])assert.equal(p[key],false);
});
test('actual caster triangles bake a directional silhouette and contact footprint',()=>{
 const root=new THREE.Group(),g=new THREE.BoxGeometry(1,2,1),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial());m.position.set(0,BAKE_FLOOR+1,0);root.add(m);
 const board=new THREE.Group();board.add(new THREE.Mesh(new THREE.BoxGeometry(4,.1,3),new THREE.MeshBasicMaterial()));
 const result=bakeStaticLightAtlas({THREE,casters:[root],board:[board],size:128,extent:12});
 assert.ok(result.triangles>=24);assert.equal(result.instances,2);
 let sx=0,sz=0,weight=0,contact=0,foot=0;
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=4*(y*128+x),v=result.pixels[i];sx+=(x/128*12-6)*v;sz+=(y/128*12-6)*v;weight+=v;contact+=result.pixels[i+1];foot+=result.pixels[i+2];assert.equal(result.pixels[i+3],255);}
 assert.ok(weight>0&&contact>0&&foot>0);assert.ok(sx/weight>.15);assert.ok(sz/weight<-.15);
});
test('instanced caster silhouettes and reusable baked materials survive graphics-mode switches',()=>{
 const props=new THREE.Group(),g=new THREE.BoxGeometry(.7,1,.7),m=new THREE.MeshBasicMaterial();
 const batch=new THREE.InstancedMesh(g,m,2),temp=new THREE.Matrix4();
 for(let i=0;i<2;i++){temp.makeTranslation(i*3,0,0);batch.setMatrixAt(i,temp);}props.add(batch);
 const board=new THREE.Group(),receiver=new THREE.Mesh(new THREE.BoxGeometry(5,.1,5),new THREE.MeshStandardMaterial({color:0xeeeecc}));board.add(receiver);const original=receiver.material;
 const bake=createBakedLighting(THREE);bake.apply([props],[board],[board]);assert.equal(bake.stats.bakes,1);assert.equal(bake.stats.instances,3);assert.ok(receiver.material.isMeshBasicMaterial);
 const baked=receiver.material;bake.disable();assert.equal(receiver.material,original);bake.apply([props],[board],[board]);assert.equal(bake.stats.bakes,1);assert.equal(receiver.material,baked);
});
