import { buildBoardGround } from './board-ground.js';
import { createModelSlot, replaceModel } from './model-slots.js';
import { buildBoardTrack } from './board-track.js';
import { buildBoardTerritories } from './board-territories.js';
import { buildBoardLanes } from './board-lanes.js';
import { buildBoardCenter } from './board-center.js';
// Board geometry and static arena assembly. Gameplay state remains in game.js.
export function createBoardScene({THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,roundedTile,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone}) {
// Batch repeated static meshes into GPU instancing on phones to cut draw calls.
function batchStaticScene(){
 const batches=new Map(),remove=[];
 for(const o of scene.children){
  if(!o.isMesh||!o.geometry||Array.isArray(o.material)||o.userData.keepSeparate)continue;
  o.updateMatrix();
  const key=o.geometry.uuid+'|'+o.material.uuid+'|'+(o.castShadow?1:0)+'|'+(o.receiveShadow?1:0);
  if(!batches.has(key))batches.set(key,{geometry:o.geometry,material:o.material,cast:o.castShadow,receive:o.receiveShadow,items:[]});
  batches.get(key).items.push(o.matrix.clone());remove.push(o);
 }
 let merged=0,saved=0;
 for(const b of batches.values()){
  if(b.items.length<2)continue;
  const inst=new THREE.InstancedMesh(b.geometry,b.material,b.items.length);
  inst.name='static-batch-'+merged;inst.castShadow=!IS_MOBILE&&b.cast;inst.receiveShadow=!IS_MOBILE&&b.receive;
  b.items.forEach((m,i)=>inst.setMatrixAt(i,m));inst.instanceMatrix.needsUpdate=true;
  inst.computeBoundingSphere();scene.add(inst);merged++;saved+=b.items.length-1;
 }
 for(const o of remove){const key=o.geometry.uuid+'|'+o.material.uuid+'|'+(o.castShadow?1:0)+'|'+(o.receiveShadow?1:0);if(batches.get(key).items.length>=2)scene.remove(o);}
 window.__sceneBatchStats={batches:merged,drawCallsSaved:saved};
}

const args={THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,roundedTile,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone};
const slots={
  ground:createModelSlot('board-ground',scene,buildBoardGround,args),
  track:createModelSlot('board-track',scene,buildBoardTrack,args),
  territories:createModelSlot('board-territories',scene,buildBoardTerritories,args),
  lanes:createModelSlot('board-lanes',scene,buildBoardLanes,args),
  center:createModelSlot('board-center',scene,buildBoardCenter,args)
};
const {arenaFloor,grassInstances}=slots.ground.value;
const trackMeshes=slots.track.value;
const {basesGroup,kingdomGlow}=slots.territories.value;
function replacePart(name,builder){return replaceModel(slots,name,builder,args)}
return {arenaFloor,grassInstances,trackMeshes,basesGroup,kingdomGlow,batchStaticScene};
}
