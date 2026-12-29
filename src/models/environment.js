import { buildEnvironmentBushes } from './environment-bushes.js';
import { buildEnvironmentTrees } from './environment-trees.js';
import { buildEnvironmentRocks } from './environment-rocks.js';
import { createModelSlot, replaceModel } from './model-slots.js';

// Outside-board scenery is assembled from independently replaceable model slots.
export function buildArenaVegetation(args){
  const slots={
    bushes:createModelSlot('environment-bushes',args.scene,buildEnvironmentBushes,args),
    trees:createModelSlot('environment-trees',args.scene,buildEnvironmentTrees,args),
    rocks:createModelSlot('environment-rocks',args.scene,buildEnvironmentRocks,args)
  };
  function replacePart(name,builder){return replaceModel(slots,name,builder,args)}
  return {slots,replacePart};
}
