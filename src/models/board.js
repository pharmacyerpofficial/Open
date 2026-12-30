import { buildBoardGround } from './board-ground.js';
import { createModelSlot, replaceModel, registerModelVariant, setModelVariant } from './model-slots.js';
import { buildBoardTrack } from './board-track.js';
import { buildBoardTerritories } from './board-territories.js';
import { buildBoardLanes } from './board-lanes.js';
import { buildBoardCenter } from './board-center.js';
// Board geometry and static arena assembly. Gameplay state remains in game.js.
export function createBoardScene({THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,roundedTile,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone,sculptedAssets}) {
// Batch repeated static meshes inside their model slots without flattening the hierarchy.
function batchStaticScene(){
 const batches=new Map(),remove=[];
 scene.traverse(o=>{
  if(!o.isMesh||!o.geometry||Array.isArray(o.material)||o.userData.keepSeparate||!o.parent)return;
  o.updateMatrix();
  const key=o.parent.uuid+'|'+o.geometry.uuid+'|'+o.material.uuid+'|'+(o.castShadow?1:0)+'|'+(o.receiveShadow?1:0);
  if(!batches.has(key))batches.set(key,{parent:o.parent,geometry:o.geometry,material:o.material,cast:o.castShadow,receive:o.receiveShadow,items:[]});
  batches.get(key).items.push(o.matrix.clone());remove.push({object:o,key});
 });
 let merged=0,saved=0;
 for(const b of batches.values()){
  if(b.items.length<2)continue;
  const inst=new THREE.InstancedMesh(b.geometry,b.material,b.items.length);
  inst.name='static-batch-'+merged;inst.castShadow=!IS_MOBILE&&b.cast;inst.receiveShadow=!IS_MOBILE&&b.receive;
  b.items.forEach((m,i)=>inst.setMatrixAt(i,m));inst.instanceMatrix.needsUpdate=true;
  inst.computeBoundingSphere();b.parent.add(inst);merged++;saved+=b.items.length-1;
 }
 for(const item of remove)if(batches.get(item.key).items.length>=2)item.object.parent?.remove(item.object);
 window.__sceneBatchStats={batches:merged,drawCallsSaved:saved};
}

const args={THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,roundedTile,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone,sculptedAssets};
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
const variants={};
for(const [name,builder] of Object.entries({ground:buildBoardGround,track:buildBoardTrack,territories:buildBoardTerritories,lanes:buildBoardLanes,center:buildBoardCenter}))registerModelVariant(variants,name,'default',builder);
function replacePart(name,builder){return replaceModel(slots,name,builder,args)}
function registerVariant(name,variant,builder){return registerModelVariant(variants,name,variant,builder)}
function setVariant(name,variant){return setModelVariant(slots,variants,name,variant,args)}
return {arenaFloor,grassInstances,trackMeshes,basesGroup,kingdomGlow,batchStaticScene,slots,replacePart,registerVariant,setVariant,variants};
}
