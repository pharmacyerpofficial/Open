import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createTroopInstances,TROOP_PICK_LAYER} from '../src/models/troop-instances.js';
test('shared troop primitives batch faction colors, animate, remain pickable and restore layers on rebuild',()=>{
 const scene=new THREE.Scene(),geometry=new THREE.SphereGeometry(.3,8,6);
 const make=(x,color)=>{const token=new THREE.Group(),pivot=new THREE.Group(),mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({name:'TEAM_cloth',color}));token.userData.sculpted=true;token.position.x=x;token.add(pivot);pivot.add(mesh);scene.add(token);return{token,pivot,mesh}};
 const a=make(2,0xb33b31),b=make(-2,0x32a94d),batcher=createTroopInstances(THREE,scene);
 batcher.rebuild([a.token,b.token]);assert.deepEqual(batcher.stats,{groups:1,sourceMeshes:2,drawsSaved:1});
 const batch=scene.children.find(o=>o.isInstancedMesh);assert.equal(batch.count,2);assert.equal(batch.material.color.getHex(),0xffffff);
 assert.equal(a.mesh.layers.mask,1<<TROOP_PICK_LAYER);
 const color=new THREE.Color();batch.getColorAt(0,color);assert.equal(color.getHex(),0xb33b31);
 a.pivot.position.y=2;batcher.update();const m=new THREE.Matrix4(),v=new THREE.Vector3();batch.getMatrixAt(0,m);v.setFromMatrixPosition(m);assert.deepEqual(v.toArray(),[2,2,0]);
 const ray=new THREE.Raycaster(new THREE.Vector3(2,2,3),new THREE.Vector3(0,0,-1));ray.layers.enable(TROOP_PICK_LAYER);assert.ok(ray.intersectObject(a.mesh).length);
 batcher.clear();assert.equal(a.mesh.layers.mask,1);assert.ok(!scene.children.some(o=>o.isInstancedMesh));
});
test('different surfaces and transparent effects remain independent',()=>{
 const scene=new THREE.Scene(),g=new THREE.BoxGeometry(1,1,1),roots=[];
 for(let i=0;i<2;i++){const root=new THREE.Group();root.userData.sculpted=true;root.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({roughness:i===0?.3:.8})),new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,opacity:.5})));roots.push(root);scene.add(root);}
 const b=createTroopInstances(THREE,scene);b.rebuild(roots);assert.equal(b.stats.groups,0);for(const root of roots)for(const mesh of root.children)assert.equal(mesh.layers.mask,1);
});

test('legal troop touch wins over the enlarged die touch radius after a roll',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/game.js',import.meta.url),'utf8');
 const handler=source.slice(source.indexOf("renderer.domElement.addEventListener('pointerdown',e=>{"),source.indexOf("renderer.domElement.addEventListener('pointermove',e=>{"));
 assert.ok(handler.indexOf('if(obj?.userData.legal')>=0);
 assert.ok(handler.indexOf('if(obj?.userData.legal')<handler.indexOf('const nearDie='));
});
