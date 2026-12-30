import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createFrameClock } from '../src/render-pacing.js';
import { createRoundedTileFactory } from '../src/models/rounded-tile.js';
import { createWarriorFactory } from '../src/models/warrior.js';
import { batchStaticSiblings } from '../src/models/batch-static-siblings.js';

for (const [refresh, target] of [[60,30],[60,60],[90,30],[120,60]]) {
  test(`frame clock reaches ${target} fps on a ${refresh} Hz display`, () => {
    const clock = createFrameClock(target);
    let renders=0;
    for(let i=0;i<refresh*10;i++)if(clock.tick(i*1000/refresh)!==null)renders++;
    assert.ok(Math.abs(renders-target*10)<=1, `rendered ${renders}`);
  });
}

test('frame clock skips early frames and clamps elapsed time after suspension', () => {
  const clock=createFrameClock(30);
  assert.equal(clock.tick(0),0);
  assert.equal(clock.tick(16),null);
  assert.ok(Math.abs(clock.tick(34)-0.034)<0.001);
  assert.equal(clock.tick(30000),0.05);
  clock.reset();
  assert.equal(clock.tick(60000),0);
});

test('identically shaped rounded tiles share immutable geometry and preserve transforms', () => {
  const scene=new THREE.Scene();
  const factory=createRoundedTileFactory({THREE,IS_MOBILE:true,scene});
  const mat=new THREE.MeshBasicMaterial();
  const a=factory(.88,.14,.11,mat,1,.17,2), b=factory(.88,.14,.11,mat,3,.17,4);
  const c=factory(.88,.16,.11,mat,5,.22,6);
  assert.equal(a.geometry,b.geometry);
  assert.notEqual(a.geometry,c.geometry);
  assert.deepEqual(b.position.toArray(),[3,.17,4]);
  assert.equal(b.rotation.x,-Math.PI/2);
});

test('four-player mobile warriors share repeated geometry and batch static siblings without removing rig members', () => {
  const scene=new THREE.Scene(),texture=new THREE.Texture();
  const make=createWarriorFactory({THREE,scene,IS_MOBILE:true,surfaceColorMap:texture,surfaceNormalMap:texture,fabricTextures:[texture,texture,texture],COLORS:[0xff0000,0x00ff00,0xffff00,0x0000ff]});
  for(let c=0;c<4;c++)for(let j=0;j<4;j++){
    const warrior=make(c,j);
    for(const member of [warrior.userData.torso,warrior.userData.head,...warrior.userData.arms,...warrior.userData.legs,...warrior.userData.swords])assert.ok(member.parent);
  }
  const sphereGeometries=new Set();let meshObjects=0,logicalMeshes=0,triangles=0;
  scene.traverse(o=>{if(!o.isMesh)return;meshObjects++;logicalMeshes+=o.userData.sourceMeshCount??(o.isInstancedMesh?o.count:1);triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
    if(o.geometry.type==='SphereGeometry'&&o.geometry.parameters.radius===1&&o.geometry.parameters.widthSegments===24&&o.geometry.parameters.heightSegments===16)sphereGeometries.add(o.geometry);
  });
  assert.equal(sphereGeometries.size,1);
  assert.equal(logicalMeshes,2864,'batches preserve every original visual component');
  assert.equal(triangles,1557504,'mobile geometry keeps every original triangle');
  assert.ok(meshObjects<2200,`expected fewer draw submissions, got ${meshObjects}`);
});


test('static batches retain world transforms and token hit detection inside a movable pivot', () => {
  const scene=new THREE.Scene(), token=new THREE.Group(), pivot=new THREE.Group();
  token.userData.tokenIndex=0;token.position.set(1,0,0);pivot.position.set(0,2,0);token.add(pivot);scene.add(token);
  const material=new THREE.MeshBasicMaterial(), sphere=new THREE.SphereGeometry(.4,8,6);
  for(const x of [-2,2]){const mesh=new THREE.Mesh(sphere,material);mesh.position.x=x;pivot.add(mesh);}
  for(const x of [-4,4]){const mesh=new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.6),material);mesh.position.x=x;pivot.add(mesh);}
  const dynamic=new THREE.Mesh(sphere,material);pivot.add(dynamic);
  batchStaticSiblings({THREE,root:token,exclude:new Set([dynamic])});
  assert.equal(dynamic.parent,pivot);
  assert.equal(pivot.children.length,3);
  assert.ok(pivot.children.some(o=>o.isInstancedMesh&&o.count===2));
  assert.ok(pivot.children.some(o=>!o.isInstancedMesh&&o.userData.sourceMeshCount===2));
  scene.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(new THREE.Vector3(3,2,5),new THREE.Vector3(0,0,-1));
  const hit=ray.intersectObject(token,true)[0];
  assert.ok(hit?.object.isInstancedMesh);
  pivot.position.y=3;scene.updateMatrixWorld(true);
  ray.set(new THREE.Vector3(5,3,5),new THREE.Vector3(0,0,-1));
  const movedHit=ray.intersectObject(token,true)[0];
  assert.equal(movedHit?.object.userData.sourceMeshCount,2);
});
