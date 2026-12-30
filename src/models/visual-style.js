// Shared art direction: materials are classified by their physical surface,
// not by a troop's faction color. Cloth and skin never receive metal shine.
export const CLASS_ACCENTS=Object.freeze({
  balloon:0xff9f48,horse:0xffcc67,tank:0x6fd5fa,wizard:0x55e6ff,archer:0x98ed79,dragon:0xff5936
});
export const BLOOM_SETTINGS=Object.freeze({strength:.34,radius:.32,threshold:1.35});
export function accentColor(id){return CLASS_ACCENTS[id]??0xf6cd7a;}
export function surfaceFinish(name=''){
  if(/TEAM_armor/i.test(name))return {family:'paintedArmor',roughness:.68,metalness:.26,envMapIntensity:.28};
  if(/Gold|Steel|Metal|Weapon/i.test(name))return {family:'metal',roughness:.30,metalness:.7,envMapIntensity:.43};
  if(/Skin|Eye|Ivory/i.test(name))return {family:'organic',roughness:.66,metalness:0,envMapIntensity:.12};
  if(/Crystal|Ember/i.test(name))return {family:'accent',roughness:.42,metalness:.05,envMapIntensity:.20};
  if(/Leather|cloth|Beard|Hair|TEAM_dark|Membrane/i.test(name))return {family:'cloth',roughness:.89,metalness:0,envMapIntensity:.10};
  return {family:'natural',roughness:.86,metalness:0,envMapIntensity:.14};
}
export function applySurfaceFinish(material,name){
  const {family,...finish}=surfaceFinish(name);Object.assign(material,finish);
  material.roughnessMap=null;
  if(material.isMeshPhysicalMaterial){material.clearcoat=0;material.sheen=0;material.specularIntensity=family==='metal'?.50:family==='paintedArmor'?.27:.15;}
  return family;
}
export function createClassAccentMaterial(THREE,id,brightness=2.0){
  const color=accentColor(id);
  return new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:brightness,roughness:.48,metalness:.08,envMapIntensity:.12});
}
export function createRadialTexture(THREE,size=64){
  const pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const d=Math.min(1,Math.hypot((x+.5)/size*2-1,(y+.5)/size*2-1)),i=(y*size+x)*4;
    pixels[i]=pixels[i+1]=pixels[i+2]=255;pixels[i+3]=Math.round(255*(1-d*d)**2);
  }
  const t=new THREE.DataTexture(pixels,size,size);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
}
// One height-gradient bake per loaded asset; GLB geometry remains shared
// across all instances and is never cloned or edited per animation frame.
const shadedTemplates=new WeakSet();
export function bakeAssetHeightGradient(THREE,template){
  if(shadedTemplates.has(template))return;
  template.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(template),h=Math.max(.01,bounds.max.y-bounds.min.y),v=new THREE.Vector3(),seen=new Set();
  template.traverse(o=>{
    if(!o.isMesh||seen.has(o.geometry))return;seen.add(o.geometry);
    const color=o.geometry.attributes.color,position=o.geometry.attributes.position;if(!color)return;
    for(let i=0;i<color.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
      const t=THREE.MathUtils.clamp((v.y-bounds.min.y)/h,0,1),shade=.82+.18*t;
      color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*(.87+.13*t));
    }
    color.needsUpdate=true;
  });
  shadedTemplates.add(template);
}
