export function buildEnvironmentRocks(args){
const {THREE,scene,IS_MOBILE,surfaceColorMap,surfaceNormalMap,mat}=args;
function buildRockInstances(){
 const count=IS_MOBILE?12:20,geo=new THREE.IcosahedronGeometry(.18,1),batch=new THREE.InstancedMesh(geo,IS_MOBILE?new THREE.MeshBasicMaterial({color:0xffffff,map:surfaceColorMap,vertexColors:true}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88,map:surfaceColorMap,normalMap:surfaceNormalMap}),count),dummy=new THREE.Object3D();
 for(let i=0,n=0;n<count;i++){const x=(Math.sin(i*12.9898)*.5)*15,z=(Math.sin(i*78.233)*.5)*15;if(Math.abs(x)>7||Math.abs(z)>7){dummy.position.set(x,.05,z);dummy.rotation.set(i*.73,i*1.17,i*.39);const scale=.72+(i%5)*.12;dummy.scale.set(scale,.7*scale,1.15*scale);dummy.updateMatrix();batch.setMatrixAt(n,dummy.matrix);batch.setColorAt(n,new THREE.Color([0x929b8c,0xb4b6a4,0x68796d][n%3]));n++;}}
 batch.instanceMatrix.needsUpdate=true;batch.castShadow=!IS_MOBILE;batch.receiveShadow=!IS_MOBILE;scene.add(batch);
}
buildRockInstances();}
