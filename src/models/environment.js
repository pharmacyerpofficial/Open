import { buildEnvironmentBushes } from './environment-bushes.js';
import { buildEnvironmentTrees } from './environment-trees.js';
import { buildEnvironmentRocks } from './environment-rocks.js';
import { buildEnvironmentHills } from './environment-hills.js';
import { createModelSlot, replaceModel, registerModelVariant, setModelVariant } from './model-slots.js';

// Outside-board scenery is assembled from independently replaceable model slots.
export function buildArenaVegetation(args){
  const slots={
    bushes:createModelSlot('environment-bushes',args.scene,buildEnvironmentBushes,args),
    trees:createModelSlot('environment-trees',args.scene,buildEnvironmentTrees,args),
    rocks:createModelSlot('environment-rocks',args.scene,buildEnvironmentRocks,args),
    hills:createModelSlot('environment-hills',args.scene,buildEnvironmentHills,args)
  };
  const variants={};
  for(const [name,builder] of Object.entries({
    bushes:buildEnvironmentBushes,
    trees:buildEnvironmentTrees,
    rocks:buildEnvironmentRocks,
    hills:buildEnvironmentHills
  })) registerModelVariant(variants,name,'default',builder);
  function replacePart(name,builder){return replaceModel(slots,name,builder,args)}
  function registerVariant(name,variant,builder){return registerModelVariant(variants,name,variant,builder)}
  function setVariant(name,variant){return setModelVariant(slots,variants,name,variant,args)}
  return {slots,replacePart,registerVariant,setVariant,variants};
}
