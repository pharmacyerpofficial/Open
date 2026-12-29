
window.__ludoStartupStage='Three.js game module entered';
import * as THREE from 'three';
import { chooseCpuMove } from './ai.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const COLORS=[0xe34a55,0x31b56b,0xf1c844,0x3987d7],NAMES=['Red','Green','Yellow','Blue'];
const TRACK=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
// Each start tile sits immediately outside its matching home-lane entrance.
const STARTS=[9,48,35,22];
const LANES=[[[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],[[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],[[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],[[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]]];
const BASES=[[[2,2],[4,2],[2,4],[4,4]],[[10,2],[12,2],[10,4],[12,4]],[[10,10],[12,10],[10,12],[12,12]],[[2,10],[4,10],[2,12],[4,12]]];
// Safe squares include all four correctly aligned player start tiles.
const SAFE=new Set([1,9,14,22,27,35,40,48]);
const STAR_COLORS=new Map([[1,COLORS[1]],[14,COLORS[0]],[27,COLORS[3]],[40,COLORS[2]]]);
const world=document.querySelector('#world');
const IS_MOBILE=matchMedia('(max-width: 900px), (pointer: coarse)').matches;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xb8d7ed);scene.fog=new THREE.Fog(0xb8d7ed,62,115);
const camera=new THREE.PerspectiveCamera(IS_MOBILE?58:38,innerWidth/innerHeight,.1,100);camera.position.set(17,20,21);camera.lookAt(0,0,0);const renderer=new THREE.WebGLRenderer({antialias:!IS_MOBILE,powerPreference:'high-performance',stencil:false,depth:true});renderer.setPixelRatio(Math.min(devicePixelRatio,IS_MOBILE?1.15:1.75));renderer.shadowMap.enabled=!IS_MOBILE;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;renderer.toneMappingExposure=1;renderer.setClearColor(0xb8d7ed,1);renderer.info.autoReset=true;world.appendChild(renderer.domElement);
const composer=new EffectComposer(renderer);composer.setPixelRatio(IS_MOBILE?.62:1);composer.addPass(new RenderPass(scene,camera));const ssaoPass=new SSAOPass(scene,camera,Math.max(1,Math.floor(innerWidth*(IS_MOBILE?.62:1))),Math.max(1,Math.floor(innerHeight*(IS_MOBILE?.62:1))));ssaoPass.kernelRadius=IS_MOBILE?7:10;ssaoPass.minDistance=.001;ssaoPass.maxDistance=IS_MOBILE?.075:.11;composer.addPass(new OutputPass());
scene.add(new THREE.HemisphereLight(0xffffff,0xc1b995,3.8));
scene.add(new THREE.AmbientLight(0xffffff,2.0));
const fill=new THREE.DirectionalLight(0xffffff,2.8);fill.position.set(12,10,-10);scene.add(fill);
const sun=new THREE.DirectionalLight(0xfff7e8,5.5);sun.position.set(-9,18,12);sun.castShadow=!IS_MOBILE;sun.shadow.mapSize.set(IS_MOBILE?512:1280,IS_MOBILE?512:1280);sun.shadow.bias=-0.00018;sun.shadow.normalBias=0.025;sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=14;sun.shadow.camera.bottom=-14;scene.add(sun);
function makeGroundMaps(size=256){
 const height=new Float32Array(size*size),diffuse=document.createElement('canvas'),normal=document.createElement('canvas'),roughness=document.createElement('canvas');
 diffuse.width=diffuse.height=normal.width=normal.height=roughness.width=roughness.height=size;
 const dc=diffuse.getContext('2d'),nc=normal.getContext('2d'),rc=roughness.getContext('2d');
 const di=dc.createImageData(size,size),ni=nc.createImageData(size,size),ri=rc.createImageData(size,size);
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
  const dx=(at(x+1,y)-at(x-1,y))*2.1,dy=(at(x,y+1)-at(x,y-1))*2.1;
  const nx=-dx,ny=-dy,nz=1,len=Math.hypot(nx,ny,nz);
  ni[k]=Math.round((nx/len*.5+.5)*255);ni[k+1]=Math.round((ny/len*.5+.5)*255);ni[k+2]=Math.round((nz/len*.5+.5)*255);ni[k+3]=255;
 }
 dc.putImageData(di,0,0);nc.putImageData(ni,0,0);rc.putImageData(ri,0,0);
 const colorMap=new THREE.CanvasTexture(diffuse),normalMap=new THREE.CanvasTexture(normal),roughnessMap=new THREE.CanvasTexture(roughness);
 for(const t of [colorMap,normalMap,roughnessMap]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(12,12);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
 colorMap.colorSpace=THREE.SRGBColorSpace;
 return {colorMap,normalMap,roughnessMap};
}
window.__ludoStartupStage='Generating procedural ground maps';
const groundMaps=makeGroundMaps();
window.__ludoStartupStage='Procedural ground maps ready';
const surfaceColorMap=groundMaps.colorMap.clone(),surfaceNormalMap=groundMaps.normalMap.clone(),surfaceRoughnessMap=groundMaps.roughnessMap.clone();
 surfaceColorMap.repeat.set(2.5,2.5);surfaceNormalMap.repeat.set(2.5,2.5);surfaceRoughnessMap.repeat.set(2.5,2.5);
 const materialCache=new Map();const mat=(color,roughness=.82,metalness=0)=>{const key=[color,roughness,metalness].join(':');if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness,map:surfaceColorMap,normalMap:surfaceNormalMap,roughnessMap:surfaceRoughnessMap,normalScale:new THREE.Vector2(metalness>.35?.07:.16,metalness>.35?.07:.16)}));return materialCache.get(key)};
const grass=mat(0x4f9145,.92),grass2=mat(0x86bd5c,.88),pathmat=mat(0xf2e8d0,.72),stone=mat(0xb4b6a4,.78),darkstone=mat(0x3b5542,.82),wood=mat(0x80502d,.72),gold=mat(0xf5c65e,.28,.42);
function makeDetailMaps(kind,size=128){
 const h=new Float32Array(size*size),c=document.createElement('canvas'),n=document.createElement('canvas'),r=document.createElement('canvas');
 for(const q of [c,n,r])q.width=q.height=size;
 const cx=c.getContext('2d'),nx=n.getContext('2d'),rx=r.getContext('2d'),ci=cx.createImageData(size,size),ni=nx.createImageData(size,size),ri=rx.createImageData(size,size);
 const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7+kind.length*91.7)*43758.5453;return (v-Math.floor(v))-.5};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,grain=hash(x,y);
  let pattern=0,base=0,rough=205;
  if(kind==='stone'){const seam=Math.pow(Math.max(0,Math.sin(u*19+Math.sin(v*13)*1.8)*Math.cos(v*17-u*3)),9);pattern=hash(x>>2,y>>2)*.55+grain*.2-seam*.16;base=246;rough=205+grain*22;}
  else if(kind==='wood'){const wave=Math.sin(v*size*.19+Math.sin(u*19)*2.5+Math.sin(v*31)*.7);pattern=wave*.48+Math.sin(v*size*.055+Math.sin(u*8)*1.2)*.2+grain*.12;base=241;rough=218+grain*13;}
  else if(kind==='grass'){pattern=hash(x>>1,y>>1)*.42+grain*.2+Math.sin(u*31+Math.sin(v*22))*Math.cos(v*27)*.1;base=242;rough=224+grain*12;}
  else if(kind==='fabric'){pattern=(Math.sin(x*1.55)*.12+Math.sin(y*1.55)*.12)+grain*.08;base=246;rough=232+grain*8;}
  else {pattern=Math.sin(u*size*.34+grain)*.12+grain*.12;base=249;rough=125+grain*16;}
  const k=(y*size+x)*4,val=Math.max(205,Math.min(255,Math.round(base+pattern*18)));
  ci[k]=val;ci[k+1]=val;ci[k+2]=val;ci[k+3]=255;h[y*size+x]=pattern;
  ri[k]=ri[k+1]=ri[k+2]=Math.max(90,Math.min(245,Math.round(rough)));ri[k+3]=255;
 }
 const at=(x,y)=>h[((y+size)%size)*size+((x+size)%size)];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const k=(y*size+x)*4,dx=(at(x+1,y)-at(x-1,y))*3,dy=(at(x,y+1)-at(x,y-1))*3,nxv=-dx,nyv=-dy,nz=1,len=Math.hypot(nxv,nyv,nz);ni[k]=Math.round((nxv/len*.5+.5)*255);ni[k+1]=Math.round((nyv/len*.5+.5)*255);ni[k+2]=Math.round((nz/len*.5+.5)*255);ni[k+3]=255;}
 cx.putImageData(ci,0,0);nx.putImageData(ni,0,0);rx.putImageData(ri,0,0);
 const maps=[new THREE.CanvasTexture(c),new THREE.CanvasTexture(n),new THREE.CanvasTexture(r)];
 for(const t of maps){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='wood'?2.2:3.5,kind==='wood'?5.5:3.5);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());}
 maps[0].colorSpace=THREE.SRGBColorSpace;
 return maps;
}
const detailTextures={stone:makeDetailMaps('stone'),wood:makeDetailMaps('wood'),grass:makeDetailMaps('grass'),metal:makeDetailMaps('metal')};
const fabricTextures=makeDetailMaps('fabric');
for(const m of [stone,darkstone]){m.map=detailTextures.stone[0];m.normalMap=detailTextures.stone[1];m.roughnessMap=detailTextures.stone[2];}
wood.map=detailTextures.wood[0];wood.normalMap=detailTextures.wood[1];wood.roughnessMap=detailTextures.wood[2];
for(const m of [grass,grass2]){m.map=detailTextures.grass[0];m.normalMap=detailTextures.grass[1];m.roughnessMap=detailTextures.grass[2];}
gold.map=detailTextures.metal[0];gold.normalMap=detailTextures.metal[1];gold.roughnessMap=detailTextures.metal[2];

const boxGeometryCache=new Map(),sphereGeometryCache=new Map();function box(w,h,d,m,x,y,z,parent=scene){const key=[w,h,d].join(':');if(!boxGeometryCache.has(key))boxGeometryCache.set(key,new THREE.BoxGeometry(w,h,d));const o=new THREE.Mesh(boxGeometryCache.get(key),m);o.position.set(x,y,z);o.castShadow=!IS_MOBILE;o.receiveShadow=!IS_MOBILE;parent.add(o);return o}
function sphere(r,m,x,y,z,parent=scene){const key=String(r);if(!sphereGeometryCache.has(key))sphereGeometryCache.set(key,new THREE.SphereGeometry(r,12,8));const o=new THREE.Mesh(sphereGeometryCache.get(key),m);o.position.set(x,y,z);o.castShadow=!IS_MOBILE;o.receiveShadow=!IS_MOBILE;parent.add(o);return o}
function roundedTile(size,height,radius,material,x,y,z,parent=scene){const h=size/2,rr=Math.min(radius,h*.45),shape=new THREE.Shape();shape.moveTo(-h+rr,-h);shape.lineTo(h-rr,-h);shape.quadraticCurveTo(h,-h,h,-h+rr);shape.lineTo(h,h-rr);shape.quadraticCurveTo(h,h,h-rr,h);shape.lineTo(-h+rr,h);shape.quadraticCurveTo(-h,h,-h,h-rr);shape.lineTo(-h,-h+rr);shape.quadraticCurveTo(-h,-h,-h+rr,-h);const geo=new THREE.ExtrudeGeometry(shape,{depth:height,steps:1,bevelEnabled:true,bevelSegments:IS_MOBILE?1:2,bevelSize:.025,bevelThickness:.025,curveSegments:IS_MOBILE?3:5});geo.translate(0,0,-height/2);const o=new THREE.Mesh(geo,material);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function posCell(x,y){return new THREE.Vector3(x-7,0,y-7)}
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

// Stone arena floor and perimeter: trees now stand on continuous ground.
// Procedural grass surface detail: color + tangent-space normal maps, with no added geometry.
const arenaGroundMaterial=new THREE.MeshStandardMaterial({color:0x4f8b55,map:groundMaps.colorMap,normalMap:groundMaps.normalMap,roughnessMap:groundMaps.roughnessMap,normalScale:new THREE.Vector2(.32,.32),roughness:.94});
const arenaFloor=new THREE.Mesh(new THREE.PlaneGeometry(42,42),arenaGroundMaterial);arenaFloor.rotation.x=-Math.PI/2;arenaFloor.position.y=-.14;arenaFloor.receiveShadow=true;scene.add(arenaFloor);
const arenaRing=new THREE.Mesh(new THREE.TorusGeometry(12.1,.22,12,96),mat(0x9b8058,.55,.18));arenaRing.rotation.x=Math.PI/2;arenaRing.position.y=-.02;scene.add(arenaRing);
const arenaWallMat=mat(0x477b78,.86),arenaTrim=mat(0xf0c15d,.48,.22);
for(const [radius,tube,color] of [[10.9,.055,0x6e776b],[11.35,.035,0xb08a55],[13.2,.07,0x777e73]]){const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,8,96),mat(color,.62,.22));ring.rotation.x=Math.PI/2;ring.position.y=-.025;scene.add(ring);}
// Repeated perimeter pillars and caps use two instanced batches instead of 64 meshes.
const wallPillarCount=32,wallPillarGeo=new THREE.BoxGeometry(.62,2.05,.62),wallCapGeo=new THREE.BoxGeometry(.82,.18,.82);
const wallPillars=new THREE.InstancedMesh(wallPillarGeo,arenaWallMat,wallPillarCount),wallCaps=new THREE.InstancedMesh(wallCapGeo,arenaTrim,wallPillarCount),wallDummy=new THREE.Object3D();
for(let i=0;i<wallPillarCount;i++){
 const a=i/wallPillarCount*Math.PI*2,x=Math.cos(a)*12.5,z=Math.sin(a)*12.5;
 wallDummy.position.set(x,.88,z);wallDummy.rotation.set(0,0,0);wallDummy.scale.set(1,1,1);wallDummy.updateMatrix();wallPillars.setMatrixAt(i,wallDummy.matrix);
 wallDummy.position.y=1.97;wallDummy.updateMatrix();wallCaps.setMatrixAt(i,wallDummy.matrix);
}
wallPillars.instanceMatrix.needsUpdate=true;wallCaps.instanceMatrix.needsUpdate=true;
wallPillars.castShadow=true;wallCaps.castShadow=true;wallPillars.receiveShadow=true;wallCaps.receiveShadow=true;
scene.add(wallPillars);scene.add(wallCaps);
// Monumental gatehouses frame the tournament arena.
const gateStone=mat(0x568b83,.82),gateDark=mat(0x263b49,.9),bannerGold=mat(0xf0c15c,.52,.16),flameMat=new THREE.MeshStandardMaterial({color:0xff9b38,emissive:0xff5a16,emissiveIntensity:2.1,roughness:.4});
function gate(z){for(const side of [-1,1]){const px=side*2.05;box(.72,3.1,.82,gateStone,px,1.35,z).castShadow=true;box(.9,.24,1.02,bannerGold,px,2.95,z).castShadow=true;}box(4.55,.62,1.02,gateStone,0,3.35,z).castShadow=true;box(4.8,.16,1.18,bannerGold,0,3.72,z).castShadow=true;box(3.7,.14,.88,gateDark,0,4.06,z).castShadow=true;const crest=new THREE.Mesh(new THREE.ConeGeometry(.42,.72,5),bannerGold);crest.position.set(0,4.48,z);crest.castShadow=true;scene.add(crest);}
gate(-12.5);gate(12.5);
// Four colored tournament standards around the arena.
function standard(x,z,color){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,3.5,8),bannerGold);pole.position.set(x,1.65,z);pole.castShadow=true;scene.add(pole);const flag=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.35),mat(color,.8));flag.position.set(x+.48,2.55,z);flag.rotation.y=Math.PI/2;flag.castShadow=true;scene.add(flag);const tip=new THREE.Mesh(new THREE.ConeGeometry(.13,.3,6),bannerGold);tip.position.set(x,3.48,z);scene.add(tip);}
standard(-12.2,-7,0xc64b4b);standard(12.2,-7,0x3987d7);standard(-12.2,7,0x31b56b);standard(12.2,7,0xf1c844);
// Four warm torches; limited light count keeps mobile rendering practical.
for(const [x,z] of [[-10.8,-10.8],[10.8,-10.8],[-10.8,10.8],[10.8,10.8]]){box(.22,.7,.22,gateDark,x,.32,z).castShadow=true;const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.2,.14,.18,8),bannerGold);bowl.position.set(x,.73,z);scene.add(bowl);const flame=new THREE.Mesh(new THREE.ConeGeometry(.13,.42,7),flameMat);flame.position.set(x,1.02,z);scene.add(flame);const glow=new THREE.PointLight(0xff9a42,.85,4.5,2);glow.position.set(x,1.25,z);scene.add(glow);}
// Floating grassy island with a layered earth/stone edge.
function roundedSlab(w,d,h,r,material,y){const sh=new THREE.Shape();sh.moveTo(-w/2+r,-d/2);sh.lineTo(w/2-r,-d/2);sh.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);sh.lineTo(w/2,d/2-r);sh.quadraticCurveTo(w/2,d/2,w/2-r,d/2);sh.lineTo(-w/2+r,d/2);sh.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);sh.lineTo(-w/2,-d/2+r);sh.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);const geo=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.075,bevelThickness:.075,curveSegments:12});geo.translate(0,0,-h/2);const mesh=new THREE.Mesh(geo,material);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh}
roundedSlab(18,18,.8,.95,mat(0x493f32),-.72);roundedSlab(17.95,17.95,.22,.9,mat(0x8a7450),-.2);roundedSlab(17.8,17.8,.22,.82,grass,-.03);
const ground=box(17.6,.08,17.6,grass2,0,-.05,0);ground.receiveShadow=true;
// Repeated grass flecks share one instanced draw call.
const grassCount=IS_MOBILE?48:90;
const grassGeometry=new THREE.SphereGeometry(.035,12,8);
const grassMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
const grassInstances=new THREE.InstancedMesh(grassGeometry,grassMaterial,grassCount);
const grassTransform=new THREE.Object3D();
for(let i=0;i<grassCount;i++){
  grassTransform.position.set((Math.random()-.5)*17,.02,(Math.random()-.5)*17);
  grassTransform.scale.set(1,.25,1);
  grassTransform.updateMatrix();
  grassInstances.setMatrixAt(i,grassTransform.matrix);
  grassInstances.setColorAt(i,new THREE.Color(i%2?0x8bb45b:0x3f773b));
}
grassInstances.instanceMatrix.needsUpdate=true;
if(grassInstances.instanceColor)grassInstances.instanceColor.needsUpdate=true;
grassInstances.castShadow=false;
grassInstances.receiveShadow=false;
scene.add(grassInstances);
// Stone arena border
// Border stones are two instanced batches, preserving the original 17-by-4 layout.
const borderStoneCount=17,borderLongGeo=new THREE.BoxGeometry(.9,.28,.38),borderSideGeo=new THREE.BoxGeometry(.38,.28,.9);
const borderLong=new THREE.InstancedMesh(borderLongGeo,stone,borderStoneCount*2),borderSide=new THREE.InstancedMesh(borderSideGeo,stone,borderStoneCount*2),borderDummy=new THREE.Object3D();
let borderIndex=0;
for(let i=-8;i<=8;i++){
 for(const z of [-8,8]){borderDummy.position.set(i,-.03,z);borderDummy.rotation.set(0,0,0);borderDummy.updateMatrix();borderLong.setMatrixAt(borderIndex,borderDummy.matrix);borderIndex++;}
}
borderIndex=0;
for(let i=-8;i<=8;i++){
 for(const x of [-8,8]){borderDummy.position.set(x,-.03,i);borderDummy.rotation.set(0,0,0);borderDummy.updateMatrix();borderSide.setMatrixAt(borderIndex,borderDummy.matrix);borderIndex++;}
}
borderLong.instanceMatrix.needsUpdate=true;borderSide.instanceMatrix.needsUpdate=true;
borderLong.receiveShadow=true;borderSide.receiveShadow=true;scene.add(borderLong);scene.add(borderSide);
// Track cells
const trackMeshes=[];
TRACK.forEach(([gx,gy],i)=>{const p=posCell(gx,gy);const m=mat(SAFE.has(i)?0xf4e6bd:0xf4f0e4,.58);box(.98,.12,.98,mat(0x68745f),p.x,.08,p.z);const tile=roundedTile(.88,.14,.11,m,p.x,.17,p.z);trackMeshes.push(tile);if(STARTS.includes(i)){const c=COLORS[STARTS.indexOf(i)];box(.69,.045,.69,mat(c,.38,.12),p.x,.275,p.z);const marker=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,10,32),gold);marker.rotation.x=-Math.PI/2;marker.position.set(p.x,.31,p.z);scene.add(marker)}if(STAR_COLORS.has(i)){const shape=new THREE.Shape();for(let k=0;k<10;k++){const a=Math.PI/2+k*Math.PI/5,r=k%2===0?.19:.085,x=Math.cos(a)*r,z=Math.sin(a)*r;if(k===0)shape.moveTo(x,z);else shape.lineTo(x,z)}shape.closePath();const star=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat(STAR_COLORS.get(i),.48));star.rotation.x=-Math.PI/2;star.position.set(p.x,.285,p.z);star.castShadow=true;scene.add(star)}});
// Home territories and lanes
const basesGroup=[],kingdomGlow=[];
BASES.forEach((arr,p)=>{const cx=p===0||p===3?-4.5:4.5,cz=p===0||p===1?-4.5:4.5;const glowMat=new THREE.MeshBasicMaterial({color:COLORS[p],transparent:true,opacity:.12,side:THREE.DoubleSide});const glowRing=new THREE.Mesh(new THREE.TorusGeometry(3.34,.028,6,96),glowMat);glowRing.rotation.x=Math.PI/2;glowRing.position.set(cx,.455,cz);scene.add(glowRing);kingdomGlow[p]={mesh:glowRing,material:glowMat};box(5.7,.28,5.7,mat(COLORS[p]),cx,.08,cz);box(4.9,.12,4.9,mat(0xe9dfc8,.88),cx,.28,cz);box(4.72,.035,4.72,mat(0xf7f0df,.78),cx,.355,cz);
 const borderMat=mat(0xe6d3a7,.58,.12);for(let k=-2;k<=2;k++){box(.14,.32,.14,borderMat,cx+k,.48,cz-2.45);box(.14,.32,.14,borderMat,cx+k,.48,cz+2.45);box(.14,.32,.14,borderMat,cx-2.45,.48,cz+k);box(.14,.32,.14,borderMat,cx+2.45,.48,cz+k);}
 const trim=mat([0xd95c50,0x36a96d,0xe5b83f,0x438bd0][p],.42,.08);box(5.48,.07,.12,trim,cx,.255,cz-2.82);box(5.48,.07,.12,trim,cx,.255,cz+2.82);box(.12,.07,5.48,trim,cx-2.82,.255,cz);box(.12,.07,5.48,trim,cx+2.82,.255,cz);

 // A compact colored keep sits on the outside edge, clear of all four token pads.
 const sx=cx<0?-1:1,outerX=cx+sx*2.12,keepStone=mat([0xc9a69a,0x9dbca7,0xd6c18a,0x9eafc8][p],.78),keepShadow=mat(0x55483d,.92),keepGold=mat(0xf3d17a,.34,.48);
 box(.34,1.02,3.35,keepStone,outerX,.78,cz);box(.38,.13,3.48,keepGold,outerX,1.34,cz);
 for(const dz of [-1.72,1.72]){
  const tower=new THREE.Mesh(new THREE.CylinderGeometry(.31,.38,1.48,10),keepStone);tower.position.set(outerX,.91,cz+dz);tower.castShadow=true;tower.receiveShadow=true;scene.add(tower);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(.39,.58,8),trim);cap.position.set(outerX,1.94,cz+dz);cap.castShadow=true;scene.add(cap);
  const roofBand=new THREE.Mesh(new THREE.TorusGeometry(.31,.035,8,20),keepGold);roofBand.rotation.x=Math.PI/2;roofBand.position.set(outerX,1.57,cz+dz);scene.add(roofBand);sphere(.09,keepGold,outerX,2.25,cz+dz);
  const slit=box(.075,.34,.025,keepGold,outerX-sx*.205,.96,cz+dz);slit.rotation.y=sx>0?Math.PI/2:-Math.PI/2;
}
for(let k=-1;k<=1;k++){const merlon=box(.48,.2,.42,trim,outerX,1.62,cz+k*.78);merlon.rotation.y=.12*k;}
const crest=new THREE.Mesh(new THREE.CircleGeometry(.32,6),keepGold);crest.position.set(outerX-sx*.22,1.25,cz);crest.rotation.y=sx>0?Math.PI/2:-Math.PI/2;scene.add(crest);
const gateGlow=new THREE.PointLight(COLORS[p],.65,3.4,2);gateGlow.position.set(outerX-sx*.35,.72,cz);scene.add(gateGlow);
 const door=box(.48,.62,.045,keepShadow,outerX-sx*.19,.58,cz);door.rotation.y=sx>0?Math.PI/2:-Math.PI/2;
 const flagPole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,1.1,8),keepGold);flagPole.position.set(outerX,2.48,cz);scene.add(flagPole);const flag=new THREE.Mesh(new THREE.PlaneGeometry(.62,.48),trim);flag.position.set(outerX-sx*.04,2.58,cz+.31);flag.rotation.y=sx>0?Math.PI/2:-Math.PI/2;flag.castShadow=true;scene.add(flag);

 arr.forEach(([x,y])=>{const v=posCell(x,y);const ring=new THREE.Mesh(new THREE.TorusGeometry(.31,.045,8,24),mat(COLORS[p]));ring.rotation.x=-Math.PI/2;ring.position.set(v.x,.39,v.z);ring.castShadow=true;scene.add(ring);});
});
LANES.forEach((lane,p)=>lane.forEach(([x,y],i)=>{const v=posCell(x,y);box(.98,.13,.98,mat(0x596b50),v.x,.10,v.z);roundedTile(.88,.16,.11,mat(COLORS[p],.5,.08),v.x,.22,v.z);box(.66,.035,.66,mat(i===5?0xffe7a0:0xf5f1e5),v.x,.34,v.z);if(i===0){const ring=new THREE.Mesh(new THREE.TorusGeometry(.37,.035,8,24),gold);ring.rotation.x=-Math.PI/2;ring.position.set(v.x,.36,v.z);scene.add(ring)}}));
// Center finish platform and four colored wedges.
box(2.9,.3,2.9,darkstone,0,.12,0);box(2.65,.18,2.65,gold,0,.34,0);
const centerColors=COLORS.map(c=>mat(c));const wedges=[[-.67,-.67],[.67,-.67],[.67,.67],[-.67,.67]];
wedges.forEach(([x,z],i)=>box(1.28,.12,1.28,centerColors[i],x,.49,z));
const homeText=sphere(.22,mat(0xfff3c8),0,.65,0);homeText.scale.set(1,.18,1);
const bushMat=[mat(0x3d873e,.92),mat(0x68a94b,.9),mat(0x8abf58,.9)];
function buildBushInstances(){
 const count=IS_MOBILE?18:30,geo=new THREE.SphereGeometry(.28,12,8),batch=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,map:surfaceColorMap,normalMap:surfaceNormalMap}),count),dummy=new THREE.Object3D();
 for(let i=0;i<count;i++){const a=i/count*Math.PI*2,r=9.05+(i%3)*.22,x=Math.cos(a)*r,z=Math.sin(a)*r;dummy.position.set(x,-.015,z);dummy.rotation.set(0,a,0);dummy.scale.set(1.35,.72,1);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);batch.setColorAt(i,new THREE.Color([0x3d873e,0x68a94b,0x8abf58][i%3]));}
 batch.instanceMatrix.needsUpdate=true;batch.castShadow=!IS_MOBILE;batch.receiveShadow=!IS_MOBILE;scene.add(batch);
}
buildBushInstances();
// Decorative miniature trees and rocks around the arena.
// Build each tree part as a GPU-instanced batch: same silhouettes, far fewer draw calls.
const trunk=mat(0x704326),leafMats=[mat(0x28743b,.9),mat(0x3b9146,.88),mat(0x65a94b,.9)],leafHighlight=mat(0x8bc85a,.82);
function buildTreeInstances(){
 const count=IS_MOBILE?26:36,dummy=new THREE.Object3D();
 const trunkGeo=new THREE.CylinderGeometry(.105,.19,.92,7);
 const tierGeo=[0,1,2].map(k=>new THREE.ConeGeometry(.66-k*.105,.92-k*.08,7,2));
 const crownGeo=new THREE.IcosahedronGeometry(.23,1);
 const trunkBatch=new THREE.InstancedMesh(trunkGeo,trunk,count);
 const tierBatches=tierGeo.map(g=>new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,map:surfaceColorMap,normalMap:surfaceNormalMap}),count));
 const crownBatch=new THREE.InstancedMesh(crownGeo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82,map:surfaceColorMap}),count);
 for(let i=0;i<count;i++){
  const a=i/42*Math.PI*2,r=9.4+(i%3)*.35,x=Math.cos(a)*r,z=Math.sin(a)*r,scale=.75+(i%4)*.09,base=-.105*scale,tone=Math.abs(Math.floor(x*3+z*5))%3;
  dummy.position.set(x,base+.46*scale,z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(scale);dummy.updateMatrix();trunkBatch.setMatrixAt(i,dummy.matrix);
  for(let k=0;k<3;k++){
   dummy.position.set(x,base+(1.02+k*.39)*scale,z);dummy.rotation.set(0,(k%2)*.22,0);dummy.scale.setScalar(scale);dummy.updateMatrix();tierBatches[k].setMatrixAt(i,dummy.matrix);tierBatches[k].setColorAt(i,new THREE.Color([0x28743b,0x3b9146,0x65a94b][tone]));
  }
  dummy.position.set(x-.17*scale,base+1.82*scale,z+.12*scale);dummy.rotation.set(0,0,0);dummy.scale.set(scale,scale*.72,scale*.9);dummy.updateMatrix();crownBatch.setMatrixAt(i,dummy.matrix);crownBatch.setColorAt(i,new THREE.Color(0x8bc85a));
 }
 for(const batch of [trunkBatch,...tierBatches,crownBatch]){batch.instanceMatrix.needsUpdate=true;batch.castShadow=!IS_MOBILE;batch.receiveShadow=!IS_MOBILE;scene.add(batch);}
}
buildTreeInstances();
function buildRockInstances(){
 const count=IS_MOBILE?12:20,geo=new THREE.IcosahedronGeometry(.18,1),batch=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88,map:surfaceColorMap,normalMap:surfaceNormalMap}),count),dummy=new THREE.Object3D();
 for(let i=0,n=0;n<count;i++){const x=(Math.sin(i*12.9898)*.5)*15,z=(Math.sin(i*78.233)*.5)*15;if(Math.abs(x)>7||Math.abs(z)>7){dummy.position.set(x,.05,z);dummy.rotation.set(i*.73,i*1.17,i*.39);const scale=.72+(i%5)*.12;dummy.scale.set(scale,.7*scale,1.15*scale);dummy.updateMatrix();batch.setMatrixAt(n,dummy.matrix);batch.setColorAt(n,new THREE.Color([0x929b8c,0xb4b6a4,0x68796d][n%3]));n++;}}
 batch.instanceMatrix.needsUpdate=true;batch.castShadow=!IS_MOBILE;batch.receiveShadow=!IS_MOBILE;scene.add(batch);
}
buildRockInstances();
// Full tournament amphitheatre: tiered seating, crowd silhouettes, grandstand pillars and perimeter lighting.
const standStone=mat(0x397c78,.78),standGold=mat(0xf2c45e,.42,.24),seatMats=[mat(0xe85b55,.72),mat(0x28a9a0,.72),mat(0xf0b83f,.72),mat(0x657be8,.72)];
for(let row=0;row<4;row++){const radius=15+row*1.05,level=-.02+row*.34;const terrace=new THREE.Mesh(new THREE.TorusGeometry(radius,.48,6,128),standStone);terrace.scale.y=.72;terrace.position.y=level;terrace.receiveShadow=true;scene.add(terrace);const goldLine=new THREE.Mesh(new THREE.TorusGeometry(radius-.38,.035,5,128),standGold);goldLine.scale.y=.72;goldLine.position.y=level+.31;scene.add(goldLine);}
const seatGeo=new THREE.BoxGeometry(.72,.32,.48),seatInstances=new THREE.InstancedMesh(seatGeo,seatMats[0],4*96),seatDummy=new THREE.Object3D();let seatCount=0;
for(let row=0;row<4;row++){const radius=15+row*1.05,y=.35+row*.34;for(let i=0;i<96;i++){const a=i/96*Math.PI*2;seatDummy.position.set(Math.cos(a)*radius,y,Math.sin(a)*radius);seatDummy.rotation.set(0,-a+Math.PI/2,0);seatDummy.updateMatrix();seatInstances.setMatrixAt(seatCount,seatDummy.matrix);seatInstances.setColorAt(seatCount,new THREE.Color([0x8e493c,0x345c72,0x8c713c,0x48664b][(i+row*7)%4]));seatCount++;}}
seatInstances.count=seatCount;seatInstances.instanceMatrix.needsUpdate=true;seatInstances.castShadow=!IS_MOBILE;scene.add(seatInstances);
const crowdGeo=new THREE.SphereGeometry(.105,6,5),crowdMat=mat(0xd8b88a,.95),crowd=new THREE.InstancedMesh(crowdGeo,crowdMat,4*96),crowdDummy=new THREE.Object3D();
for(let row=0;row<4;row++)for(let i=0;i<96;i++){const a=i/96*Math.PI*2,radius=15+row*1.05;crowdDummy.position.set(Math.cos(a)*radius,.67+row*.34,Math.sin(a)*radius);crowdDummy.scale.set(.8,1.35,.8);crowdDummy.updateMatrix();crowd.setMatrixAt(row*96+i,crowdDummy.matrix);crowd.setColorAt(row*96+i,new THREE.Color([0xd6b28a,0x8caa9a,0xb77f72,0x8799b8][(i*3+row)%4]));}
crowd.instanceMatrix.needsUpdate=true;scene.add(crowd);
// Square stone skirt and gold coping conceal the exposed board slab edge.
const skirtStone=mat(0x315d66,.82),skirtTrim=mat(0xf2c45e,.42,.3);
for(const z of [-9.02,9.02]){box(18.35,1.18,.34,skirtStone,0,-.72,z);box(18.55,.12,.48,skirtTrim,0,-.13,z);box(18.35,.1,.38,standStone,0,-1.29,z);}
for(const x of [-9.02,9.02]){box(.34,1.18,18.35,skirtStone,x,-.72,0);box(.48,.12,18.55,skirtTrim,x,-.13,0);box(.38,.1,18.35,standStone,x,-1.29,0);}
for(const [x,z] of [[-9.05,-9.05],[9.05,-9.05],[-9.05,9.05],[9.05,9.05]]){const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.38,.48,1.65,8),standStone);pillar.position.set(x,-.25,z);pillar.castShadow=!IS_MOBILE;scene.add(pillar);const cap=new THREE.Mesh(new THREE.CylinderGeometry(.53,.53,.16,8),standGold);cap.position.set(x,.61,z);scene.add(cap);}
// Open grand colonnade: tall columns frame the stands without blocking the board.
const grandColumnMat=mat(0x5a9c99,.76),grandCapitalMat=mat(0xf5cc72,.38,.28);
const grandColumns=new THREE.InstancedMesh(new THREE.CylinderGeometry(.24,.34,2.75,10),grandColumnMat,20),grandCaps=new THREE.InstancedMesh(new THREE.CylinderGeometry(.43,.36,.24,10),grandCapitalMat,20),grandBases=new THREE.InstancedMesh(new THREE.CylinderGeometry(.48,.48,.2,10),standStone,20),grandDummy=new THREE.Object3D();
for(let i=0;i<20;i++){
 const a=i/20*Math.PI*2,x=Math.cos(a)*30.5,z=Math.sin(a)*30.5;
 grandDummy.position.set(x,1.05,z);grandDummy.rotation.y=-a;grandDummy.updateMatrix();grandColumns.setMatrixAt(i,grandDummy.matrix);
 grandDummy.position.y=2.84;grandDummy.updateMatrix();grandCaps.setMatrixAt(i,grandDummy.matrix);
 grandDummy.position.y=-.72;grandDummy.updateMatrix();grandBases.setMatrixAt(i,grandDummy.matrix);
}
grandColumns.instanceMatrix.needsUpdate=true;grandCaps.instanceMatrix.needsUpdate=true;grandBases.instanceMatrix.needsUpdate=true;
grandColumns.castShadow=!IS_MOBILE;grandColumns.receiveShadow=true;scene.add(grandColumns);scene.add(grandCaps);scene.add(grandBases);
// Five broad stepped seating terraces with visible stone risers and gold nosing.
for(let row=0;row<5;row++){
 const inner=13.35+row*1.18,outer=inner+1.12,y=.04+row*.43;
 const tierGeo=new THREE.RingGeometry(inner,outer,64),tierMat=mat([0x35a6a0,0xe6a94e,0x6d79d8,0xe56b61,0x49a96d][row],.72,.08);
 const tier=new THREE.Mesh(tierGeo,tierMat);tier.rotation.x=-Math.PI/2;tier.position.y=y;tier.receiveShadow=true;scene.add(tier);
 const riserGeo=new THREE.CylinderGeometry(outer,outer,.43,128,1,true);
 const riser=new THREE.Mesh(riserGeo,mat([0x24736f,0xb87936,0x4855a4,0xa84845,0x287c4d][row],.84));riser.position.y=y-.215;riser.receiveShadow=true;scene.add(riser);
 const nosing=new THREE.Mesh(new THREE.TorusGeometry(outer-.035,.055,6,128),standGold);
 nosing.rotation.x=Math.PI/2;nosing.position.y=y+.035;scene.add(nosing);
}
// Recessed dark aisle channels divide the seating into clear spectator sections.
for(let i=0;i<8;i++){
 const a=i*Math.PI/4,aisle=new THREE.Mesh(new THREE.BoxGeometry(.82,.12,6.2),mat(0x293e53,.88));
 aisle.position.set(Math.cos(a)*16.4,.78,Math.sin(a)*16.4);aisle.rotation.y=-a;scene.add(aisle);
}
// Lower, broken perimeter wall keeps the amphitheatre open and the seating visible from the camera.
const shellRadius=34.5,shellSegments=12,shellStep=Math.PI*2/shellSegments;
for(let i=0;i<shellSegments;i++){
 const wallGeo=new THREE.CylinderGeometry(shellRadius,shellRadius,2.25,12,1,true,i*shellStep+.12,shellStep-.24);
 const wall=new THREE.Mesh(wallGeo,new THREE.MeshStandardMaterial({color:0x59645c,roughness:.9,side:THREE.DoubleSide}));
 wall.position.y=-.05;wall.receiveShadow=true;wall.castShadow=!IS_MOBILE;scene.add(wall);
}
for(const [y,tube,color] of [[-1.18,.16,0x716b5d],[1.12,.17,0xb18a50],[1.34,.055,0xe0bd70]]){
 const rim=new THREE.Mesh(new THREE.TorusGeometry(shellRadius,tube,8,160),mat(color,.48,.26));
 rim.rotation.x=Math.PI/2;rim.position.y=y;scene.add(rim);
}
// Radial stone paving and fine brass inlay create a finished entrance plaza.
for(const [radius,tube,color] of [[19.1,.10,0x77796d],[19.38,.035,0xc3a064],[35.1,.11,0x4b554d],[36.1,.07,0x8e7957]]){
 const inlay=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,6,160),mat(color,.72,.18));
 inlay.rotation.x=Math.PI/2;inlay.position.y=-1.285;scene.add(inlay);
}
const pavingGeo=new THREE.BoxGeometry(.16,.045,3.15),paving=new THREE.InstancedMesh(pavingGeo,arenaWallMat,64),pavingDummy=new THREE.Object3D();
for(let i=0;i<64;i++){
 const a=i/64*Math.PI*2;pavingDummy.position.set(Math.cos(a)*29.5,-1.29,Math.sin(a)*29.5);
 pavingDummy.rotation.y=-a;pavingDummy.updateMatrix();paving.setMatrixAt(i,pavingDummy.matrix);
}
paving.instanceMatrix.needsUpdate=true;paving.receiveShadow=true;scene.add(paving);
// Eight monumental entrance pylons with gold crowns and warm emissive lanterns.
const pylonGeo=new THREE.CylinderGeometry(.34,.48,3.15,8),pylons=new THREE.InstancedMesh(pylonGeo,standStone,8),pylonCaps=new THREE.InstancedMesh(new THREE.CylinderGeometry(.58,.52,.24,8),standGold,8),pylonDummy=new THREE.Object3D();
for(let i=0;i<8;i++){
 const a=(i+.5)*shellStep,x=Math.cos(a)*33.7,z=Math.sin(a)*33.7;
 pylonDummy.position.set(x,.25,z);pylonDummy.updateMatrix();pylons.setMatrixAt(i,pylonDummy.matrix);
 pylonDummy.position.y=1.95;pylonDummy.updateMatrix();pylonCaps.setMatrixAt(i,pylonDummy.matrix);
 const lantern=new THREE.Mesh(new THREE.OctahedronGeometry(.22,0),flameMat);lantern.position.set(x,2.25,z);scene.add(lantern);
}
pylons.instanceMatrix.needsUpdate=true;pylonCaps.instanceMatrix.needsUpdate=true;pylons.castShadow=!IS_MOBILE;scene.add(pylons);scene.add(pylonCaps);
const outerFloor=new THREE.Mesh(new THREE.PlaneGeometry(76,76),mat(0x303d37,.98));outerFloor.rotation.x=-Math.PI/2;outerFloor.position.y=-1.34;outerFloor.receiveShadow=true;scene.add(outerFloor);
// Consolidate the completed static arena before creating dynamic dice and warriors.
batchStaticScene();
// Tiny fence posts around the colored gardens.
const tokenMeshes=[];let players=[],count=2,turn=0,dice=null,lastRoll=0,selected=null,rolling=false,gameOver=false,gameMode='cpu',difficulty='normal',cpuTimer=null,matchGeneration=0;
const dieTextureCanvas=document.createElement('canvas');
dieTextureCanvas.width=dieTextureCanvas.height=512;
const dieCtx=dieTextureCanvas.getContext('2d');
const dieBase=dieCtx.createLinearGradient(0,0,512,512);
dieBase.addColorStop(0,'#fffdf4');dieBase.addColorStop(.48,'#f2e7ce');dieBase.addColorStop(1,'#d8c49b');
dieCtx.fillStyle=dieBase;dieCtx.fillRect(0,0,512,512);
// Fine pearl-resin grain for a more premium, clearly visible ivory die.
for(let i=0;i<14500;i++){
 const x=(i*137)%512,y=(i*263)%512,alpha=(i%5+1)*.006;
 dieCtx.fillStyle=i%2?`rgba(105,86,58,${alpha})`:`rgba(255,255,255,${alpha*1.7})`;
 dieCtx.fillRect(x,y,1,1);
}
const dieTexture=new THREE.CanvasTexture(dieTextureCanvas);
dieTexture.colorSpace=THREE.SRGBColorSpace;
dieTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const dieMaterial=new THREE.MeshPhysicalMaterial({color:0xffffff,map:dieTexture,roughness:.22,metalness:.035,clearcoat:.82,clearcoatRoughness:.12});
const dieEdgeMaterial=new THREE.MeshPhysicalMaterial({color:0xb8893f,roughness:.2,metalness:.62,clearcoat:.85,clearcoatRoughness:.12});
const dieTargetColor=new THREE.Color(0xffffff),dieTargetEdgeColor=new THREE.Color(0xb8893f);
const dieCoatUniforms={uCoatColor:{value:new THREE.Color(COLORS[0])},uCoatProgress:{value:1},uCoatDirection:{value:1}};
let dieCoatOwner=-1,dieCoatElapsed=0;
dieMaterial.transparent=false;dieMaterial.opacity=1;dieMaterial.depthWrite=true;
dieEdgeMaterial.transparent=false;dieEdgeMaterial.opacity=1;dieEdgeMaterial.depthWrite=true;dieEdgeMaterial.metalness=.18;
dieMaterial.onBeforeCompile=shader=>{
 shader.uniforms.uCoatColor=dieCoatUniforms.uCoatColor;shader.uniforms.uCoatProgress=dieCoatUniforms.uCoatProgress;shader.uniforms.uCoatDirection=dieCoatUniforms.uCoatDirection;
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vDieCoatPosition;`);
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vDieCoatPosition = position;`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vDieCoatPosition;
uniform vec3 uCoatColor;
uniform float uCoatProgress;
uniform float uCoatDirection;`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float coatField=dot(normalize(vDieCoatPosition+vec3(0.0001)),normalize(vec3(0.82,0.66,0.91)*uCoatDirection));
 float coatNoise=sin(vDieCoatPosition.x*34.0+sin(vDieCoatPosition.z*27.0))*0.018+sin(vDieCoatPosition.y*31.0)*0.012;
 float coatFront=(uCoatProgress/50.0)-1.0;\n float coatMask=1.0-smoothstep(coatFront-0.045,coatFront+0.045,coatField+coatNoise);
 diffuseColor.rgb=mix(diffuseColor.rgb,uCoatColor,coatMask);`);
};
dieMaterial.customProgramCacheKey=()=>'die-color-spread-solid-v3';
const dieGroup=new THREE.Group(),diePips=new THREE.Group(),dieColorMotes=[];
const pipGeo=new THREE.CircleGeometry(.064,IS_MOBILE?20:40);
const pipMat=new THREE.MeshPhysicalMaterial({color:0x17231f,roughness:.34,metalness:.08,clearcoat:.65,clearcoatRoughness:.18,side:THREE.DoubleSide});
const pipRimGeo=new THREE.RingGeometry(.064,.075,IS_MOBILE?20:40);
const pipRimMat=new THREE.MeshStandardMaterial({color:0xc39a4e,roughness:.3,metalness:.48,side:THREE.DoubleSide});
const dieShape=new THREE.Shape();
dieShape.moveTo(-.28,-.18);dieShape.lineTo(-.28,.18);dieShape.quadraticCurveTo(-.28,.28,-.18,.28);dieShape.lineTo(.18,.28);dieShape.quadraticCurveTo(.28,.28,.28,.18);dieShape.lineTo(.28,-.18);dieShape.quadraticCurveTo(.28,-.28,.18,-.28);dieShape.lineTo(-.18,-.28);dieShape.quadraticCurveTo(-.28,-.28,-.28,-.18);
const dieGeometry=new THREE.ExtrudeGeometry(dieShape,{depth:.56,steps:1,bevelEnabled:true,bevelSegments:8,bevelThickness:.075,bevelSize:.065,curveSegments:20});
dieGeometry.translate(0,0,-.28);dieGeometry.computeVertexNormals();
const dieCube=new THREE.Mesh(dieGeometry,[dieMaterial,dieEdgeMaterial]);
dieCube.castShadow=true;dieCube.receiveShadow=true;dieGroup.add(dieCube);dieGroup.add(diePips);
const moteGeo=new THREE.SphereGeometry(.018,6,5);
for(let i=0;i<18;i++){const mote=new THREE.Mesh(moteGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));mote.userData={phase:i/18,seed:i*2.399};dieGroup.add(mote);dieColorMotes.push(mote);}
scene.add(dieGroup);dieGroup.visible=false;
const dieFaceNormals={1:new THREE.Vector3(0,1,0),6:new THREE.Vector3(0,-1,0),2:new THREE.Vector3(0,0,1),5:new THREE.Vector3(0,0,-1),3:new THREE.Vector3(1,0,0),4:new THREE.Vector3(-1,0,0)};
const dieDotPatterns={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[-1,1],[1,-1],[1,1]],5:[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]};
function buildDiePips(){
 const faces=[
  {value:1,n:[0,1,0],u:[1,0,0],v:[0,0,1],surface:.355},
  {value:6,n:[0,-1,0],u:[1,0,0],v:[0,0,-1],surface:.355},
  {value:2,n:[0,0,1],u:[1,0,0],v:[0,1,0],surface:.355},
  {value:5,n:[0,0,-1],u:[-1,0,0],v:[0,1,0],surface:.355},
  {value:3,n:[1,0,0],u:[0,0,-1],v:[0,1,0],surface:.355},
  {value:4,n:[-1,0,0],u:[0,0,1],v:[0,1,0],surface:.355}
 ];
 const forward=new THREE.Vector3(0,0,1);
 for(const face of faces){
  const n=new THREE.Vector3(...face.n),u=new THREE.Vector3(...face.u),v=new THREE.Vector3(...face.v);
  const q=new THREE.Quaternion().setFromUnitVectors(forward,n);
  for(const [a,b] of dieDotPatterns[face.value]){
   const p=new THREE.Group();p.quaternion.copy(q);
   p.position.copy(n).multiplyScalar(face.surface+.001).addScaledVector(u,a*.16).addScaledVector(v,b*.16);
   const rim=new THREE.Mesh(pipRimGeo,pipRimMat);rim.position.z=-.001; p.add(rim);
   const dot=new THREE.Mesh(pipGeo,pipMat);dot.position.z=.0005;p.add(dot);
   diePips.add(p);
  }
 }
}
function setDieFace(value){diePips.visible=true;dieGroup.userData.topValue=value;}
buildDiePips();
function settleDieOnNearestFace(){
 // Read the face that is actually uppermost; do not alter the die orientation.
 const up=new THREE.Vector3(0,1,0);
 const scores=[];
 for(const [value,localNormal] of Object.entries(dieFaceNormals)){
  const worldNormal=localNormal.clone().applyQuaternion(dieGroup.quaternion).normalize();
  scores.push({value:Number(value),dot:worldNormal.dot(up)});
 }
 scores.sort((a,b)=>b.dot-a.dot);
 dieGroup.userData.faceDebug=scores;
 return Promise.resolve(scores[0].value);
}
const dieDebugPanel=document.querySelector('#dieDebugPanel'),dieDebugToggle=document.querySelector('#dieDebugToggle');let dieDebugEnabled=!IS_MOBILE,dieDebugLastUpdate=0,dieDebugRoll=0;if(IS_MOBILE){dieDebugPanel.classList.add('hidden');dieDebugToggle.style.display='none';}
dieDebugToggle.onclick=()=>{dieDebugEnabled=!dieDebugEnabled;dieDebugPanel.classList.toggle('hidden',!dieDebugEnabled);dieDebugToggle.textContent='DIE DEBUG: '+(dieDebugEnabled?'ON':'OFF');};
function dieFaceScores(){const up=new THREE.Vector3(0,1,0);return Object.entries(dieFaceNormals).map(([value,n])=>({value:Number(value),dot:n.clone().applyQuaternion(dieGroup.quaternion).normalize().dot(up)})).sort((a,b)=>b.dot-a.dot);}
function showDieDebug(data,force=false){if(!dieDebugEnabled)return;const now=performance.now();if(!force&&now-dieDebugLastUpdate<120)return;dieDebugLastUpdate=now;dieDebugPanel.textContent=data;}

let dieDragging=false,diePointerId=null,dieTouchStartX=0,dieTouchStartY=0,dieHome=new THREE.Vector3(0,1.58,0),dieMoveTarget=new THREE.Vector3(),dieMoveActive=false,dieThrowing=false,dieInitialized=false,dieSwipeLastX=0,dieSwipeLastY=0;

// A small golden pressure vent beneath the floating die: a dark aperture,
 // warm metallic rim, a soft upward energy plume and rising sparks.
const dieVent=new THREE.Group();scene.add(dieVent);dieVent.position.set(0,.24,0);
const ventMouth=new THREE.Mesh(new THREE.CircleGeometry(.19,40),new THREE.MeshBasicMaterial({color:0x21150a,transparent:true,opacity:.92}));
ventMouth.rotation.x=-Math.PI/2;ventMouth.position.y=.008;dieVent.add(ventMouth);
const ventRim=new THREE.Mesh(new THREE.TorusGeometry(.205,.025,10,48),new THREE.MeshStandardMaterial({color:0xe5a52e,metalness:.78,roughness:.24,emissive:0x8b4c08,emissiveIntensity:.8}));
ventRim.rotation.x=Math.PI/2;ventRim.position.y=.025;dieVent.add(ventRim);
const ventInner=new THREE.Mesh(new THREE.TorusGeometry(.135,.009,8,40),new THREE.MeshBasicMaterial({color:0xffd36b,transparent:true,opacity:.85}));
ventInner.rotation.x=Math.PI/2;ventInner.position.y=.032;dieVent.add(ventInner);
const plumeGeo=new THREE.CylinderGeometry(.11,.24,1.18,40,18,true);
const plumeNoiseUniforms={uTime:{value:0}};
const plumeMat=new THREE.MeshBasicMaterial({color:0xffc45a,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
plumeMat.onBeforeCompile=shader=>{
 shader.uniforms.uTime=plumeNoiseUniforms.uTime;
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
 varying vec2 vFlowUv;
 `).replace('#include <begin_vertex>',`#include <begin_vertex>
 vFlowUv=uv;
 `);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 uniform float uTime;
 varying vec2 vFlowUv;
 float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float noise21(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash21(i),hash21(i+vec2(1.0,0.0)),f.x),mix(hash21(i+vec2(0.0,1.0)),hash21(i+vec2(1.0,1.0)),f.x),f.y);}
 float fbm21(vec2 p){float v=0.0,a=.5;for(int i=0;i<5;i++){v+=noise21(p)*a;p=p*2.03+vec2(13.7,7.1);a*=.5;}return v;}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 vec2 uvFlow=vFlowUv;
 float n1=fbm21(vec2(uvFlow.x*5.0+sin(uvFlow.y*9.0-uTime*2.1)*.3,uvFlow.y*5.5-uTime*1.9));
 float n2=fbm21(vec2(uvFlow.x*10.0-uvFlow.y*2.0+uTime*.35,uvFlow.y*11.0-uTime*2.8));
 float turbulent=mix(n1,n2,.38);
 float filaments=smoothstep(.27,.72,turbulent);
 float verticalFade=smoothstep(0.0,.08,uvFlow.y)*(1.0-smoothstep(.82,1.0,uvFlow.y));
 float edgeFade=smoothstep(0.0,.12,uvFlow.x)*(1.0-smoothstep(.88,1.0,uvFlow.x));
 float turbulentAlpha=mix(.22,.95,filaments);
 diffuseColor.rgb*=1.15+turbulent*1.25;
 diffuseColor.a*=verticalFade*edgeFade*turbulentAlpha;
 `);
};
plumeMat.customProgramCacheKey=()=>'golden-vent-fbm-v2';
const ventPlume=new THREE.Mesh(plumeGeo,plumeMat);ventPlume.position.y=.66;dieVent.add(ventPlume);
const airRings=[];
for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.16+i*.045,.009-i*.0015,7,40),new THREE.MeshBasicMaterial({color:i===1?0xffd77a:0xf4a72c,transparent:true,opacity:.62-i*.12}));ring.rotation.x=Math.PI/2;ring.position.y=.12+i*.27;dieVent.add(ring);airRings.push(ring);}
const ventSparkles=[];
const sparkleGeo=new THREE.SphereGeometry(.018,8,6);
const sparkleMat=new THREE.MeshBasicMaterial({color:0xffd36a,transparent:true,opacity:.9});
for(let i=0;i<(IS_MOBILE?8:14);i++){const p=new THREE.Mesh(sparkleGeo,sparkleMat);p.userData.phase=i/(IS_MOBILE?8:14);dieVent.add(p);ventSparkles.push(p);}
dieVent.visible=false;
const boardPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);function placeTurnDie(){dieGroup.visible=!!players.length&&!gameOver;if(!dieGroup.visible)return;dieHome.set(0,1.58,0);if(!dieInitialized){dieGroup.position.copy(dieHome);dieInitialized=true;}dieGroup.scale.setScalar(IS_MOBILE?1.12:1.45);dieCube.material=[dieMaterial,dieEdgeMaterial];setDieFace(dice||lastRoll||5);}
const tokenMaterial=COLORS.map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.32,metalness:.03,clearcoat:.32}));
const skinMat=new THREE.MeshPhysicalMaterial({color:0xb97850,roughness:.52,metalness:0,clearcoat:.24,clearcoatRoughness:.38,sheen:.18,sheenColor:0x9b5942,sheenRoughness:.72});
const skinLight=new THREE.MeshPhysicalMaterial({color:0xd18a61,roughness:.56,clearcoat:.18,clearcoatRoughness:.42,sheen:.12,sheenColor:0xb66f50,sheenRoughness:.76});
const skinShadow=new THREE.MeshStandardMaterial({color:0x75432f,roughness:.88});
const hairMat=new THREE.MeshPhysicalMaterial({color:0x171b22,roughness:.48,metalness:.015,clearcoat:.34,clearcoatRoughness:.32,sheen:.18,sheenColor:0x454b56,sheenRoughness:.62});
const hairLight=new THREE.MeshPhysicalMaterial({color:0x343b46,roughness:.42,clearcoat:.3,clearcoatRoughness:.32,sheen:.14,sheenColor:0x626b78});
const hairShadow=new THREE.MeshStandardMaterial({color:0x101319,roughness:.86});
const beardMat=new THREE.MeshPhysicalMaterial({color:0x252a32,roughness:.58,clearcoat:.18,clearcoatRoughness:.4,sheen:.14,sheenColor:0x454b55});
const clothMat=new THREE.MeshStandardMaterial({color:0x493025,roughness:.94});
const wrapMat=new THREE.MeshStandardMaterial({color:0xe7d1a2,roughness:.95});
const toothMat=new THREE.MeshStandardMaterial({color:0xfff0d5,roughness:.38});
const steel=new THREE.MeshPhysicalMaterial({color:0xc4d0d5,metalness:.88,roughness:.19,clearcoat:.35});
const steelDark=new THREE.MeshStandardMaterial({color:0x52616b,metalness:.75,roughness:.3});
const leather=new THREE.MeshStandardMaterial({color:0x38251c,roughness:.9});
const eyeWhite=new THREE.MeshStandardMaterial({color:0xffe8cf,roughness:.5});
const eyeDark=new THREE.MeshStandardMaterial({color:0x211813,roughness:.42});
const irisMat=new THREE.MeshStandardMaterial({color:0x287c9c,roughness:.3,metalness:.04});
function makeToken(color,index){
 const g=new THREE.Group(),arms=[],legs=[];
 const mesh=(geo,material,parent,x=0,y=0,z=0)=>{if(material&&material.isMaterial&&!material.map){material.map=surfaceColorMap;material.normalMap=surfaceNormalMap;material.normalScale.set(.11,.11);material.needsUpdate=true;}const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=!IS_MOBILE;m.receiveShadow=!IS_MOBILE;parent.add(m);return m};
 const ellipsoid=(parent,material,x,y,z,sx,sy,sz)=>{const m=mesh(new THREE.SphereGeometry(1,IS_MOBILE?24:48,IS_MOBILE?16:32),material,parent,x,y,z);m.scale.set(sx,sy,sz);return m};
 const link=(parent,a,b,r1,r2,material,radial=40)=>{
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),axis=B.clone().sub(A),length=axis.length();
  // A continuous sculpt-like tapered limb: rounded profile, dense radial sampling and no cylinder end caps.
  const profile=[];
  const steps=IS_MOBILE?14:22;
  for(let i=0;i<=steps;i++){
   const t=i/steps,blend=t*t*(3-2*t),radius=THREE.MathUtils.lerp(r1,r2,blend);
   const end=Math.min(1,t*5,(1-t)*5);
   const eased=.78+.22*Math.sin(Math.PI*.5*Math.max(0,end));
   profile.push(new THREE.Vector2(Math.max(.001,radius*eased),THREE.MathUtils.lerp(-length*.5,length*.5,t)));
  }
  profile.unshift(new THREE.Vector2(.001,-length*.5-.008));
  profile.push(new THREE.Vector2(.001,length*.5+.008));
  const geo=new THREE.LatheGeometry(profile,IS_MOBILE?20:radial);geo.computeVertexNormals();
  const m=mesh(geo,material,parent);
  m.position.copy(A).add(B).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
  return m;
 };
 // Sculpted torso: elliptical cross-sections create a natural front/back profile instead of a lathed tube.
 const torsoProfile=[
  new THREE.Vector3(.075,0,.072),new THREE.Vector3(.105,.055,.086),
  new THREE.Vector3(.119,.17,.096),new THREE.Vector3(.132,.32,.105),
  new THREE.Vector3(.145,.49,.108),new THREE.Vector3(.158,.64,.099),
  new THREE.Vector3(.151,.75,.086),new THREE.Vector3(.118,.825,.074),
  new THREE.Vector3(.058,.86,.055)
 ];
 const torsoCurve=new THREE.CatmullRomCurve3(torsoProfile,false,'centripetal');
 const torsoGeo=new THREE.BufferGeometry(),torsoVerts=[],torsoIndices=[];
 const torsoRings=IS_MOBILE?28:48,torsoSides=IS_MOBILE?32:64;
 for(let iy=0;iy<=torsoRings;iy++){
  const p=torsoCurve.getPoint(iy/torsoRings),rx=p.x,yy=p.y,rz=p.z;
  for(let ix=0;ix<=torsoSides;ix++){
   const angle=ix/torsoSides*Math.PI*2,c=Math.cos(angle),sn=Math.sin(angle);
   const front=Math.max(0,sn),back=Math.max(0,-sn);
   const softChest=.006*Math.exp(-Math.pow((yy-.59)/.2,2))*front;
   const softBelly=.004*Math.exp(-Math.pow((yy-.27)/.2,2))*front;
   torsoVerts.push(rx*c,yy,rz*sn+softChest+softBelly-back*.002);
   if(iy<torsoRings&&ix<torsoSides){const n=iy*(torsoSides+1)+ix;torsoIndices.push(n,n+torsoSides+1,n+1,n+1,n+torsoSides+1,n+torsoSides+2);}
  }
 }
 torsoGeo.setAttribute('position',new THREE.Float32BufferAttribute(torsoVerts,3));
 torsoGeo.setIndex(torsoIndices);torsoGeo.computeVertexNormals();
 const torso=mesh(torsoGeo,skinMat,g,0,.32,0);
 // Give the torso a believable adult-human shoulder-to-waist silhouette, not a narrow toy body.
 torso.scale.set(1.25,1.04,1.16);
 // Rounded deltoids blend the chest into the upper arms; subtle pectorals and abdominal planes add anatomy without bodybuilder exaggeration.
 for(const side of [-1,1]){
  const shoulder=ellipsoid(g,skinMat,side*.165,.905,0,.073,.083,.073);shoulder.rotation.z=-side*.16;
  const pec=ellipsoid(g,skinLight,side*.076,.825,.096,.079,.108,.029);pec.rotation.z=-side*.09;
  const upperAb=ellipsoid(g,skinLight,side*.043,.625,.105,.041,.072,.012);upperAb.rotation.z=-side*.08;
  const lowerAb=ellipsoid(g,skinMat,side*.038,.525,.104,.038,.061,.012);
 }
 ellipsoid(g,skinMat,0,.395,.012,.13,.07,.102);
 // Compact head proportions with a clean, modern stylized silhouette.
 // Head is scaled to approximately one quarter of the warrior's total height, with its neck connection preserved.
 const headRoot=new THREE.Group();headRoot.position.y=.02;headRoot.scale.set(1.12,.94,1.12);g.add(headRoot);
 // Neck and sculpted head with a defined jaw.
 link(headRoot,[0,1.08,0],[0,1.23,0],.052,.05,skinMat);
 const faceGeo=new THREE.SphereGeometry(1,IS_MOBILE?32:64,IS_MOBILE?20:40);
 const facePos=faceGeo.attributes.position;
 for(let v=0;v<facePos.count;v++){
  const x=facePos.getX(v),y=facePos.getY(v),z=facePos.getZ(v);
  const jaw=THREE.MathUtils.smoothstep(y,-.78,-.02);
  const cheek=Math.exp(-Math.pow((y+.2)/.32,2))*.035;
  const width=.79+.21*jaw+cheek;
  const forehead=1+.025*THREE.MathUtils.smoothstep(y,.12,.85);
  const front=Math.max(0,z);
  const noseBridge=.027*Math.exp(-Math.pow(x/.027,2))*Math.exp(-Math.pow((y-.02)/.34,2))*front;
  const noseTip=.043*Math.exp(-Math.pow(x/.039,2))*Math.exp(-Math.pow((y+.13)/.085,2))*front;
  const cheekVolume=.012*Math.exp(-Math.pow((Math.abs(x)-.58)/.24,2))*Math.exp(-Math.pow((y+.22)/.2,2))*front;
  const chin=.008*Math.exp(-Math.pow(y+.68,2)/.06)*front;
  facePos.setXYZ(v,x*.151*width,y*.19,z*.132*forehead+noseBridge+noseTip+cheekVolume+chin);
 }
 faceGeo.computeVertexNormals();
 mesh(faceGeo,skinMat,headRoot,0,1.34,0);
 for(const side of [-1,1]){
  ellipsoid(headRoot,skinMat,side*.105,1.31,.025,.052,.065,.064);
  // Modern expressive eyes: inset sockets, shaped eyeballs, iris discs and clean upper eyelids.
  ellipsoid(headRoot,skinShadow,side*.066,1.365,.112,.048,.039,.022);
  const eye=ellipsoid(headRoot,eyeWhite,side*.066,1.36,.132,.037,.029,.018);
  eye.rotation.z=side*.08;
  const iris=ellipsoid(headRoot,irisMat,side*.066,1.357,.148,.018,.021,.008);
  const pupil=ellipsoid(headRoot,eyeDark,side*.066,1.357,.155,.009,.013,.004);
  ellipsoid(headRoot,toothMat,side*.058,1.368,.16,.005,.006,.003);
  // A tapered brow follows the eye instead of a capsule-shaped eyebrow.
  const browCurve=new THREE.QuadraticBezierCurve3(
   new THREE.Vector3(side*.112,1.414,.115),
   new THREE.Vector3(side*.07,1.438,.139),
   new THREE.Vector3(side*.025,1.414,.139)
  );
  mesh(new THREE.TubeGeometry(browCurve,20,.011,10,false),hairShadow,headRoot);
 }
 // Subtle upper lids and cheekbone transitions create a cleaner, contemporary face.
 for(const side of [-1,1]){
  const lidCurve=new THREE.QuadraticBezierCurve3(
   new THREE.Vector3(side*.105,1.365,.135),
   new THREE.Vector3(side*.066,1.394,.151),
   new THREE.Vector3(side*.027,1.365,.135)
  );
  mesh(new THREE.TubeGeometry(lidCurve,20,.0065,8,false),skinMat,headRoot);
  const cheekCurve=new THREE.QuadraticBezierCurve3(
   new THREE.Vector3(side*.035,1.285,.118),
   new THREE.Vector3(side*.085,1.265,.132),
   new THREE.Vector3(side*.132,1.292,.083)
  );
  mesh(new THREE.TubeGeometry(cheekCurve,16,.0045,6,false),skinLight,headRoot);
 }
 // Layered brow ridge and lower eyelid shading give the eyes a more expressive, finished character-art look.
 for(const side of [-1,1]){
  const lowerLid=new THREE.QuadraticBezierCurve3(
   new THREE.Vector3(side*.105,1.35,.132),
   new THREE.Vector3(side*.066,1.326,.148),
   new THREE.Vector3(side*.027,1.35,.132)
  );
  mesh(new THREE.TubeGeometry(lowerLid,18,.0055,8,false),skinShadow,headRoot);
  const browRidge=ellipsoid(headRoot,skinMat,side*.067,1.405,.103,.052,.019,.018);
  browRidge.rotation.z=-side*.12;
 }
 // Subtle cheek and temple markings add sculpted detail without cluttering the face.
 for(const side of [-1,1]){
  const temple=new THREE.QuadraticBezierCurve3(
   new THREE.Vector3(side*.132,1.365,.067),
   new THREE.Vector3(side*.145,1.33,.085),
   new THREE.Vector3(side*.126,1.30,.105)
  );
  mesh(new THREE.TubeGeometry(temple,14,.0035,6,false),skinShadow,headRoot);
 }
 // Big rounded nose and cheek pads make the face readable at mobile board scale.
 // Small integrated nose tip and nostril shadows finish the sculpted bridge.
 ellipsoid(headRoot,skinLight,0,1.321,.171,.027,.025,.024);
 // Distinctive small vermilion forehead tilak, matching the warrior concept.
 const tilakMat=new THREE.MeshStandardMaterial({color:0xb92725,roughness:.58});
 const tilak=ellipsoid(headRoot,tilakMat,0,1.475,.119,.012,.037,.006);
 tilak.rotation.z=-.08;
 ellipsoid(headRoot,skinShadow,-.017,1.302,.181,.007,.005,.004);
 ellipsoid(headRoot,skinShadow,.017,1.302,.181,.007,.005,.004);
 for(const side of [-1,1]){
  const cheekPad=ellipsoid(headRoot,skinLight,side*.105,1.286,.076,.038,.036,.024);
  cheekPad.rotation.z=side*.18;
 }
 // Defined mouth with a restrained confident expression; avoid the primitive oversized grin.
 const mouthCurve=new THREE.QuadraticBezierCurve3(
  new THREE.Vector3(-.061,1.244,.151),
  new THREE.Vector3(0,1.226,.164),
  new THREE.Vector3(.061,1.244,.151)
 );
 mesh(new THREE.TubeGeometry(mouthCurve,24,.007,8,false),skinShadow,headRoot);
 ellipsoid(headRoot,skinLight,0,1.216,.137,.052,.012,.014);
 // Soft lower-lip highlight.
 const lipCurve=new THREE.QuadraticBezierCurve3(
  new THREE.Vector3(-.035,1.214,.148),
  new THREE.Vector3(0,1.205,.154),
  new THREE.Vector3(.035,1.214,.148)
 );
 mesh(new THREE.TubeGeometry(lipCurve,16,.004,6,false),skinLight,headRoot);
 // Broad cartoon ears with warm inner-ear shadows.
 for(const side of [-1,1]){
  ellipsoid(headRoot,skinLight,side*.151,1.335,0,.045,.064,.039);
  ellipsoid(headRoot,skinShadow,side*.166,1.338,.019,.014,.032,.012);
 }
 // Sculpted hair cap and swept crest. Use continuous curved volumes rather than stacked cones.
 const capGeo=new THREE.SphereGeometry(1,IS_MOBILE?28:48,IS_MOBILE?18:30);
 const capPos=capGeo.attributes.position;
 for(let v=0;v<capPos.count;v++){
  const x=capPos.getX(v),y=capPos.getY(v),z=capPos.getZ(v);
  const front=Math.max(0,z),sweep=Math.max(0,y);
  capPos.setXYZ(v,x*.158*(1+.08*sweep),y*.105+.018*front,z*.142);
 }
 capGeo.computeVertexNormals();
 mesh(capGeo,hairMat,headRoot,0,1.47,-.025);
 // Custom tapered tube follows a smooth swept curve; each ring changes radius for a natural lock tip.
 const sculptLock=(points,radius,material)=>{
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const divisions=32, sides=12, frames=curve.computeFrenetFrames(divisions,false),verts=[],normals=[],indices=[];
  for(let i=0;i<=divisions;i++){
   const t=i/divisions,center=curve.getPointAt(t);
   const taper=Math.pow(Math.max(.025,Math.sin(Math.PI*(.08+.84*t))),.55);
   const r=radius*taper*(1-.28*t);
   for(let j=0;j<=sides;j++){
    const ang=j/sides*Math.PI*2;
    const normal=frames.normals[i].clone().multiplyScalar(Math.cos(ang)).addScaledVector(frames.binormals[i],Math.sin(ang));
    const p=center.clone().addScaledVector(normal,r);
    verts.push(p.x,p.y,p.z);normals.push(normal.x,normal.y,normal.z);
    if(i<divisions&&j<sides){const n=i*(sides+1)+j;indices.push(n,n+sides+1,n+1,n+1,n+sides+1,n+sides+2);}
   }
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geo.setIndex(indices);
  mesh(geo,material,headRoot);
 };
 // Swept-back central crest and side locks frame the face without primitive spikes.
 sculptLock([[-.105,1.505,.025],[-.075,1.565,.045],[-.005,1.615,.018],[.085,1.59,-.025]],.052,hairLight);
 sculptLock([[-.12,1.48,.005],[-.16,1.53,-.025],[-.12,1.585,-.07],[-.045,1.60,-.105]],.043,hairMat);
 sculptLock([[.105,1.49,.015],[.145,1.54,-.025],[.12,1.585,-.075],[.055,1.60,-.11]],.043,hairMat);
 // Fine parallel strands make the swept hairstyle read as sculpted hair rather than a smooth cap.
 for(let strand=-2;strand<=2;strand++){
  const x=strand*.034;
  sculptLock([[x-.025,1.505,.105],[x-.008,1.545,.103],[x+.025,1.565,.055],[x+.065,1.555,.005]],.0085,strand%2===0?hairLight:hairShadow);
 }
 // Layered swept-back locks create a coherent hairstyle with directional flow and highlights.
 sculptLock([[-.085,1.49,.105],[-.055,1.535,.11],[.025,1.565,.055],[.105,1.535,-.015]],.026,hairLight);
 sculptLock([[.005,1.49,.12],[.065,1.535,.095],[.13,1.52,.015],[.15,1.48,-.045]],.022,hairMat);
 sculptLock([[-.035,1.485,.12],[-.105,1.52,.07],[-.15,1.49,-.015],[-.16,1.45,-.055]],.021,hairMat);
 for(let side of [-1,1]){
  sculptLock([[side*.135,1.43,.005],[side*.16,1.39,.035],[side*.145,1.34,.045]],.035,hairMat);
  sculptLock([[side*.145,1.455,-.015],[side*.17,1.42,-.045],[side*.155,1.38,-.06]],.018,hairLight);
 }
 for(const side of [-1,1]){
  const curl=ellipsoid(headRoot,hairMat,side*.145,1.405,.012,.045,.085,.052);curl.rotation.z=side*.35;
 }
 // Sculpted beard silhouette: continuous cheek panels taper into a single pointed chin.
 const beardShape=new THREE.Shape();
 beardShape.moveTo(-.105,1.285);
 beardShape.quadraticCurveTo(-.132,1.245,-.105,1.205);
 beardShape.quadraticCurveTo(-.065,1.165,0,1.16);
 beardShape.quadraticCurveTo(.065,1.165,.105,1.205);
 beardShape.quadraticCurveTo(.132,1.245,.105,1.285);
 beardShape.quadraticCurveTo(.052,1.265,0,1.272);
 beardShape.quadraticCurveTo(-.052,1.265,-.105,1.285);
 const beardGeo=new THREE.ExtrudeGeometry(beardShape,{depth:.045,bevelEnabled:true,bevelSegments:7,steps:1,bevelSize:.018,bevelThickness:.024,curveSegments:32});
 beardGeo.computeVertexNormals();
 const beard=mesh(beardGeo,beardMat,headRoot,0,0,.103);
 // Soft cheek-side volume blends the beard into the jaw instead of a flat badge.
 for(const side of [-1,1]){
  const panel=ellipsoid(headRoot,beardMat,side*.09,1.235,.119,.034,.047,.025);
  panel.rotation.z=side*.18;
 }
 // Curved moustache wings merge into the beard instead of sitting as separate capsules.
 for(const side of [-1,1]){
  const moustacheCurve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(0,1.275,.153),
   new THREE.Vector3(side*.032,1.282,.158),
   new THREE.Vector3(side*.067,1.27,.15),
   new THREE.Vector3(side*.083,1.252,.132)
  ]);
  mesh(new THREE.TubeGeometry(moustacheCurve,20,.012,10,false),beardMat,headRoot);
 }
 // Fine directional grooves follow the beard growth and fade toward its pointed end.
 for(let strand=-3;strand<=3;strand++){
  const x=strand*.03;
  const curve=new THREE.QuadraticBezierCurve3(
   new THREE.Vector3(x*.72,1.26,.148),
   new THREE.Vector3(x,1.225,.158),
   new THREE.Vector3(x*.18,1.18,.145)
  );
  mesh(new THREE.TubeGeometry(curve,12,.0025,6,false),hairShadow,headRoot);
 }
 // Shirtless barbarian torso with fitted shorts; no chest armor or cloth shirt.
 // The shorts sit at the hips and end above the knees, leaving both legs clearly visible.
 const teamCloth=tokenMaterial[color].clone();teamCloth.roughness=.46;teamCloth.metalness=.045;teamCloth.clearcoat=.58;teamCloth.clearcoatRoughness=.24;teamCloth.map=fabricTextures[0];teamCloth.normalMap=fabricTextures[1];teamCloth.roughnessMap=fabricTextures[2];teamCloth.normalScale.set(.055,.055);
 const shorts=mesh(new THREE.CylinderGeometry(.145,.157,.225,48,1,false),teamCloth,g,0,.245,0);
 shorts.scale.set(1.04,.94,.9);
 const shortsWaist=mesh(new THREE.TorusGeometry(.147,.015,10,48),gold,g,0,.338,0);shortsWaist.rotation.x=Math.PI/2;
 const shortsHem=mesh(new THREE.TorusGeometry(.155,.011,8,40),gold,g,0,.153,0);shortsHem.rotation.x=Math.PI/2;
 const beltBuckle=mesh(new THREE.BoxGeometry(.052,.052,.018),gold,g,0,.337,.126);
 const buckleInset=mesh(new THREE.BoxGeometry(.026,.026,.009),leather,g,0,.337,.138);
 for(const side of [-1,1]){
  const seam=mesh(new THREE.BoxGeometry(.009,.14,.012),gold,g,side*.126,.245,.035);
  seam.rotation.z=side*.06;
  const sidePanel=mesh(new THREE.BoxGeometry(.018,.13,.012),teamCloth,g,side*.119,.245,.105);
  sidePanel.rotation.z=-side*.08;
 }
 // Layered warrior waist regalia: a shaped front sash, side tabs and restrained gold piping.
 // These broad forms create a readable designed silhouette at board distance rather than relying on tiny surface details.
 const sashShape=new THREE.Shape();
 // Keep the front tab narrow and short: the thighs must remain visible on both sides.
 sashShape.moveTo(-.072,.305);
 sashShape.quadraticCurveTo(-.045,.325,0,.316);
 sashShape.quadraticCurveTo(.045,.325,.072,.305);
 sashShape.lineTo(.055,.205);
 sashShape.quadraticCurveTo(.03,.19,0,.198);
 sashShape.quadraticCurveTo(-.03,.19,-.055,.205);
 sashShape.closePath();
 const sashGeo=new THREE.ExtrudeGeometry(sashShape,{depth:.018,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.008,bevelThickness:.006,curveSegments:12});
 const frontSash=mesh(sashGeo,teamCloth,g,0,0,.119);
 // Three shallow raised folds catch the key light and make the fabric feel tailored.
 for(let fold=-1;fold<=1;fold++){
  const x=fold*.045;
  const foldCurve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(x*.72,.292,.142),new THREE.Vector3(x,.235,.145),new THREE.Vector3(x*.82,.145,.142)
  ]);
  mesh(new THREE.TubeGeometry(foldCurve,16,.0045,7,false),fold===0?teamCloth:leather,g);
 }
 const sashEdge=new THREE.CatmullRomCurve3([
  new THREE.Vector3(-.067,.29,.143),new THREE.Vector3(-.071,.25,.143),new THREE.Vector3(-.052,.205,.14),
  new THREE.Vector3(0,.198,.14),new THREE.Vector3(.052,.205,.14),new THREE.Vector3(.071,.25,.143),new THREE.Vector3(.067,.29,.143)
 ]);
 mesh(new THREE.TubeGeometry(sashEdge,48,.006,8,false),gold,g);
 // Split side tabs sit over the shorts and swing visually with the legs without hiding them.
 for(const side of [-1,1]){
  const tabShape=new THREE.Shape();
  tabShape.moveTo(0,.30);tabShape.quadraticCurveTo(.027,.275,.024,.245);
  tabShape.lineTo(.014,.205);tabShape.quadraticCurveTo(0,.195,-.012,.21);
  tabShape.lineTo(-.008,.27);tabShape.closePath();
  const tabGeo=new THREE.ExtrudeGeometry(tabShape,{depth:.012,bevelEnabled:true,bevelSegments:2,bevelSize:.004,bevelThickness:.003,curveSegments:10});
  const tab=mesh(tabGeo,teamCloth,g,side*.145,0,.055);tab.rotation.y=side*.18;
  const tabTrim=new THREE.CatmullRomCurve3([
   new THREE.Vector3(side*.14,.28,.075),new THREE.Vector3(side*.17,.25,.082),new THREE.Vector3(side*.158,.205,.078)
  ]);
  mesh(new THREE.TubeGeometry(tabTrim,18,.0045,7,false),gold,g);
 }
 // Embossed belt medallion anchors the sash to the waist.
 const medallion=mesh(new THREE.CylinderGeometry(.028,.028,.012,24),gold,g,0,.337,.151);
 medallion.rotation.x=Math.PI/2;
 const medallionInset=mesh(new THREE.CircleGeometry(.018,24),steelDark,g,0,.337,.159);
 medallionInset.rotation.x=0;
 ellipsoid(g,tokenMaterial[color],0,.337,.163,.009,.012,.004);
 // Subtle natural skin details: collarbone arcs and a soft navel, not exaggerated muscles.
 for(const side of [-1,1]){
  const clavicle=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,1.005,.075),new THREE.Vector3(side*.075,1.025,.09),new THREE.Vector3(side*.14,.99,.045));
  mesh(new THREE.TubeGeometry(clavicle,18,.0045,7,false),skinLight,g);
  const shoulderBlend=ellipsoid(g,skinLight,side*.132,.965,.035,.031,.024,.055);
  shoulderBlend.rotation.z=side*.22;
 }
 ellipsoid(g,skinShadow,0,.49,.132,.009,.012,.006);

 // Legs: continuous tapered anatomy with feet shaped for a grounded stance.
 for(const side of [-1,1]){
  const pivot=new THREE.Group();pivot.position.set(side*.082,.34,0);g.add(pivot);
  link(pivot,[0,-.02,0],[0,-.22,0],.041,.034,skinMat);
  ellipsoid(pivot,skinMat,0,-.22,.005,.032,.038,.034);
  link(pivot,[0,-.22,0],[0,-.39,.018],.034,.039,skinMat);
  // Deformed sphere forms a single foot volume: narrow heel, broad toe box, softly rounded.
  const footGeo=new THREE.SphereGeometry(1,IS_MOBILE?20:36,IS_MOBILE?12:24),fp=footGeo.attributes.position;
  for(let v=0;v<fp.count;v++){
   const x=fp.getX(v),y=fp.getY(v),z=fp.getZ(v),front=THREE.MathUtils.clamp((z+1)*.5,0,1);
   fp.setXYZ(v,x*.061*(.82+.22*front),y*.034,z*.112);
  }
  footGeo.computeVertexNormals();
  mesh(footGeo,skinMat,pivot,0,-.425,.075);
  // Compact dark leather boots with a visible cuff and team-color piping.
  const bootMat=new THREE.MeshStandardMaterial({color:0x29231f,roughness:.82});
  const boot=ellipsoid(pivot,bootMat,0,-.414,.079,.066,.043,.105);
  boot.rotation.x=-.08;
  const bootCuff=mesh(new THREE.CylinderGeometry(.039,.045,.055,20),leather,pivot,0,-.365,.012);
  const bootTrim=mesh(new THREE.TorusGeometry(.043,.006,7,20),gold,pivot,0,-.34,.012);
  bootTrim.rotation.x=Math.PI/2;
  legs.push(pivot);
 }
 // Arms: slender continuous forms, articulated wrists and proper palms with separated fingers.
 for(const side of [-1,1]){
  const pivot=new THREE.Group();pivot.position.set(side*.18,.91,0);g.add(pivot);
  ellipsoid(pivot,skinMat,0,-.035,0,.052,.058,.052);
  link(pivot,[0,-.04,0],[side*.018,-.25,.005],.044,.036,skinMat);
  link(pivot,[side*.018,-.24,.005],[side*.025,-.43,.025],.036,.031,skinMat);
  // Palm is broad across the knuckles and tapers naturally into the wrist.
  ellipsoid(pivot,skinMat,side*.025,-.477,.055,.045,.05,.027);
  for(let f=0;f<4;f++){
   const spread=(f-1.5)*.023,len=[.052,.061,.058,.048][f];
   const finger=mesh(new THREE.CapsuleGeometry(.0105,len,5,10),skinMat,pivot,side*.025+spread,-.526,.082);
   finger.rotation.z=(f-1.5)*-.085;
   ellipsoid(pivot,skinLight,side*.025+spread,-.506,.09,.0105,.012,.009);
  }
  const thumb=mesh(new THREE.CapsuleGeometry(.012,.052,5,10),skinMat,pivot,side*.025+side*.052,-.486,.073);
  thumb.rotation.z=-side*.72;
  // Minimal leather wrist wrap sits behind the hand and does not hide the anatomy.
  const cuff=mesh(new THREE.CylinderGeometry(.035,.038,.055,24,1),leather,pivot,side*.025,-.425,.025);
  for(let band=0;band<2;band++){
   const wrap=mesh(new THREE.TorusGeometry(.037,.004,8,24),wrapMat,pivot,side*.025,-.408-band*.03,.025);
   wrap.rotation.x=Math.PI/2;
  }
  // Layered leather forearm bracer with metal edging; keeps the arm readable while adding a crafted warrior finish.
  const bracer=mesh(new THREE.CylinderGeometry(.038,.047,.145,28,1,false),leather,pivot,side*.022,-.322,.022);
  bracer.rotation.z=-side*.075;
  const bracerFace=mesh(new THREE.BoxGeometry(.052,.105,.012),steelDark,pivot,side*.022,-.322,.067);
  bracerFace.rotation.z=-side*.075;
  for(const y of [-.39,-.254]){
   const rim=mesh(new THREE.TorusGeometry(.043,.006,8,28),gold,pivot,side*.022,y,.022);
   rim.rotation.x=Math.PI/2;
   rim.rotation.z=-side*.075;
  }
  // Small inset rivets catch highlights without making the arm bulky.
  for(const y of [-.35,-.295]){
   ellipsoid(pivot,gold,side*.022,y,.075,.008,.008,.006);
  }
  arms.push(pivot);
 }
 // A fine warrior's torque and central pendant add detail to the bare chest.
 const neckCurve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(-.105,1.035,.055),new THREE.Vector3(-.075,.985,.105),
  new THREE.Vector3(0,.965,.12),new THREE.Vector3(.075,.985,.105),
  new THREE.Vector3(.105,1.035,.055)
 ]);
 mesh(new THREE.TubeGeometry(neckCurve,32,.009,8,false),gold,g);
 const pendant=mesh(new THREE.OctahedronGeometry(.035,1),gold,g,0,.947,.126);
 pendant.scale.set(.78,1.25,.42);
 ellipsoid(g,tokenMaterial[color],0,.947,.145,.012,.019,.006);
 // One clearly visible forged short-sword in the right hand.
 // The left hand stays empty, so the silhouette never reads as two sword handles.
 const swords=[];
 function makeSword(arm,side){
  const sword=new THREE.Group();sword.position.set(side*.07,-.49,.095);sword.rotation.z=-side*.92;arm.add(sword);
  mesh(new THREE.CylinderGeometry(.019,.024,.16,16),leather,sword,0,-.015,0);
  for(let r=0;r<5;r++){
   const wrap=mesh(new THREE.TorusGeometry(.021,.0035,7,16),wrapMat,sword,0,-.075+r*.03,.001);
   wrap.rotation.x=Math.PI/2;
  }
  ellipsoid(sword,steel,0,-.105,0,.032,.032,.032);
  const guard=mesh(new THREE.BoxGeometry(.2,.035,.052),steelDark,sword,0,.075,0);guard.rotation.z=side*.04;
  const bladeShape=new THREE.Shape();
  bladeShape.moveTo(-.052,.09);bladeShape.quadraticCurveTo(-.05,.12,-.044,.19);
  bladeShape.lineTo(-.034,.53);bladeShape.quadraticCurveTo(-.025,.64,0,.715);
  bladeShape.quadraticCurveTo(.025,.64,.034,.53);bladeShape.lineTo(.044,.19);
  bladeShape.quadraticCurveTo(.05,.12,.052,.09);bladeShape.closePath();
  const bladeGeo=new THREE.ExtrudeGeometry(bladeShape,{depth:.026,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.012,bevelThickness:.01,curveSegments:8});bladeGeo.computeVertexNormals();
  mesh(bladeGeo,steel,sword,0,0,-.013);
  // Sculpted fuller and narrow bright bevels catch light along the blade.
  const fullerCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.16,.015),new THREE.Vector3(0,.34,.016),new THREE.Vector3(0,.52,.012),new THREE.Vector3(0,.64,.002)]);
  mesh(new THREE.TubeGeometry(fullerCurve,24,.004,6,false),steelDark,sword);
  const collar=mesh(new THREE.CylinderGeometry(.027,.027,.018,20),gold,sword,0,-.095,0);
  collar.rotation.z=0;
  for(const edge of [-1,1]){
   const edgeCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(edge*.045,.13,.014),new THREE.Vector3(edge*.039,.38,.014),new THREE.Vector3(edge*.031,.57,.008)]);
   mesh(new THREE.TubeGeometry(edgeCurve,20,.0035,6,false),toothMat,sword);
  }
  swords.push(sword);
 }
 makeSword(arms[1],1);
 // Turn the blade down and forward: the grip stays in the right palm while the point aims toward the ground ahead.
 swords[0].rotation.set(-.16,0,Math.PI+.18);
 swords[0].position.set(.07,-.49,.13);swords[0].scale.setScalar(1.12);
 g.scale.set(1.08,1.08,1.08);
 g.userData={color,tokenIndex:index,legs,arms,head:headRoot,torso,cape:null,swords,walking:false,walkPhase:0,attackTime:0};
 scene.add(g);return g;
}
function homePosition(color,t){const [x,y]=BASES[color][t];return posCell(x,y)}
function tokenCell(color,v){if(v<0)return null;if(v>=52)return LANES[color][Math.min(5,v-52)];return TRACK[(STARTS[color]-v+52)%52]}
function stackOffset(player,t){
 const v=players[player].tokens[t],color=players[player].color,cell=tokenCell(color,v);
 if(!cell||v>=57)return new THREE.Vector3();
 const occupants=[];
 players.forEach((pl,p)=>pl.tokens.forEach((ov,j)=>{if(ov<0||ov>=57)return;const c=tokenCell(pl.color,ov);if(c&&c[0]===cell[0]&&c[1]===cell[1])occupants.push({p,t:j});}));
 occupants.sort((a,b)=>a.p-b.p||a.t-b.t);
 const slot=Math.max(0,occupants.findIndex(o=>o.p===player&&o.t===t));
 const offsets=[[0,0],[-.19,-.16],[.19,-.16],[-.19,.16]];
 const o=offsets[slot%4];return new THREE.Vector3(o[0],0,o[1]);
}
function tokenPosition(player,t){
 const color=players[player].color,v=players[player].tokens[t];
 if(v<0)return homePosition(color,t);
 const cell=tokenCell(color,v),base=posCell(...cell);
 if(v<57)base.add(stackOffset(player,t));
 return base;
}
function tokenFacingAngle(player,t){
 const color=players[player].color,v=players[player].tokens[t];
 let from,to;
 // While a step is in progress, face the actual destination tile being approached.
 if(activeMove&&activeMove.p===player&&activeMove.t===t&&activeMove.warrior.userData.walking){from=activeMove.fromPos;to=activeMove.toPos;}
 else if(v<0){from=homePosition(color,t);to=new THREE.Vector3(0,0,0);}
 else if(v>=57){from=tokenPosition(player,t);to=new THREE.Vector3(0,0,0);}
 else {from=posCell(...tokenCell(color,v));to=posCell(...tokenCell(color,Math.min(57,v+1)));}
 const dx=to.x-from.x,dz=to.z-from.z;
 return Math.abs(dx)+Math.abs(dz)<.001?0:Math.atan2(dx,dz);
}
function updateTokenPositions(){players.forEach((pl,p)=>pl.tokens.forEach((v,t)=>{const g=tokenMeshes[pl.color*4+t];if(!g)return;const q=tokenPosition(p,t);g.userData.target=q;g.position.y=.45;g.userData.onBoard=v>=0;}))}
function makePlayers(){matchGeneration++;activeMove=null;rolling=false;dieThrowing=false;const slots=count===2?[0,2]:count===3?[0,1,2]:[0,1,2,3];players=slots.map((color,index)=>({color,tokens:[-1,-1,-1,-1],isCpu:gameMode==='cpu'&&index>0}));turn=0;dice=null;lastRoll=0;selected=null;gameOver=false;clearTimeout(cpuTimer);cpuTimer=null;document.querySelector('#resultOverlay')?.classList.add('hidden');tokenMeshes.forEach(g=>g.visible=false);players.forEach(pl=>pl.tokens.forEach((v,t)=>{const g=tokenMeshes[pl.color*4+t];g.visible=true;g.userData.target=homePosition(pl.color,t);g.position.copy(g.userData.target);g.position.y=.45;}));renderHud();updateTokenPositions()}
function safeSquare(pos){return pos>=0&&pos<52&&SAFE.has((STARTS[players[turn].color]-pos+52)%52)}
function isBlocked(p,progress){if(progress<0||progress>=52)return false;const global=(STARTS[players[p].color]-progress+52)%52;return players.some(other=>other.tokens.filter(v=>v>=0&&v<52&&(STARTS[other.color]-v+52)%52===global).length>=2)}
function canMove(p,from,steps){if(from===-1)return steps===6;const to=from+steps;if(to>57)return false;for(let s=from+1;s<=Math.min(to,51);s++)if(isBlocked(p,s))return false;return true}
function legalMoves(){if(dice===null)return [];return players[turn].tokens.map((v,t)=>({t,v})).filter(o=>canMove(turn,o.v,dice))}
function renderHud(){
 const turnLabel=document.querySelector('#turn'),hint=document.querySelector('#hint'),playerPanel=document.querySelector('#players');
 const pl=players[turn];
 if(!pl){
  placeTurnDie();
  turnLabel.textContent='Choose players';
  hint.textContent='Build your kingdom';
  document.querySelector('#dice').textContent='⚄';
  document.querySelector('#roll').disabled=true;
  playerPanel.innerHTML='';
  return;
 }
 turnLabel.textContent=gameOver?NAMES[pl.color]+' wins!':NAMES[pl.color]+"'s turn";
 turnLabel.style.color='#'+COLORS[pl.color].toString(16).padStart(6,'0');
 dieTargetColor.setHex(COLORS[pl.color]);
 dieTargetEdgeColor.copy(dieTargetColor).multiplyScalar(.72);
 dieCoatUniforms.uCoatColor.value.copy(dieTargetColor);
 dieCoatUniforms.uCoatDirection.value=turn%2===0?1:-1;
 if(dieCoatOwner!==turn){
  dieCoatOwner=turn;dieCoatElapsed=0;dieCoatUniforms.uCoatProgress.value=0;
  dieMaterial.color.setHex(0xffffff);dieEdgeMaterial.color.copy(dieTargetColor);
 }
 hint.textContent=gameOver?'Victory!':pl.isCpu?'Computer is taking its turn':dice===null?'Tap the die to play.':'Choose your glowing warrior.';
 document.querySelector('#dice').textContent=dice===null?'⚄':['','⚀','⚁','⚂','⚃','⚄','⚅'][dice];
 document.querySelector('#roll').disabled=gameOver||dice!==null||rolling;
 playerPanel.innerHTML=players.map((player,index)=>{
  const finished=player.tokens.filter(value=>value===57).length;
  const onBoard=player.tokens.filter(value=>value>=0&&value<57).length;
  const active=index===turn&&!gameOver;
  return '<div class="player'+(active?' active':'')+'"><span class="dot" style="background:#'+COLORS[player.color].toString(16).padStart(6,'0')+'"></span>'+NAMES[player.color]+'<b>'+(player.isCpu?'COMPUTER · '+difficulty.toUpperCase():'YOU')+' · '+(finished===4?'Winner':onBoard+' active · '+finished+'/4 home')+'</b><div class="progress"><i style="width:'+(finished*25)+'%"></i></div></div>';
 }).join('');
 placeTurnDie();
}
function finishTurn(extra=false){dice=null;selected=null;if(!extra)turn=(turn+1)%players.length;renderHud();markLegal();scheduleComputerTurn()}
function capture(p,t){const v=players[p].tokens[t];if(v<0||v>=52)return false;const color=players[p].color,global=(STARTS[color]-v+52)%52;if(SAFE.has(global))return false;let did=false;players.forEach((other,q)=>{if(q===p)return;other.tokens.forEach((ov,j)=>{if(ov>=0&&ov<52&&(STARTS[other.color]-ov+52)%52===global){other.tokens[j]=-1;did=true;}})});if(did)updateTokenPositions();return did}
let activeMove=null;function moveToken(t){if(dice===null||rolling||activeMove||!legalMoves().some(m=>m.t===t))return;const p=turn,from=players[p].tokens[t],steps=from===-1?1:dice,target=from===-1?0:from+dice,extraSix=dice===6,warrior=tokenMeshes[players[p].color*4+t];dice=null;rolling=true;selected=t;warrior.userData.walking=true;players[p].tokens[t]=from===-1?0:from+1;const dest=tokenPosition(p,t);dest.y=.45;warrior.userData.target=dest.clone();activeMove={p,t,from,steps,target,extraSix,warrior,step:0,elapsed:0,duration:.48,fromPos:warrior.position.clone(),toPos:dest};}
function markLegal(){const legal=new Set(legalMoves().map(m=>m.t));tokenMeshes.forEach((g,i)=>{const color=Math.floor(i/4),t=i%4;g.userData.legal=!rolling&&!gameOver&&players[turn]?.color===color&&legal.has(t);});}
let dieDragVelocity=new THREE.Vector3(),dieLastDragPoint=new THREE.Vector3(),diePhysicsTimer=null,dieDragSampleTime=0;
function rollDice(){
 if(dice!==null||rolling||gameOver||dieThrowing)return;
 const rollGeneration=matchGeneration;
 rolling=true;dieThrowing=true;dieGroup.position.set(0,2.02,0);renderHud();
 const floorAt=(x,z)=>{const ax=Math.abs(x),az=Math.abs(z);if(ax<1.5&&az<1.5)return .76;if(ax>2.1&&ax<6.9&&az>2.1&&az<6.9)return .34;if(ax<7.1&&az<7.1)return .25;if(ax<8.85&&az<8.85)return -.01;return -.14;};
 const half=.355*dieGroup.scale.x,up=new THREE.Vector3(0,1,0),localUp=new THREE.Vector3(),axis=new THREE.Vector3(),faceWorld=new THREE.Vector3(),tiltAxis=new THREE.Vector3();
 // Sample a genuinely uniform random 3D orientation (Shoemake method).
 // No face/result is selected: the final upward face is still measured after the tumble.
 const u1=Math.random(),u2=Math.random(),u3=Math.random();
 const qx=Math.sqrt(1-u1)*Math.sin(2*Math.PI*u2);
 const qy=Math.sqrt(1-u1)*Math.cos(2*Math.PI*u2);
 const qz=Math.sqrt(u1)*Math.sin(2*Math.PI*u3);
 const qw=Math.sqrt(u1)*Math.cos(2*Math.PI*u3);
 dieGroup.quaternion.set(qx,qy,qz,qw);
 const swipeSpeed=Math.min(dieDragVelocity.length(),3.2);
 const velocity=new THREE.Vector3(dieDragVelocity.x*.16,2.35+swipeSpeed*.22,dieDragVelocity.z*.16);
 if(velocity.length()>3)velocity.setLength(3);
 // Strong, visible angular velocity on all three axes. Swipe direction adds a little roll bias.
 // Randomize a full 3D tumble axis so the same starting face is not favored.
 // Guarantee strong tumbling across the two axes that tip the die onto different faces.
 const spin=new THREE.Vector3(
  (Math.random()<.5?-1:1)*(19+Math.random()*13)+dieDragVelocity.z*2.2,
  (Math.random()<.5?-1:1)*(15+Math.random()*13)+swipeSpeed*2.2,
  (Math.random()<.5?-1:1)*(19+Math.random()*13)-dieDragVelocity.x*2.2
 );
 let previous=performance.now(),accumulator=0,elapsed=0,quietTime=0,contactTime=0,impactCount=0,wallHits=0,wasGrounded=false;dieDebugRoll++;
 function supportRadius(){localUp.copy(up).applyQuaternion(dieGroup.quaternion.clone().invert());return half*(Math.abs(localUp.x)+Math.abs(localUp.y)+Math.abs(localUp.z));}
 dieGroup.position.y=Math.max(dieGroup.position.y,floorAt(dieGroup.position.x,dieGroup.position.z)+supportRadius()+.02);
 const fixed=1/120;
 const tick=()=>{
  if(rollGeneration!==matchGeneration)return;
  const now=performance.now(),frame=Math.min((now-previous)/1000,.05);previous=now;accumulator+=frame;elapsed+=frame;
  while(accumulator>=fixed){
   velocity.y-=18*fixed;dieGroup.position.addScaledVector(velocity,fixed);
   const spinSpeed=spin.length();
   if(spinSpeed>.0001){axis.copy(spin).multiplyScalar(1/spinSpeed);dieGroup.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axis,spinSpeed*fixed)).normalize();}
   for(const k of ["x","z"]){const limit=8.15;if(dieGroup.position[k]>limit){wallHits++;dieGroup.position[k]=limit;velocity[k]=-Math.abs(velocity[k])*.28;spin.multiplyScalar(.88);}else if(dieGroup.position[k]<-limit){wallHits++;dieGroup.position[k]=-limit;velocity[k]=Math.abs(velocity[k])*.28;spin.multiplyScalar(.88);}}
   const ground=floorAt(dieGroup.position.x,dieGroup.position.z),support=supportRadius();
   const groundGap=dieGroup.position.y-support-ground;
   // Treat tiny separation as resting contact when the die is no longer rising.
   // This prevents repeated one-frame micro-bounces from resetting the settle timer.
   const grounded=groundGap<=0||(groundGap<.028&&velocity.y<=.35);
   if(grounded){
    if(!wasGrounded&&velocity.y<-.45)impactCount++;
    wasGrounded=true;
    dieGroup.position.y=ground+support;
    if(velocity.y<0){
     const impact=Math.min(Math.abs(velocity.y),7);
     if(impact>1.05){
      localUp.copy(up).applyQuaternion(dieGroup.quaternion.clone().invert());
      spin.x+=localUp.z*impact*.28;spin.z-=localUp.x*impact*.28;
      velocity.y=-velocity.y*.10;
     }else velocity.y=0;
    }else if(velocity.y<.35)velocity.y=0;
    contactTime+=fixed;
    // Stronger ground friction dissipates residual sliding and spin naturally.
    spin.x+=velocity.z*.28*fixed;spin.z-=velocity.x*.28*fixed;
    const friction=Math.exp(-7.0*fixed);velocity.x*=friction;velocity.z*=friction;
    spin.multiplyScalar(Math.exp(-3.6*fixed));
    // Ground reaction creates a restoring torque toward the nearest stable face.
    // This is continuous physics, not a final orientation snap or a chosen dice result.
    let bestDot=-Infinity,bestNormal=null;
    for(const normal of Object.values(dieFaceNormals)){faceWorld.copy(normal).applyQuaternion(dieGroup.quaternion).normalize();const dot=faceWorld.dot(up);if(dot>bestDot){bestDot=dot;bestNormal=normal;}}
    if(bestNormal){faceWorld.copy(bestNormal).applyQuaternion(dieGroup.quaternion).normalize();const tiltAngle=Math.acos(THREE.MathUtils.clamp(bestDot,-1,1));tiltAxis.crossVectors(faceWorld,up);if(tiltAxis.lengthSq()>.000001)spin.addScaledVector(tiltAxis.normalize(),tiltAngle*20*fixed);}
    if(spin.length()>13)spin.setLength(13);
   }else{wasGrounded=false;contactTime=0;velocity.x*=Math.exp(-.28*fixed);velocity.z*=Math.exp(-.28*fixed);spin.multiplyScalar(Math.exp(-.12*fixed));}
   accumulator-=fixed;
  }
  const slow=contactTime>.30&&Math.abs(velocity.x)+Math.abs(velocity.z)<.12&&Math.abs(velocity.y)<.10&&spin.length()<.18;
  quietTime=slow?quietTime+frame:0;
  const q=dieGroup.quaternion,p=dieGroup.position,fs=dieFaceScores();
  showDieDebug('ROLL #'+dieDebugRoll+'  '+elapsed.toFixed(2)+'s\\n'+'phase: '+(slow?'SETTLING':'TUMBLING')+' | slow: '+slow+'\\n'+'position: '+[p.x,p.y,p.z].map(v=>v.toFixed(3)).join(' / ')+'\\n'+'velocity: '+[velocity.x,velocity.y,velocity.z].map(v=>v.toFixed(3)).join(' / ')+'\\n'+'angular speed: '+spin.length().toFixed(3)+' rad/s\\n'+'spin xyz: '+[spin.x,spin.y,spin.z].map(v=>v.toFixed(2)).join(' / ')+'\\n'+'quaternion xyzw: '+[q.x,q.y,q.z,q.w].map(v=>v.toFixed(3)).join(' / ')+'\\n'+'face-up scores: '+fs.map(f=>f.value+':'+f.dot.toFixed(3)).join('  ')+'\\n'+'contact: '+contactTime.toFixed(2)+'s | quiet: '+quietTime.toFixed(2)+'s\\n'+'impacts: '+impactCount+' | wall hits: '+wallHits);

  if((quietTime>.22&&elapsed>.65)||elapsed>9.0){
   const endReason=quietTime>.22&&elapsed>.65?'NATURAL SETTLE':'TIMEOUT';
   const preSnapY=dieGroup.position.y,preSnapGap=preSnapY-supportRadius()-floorAt(dieGroup.position.x,dieGroup.position.z);
   const finalVelocity=velocity.clone(),finalSpin=spin.clone(),finalContactTime=contactTime;
   settleDieOnNearestFace().then(result=>{
    if(rollGeneration!==matchGeneration)return;
    dieGroup.position.y=floorAt(dieGroup.position.x,dieGroup.position.z)+supportRadius();
    dice=result;lastRoll=result;setDieFace(result);document.querySelector('#dice').textContent=['','⚀','⚁','⚂','⚃','⚄','⚅'][result];
    rolling=false;dieThrowing=false;dieDragVelocity.set(0,0,0);renderHud();markLegal();
     showDieDebug("FINAL ROLL #"+dieDebugRoll+"\\nresult: "+result+"\\nface scores: "+(dieGroup.userData.faceDebug||[]).map(f=>f.value+":"+f.dot.toFixed(4)).join("  ")+"\\nposition: "+dieGroup.position.toArray().map(v=>v.toFixed(3)).join(" / ")+"\\nquaternion: "+[dieGroup.quaternion.x,dieGroup.quaternion.y,dieGroup.quaternion.z,dieGroup.quaternion.w].map(v=>v.toFixed(4)).join(" / ")+"\\nphysics: "+elapsed.toFixed(2)+"s | "+endReason+" | impacts "+impactCount+" | wall hits "+wallHits+"\\ncontact: "+finalContactTime.toFixed(2)+"s | pre-snap gap "+preSnapGap.toFixed(3)+" | pre-snap y "+preSnapY.toFixed(3)+"\\nlinear speed: "+finalVelocity.length().toFixed(3)+" | angular speed: "+finalSpin.length().toFixed(3),true);
    if(!legalMoves().length){document.querySelector('#message').textContent=result===6?'No legal move for this six. Roll again.':'No legal move for '+result+'. Turn passes.';setTimeout(()=>{if(rollGeneration===matchGeneration)finishTurn(result===6)},1100);}
    else {const legal=legalMoves(),d=dieGroup.userData.faceDebug||[];if(players[turn]?.isCpu){document.querySelector('#message').textContent=NAMES[players[turn].color]+' computer is choosing a move…';setTimeout(()=>{if(rollGeneration===matchGeneration&&players[turn]?.isCpu&&dice===result&&!rolling&&!activeMove){const token=chooseCpuMove({players,playerIndex:turn,roll:result,starts:STARTS,safeSquares:[...SAFE],difficulty});if(token!==null)moveToken(token);}},650);}else if(legal.length===1){document.querySelector('#message').textContent='Only one legal move — moving your warrior automatically.';setTimeout(()=>{if(rollGeneration===matchGeneration&&dice===result&&!rolling&&!activeMove&&legalMoves().length===1)moveToken(legal[0].t);},350);}else{document.querySelector('#message').textContent='Measured '+result+' | choose a highlighted warrior.';}}
   });
   return;
  }
  requestAnimationFrame(tick);
 };
 requestAnimationFrame(tick);
}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);ssaoPass.setSize(Math.max(1,Math.floor(w*(IS_MOBILE?.62:1))),Math.max(1,Math.floor(h*(IS_MOBILE?.62:1))));camera.aspect=w/h;camera.updateProjectionMatrix();const v=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const dist=IS_MOBILE?39:Math.max(9/v,9/(v*camera.aspect))*1.02;const dir=new THREE.Vector3(17,20,21).normalize();camera.position.copy(dir.multiplyScalar(dist));camera.lookAt(0,0,0);}addEventListener('resize',resize);resize();
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),tokenPickables=[];
function setPointerRay(e){const r=renderer.domElement.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-(e.clientY-r.top)/r.height*2+1;raycaster.setFromCamera(pointer,camera);}
renderer.domElement.addEventListener('pointerdown',e=>{
 if(dieDragging||!players.length||players[turn]?.isCpu)return;
 setPointerRay(e);
 dieGroup.updateWorldMatrix(true,false);
 const dieHits=dieGroup.visible?raycaster.intersectObject(dieGroup,true):[];
 const dieRect=renderer.domElement.getBoundingClientRect();
 const dieScreen=dieGroup.getWorldPosition(new THREE.Vector3()).project(camera);
 const dieScreenX=dieRect.left+(dieScreen.x*.5+.5)*dieRect.width;
 const dieScreenY=dieRect.top+(-dieScreen.y*.5+.5)*dieRect.height;
 // Screen-space fallback is deliberately generous: camera orbit/tilt must never make the floating die untappable.
 const touchRadius=Math.max(96,Math.min(dieRect.width,dieRect.height)*.22);
 const onScreen=dieScreen.z>-1&&dieScreen.z<1&&dieScreen.x>-1.4&&dieScreen.x<1.4&&dieScreen.y>-1.4&&dieScreen.y<1.4;
 const nearDie=onScreen&&Math.hypot(e.clientX-dieScreenX,e.clientY-dieScreenY)<touchRadius;
 if((dieHits.length||nearDie)&&dieGroup.visible&&!gameOver&&!dieThrowing){
  e.preventDefault();e.stopImmediatePropagation();dieDragging=true;diePointerId=e.pointerId;dieDragVelocity.set(0,0,0);dieTouchStartX=e.clientX;dieTouchStartY=e.clientY;
  try{renderer.domElement.setPointerCapture(e.pointerId);}catch(_){}
  document.querySelector('#message').textContent=dice===null&&!rolling?'Tap the floating die to roll.':'Move your highlighted warrior before rolling again.';return;
 }
 const tokenHits=raycaster.intersectObjects(tokenPickables.filter(o=>o.visible),true);
 if(tokenHits.length){let obj=tokenHits[0].object;while(obj&&obj.userData.tokenIndex===undefined&&obj.parent)obj=obj.parent;if(obj&&obj.userData.tokenIndex!==undefined&&players[turn]?.color===obj.userData.color)moveToken(obj.userData.tokenIndex);}
});
renderer.domElement.addEventListener('pointermove',e=>{if(!dieDragging||e.pointerId!==diePointerId)return;e.preventDefault();});
 function finishDieTouch(e){if(!dieDragging||e.pointerId!==diePointerId)return;e.preventDefault();const moved=Math.hypot(e.clientX-dieTouchStartX,e.clientY-dieTouchStartY),wasTap=e.type==='pointerup'&&moved<18;dieDragging=false;diePointerId=null;dieDragVelocity.set(0,0,0);if(wasTap){if(dice===null&&!rolling)rollDice();else if(dice!==null)document.querySelector('#message').textContent='Move your highlighted warrior first. The die is ready for the next turn.';}}
 renderer.domElement.addEventListener('pointerup',finishDieTouch);
 renderer.domElement.addEventListener('pointercancel',finishDieTouch);
 renderer.domElement.addEventListener('lostpointercapture',finishDieTouch);
 window.addEventListener('blur',()=>{dieDragging=false;diePointerId=null;dieDragVelocity.set(0,0,0);});
 const activePointers=new Map();let gesture=null;
 const cameraTarget=new THREE.Vector3(0,0,0);
 const initialSpherical=new THREE.Spherical().setFromVector3(camera.position.clone().sub(cameraTarget));
 let cameraRadius=IS_MOBILE?39:THREE.MathUtils.clamp(initialSpherical.radius,13,42);
 let cameraTheta=initialSpherical.theta;
 // Keep the camera above the board: never allow an underside/back-of-board view.
 let cameraPhi=IS_MOBILE?THREE.MathUtils.degToRad(45):THREE.MathUtils.clamp(initialSpherical.phi,THREE.MathUtils.degToRad(45),THREE.MathUtils.degToRad(75));
 const MIN_CAMERA_DISTANCE=IS_MOBILE?36:15,MAX_CAMERA_DISTANCE=IS_MOBILE?50:36;
 const MIN_CAMERA_PHI=THREE.MathUtils.degToRad(45),MAX_CAMERA_PHI=THREE.MathUtils.degToRad(75);
 function updateOrbitCamera(){cameraRadius=THREE.MathUtils.clamp(cameraRadius,MIN_CAMERA_DISTANCE,MAX_CAMERA_DISTANCE);cameraPhi=THREE.MathUtils.clamp(cameraPhi,MIN_CAMERA_PHI,MAX_CAMERA_PHI);camera.position.setFromSpherical(new THREE.Spherical(cameraRadius,cameraPhi,cameraTheta)).add(cameraTarget);camera.lookAt(cameraTarget);}
  function resetMobileCamera(){if(!IS_MOBILE)return;cameraRadius=39;cameraTheta=initialSpherical.theta;cameraPhi=THREE.MathUtils.degToRad(45);updateOrbitCamera();}
 updateOrbitCamera();
 function pointerDistance(){const p=[...activePointers.values()];return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}
 renderer.domElement.style.touchAction='none';
 renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
 renderer.domElement.addEventListener('pointerdown',e=>{if(dieDragging)return;renderer.domElement.setPointerCapture(e.pointerId);activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size===1)gesture={kind:'orbit',x:e.clientX,y:e.clientY,theta:cameraTheta,phi:cameraPhi};else if(activePointers.size===2)gesture={kind:'pinch',distance:Math.max(1,pointerDistance()),radius:cameraRadius};});
 renderer.domElement.addEventListener('pointermove',e=>{if(dieDragging||!activePointers.has(e.pointerId))return;activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size>=2&&gesture?.kind==='pinch'){const ratio=gesture.distance/Math.max(1,pointerDistance());cameraRadius=gesture.radius*ratio;updateOrbitCamera();}else if(activePointers.size===1&&gesture?.kind==='orbit'){const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;cameraTheta=gesture.theta-dx*.008;cameraPhi=gesture.phi+dy*.008;updateOrbitCamera();}});
 function endPointer(e){activePointers.delete(e.pointerId);if(activePointers.size===1){const p=[...activePointers.values()][0];gesture={kind:'orbit',x:p.x,y:p.y,theta:cameraTheta,phi:cameraPhi};}else if(activePointers.size===2){gesture={kind:'pinch',distance:Math.max(1,pointerDistance()),radius:cameraRadius};}else gesture=null;}
 renderer.domElement.addEventListener('pointerup',endPointer);renderer.domElement.addEventListener('pointercancel',endPointer);
 renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();cameraRadius*=e.deltaY>0?1.10:.90;updateOrbitCamera();},{passive:false});
 let lastFrame=0;function animate(now=0){requestAnimationFrame(animate);const frameInterval=IS_MOBILE?1000/28:1000/60;if(now-lastFrame<frameInterval)return;const delta=Math.min((now-lastFrame)/1000,.05);lastFrame=now;const time=now*.001;if(dieCoatUniforms.uCoatProgress.value<100){dieCoatElapsed=Math.min(2,dieCoatElapsed+delta);dieCoatUniforms.uCoatProgress.value=Math.min(100,dieCoatElapsed*50);}kingdomGlow.forEach((entry,i)=>{const active=players[turn]?.color===i;const pulse=.5+.5*Math.sin(time*2.1+i*.7);entry.material.opacity=active?.105+pulse*.075:.035;entry.mesh.scale.setScalar(active?1+pulse*.006:1);});dieColorMotes.forEach((m,i)=>{const a=m.userData.seed+time*(.55+(i%4)*.08),u=m.userData.phase,radius=.39+.025*Math.sin(time*2+i);m.position.set(Math.cos(a)*radius,Math.sin(a*1.7+u*6)*.36,Math.sin(a)*radius);m.material.opacity=dieGroup.visible&&!dieThrowing?.48+.3*Math.sin(time*3+i):0;m.scale.setScalar(.55+.45*(.5+.5*Math.sin(time*4+i)));});if(dieGroup.visible&&!dieThrowing&&!dieDragging){dieGroup.position.x=0;dieGroup.position.z=0;dieGroup.position.y=dieHome.y+Math.sin(time*2.15)*.12;dieGroup.rotation.y= Math.sin(time*.75)*.12;}if(dieGroup.visible){dieVent.visible=true;const pulse=.5+.5*Math.sin(time*3.2);plumeNoiseUniforms.uTime.value=time;ventRim.material.emissiveIntensity=.45+pulse*.8;ventInner.material.opacity=.48+pulse*.42;ventPlume.material.opacity=.28+pulse*.12;ventPlume.scale.x=ventPlume.scale.z=.96+pulse*.18;airRings.forEach((ring,i)=>{ring.rotation.z=time*(i%2?-.72:.58);ring.scale.setScalar(.88+.12*Math.sin(time*2.4+i));ring.material.opacity=.34+.24*(.5+.5*Math.sin(time*3+i));});ventSparkles.forEach((p,i)=>{const phase=(time*.48+p.userData.phase)%1;const a=i*2.399+time*.35;p.position.set(Math.cos(a)*(.075+phase*.16),.12+phase*.98,Math.sin(a)*(.075+phase*.16));p.scale.setScalar(.45+.55*Math.sin(phase*Math.PI));});}else dieVent.visible=false;if(activeMove){const m=activeMove;m.elapsed+=delta;const progress=Math.min(1,m.elapsed/m.duration),eased=progress*progress*(3-2*progress);m.warrior.position.lerpVectors(m.fromPos,m.toPos,eased);m.warrior.position.y=.45+Math.sin(progress*Math.PI)*.075+Math.sin(progress*Math.PI*2)*.018;if(progress>=1){m.warrior.position.copy(m.toPos);m.warrior.position.y=.45;m.step++;updateTokenPositions();if(m.step<m.steps){m.elapsed=0;m.fromPos=m.toPos.clone();players[m.p].tokens[m.t]=m.from===-1?m.step:Math.min(57,m.from+m.step+1);m.toPos=tokenPosition(m.p,m.t);m.toPos.y=.45;m.warrior.userData.target=m.toPos.clone();}else{players[m.p].tokens[m.t]=m.target;m.warrior.userData.walking=false;m.warrior.userData.landTime=.24;m.warrior.userData.legs.forEach(v=>v.rotation.x=0);m.warrior.userData.arms.forEach(v=>v.rotation.x=0);const didCapture=capture(m.p,m.t);if(didCapture)m.warrior.userData.attackTime=.66;const won=players[m.p].tokens.every(v=>v===57);rolling=false;selected=null;activeMove=null;if(won){gameOver=true;renderHud();const winner=players[m.p];document.querySelector('#resultTitle').textContent=NAMES[winner.color]+' wins the kingdom!';document.querySelector('#resultSubtitle').textContent=winner.isCpu?'The computer claimed all four home positions.':gameMode==='cpu'?'You brought all four warriors home.':NAMES[winner.color]+' brought all four warriors home.';document.querySelector('#resultOverlay').classList.remove('hidden');clearTimeout(cpuTimer);}else finishTurn(m.extraSix||didCapture||m.target===57);}}}if(dieMoveActive&&!dieDragging&&!dieThrowing){dieGroup.position.x=THREE.MathUtils.damp(dieGroup.position.x,dieMoveTarget.x,3.8,delta);dieGroup.position.z=THREE.MathUtils.damp(dieGroup.position.z,dieMoveTarget.z,3.8,delta);dieGroup.position.y=THREE.MathUtils.damp(dieGroup.position.y,dieMoveTarget.y,3.8,delta);if(Math.abs(dieGroup.position.x-dieMoveTarget.x)+Math.abs(dieGroup.position.z-dieMoveTarget.z)<.025){dieGroup.position.copy(dieMoveTarget);dieMoveActive=false;}}tokenMeshes.forEach((g,i)=>{
 if(!g.visible)return;
 const target=g.userData.target;
 if(target&&(!activeMove||activeMove.warrior!==g)){g.position.x=THREE.MathUtils.damp(g.position.x,target.x,12,delta);g.position.z=THREE.MathUtils.damp(g.position.z,target.z,12,delta);}
 const walking=!!g.userData.walking,phase=walking&&activeMove?.warrior===g?(activeMove.elapsed/activeMove.duration+activeMove.step)*Math.PI*2:time*2.1+i*.83,idle=time*2.1+i*.83;
 if(g.userData.landTime>0){g.userData.landTime=Math.max(0,g.userData.landTime-delta);g.position.y=.45+Math.sin((1-g.userData.landTime/.24)*Math.PI)*.065;}else if(!activeMove||activeMove.warrior!==g)g.position.y=THREE.MathUtils.damp(g.position.y,.45,14,delta);
 if(g.userData.torso){g.userData.torso.scale.y=1+(walking?Math.sin(phase*2)*.025:0);g.userData.torso.scale.x=1+(walking?Math.abs(Math.sin(phase))*.008:0);}
 if(g.userData.head){
  g.userData.head.rotation.x=THREE.MathUtils.damp(g.userData.head.rotation.x,walking?-.035+Math.sin(phase*2)*.025:Math.sin(idle)*.018,walking?9:4,delta);
  g.userData.head.rotation.z=THREE.MathUtils.damp(g.userData.head.rotation.z,walking?Math.sin(phase)*.018:Math.sin(idle*.7)*.012,5,delta);
 }
 if(g.userData.legs){
  g.userData.legs.forEach((leg,k)=>{const stride=Math.sin(phase+k*Math.PI);leg.rotation.x=THREE.MathUtils.damp(leg.rotation.x,walking?stride*.72:0,walking?20:9,delta);leg.rotation.z=THREE.MathUtils.damp(leg.rotation.z,walking?Math.cos(phase+k*Math.PI)*.055:0,walking?16:8,delta);});
  g.userData.arms.forEach((arm,k)=>{
   let swing=walking?Math.sin(phase+(1-k)*Math.PI)*.58:Math.sin(idle+k*Math.PI)*.018;
   if(g.userData.attackTime>0){const p=1-g.userData.attackTime/.66,slash=p<.32?-1.15:p<.68?1.35:-.18;swing+=k===1?slash:-slash*.72;}
   arm.rotation.x=THREE.MathUtils.damp(arm.rotation.x,swing,walking||g.userData.attackTime>0?18:5,delta);
   arm.rotation.z=THREE.MathUtils.damp(arm.rotation.z,walking?Math.sin(phase+(1-k)*Math.PI)*.055:0,6,delta);
  });
  if(g.userData.swords)g.userData.swords.forEach((sword,k)=>{
   const swing=walking?Math.sin(phase+(1-k)*Math.PI)*.075:0;
   sword.rotation.z=THREE.MathUtils.damp(sword.rotation.z,(k===0?-1:1)*.055+swing,7,delta);
  });
  if(g.userData.attackTime>0)g.userData.attackTime=Math.max(0,g.userData.attackTime-delta);
  if(g.userData.cape){
   g.userData.cape.rotation.x=THREE.MathUtils.damp(g.userData.cape.rotation.x,walking?-.08+Math.sin(phase*1.7)*.16:-.08+Math.sin(time*2+i)*.025,walking?9:5,delta);
   g.userData.cape.rotation.z=THREE.MathUtils.damp(g.userData.cape.rotation.z,walking?Math.sin(phase*1.15)*.07:0,walking?8:4,delta);
  }
 }
 const owner=players.findIndex(pl=>pl.color===g.userData.color);if(owner>=0){const facing=tokenFacingAngle(owner,g.userData.tokenIndex);g.rotation.y=THREE.MathUtils.damp(g.rotation.y,facing,walking?15:8,delta);}else g.rotation.y=THREE.MathUtils.damp(g.rotation.y,0,7,delta);
 const pulse=g.userData.legal?1+.06*Math.sin(time*7):1;
 g.scale.set(.9*pulse,.76*pulse,.9*pulse);
});renderer.render(scene,camera)}
function syncLobby(){
 document.querySelectorAll('[data-mode]').forEach(button=>button.classList.toggle('active',button.dataset.mode===gameMode));
 document.querySelectorAll('[data-count]').forEach(button=>button.classList.toggle('active',+button.dataset.count===count));
 document.querySelector('#difficultyRow').classList.toggle('hidden',gameMode!=='cpu');
 document.querySelector('#countLabel').textContent=gameMode==='cpu'?'TOTAL KINGDOMS (YOU + CPU)':'LOCAL PLAYERS';
 document.querySelector('#start').textContent=gameMode==='cpu'?'START VS COMPUTER':'START LOCAL MATCH';
 document.querySelector('#modeLabel').textContent=gameMode==='cpu'?'single player • vs computer':'a miniature world • local multiplayer';
}
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{gameMode=button.dataset.mode;if(gameMode==='cpu'&&count===4)count=2;syncLobby();}));
document.querySelectorAll('[data-count]').forEach(button=>button.addEventListener('click',()=>{count=+button.dataset.count;syncLobby();}));
document.querySelector('#difficulty').addEventListener('change',event=>{difficulty=event.target.value;});
document.querySelector('#openRules').addEventListener('click',()=>document.querySelector('#rulesOverlay').classList.remove('hidden'));
document.querySelector('#closeRules').addEventListener('click',()=>document.querySelector('#rulesOverlay').classList.add('hidden'));
const menuPages={play:'#playPage',troops:'#troopsPage',rank:'#rankPage',profile:'#profilePage'};
document.querySelectorAll('[data-nav]').forEach(button=>button.addEventListener('click',()=>{
 const tab=button.dataset.nav;
 if(!menuPages[tab])return;
 Object.entries(menuPages).forEach(([name,selector])=>document.querySelector(selector).classList.toggle('hidden',name!==tab));
 document.querySelectorAll('[data-nav]').forEach(item=>item.classList.toggle('active',item===button));
}));
document.querySelector('#rematch').addEventListener('click',()=>{gameStarted=false;startGameFromMenu();});
document.querySelector('#resultMenu').addEventListener('click',()=>{gameStarted=false;matchGeneration++;activeMove=null;rolling=false;dieThrowing=false;clearTimeout(cpuTimer);cpuTimer=null;document.querySelector('#resultOverlay').classList.add('hidden');document.querySelector('#setup').classList.remove('hidden');document.querySelector('#world').classList.add('hidden');document.querySelector('#hud').classList.add('hidden');document.querySelector('#bottomNav').classList.remove('hidden');window.__resetLudoStart?.();});
syncLobby();
let gameStarted=false;
function startGameFromMenu(){
 if(gameStarted)return;
 const setup=document.querySelector('#setup');
 const message=document.querySelector('#message');
 makePlayers();
 resetMobileCamera();
 gameStarted=true;
 setup.classList.add('hidden');
 document.querySelector('#resultOverlay').classList.add('hidden');
 document.querySelector('#world').classList.remove('hidden');
 document.querySelector('#hud').classList.remove('hidden');
 document.querySelector('#bottomNav').classList.add('hidden');
 document.querySelector('#roll').disabled=false;
 message.textContent=gameMode==='cpu'?'You are Red. Defeat the computer kingdoms.':'A six gets a token out of its base.';
 markLegal();
}
function scheduleComputerTurn(){
 clearTimeout(cpuTimer);cpuTimer=null;
 if(!gameStarted||gameOver||!players[turn]?.isCpu)return;
 document.querySelector('#message').textContent=NAMES[players[turn].color]+' computer is thinking…';
 cpuTimer=setTimeout(()=>{if(gameStarted&&!gameOver&&players[turn]?.isCpu&&dice===null&&!rolling)rollDice();},850);
}
document.querySelector('#roll').onclick=rollDice;
document.querySelector('#new').onclick=()=>{gameStarted=false;matchGeneration++;activeMove=null;rolling=false;dieThrowing=false;clearTimeout(cpuTimer);cpuTimer=null;resetMobileCamera();document.querySelector('#resultOverlay').classList.add('hidden');window.__resetLudoStart?.();document.querySelector('#setup').classList.remove('hidden');document.querySelector('#world').classList.add('hidden');document.querySelector('#hud').classList.add('hidden');document.querySelector('#bottomNav').classList.remove('hidden');document.querySelector('#roll').disabled=true;document.querySelector('#message').textContent='Choose a mode and start a new game.';document.querySelectorAll('[data-nav]').forEach(item=>item.classList.toggle('active',item.dataset.nav==='play'));Object.entries(menuPages).forEach(([name,selector])=>document.querySelector(selector).classList.toggle('hidden',name!=='play'));};
for(let i=0;i<16;i++){const color=Math.floor(i/4);tokenMeshes.push(makeToken(color,i%4));tokenMeshes[i].visible=false;}for(const token of tokenMeshes)token.traverse(o=>{if(o.isMesh)tokenPickables.push(o)});
window.__registerLudoStart(startGameFromMenu);
// Mobile compatibility fallback: preserve each material's real colour and diffuse maps,
// but avoid the Android standard/physical lighting shader that produced black surfaces.
if(IS_MOBILE){scene.fog=null;scene.traverse(o=>{if(!o.isMesh)return;const wasArray=Array.isArray(o.material),source=wasArray?o.material:[o.material];const converted=source.map(m=>{if(!m||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial))return m;return new THREE.MeshBasicMaterial({color:m.color?m.color.clone():0xffffff,map:o===arenaFloor?groundMaps.colorMap:null,alphaMap:null,vertexColors:!!m.vertexColors,side:m.side??THREE.FrontSide,transparent:!!m.transparent,opacity:m.opacity??1,alphaTest:m.alphaTest??0,depthWrite:m.depthWrite??true,depthTest:m.depthTest??true,wireframe:!!m.wireframe});});o.material=wasArray?converted:converted[0];});}
renderHud();animate();
