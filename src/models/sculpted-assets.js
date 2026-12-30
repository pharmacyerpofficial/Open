import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { applySurfaceFinish,accentColor,bakeAssetHeightGradient } from './visual-style.js';
export const SCULPTED_IDS=['balloon','horse','tank','wizard','archer','dragon','keep'];
const pivots={
  balloon:{air:'air',burner:'burner'},
  horse:{mount:'mount',tail:'tail',gait:['gait_0','gait_1','gait_2','gait_3']},
  tank:{chassis:'chassis',turret:'turret',wheels:Array.from({length:10},(_,i)=>'wheel_'+i)},
  wizard:{body:'body',staff:'staff',crystal:'crystal'},
  archer:{body:'body',bow:'bow',gait:['gait_0','gait_1']},
  dragon:{air:'air',tail:'tail',wings:['wing_0','wing_1']}
};
// The files are original local Blender exports; one parse per asset, no CDN.
export async function loadSculptedAssets(base=import.meta.env?.BASE_URL??'/',timeoutMs=8000){
  const loader=new GLTFLoader(),assets={};
  await Promise.all(SCULPTED_IDS.map(async id=>{
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);
    try{
      const response=await fetch(base+'models/'+id+'.glb',{signal:controller.signal});
      if(!response.ok)throw new Error('HTTP '+response.status);
      const model=await loader.parseAsync(await response.arrayBuffer(),'');
      if(!model.scene.getObjectByName('asset_root'))throw new Error('Invalid sculpted asset');
      assets[id]=model.scene;
    }catch(error){console.warn('Sculpted '+id+' unavailable; using procedural fallback:',error.message);}
    finally{clearTimeout(timer);}
  }));
  return assets;
}

const variants=new WeakMap(),meshVariants=new WeakMap();
export function cloneSculptedModel({THREE,template,color,detailTextures,fabricTextures,id}){
  if(id)bakeAssetHeightGradient(THREE,template);
  const root=template.clone(true);
  root.traverse(o=>{
    if(!o.isMesh)return;
    const source=o.material;
    if(!source||Array.isArray(source))throw new Error('Unexpected asset material configuration');
    let entries=variants.get(source);if(!entries){entries=new Map();variants.set(source,entries);}
    const key=(source.name?.startsWith('TEAM_')?color:'shared')+':'+(detailTextures?'textured':'plain')+':'+(id??'scenery');
    if(!entries.has(key)){
      const lit=source.clone(),name=source.name||'';
      if(name.startsWith('TEAM_')){
        lit.color.setHex(color).lerp(new THREE.Color(0x756952),.19);
        if(name==='TEAM_dark')lit.color.multiplyScalar(.39);
      }
      applySurfaceFinish(lit,name);
      if(id&&/Crystal|Ember/i.test(name)){lit.emissive.setHex(accentColor(id));lit.emissiveIntensity=2.15;lit.color.setHex(accentColor(id));}
      const maps=/Stone/i.test(name)?detailTextures?.stone:/Wood|Leather/i.test(name)?detailTextures?.wood:/Gold|Steel|armor/i.test(name)?detailTextures?.metal:/cloth|Beard|Hair/i.test(name)?fabricTextures:undefined;
      if(maps&&o.geometry.attributes.uv){
        lit.map=maps[0];lit.normalMap=maps[1];lit.roughnessMap=null;lit.aoMap=maps[3];lit.aoMapIntensity=.55;
        lit.normalScale.set(.16,.16);
      }
      const basic=new THREE.MeshBasicMaterial({color:lit.color,vertexColors:!!o.geometry.attributes.color,map:lit.map,side:lit.side});
      entries.set(key,{basic,lit});
    }
    const pair=entries.get(key);meshVariants.set(o,pair);o.material=pair.basic;
  });
  return root;
}
export function applyAssetQuality(mesh,cinematic){
  const pair=meshVariants.get(mesh);
  if(!pair)return false;
  mesh.material=cinematic?pair.lit:pair.basic;mesh.castShadow=cinematic;mesh.receiveShadow=cinematic;return true;
}
export function cloneSculptedTroop({THREE,assets,id,color,detailTextures,fabricTextures}){
  const template=assets?.[id];if(!template||!pivots[id])return null;
  const root=cloneSculptedModel({THREE,template,color,detailTextures,fabricTextures,id}),parts={};
  for(const [key,names] of Object.entries(pivots[id])){
    if(Array.isArray(names)){parts[key]=names.map(name=>root.getObjectByName(name));if(parts[key].some(x=>!x))return null;}
    else{parts[key]=root.getObjectByName(names);if(!parts[key])return null;}
  }
  parts.operator=root.getObjectByName('human_operator')??null;return {root,parts};
}
