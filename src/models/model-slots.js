// Replaceable model slots: each asset family owns a stable group in the scene.
// A replacement builder receives the same arguments as the original model and
// builds into the slot group, so gameplay and the rest of the scene stay intact.
export function createModelSlot(name,parent,builder,args){
  const group=new args.THREE.Group();
  group.name='model-slot:'+name;
  parent.add(group);
  let currentBuilder=null;
  let currentValue=null;
  function clearGroup(){
    // Model builders may share cached geometry/materials with other slots.
    // Detach old nodes but do not dispose shared GPU resources here.
    group.clear();
  }
  function replace(nextBuilder,nextArgs=args){
    if(typeof nextBuilder!=='function')throw new TypeError('Model builder for '+name+' must be a function');
    clearGroup();
    currentBuilder=nextBuilder;
    currentValue=currentBuilder({...nextArgs,scene:group,box:(...values)=>nextArgs.box(...(values.length>=7?values:[...values,group])),sphere:(...values)=>nextArgs.sphere(...(values.length>=6?values:[...values,group])),roundedTile:(...values)=>nextArgs.roundedTile(...(values.length>=8?values:[...values,group]))});
    return currentValue;
  }
  replace(builder,args);
  return {name,group,replace,get builder(){return currentBuilder;},get value(){return currentValue;}};
}

export function replaceModel(slots,name,builder,args){
  const slot=slots[name];
  if(!slot)throw new Error('Unknown model slot: '+name);
  return slot.replace(builder,args);
}

/**
 * Register named model variants for a slot. Variants can be swapped at runtime
 * without changing gameplay code or rebuilding unrelated model groups.
 */
export function registerModelVariant(registry,slotName,variantName,builder){
  if(typeof builder!=='function')throw new TypeError('Variant builder must be a function');
  if(!registry[slotName])registry[slotName]={};
  registry[slotName][variantName]=builder;
  return builder;
}

export function setModelVariant(slots,registry,slotName,variantName,args){
  const variants=registry[slotName];
  const builder=variants&&variants[variantName];
  if(!builder)throw new Error('Unknown model variant: '+slotName+'/'+variantName);
  const slot=slots[slotName];
  if(!slot)throw new Error('Unknown model slot: '+slotName);
  slot.replace(builder,args);
  return {slot:slotName,variant:variantName};
}
