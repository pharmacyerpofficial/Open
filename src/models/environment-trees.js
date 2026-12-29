export function buildEnvironmentTrees(args){
const {THREE,scene,IS_MOBILE,surfaceColorMap,surfaceNormalMap,mat}=args;
// Decorative miniature trees and rocks around the arena.
// Build each tree part as a GPU-instanced batch: same silhouettes, far fewer draw calls.
const trunk=mat(0x704326),leafMats=[mat(0x28743b,.9),mat(0x3b9146,.88),mat(0x65a94b,.9)],leafHighlight=mat(0x8bc85a,.82);
function buildTreeInstances(){
 const count=IS_MOBILE?26:36,dummy=new THREE.Object3D();
 const trunkGeo=new THREE.CylinderGeometry(.105,.19,.92,7);
 const tierGeo=[0,1,2].map(k=>new THREE.ConeGeometry(.66-k*.105,.92-k*.08,7,2));
 const crownGeo=new THREE.IcosahedronGeometry(.23,1);
 const trunkBatch=new THREE.InstancedMesh(trunkGeo,trunk,count);
 const tierBatches=tierGeo.map(g=>new THREE.InstancedMesh(g,IS_MOBILE?new THREE.MeshBasicMaterial({color:0xffffff,map:surfaceColorMap,vertexColors:true}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,map:surfaceColorMap,normalMap:surfaceNormalMap}),count));
 const crownBatch=new THREE.InstancedMesh(crownGeo,IS_MOBILE?new THREE.MeshBasicMaterial({color:0xffffff,map:surfaceColorMap,vertexColors:true}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82,map:surfaceColorMap}),count);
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
}
