import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { TROOPS } from '../src/tactical-rules.js';
import { createTacticalTroopFactory } from '../src/models/tactical-troops.js';
import { updateTacticalPose } from '../src/animations/tactical.js';

for(const troop of TROOPS)test(`${troop.name} is a distinct lightweight animated 3D troop`,()=>{
 const scene=new THREE.Scene(),make=createTacticalTroopFactory({THREE,scene,IS_MOBILE:true,COLORS:[0xe34a55,0x31b56b,0xf1c844,0x3987d7]});
 const model=make(0,0,troop.id),second=make(1,1,troop.id);let meshes=0,triangles=0;
 model.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});
 assert.equal(model.userData.troop,troop.id);assert.equal(second.userData.color,1);assert.ok(meshes>=10&&meshes<=40);assert.ok(triangles<4500);
 model.userData.attackTime=.3;model.userData.abilityTime=1;for(let i=0;i<30;i++)updateTacticalPose({THREE,warrior:model,time:i/30,delta:1/30,walking:i<15,phase:i*.3,idle:i*.1});
 scene.updateMatrixWorld(true);model.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));assert.ok(model.userData.attackTime<=0);assert.equal(second.userData.attackTime,0);assert.ok(model.userData.aura.material!==second.userData.aura.material);
});
