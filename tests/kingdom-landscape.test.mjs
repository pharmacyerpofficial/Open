import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createIslandSurface,createCliffGeometry,roundedSquare,buildKingdomDressing,PLAYFIELD_HALF,ISLAND_HALF } from '../src/models/kingdom-landscape.js';
test('island surface retains all 225 playable cells, rounded outside corners and baked colors',()=>{
  for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++)assert.deepEqual(roundedSquare(x,z),[x,z]);
  const geo=createIslandSurface(THREE);assert.ok(geo.attributes.color.count===geo.attributes.position.count);assert.ok(geo.attributes.uv.count===geo.attributes.position.count);
  const corner=roundedSquare(ISLAND_HALF,ISLAND_HALF);assert.ok(corner[0]<ISLAND_HALF&&corner[1]<ISLAND_HALF);
});
test('cliff is below the playable surface and decorative props are safely instanced outside the board',()=>{
  const cliff=createCliffGeometry(THREE);cliff.computeBoundingBox();assert.ok(cliff.boundingBox.max.y<0);assert.ok(cliff.boundingBox.min.y<-1.5);
  const scene=new THREE.Scene(),dressing=buildKingdomDressing({THREE,scene,COLORS:[0xe34a55,0x31b56b,0xf1c844,0x3987d7]});
  const matrix=new THREE.Matrix4(),p=new THREE.Vector3();
  assert.ok(dressing.children.length<=12);
  for(const mesh of dressing.children){assert.ok(mesh.isInstancedMesh);for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);p.setFromMatrixPosition(matrix);assert.ok(Math.max(Math.abs(p.x),Math.abs(p.z))>=PLAYFIELD_HALF,'decor must not enter playing grid');}}
});
