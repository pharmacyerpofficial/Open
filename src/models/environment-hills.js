import { bakeShade } from './kingdom-landscape.js';
// Low distant islands rather than disconnected giant green domes.
export function buildEnvironmentHills({THREE,scene,IS_MOBILE}){
 const count=IS_MOBILE?8:12,dummy=new THREE.Object3D();
 const rock=bakeShade(THREE,new THREE.IcosahedronGeometry(1,1),.36);
 const green=bakeShade(THREE,new THREE.SphereGeometry(1,12,8),.36);
 const bases=new THREE.InstancedMesh(rock,new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true}),count);
 const caps=new THREE.InstancedMesh(green,new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true}),count);
 for(let i=0;i<count;i++){
   const angle=i/count*Math.PI*2+(i%2)*.19,radius=28+(i%3)*6,x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
   const w=2.5+(i%3)*1.4,d=2.4+(i%4)*.75;
   dummy.position.set(x,-1.68,z);dummy.rotation.set(0,-angle,.03);dummy.scale.set(w,1.0,d);dummy.updateMatrix();bases.setMatrixAt(i,dummy.matrix);bases.setColorAt(i,new THREE.Color(0x79857b));
   dummy.position.y=-.88;dummy.scale.set(w*.91,.73+(i%2)*.2,d*.91);dummy.updateMatrix();caps.setMatrixAt(i,dummy.matrix);caps.setColorAt(i,new THREE.Color([0x749b65,0x8aa66c,0x5c9071][i%3]));
 }
 for(const mesh of [bases,caps]){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);}
 return caps;
}
