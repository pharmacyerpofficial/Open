import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { buildEnvironmentHills } from '../src/models/environment-hills.js';
const environment=await readFile(new URL('../src/models/environment.js',import.meta.url),'utf8');
test('distant islands remain separately replaceable, instanced and outside the board',()=>{
  assert.match(environment,/hills:createModelSlot\('environment-hills'/);
  for(const mobile of [true,false]){
    const scene=new THREE.Scene();buildEnvironmentHills({THREE,scene,IS_MOBILE:mobile});
    assert.equal(scene.children.length,2);
    const matrix=new THREE.Matrix4(),pos=new THREE.Vector3();
    for(const batch of scene.children){
      assert.ok(batch.isInstancedMesh);assert.equal(batch.count,mobile?8:12);
      for(let i=0;i<batch.count;i++){batch.getMatrixAt(i,matrix);pos.setFromMatrixPosition(matrix);assert.ok(Math.hypot(pos.x,pos.z)>25);}
    }
  }
});
