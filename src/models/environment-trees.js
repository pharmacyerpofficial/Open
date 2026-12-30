import { bakeShade, PLAYFIELD_HALF } from './kingdom-landscape.js';
export function buildEnvironmentTrees({THREE,scene,IS_MOBILE}){
 const count=IS_MOBILE?22:32,dummy=new THREE.Object3D();
 const bark=bakeShade(THREE,new THREE.CylinderGeometry(.10,.20,1.1,8),.52);
 const crown=bakeShade(THREE,new THREE.IcosahedronGeometry(1,IS_MOBILE?1:2),.45);
 const trunkBatch=new THREE.InstancedMesh(bark,new THREE.MeshBasicMaterial({color:0x815437,vertexColors:true}),count);
 const leaves=new THREE.InstancedMesh(crown,new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true}),count*5);
 const palette=[0x55963c,0x6aa642,0x3d783a,0x8fb74d,0x4c9548];
 let n=0;
 for(let i=0;i<count;i++){
  const a=i/count*Math.PI*2,r=9.2+(i%2)*.28,x=Math.cos(a)*r,z=Math.sin(a)*r;
  // Keep trees clear of the playable cross, the reflecting pool and all towers.
  if(Math.abs(x)<PLAYFIELD_HALF&&Math.abs(z)<PLAYFIELD_HALF||Math.abs(z-8.35)<.85&&Math.abs(x)<5.6||Math.abs(x)>7.7&&Math.abs(z)>7.7)continue;
  const s=.77+(i%4)*.10;
  dummy.position.set(x,.13*s-.40,z);dummy.rotation.set(.045*Math.sin(i),a,.05*Math.cos(i));dummy.scale.set(s,s,s);dummy.updateMatrix();trunkBatch.setMatrixAt(n,dummy.matrix);
  for(let j=0;j<5;j++){
    const theta=j*2.399+i*.7,rad=j===0?0:.35*s;
    dummy.position.set(x+Math.cos(theta)*rad,.46+s*(j===0?.84:.50+(j%2)*.12),z+Math.sin(theta)*rad);
    dummy.rotation.set(.12*j,theta,.09*j);const q=(j===0?.64:.52)*s;dummy.scale.set(q,q*(j===0?1.15:.9),q);dummy.updateMatrix();leaves.setMatrixAt(n*5+j,dummy.matrix);leaves.setColorAt(n*5+j,new THREE.Color(palette[(i+j)%palette.length]));
  }n++;
 }
 trunkBatch.count=n;leaves.count=n*5;
 for(const mesh of [trunkBatch,leaves]){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=!IS_MOBILE;scene.add(mesh);}
}
