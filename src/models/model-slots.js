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
    const geometries=new Set(),materials=new Set(),textures=new Set();
    group.traverse(object=>{
      if(object.geometry)geometries.add(object.geometry);
      const list=Array.isArray(object.material)?object.material:[object.material];
      for(const material of list){
        if(!material)continue;
        materials.add(material);
        for(const value of Object.values(material)){
          if(value&&value.isTexture)textures.add(value);
        }
      }
    });
    group.clear();
    geometries.forEach(item=>item.dispose());
    materials.forEach(item=>item.dispose());
    textures.forEach(item=>item.dispose());
  }
  function replace(nextBuilder,nextArgs=args){
    if(typeof nextBuilder!=='function')throw new TypeError('Model builder for '+name+' must be a function');
    clearGroup();
    currentBuilder=nextBuilder;
    currentValue=currentBuilder({...nextArgs,scene:group});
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
