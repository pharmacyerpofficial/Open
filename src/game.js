
window.__ludoStartupStage='Three.js game module entered';
import * as THREE from 'three';
import { buildArenaVegetation } from './models/environment.js';
import { createWarriorFactory } from './models/warrior.js';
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
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc9e4);scene.fog=new THREE.Fog(0x9bc9e4,90,180);
const camera=new THREE.PerspectiveCamera(IS_MOBILE?52:38,innerWidth/innerHeight,.1,180);camera.position.set(12,34,14);camera.lookAt(0,0,0);const renderer=new THREE.WebGLRenderer({antialias:!IS_MOBILE,powerPreference:'high-performance',stencil:false,depth:true});renderer.setPixelRatio(Math.min(devicePixelRatio,IS_MOBILE?1.15:1.75));renderer.shadowMap.enabled=!IS_MOBILE;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.setClearColor(0x9bc9e4,1);renderer.info.autoReset=true;world.appendChild(renderer.domElement);
const composer=new EffectComposer(renderer);composer.setPixelRatio(IS_MOBILE?.62:1);composer.addPass(new RenderPass(scene,camera));const ssaoPass=new SSAOPass(scene,camera,Math.max(1,Math.floor(innerWidth*(IS_MOBILE?.62:1))),Math.max(1,Math.floor(innerHeight*(IS_MOBILE?.62:1))));ssaoPass.kernelRadius=IS_MOBILE?7:10;ssaoPass.minDistance=.001;ssaoPass.maxDistance=IS_MOBILE?.075:.11;composer.addPass(new OutputPass());
scene.add(new THREE.HemisphereLight(0xe7f2ff,0x526344,2.1));
scene.add(new THREE.AmbientLight(0xffffff,0.55));
const fill=new THREE.DirectionalLight(0xfff4df,1.65);fill.position.set(12,10,-10);scene.add(fill);
const sun=new THREE.DirectionalLight(0xfff1d9,3.0);sun.position.set(-9,18,12);sun.castShadow=!IS_MOBILE;sun.shadow.mapSize.set(IS_MOBILE?512:1280,IS_MOBILE?512:1280);sun.shadow.bias=-0.00018;sun.shadow.normalBias=0.025;sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=14;sun.shadow.camera.bottom=-14;scene.add(sun);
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
const arenaGroundMaterial=new THREE.MeshBasicMaterial({color:0x477d35,side:THREE.DoubleSide,fog:false,depthWrite:true});
// Use an unlit base for the mobile ground so the terrain cannot collapse to black
// when device lighting/shadow precision is limited; texture detail remains visible.
const arenaFloor=new THREE.Mesh(new THREE.PlaneGeometry(240,240),arenaGroundMaterial);arenaFloor.rotation.x=-Math.PI/2;arenaFloor.position.y=-.42;arenaFloor.frustumCulled=false;arenaFloor.receiveShadow=false;arenaFloor.renderOrder=-5;scene.add(arenaFloor);
// Open-world presentation: no enclosing arena ring, perimeter pillars,
// gatehouses, standards or stadium dressing.
// Floating grassy island with a layered earth/stone edge.
function roundedSlab(w,d,h,r,material,y){const sh=new THREE.Shape();sh.moveTo(-w/2+r,-d/2);sh.lineTo(w/2-r,-d/2);sh.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);sh.lineTo(w/2,d/2-r);sh.quadraticCurveTo(w/2,d/2,w/2-r,d/2);sh.lineTo(-w/2+r,d/2);sh.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);sh.lineTo(-w/2,-d/2+r);sh.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);const geo=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.075,bevelThickness:.075,curveSegments:12});geo.translate(0,0,-h/2);const mesh=new THREE.Mesh(geo,material);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh}
// Seamless ground replaces the raised square island and its visible stone rim.
const ground=arenaFloor;
// Repeated grass flecks share one instanced draw call.
const grassCount=IS_MOBILE?48:90;
const grassGeometry=new THREE.SphereGeometry(.035,12,8);
const grassMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,map:detailTextures.grass[0],normalMap:detailTextures.grass[1],roughnessMap:detailTextures.grass[2],normalScale:new THREE.Vector2(.12,.12)});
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
// No external stone perimeter: terrain continues naturally around the board.
// Track cells
const trackMeshes=[];
TRACK.forEach(([gx,gy],i)=>{const p=posCell(gx,gy);const m=mat(SAFE.has(i)?0xf4e6bd:0xf4f0e4,.58);box(.98,.12,.98,mat(0x68745f),p.x,.08,p.z);const tile=roundedTile(.88,.14,.11,m,p.x,.17,p.z);trackMeshes.push(tile);if(STARTS.includes(i)){const c=COLORS[STARTS.indexOf(i)];box(.69,.045,.69,mat(c,.38,.12),p.x,.275,p.z);const marker=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,10,32),gold);marker.rotation.x=-Math.PI/2;marker.position.set(p.x,.31,p.z);scene.add(marker)}if(STAR_COLORS.has(i)){const shape=new THREE.Shape();for(let k=0;k<10;k++){const a=Math.PI/2+k*Math.PI/5,r=k%2===0?.19:.085,x=Math.cos(a)*r,z=Math.sin(a)*r;if(k===0)shape.moveTo(x,z);else shape.lineTo(x,z)}shape.closePath();const star=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat(STAR_COLORS.get(i),.48));star.rotation.x=-Math.PI/2;star.position.set(p.x,.285,p.z);star.castShadow=true;scene.add(star)}});
// Home territories and lanes
const basesGroup=[],kingdomGlow=[];
BASES.forEach((arr,p)=>{const cx=p===0||p===3?-4.5:4.5,cz=p===0||p===1?-4.5:4.5;const glowMat=new THREE.MeshBasicMaterial({color:COLORS[p],transparent:true,opacity:.12,side:THREE.DoubleSide});const glowRing=new THREE.Mesh(new THREE.TorusGeometry(3.34,.028,6,96),glowMat);glowRing.rotation.x=Math.PI/2;glowRing.position.set(cx,.455,cz);scene.add(glowRing);kingdomGlow[p]={mesh:glowRing,material:glowMat};box(5.7,.28,5.7,mat(COLORS[p]),cx,.08,cz);box(4.9,.12,4.9,mat(0xe9dfc8,.88),cx,.28,cz);box(4.72,.035,4.72,mat(0xf7f0df,.78),cx,.355,cz);
 // Keep the home pads flush with the board: no miniature castle walls or perimeter rails.
 arr.forEach(([x,y])=>{const v=posCell(x,y);const ring=new THREE.Mesh(new THREE.TorusGeometry(.31,.045,8,24),mat(COLORS[p]));ring.rotation.x=-Math.PI/2;ring.position.set(v.x,.39,v.z);ring.castShadow=true;scene.add(ring);});
});
LANES.forEach((lane,p)=>lane.forEach(([x,y],i)=>{const v=posCell(x,y);box(.98,.13,.98,mat(0x596b50),v.x,.10,v.z);roundedTile(.88,.16,.11,mat(COLORS[p],.5,.08),v.x,.22,v.z);box(.66,.035,.66,mat(i===5?0xffe7a0:0xf5f1e5),v.x,.34,v.z);if(i===0){const ring=new THREE.Mesh(new THREE.TorusGeometry(.37,.035,8,24),gold);ring.rotation.x=-Math.PI/2;ring.position.set(v.x,.36,v.z);scene.add(ring)}}));
// Center finish platform and four colored wedges.
box(2.9,.3,2.9,darkstone,0,.12,0);box(2.65,.18,2.65,gold,0,.34,0);
const centerColors=COLORS.map(c=>mat(c));const wedges=[[-.67,-.67],[.67,-.67],[.67,.67],[-.67,.67]];
wedges.forEach(([x,z],i)=>box(1.28,.12,1.28,centerColors[i],x,.49,z));
const homeText=sphere(.22,mat(0xfff3c8),0,.65,0);homeText.scale.set(1,.18,1);
buildArenaVegetation({THREE,scene,IS_MOBILE,surfaceColorMap,surfaceNormalMap,mat});
// Natural open landscape: trees, shrubs and rocks frame the board without enclosing it.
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
const makeToken = createWarriorFactory({THREE,scene,IS_MOBILE,surfaceColorMap,surfaceNormalMap,fabricTextures,COLORS,box,sphere});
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
 const finished=pl.tokens.filter(value=>value===57).length;
 const onBoard=pl.tokens.filter(value=>value>=0&&value<57).length;
 const owner=pl.isCpu?'CPU · '+difficulty.toUpperCase():'YOU';
 playerPanel.innerHTML='<div class="turn-chip" aria-live="polite"><span class="turn-chip-dot" style="background:#'+COLORS[pl.color].toString(16).padStart(6,'0')+'"></span><b>'+NAMES[pl.color]+'</b><span>'+owner+'</span><i></i><span>'+onBoard+' ACTIVE</span><span>'+finished+'/4 HOME</span></div>';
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
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);ssaoPass.setSize(Math.max(1,Math.floor(w*(IS_MOBILE?.62:1))),Math.max(1,Math.floor(h*(IS_MOBILE?.62:1))));camera.aspect=w/h;camera.updateProjectionMatrix();const v=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const dist=IS_MOBILE?39:Math.max(9/v,9/(v*camera.aspect))*1.02;const dir=new THREE.Vector3(IS_MOBILE?12:17,IS_MOBILE?34:20,IS_MOBILE?14:21).normalize();camera.position.copy(dir.multiplyScalar(dist));camera.lookAt(0,0,0);}addEventListener('resize',resize);resize();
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

for(let i=0;i<16;i++){const color=Math.floor(i/4);tokenMeshes.push(makeToken(color,i%4));tokenMeshes[i].visible=false;}for(const token of tokenMeshes)token.traverse(o=>{if(o.isMesh)tokenPickables.push(o)});
window.__registerLudoStart(startGameFromMenu);
// Mobile compatibility fallback: preserve each material's real colour and diffuse maps,
// but avoid the Android standard/physical lighting shader that produced black surfaces.
if(IS_MOBILE){scene.fog=null;scene.traverse(o=>{if(!o.isMesh)return;const wasArray=Array.isArray(o.material),source=wasArray?o.material:[o.material];const converted=source.map(m=>{if(!m||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial))return m;return new THREE.MeshBasicMaterial({color:m.color?m.color.clone():0xffffff,map:(o===arenaFloor||o===grassInstances)?detailTextures.grass[0]:null,alphaMap:null,vertexColors:!!m.vertexColors,side:m.side??THREE.FrontSide,transparent:!!m.transparent,opacity:m.opacity??1,alphaTest:m.alphaTest??0,depthWrite:m.depthWrite??true,depthTest:m.depthTest??true,wireframe:!!m.wireframe});});o.material=wasArray?converted:converted[0];});}
renderHud();animate();
