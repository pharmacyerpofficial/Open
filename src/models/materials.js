// Procedural surface maps and shared material library.
// Keep all texture generation and material tuning here, separate from scene/gameplay code.
export function createMaterialSystem({THREE,renderer,IS_MOBILE=false}) {
// Typed pixel data avoids platform-dependent 2D canvas -> WebGL uploads.
// All scalar maps stay in linear color space; only albedo is sRGB.
const pixels=size=>new Uint8Array(size*size*4);
function texture(image,size){
 const t=new THREE.DataTexture(image,size,size,THREE.RGBAFormat,THREE.UnsignedByteType);
 t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
}
function makeGroundMaps(size=IS_MOBILE?128:256){
 const height=new Float32Array(size*size),di=pixels(size),ni=pixels(size),ri=pixels(size),ai=pixels(size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size*Math.PI*2,v=y/size*Math.PI*2;
  const broad=Math.sin(u*3+Math.sin(v*2))*0.34+Math.cos(v*4-u*2)*0.23;
  const fine=Math.sin(u*17+v*11)*0.12+Math.cos(v*23-u*13)*0.08;
  const grain=Math.sin((x*127.1+y*311.7)*.017)*.055;
   const micro=Math.sin(x*1.71+Math.cos(y*.83))*Math.cos(y*1.37+x*.29)*.045;
   height[y*size+x]=broad+fine+grain+micro;
 }
 const at=(x,y)=>height[((y+size)%size)*size+((x+size)%size)];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=(y*size+x)*4,h=height[y*size+x];
   const fleck=Math.sin(x*2.31+y*1.73)*Math.cos(y*2.07-x*.61)*2.2;
   const shade=Math.max(232,Math.min(255,Math.round(246+h*10+fleck)));
   di[k]=shade;di[k+1]=Math.min(255,shade+2);di[k+2]=Math.max(0,shade-4);di[k+3]=255;
   const rough=Math.round(174+Math.max(-1,Math.min(1,h))*42+Math.abs(fleck)*3);ri[k]=ri[k+1]=ri[k+2]=Math.max(128,Math.min(235,rough));ri[k+3]=255;
  const cavity=Math.max(0,(at(x+1,y)+at(x-1,y)+at(x,y+1)+at(x,y-1))*.25-h);const ao=Math.round(Math.max(142,255-cavity*250));ai[k]=ai[k+1]=ai[k+2]=ao;ai[k+3]=255;
  const dx=(at(x+1,y)-at(x-1,y))*2.1,dy=(at(x,y+1)-at(x,y-1))*2.1;
  const nx=-dx,ny=-dy,nz=1,len=Math.hypot(nx,ny,nz);
  ni[k]=Math.round((nx/len*.5+.5)*255);ni[k+1]=Math.round((ny/len*.5+.5)*255);ni[k+2]=Math.round((nz/len*.5+.5)*255);ni[k+3]=255;
 }
 const colorMap=texture(di,size),normalMap=texture(ni,size),roughnessMap=texture(ri,size),aoMap=texture(ai,size);
 for(const t of [colorMap,normalMap,roughnessMap,aoMap]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(12,12);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
 colorMap.colorSpace=THREE.SRGBColorSpace;
 return {colorMap,normalMap,roughnessMap,aoMap};
}
window.__ludoStartupStage='Generating procedural ground maps';
const groundMaps=makeGroundMaps();
window.__ludoStartupStage='Procedural ground maps ready';
const surfaceColorMap=groundMaps.colorMap.clone(),surfaceNormalMap=groundMaps.normalMap.clone(),surfaceRoughnessMap=groundMaps.roughnessMap.clone(),surfaceAOMap=groundMaps.aoMap.clone();
 surfaceColorMap.repeat.set(2.5,2.5);surfaceNormalMap.repeat.set(2.5,2.5);surfaceRoughnessMap.repeat.set(2.5,2.5);surfaceAOMap.repeat.set(2.5,2.5);
 const materialCache=new Map();const mat=(color,roughness=.82,metalness=0)=>{roughness=Math.max(.82,roughness);metalness=0;const key=[color,roughness,metalness].join(':');if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.16,map:surfaceColorMap,normalMap:surfaceNormalMap,aoMap:surfaceAOMap,aoMapIntensity:.65,normalScale:new THREE.Vector2(metalness>.35?.07:.16,metalness>.35?.07:.16)}));return materialCache.get(key)};
const grass=mat(0x4f9145,.92),grass2=mat(0x86bd5c,.88),pathmat=mat(0xf2e8d0,.72),stone=mat(0xb4b6a4,.78),darkstone=mat(0x3b5542,.82),wood=mat(0x80502d,.72),gold=mat(0xf5c65e,.28,.42);
function makeDetailMaps(kind,size=kind==='grass'?(IS_MOBILE?128:256):(IS_MOBILE?64:128)){
 const h=new Float32Array(size*size),ci=pixels(size),ni=pixels(size),ri=pixels(size),ai=pixels(size);
 const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7+kind.length*91.7)*43758.5453;return (v-Math.floor(v))-.5};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,grain=hash(x,y);
  let pattern=0,base=0,rough=205;
  if(kind==='stone'){const seam=Math.pow(Math.max(0,Math.sin(u*19+Math.sin(v*13)*1.8)*Math.cos(v*17-u*3)),9);pattern=hash(x>>2,y>>2)*.55+grain*.2-seam*.16;base=246;rough=205+grain*22;}
  else if(kind==='wood'){const wave=Math.sin(v*size*.19+Math.sin(u*19)*2.5+Math.sin(v*31)*.7);pattern=wave*.48+Math.sin(v*size*.055+Math.sin(u*8)*1.2)*.2+grain*.12;base=241;rough=218+grain*13;}
  else if(kind==='grass'){const tuft=hash(Math.floor((x+y*.32)/2.3),Math.floor(y/4.1));const blade=Math.sin(x*1.9+y*.48+tuft*2.2);pattern=tuft*.61+grain*.13+blade*.16+Math.sin(u*23+Math.sin(v*17))*Math.cos(v*19)*.18;base=233;rough=218+grain*15;}
  else if(kind==='fabric'){pattern=(Math.sin(x*1.55)*.22+Math.sin(y*1.55)*.22)+grain*.14;base=235;rough=242+grain*5;}
  else {pattern=Math.sin(u*size*.34+grain)*.12+grain*.12;base=249;rough=125+grain*16;}
  const k=(y*size+x)*4,val=Math.max(180,Math.min(255,Math.round(base+pattern*(kind==='grass'?65:kind==='wood'?48:kind==='fabric'?52:40))));
  ci[k]=kind==='grass'?Math.round(val*.96):val;ci[k+1]=val;ci[k+2]=kind==='grass'?Math.round(val*.92):val;ci[k+3]=255;h[y*size+x]=pattern;
  ri[k]=ri[k+1]=ri[k+2]=Math.max(90,Math.min(245,Math.round(rough)));ri[k+3]=255;
 }
 const at=(x,y)=>h[((y+size)%size)*size+((x+size)%size)];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const k=(y*size+x)*4,cavity=Math.max(0,(at(x+1,y)+at(x-1,y)+at(x,y+1)+at(x,y-1))*.25-at(x,y));const ao=Math.round(Math.max(135,255-cavity*320));ai[k]=ai[k+1]=ai[k+2]=ao;ai[k+3]=255;const dx=(at(x+1,y)-at(x-1,y))*3,dy=(at(x,y+1)-at(x,y-1))*3,nxv=-dx,nyv=-dy,nz=1,len=Math.hypot(nxv,nyv,nz);ni[k]=Math.round((nxv/len*.5+.5)*255);ni[k+1]=Math.round((nyv/len*.5+.5)*255);ni[k+2]=Math.round((nz/len*.5+.5)*255);ni[k+3]=255;}
 const maps=[texture(ci,size),texture(ni,size),texture(ri,size),texture(ai,size)];
 for(const t of maps){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='wood'?2.2:3.5,kind==='wood'?5.5:3.5);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());}
 maps[0].colorSpace=THREE.SRGBColorSpace;
 return maps;
}
const detailTextures={stone:makeDetailMaps('stone'),wood:makeDetailMaps('wood'),grass:makeDetailMaps('grass'),metal:makeDetailMaps('metal')};
const fabricTextures=makeDetailMaps('fabric');
for(const m of [stone,darkstone]){m.map=detailTextures.stone[0];m.normalMap=detailTextures.stone[1];m.roughnessMap=detailTextures.stone[2];m.aoMap=detailTextures.stone[3];}
wood.map=detailTextures.wood[0];wood.normalMap=detailTextures.wood[1];wood.roughnessMap=detailTextures.wood[2];wood.aoMap=detailTextures.wood[3];
for(const m of [grass,grass2]){m.map=detailTextures.grass[0];m.normalMap=detailTextures.grass[1];m.roughnessMap=detailTextures.grass[2];m.aoMap=detailTextures.grass[3];}
gold.map=detailTextures.metal[0];gold.normalMap=detailTextures.metal[1];gold.roughnessMap=null;gold.aoMap=detailTextures.metal[3];
return {groundMaps,surfaceColorMap,surfaceNormalMap,surfaceRoughnessMap,mat,grass,grass2,pathmat,stone,darkstone,wood,gold,detailTextures,fabricTextures};
}
