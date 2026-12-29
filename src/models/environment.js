import { buildEnvironmentBushes } from './environment-bushes.js';
import { buildEnvironmentTrees } from './environment-trees.js';
import { buildEnvironmentRocks } from './environment-rocks.js';

// Outside-board scenery assembly. Each environment model can be tuned independently.
export function buildArenaVegetation(args){
  buildEnvironmentBushes(args);
  buildEnvironmentTrees(args);
  buildEnvironmentRocks(args);
}
