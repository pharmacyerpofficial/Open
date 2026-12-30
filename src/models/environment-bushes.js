export function buildEnvironmentBushes(args){
const {THREE,scene,IS_MOBILE,surfaceColorMap,surfaceNormalMap,mat}=args;
const bushMat=[mat(0x3d873e,.92),mat(0x68a94b,.9),mat(0x8abf58,.9)];
function buildBushInstances(){
 const count=IS_MOBILE?18:30,geo=new THREE.SphereGeometry(.28,12,8),batch=new THREE.InstancedMesh(geo,IS_MOBILE?new THREE.MeshBasicMaterial({color:0xffffff}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,map:surfaceColorMap,normalMap:surfaceNormalMap}),count),dummy=new THREE.Object3D();
 for(let i=0,n=0;i<count;i++){const a=i/count*Math.PI*2,r=9.05+(i%3)*.22,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(z-8.35)<.84&&Math.abs(x)<5.55){batch.count--;continue;}dummy.position.set(x,-.015,z);dummy.rotation.set(0,a,0);dummy.scale.set(1.35,.72,1);dummy.updateMatrix();batch.setMatrixAt(n,dummy.matrix);batch.setColorAt(n++,new THREE.Color([0x3d873e,0x68a94b,0x8abf58][i%3]));}
 batch.instanceMatrix.needsUpdate=true;batch.castShadow=!IS_MOBILE;batch.receiveShadow=!IS_MOBILE;scene.add(batch);
}
buildBushInstances();
}
