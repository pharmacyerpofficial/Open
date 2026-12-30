// Render identical opaque troop pieces once per shared geometry/material
// family. Individual rig meshes remain on a picking-only layer; gameplay and
// animations continue using the original scene graph and exact transforms.
export const TROOP_PICK_LAYER=1;
export function createTroopInstances(THREE,scene){
 const groups=[],roots=[],originals=new Map();
 const stats={groups:0,sourceMeshes:0,drawsSaved:0};
 const signature=m=>[m.type,m.name,m.map?.uuid,m.normalMap?.uuid,m.roughnessMap?.uuid,m.aoMap?.uuid,m.roughness,m.metalness,m.envMapIntensity,m.emissive?.getHex(),m.emissiveIntensity,m.side,m.vertexColors,m.alphaTest,m.fog,m.flatShading,m.toneMapped,m.clearcoat,m.sheen,m.specularIntensity].join('|');
 function clear(){
   for(const g of groups){scene.remove(g.batch);g.batch.material.dispose();g.batch.dispose();}
   for(const [mesh,mask] of originals)mesh.layers.mask=mask;
   groups.length=roots.length=0;originals.clear();
   Object.assign(stats,{groups:0,sourceMeshes:0,drawsSaved:0});
 }
 function rebuild(tokens){
   clear();const buckets=new Map();
   for(const token of tokens){
     if(!token?.visible||!token.userData.sculpted)continue;
     roots.push(token);
     token.traverse(mesh=>{
       const mat=mesh.material;
       if(!mesh.isMesh||mesh.isInstancedMesh||!mesh.geometry||!mat?.color||Array.isArray(mat)||mat.transparent||mat.opacity!==1||mesh.userData.keepSeparate||!mesh.visible)return;
       // Geometry identity proves the same original authored primitive.
       // Color is the one permitted per-instance override (faction tint).
       const key=[mesh.geometry.uuid,signature(mat),mesh.castShadow,mesh.receiveShadow,mesh.renderOrder].join('|');
       const bucket=buckets.get(key)||[];bucket.push(mesh);buckets.set(key,bucket);
     });
   }
   for(const meshes of buckets.values()){
     if(meshes.length<2)continue;
     const first=meshes[0],material=first.material.clone();material.color.setHex(0xffffff);
     const batch=new THREE.InstancedMesh(first.geometry,material,meshes.length);
     batch.name='troop-instance-batch';batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
     batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;batch.renderOrder=first.renderOrder;batch.frustumCulled=false;
     meshes.forEach((mesh,i)=>{originals.set(mesh,mesh.layers.mask);mesh.layers.set(TROOP_PICK_LAYER);batch.setColorAt(i,mesh.material.color);});
     if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
     scene.add(batch);groups.push({batch,meshes});stats.sourceMeshes+=meshes.length;stats.drawsSaved+=meshes.length-1;
   }
   stats.groups=groups.length;update();
 }
 function update(){
   // Only animated roots need refreshing; avoid cloning geometry, matrices
   // or material objects inside the frame loop.
   for(const token of roots)token.updateMatrixWorld(true);
   for(const {batch,meshes} of groups){
     for(let i=0;i<meshes.length;i++)batch.setMatrixAt(i,meshes[i].matrixWorld);
     batch.instanceMatrix.needsUpdate=true;
   }
 }
 return {rebuild,update,clear,stats};
}
