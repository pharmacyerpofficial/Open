import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Batch opaque static siblings inside the same rig pivot. Never combine across
// animated arm, leg, head or sword groups, or any individual animated mesh.
// Identical geometry is instanced first to retain shared GPU vertex buffers.
export function batchStaticSiblings({THREE, root, exclude = new Set()}) {
  const parents = [];
  root.traverse(node => { if (node.children.length) parents.push(node); });
  const eligible = mesh => mesh.isMesh && !mesh.isInstancedMesh && mesh.geometry && mesh.material &&
    !Array.isArray(mesh.material) && !mesh.material.transparent && mesh.visible &&
    !mesh.children.length && !exclude.has(mesh) && !mesh.userData.keepSeparate;
  const styleKey = mesh => [mesh.material.uuid,mesh.castShadow,mesh.receiveShadow,
    mesh.renderOrder,mesh.frustumCulled,mesh.layers.mask].join('|');
  function collect(children, keyFor) {
    const groups=new Map();
    for (const mesh of children) {
      if (!eligible(mesh)) continue;
      const key=keyFor(mesh);
      if (key===null) continue;
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(mesh);
    }
    return groups.values();
  }
  function finish(parent,batch,meshes) {
    const first=meshes[0];
    batch.name='warrior-static-batch';
    batch.userData.sourceMeshCount=meshes.length;
    batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
    batch.renderOrder=first.renderOrder;batch.frustumCulled=first.frustumCulled;batch.layers.mask=first.layers.mask;
    parent.add(batch);parent.remove(...meshes);
  }
  function attributeKey(mesh) {
    const geometry=mesh.geometry;
    if (Object.keys(geometry.morphAttributes).length || geometry.drawRange.start!==0 || geometry.drawRange.count!==Infinity) return null;
    mesh.updateMatrix();
    if (mesh.matrix.determinant() <= 0) return null;
    const signature=Object.entries(geometry.attributes).sort(([a],[b])=>a.localeCompare(b)).map(([name,attr])=>{
      if(attr.isInterleavedBufferAttribute)return null;
      return [name,attr.itemSize,attr.normalized,attr.array.constructor.name].join(':');
    });
    if(signature.some(value=>value===null))return null;
    return [styleKey(mesh),!!geometry.index,...signature].join('|');
  }
  for (const parent of parents) {
    for (const meshes of collect(parent.children, mesh=>mesh.geometry.uuid+'|'+styleKey(mesh))) {
      if(meshes.length<2)continue;
      const first=meshes[0],batch=new THREE.InstancedMesh(first.geometry,first.material,meshes.length);
      meshes.forEach((mesh,index)=>{mesh.updateMatrix();batch.setMatrixAt(index,mesh.matrix);});
      batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.computeBoundingBox();
      finish(parent,batch,meshes);
    }
    // Different but compatible geometry sharing one material can be combined
    // too. Bake each mesh's local transform, preserving every original triangle.
    for (const meshes of collect(parent.children, attributeKey)) {
      if(meshes.length<2)continue;
      const copies=meshes.map(mesh=>mesh.geometry.clone().applyMatrix4(mesh.matrix));
      const merged=mergeGeometries(copies,false);
      copies.forEach(geometry=>geometry.dispose());
      if(!merged)continue;
      merged.computeBoundingSphere();merged.computeBoundingBox();
      finish(parent,new THREE.Mesh(merged,meshes[0].material),meshes);
    }
  }
}
