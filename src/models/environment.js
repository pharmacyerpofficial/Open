// Procedural environment models kept separate from scene and gameplay orchestration.
export function buildArenaVegetation({THREE,scene,IS_MOBILE,surfaceColorMap,surfaceNormalMap,mat}) {
const bushMat=[mat(0x3d873e,.92),mat(0x68a94b,.9),mat(0x8abf58,.9)];
function buildBushInstances(){
 const count=IS_MOBILE?18:30,geo=new THREE.SphereGeometry(.28,12,8),batch=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,map:surfaceColorMap,normalMap:surfaceNormalMap}),count),dummy=new THREE.Object3D();
 for(let i=0;i<count;i++){const a=i/count*Math.PI*2,r=9.05+(i%3)*.22,x=Math.cos(a)*r,z=Math.sin(a)*r;dummy.position.set(x,-.015,z);dummy.rotation.set(0,a,0);dummy.scale.set(1.35,.72,1);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);batch.setColorAt(i,new THREE.Color([0x3d873e,0x68a94b,0x8abf58][i%3]));}
 batch.instanceMatrix.needsUpdate=true;batch.castShadow=!IS_MOBILE;batch.receiveShadow=!IS_MOBILE;scene.add(batch);
}
buildBushInstances();
// Decorative miniature trees and rocks around the arena.
// Build each tree part as a GPU-instanced batch: same silhouettes, far fewer draw calls.
const trunk=mat(0x704326),leafMats=[mat(0x28743b,.9),mat(0x3b9146,.88),mat(0x65a94b,.9)],leafHighlight=mat(0x8bc85a,.82);
function buildTreeInstances(){
 const count=IS_MOBILE?26:36,dummy=new THREE.Object3D();
 const trunkGeo=new THREE.CylinderGeometry(.105,.19,.92,7);
 const tierGeo=[0,1,2].map(k=>new THREE.ConeGeometry(.66-k*.105,.92-k*.08,7,2));
 const crownGeo=new THREE.IcosahedronGeometry(.23,1);
 const trunkBatch=new THREE.InstancedMesh(trunkGeo,trunk,count);
 const tierBatches=tierGeo.map(g=>new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,map:surfaceColorMap,normalMap:surfaceNormalMap}),count));
 const crownBatch=new THREE.InstancedMesh(crownGeo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82,map:surfaceColorMap}),count);
 for(let i=0;i<count;i++){
  const a=i/42*Math.PI*2,r=9.4+(i%3)*.35,x=Math.cos(a)*r,z=Math.sin(a)*r,scale=.75+(i%4)*.09,base=-.105*scale,tone=Math.abs(Math.floor(x*3+z*5))%3;
  dummy.position.set(x,base+.46*scale,z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(scale);dummy.updateMatrix();trunkBatch.setMatrixAt(i,dummy.matrix);
  for(let k=0;k<3;k++){
   dummy.position.set(x,base+(1.02+k*.39)*scale,z);dummy.rotation.set(0,(k%2)*.22,0);dummy.scale.setScalar(scale);dummy.updateMatrix();tierBatches[k].setMatrixAt(i,dummy.matrix);tierBatches[k].setColorAt(i,new THREE.Color([0x28743b,0x3b9146,0x65a94b][tone]));
  }
  dummy.position.set(x-.17*scale,base+1.82*scale,z+.12*scale);dummy.rotation.set(0,0,0);dummy.scale.set(scale,scale*.72,scale*.9);dummy.updateMatrix();crownBatch.setMatrixAt(i,dummy.matrix);crownBatch.setColorAt(i,new THREE.Color(0x8bc85a));
 }
 for(const batch of [trunkBatch,...tierBatches,crownBatch]){batch.instanceMatrix.needsUpdate=true;batch.castShadow=!IS_MOBILE;batch.receiveShadow=!IS_MOBILE;scene.add(batch);}
}
buildTreeInstances();
function buildRockInstances(){
 const count=IS_MOBILE?12:20,geo=new THREE.IcosahedronGeometry(.18,1),batch=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88,map:surfaceColorMap,normalMap:surfaceNormalMap}),count),dummy=new THREE.Object3D();
 for(let i=0,n=0;n<count;i++){const x=(Math.sin(i*12.9898)*.5)*15,z=(Math.sin(i*78.233)*.5)*15;if(Math.abs(x)>7||Math.abs(z)>7){dummy.position.set(x,.05,z);dummy.rotation.set(i*.73,i*1.17,i*.39);const scale=.72+(i%5)*.12;dummy.scale.set(scale,.7*scale,1.15*scale);dummy.updateMatrix();batch.setMatrixAt(n,dummy.matrix);batch.setColorAt(n,new THREE.Color([0x929b8c,0xb4b6a4,0x68796d][n%3]));n++;}}
 batch.instanceMatrix.needsUpdate=true;batch.castShadow=!IS_MOBILE;batch.receiveShadow=!IS_MOBILE;scene.add(batch);
}
buildRockInstances();
}
