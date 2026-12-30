import * as THREE from 'three';
import { buildArenaVegetation } from './models/environment.js';
import { createBoardScene } from './models/board.js';
import { createDiceModel } from './models/dice.js';
import { createWarriorFactory } from './models/warrior.js';
import { createMaterialSystem } from './models/materials.js';
import { updateWarriorPose } from './animations/warrior.js';
import { chooseCpuMove } from './ai.js';
import { createFrameClock } from './render-pacing.js';
import { createRoundedTileFactory } from './models/rounded-tile.js';
import { getLegalMoves, evaluateCombat, applyCombatOutcome, TROOP_BY_ID } from './tactical-rules.js';
import { createTacticalTroopFactory } from './models/tactical-troops.js';
import { updateTacticalPose } from './animations/tactical.js';
import { installTacticalLobby } from './tactical-lobby.js';
import { createTroopPreview } from './troop-preview.js';
import { createArenaGraphics } from './arena-graphics.js';
import { loadSculptedAssets, applyAssetQuality } from './models/sculpted-assets.js';
import { createTroopInstances,TROOP_PICK_LAYER } from './models/troop-instances.js';
import { createBakedLighting } from './models/baked-lighting.js';


async function bootGame(){
const yieldToBrowser=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
window.__ludoStartupStage='Three.js game module entered';
const setStartupStage=label=>{window.__ludoStartupStage=label;const status=document.querySelector('#startDiag');if(status)status.textContent='LOADING — '+label;};
const sculptedLoading=loadSculptedAssets();
await yieldToBrowser();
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

const hemisphere=new THREE.HemisphereLight(0xe7f2ff,0x526344,2.1);scene.add(hemisphere);
const ambient=new THREE.AmbientLight(0xffffff,0.55);scene.add(ambient);
const fill=new THREE.DirectionalLight(0xfff4df,1.65);fill.position.set(12,10,-10);scene.add(fill);
const sun=new THREE.DirectionalLight(0xfff1d9,3.0);sun.position.set(-9,18,12);sun.castShadow=!IS_MOBILE;sun.shadow.mapSize.set(IS_MOBILE?768:1280,IS_MOBILE?768:1280);sun.shadow.bias=-0.00018;sun.shadow.normalBias=0.025;sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=14;sun.shadow.camera.bottom=-14;scene.add(sun);
setStartupStage('Preparing arena materials');
await yieldToBrowser();
setStartupStage('Generating procedural ground maps');
const {groundMaps,surfaceColorMap,surfaceNormalMap,surfaceRoughnessMap,mat,grass,grass2,pathmat,stone,darkstone,wood,gold,detailTextures,fabricTextures}=createMaterialSystem({THREE,renderer,IS_MOBILE});
setStartupStage('Arena materials ready');

const boxGeometryCache=new Map(),sphereGeometryCache=new Map();function box(w,h,d,m,x,y,z,parent=scene){const key=[w,h,d].join(':');if(!boxGeometryCache.has(key))boxGeometryCache.set(key,new THREE.BoxGeometry(w,h,d));const o=new THREE.Mesh(boxGeometryCache.get(key),m);o.position.set(x,y,z);o.castShadow=!IS_MOBILE;o.receiveShadow=!IS_MOBILE;parent.add(o);return o}
function sphere(r,m,x,y,z,parent=scene){const key=String(r);if(!sphereGeometryCache.has(key))sphereGeometryCache.set(key,new THREE.SphereGeometry(r,12,8));const o=new THREE.Mesh(sphereGeometryCache.get(key),m);o.position.set(x,y,z);o.castShadow=!IS_MOBILE;o.receiveShadow=!IS_MOBILE;parent.add(o);return o}
const roundedTile=createRoundedTileFactory({THREE,IS_MOBILE,scene});
function posCell(x,y){return new THREE.Vector3(x-7,0,y-7)}
setStartupStage('Loading handmade 3D miniatures');
const sculptedAssets=await sculptedLoading;
window.__ludoAssetStats={loaded:Object.keys(sculptedAssets).sort()};
setStartupStage('Building arena board');
await yieldToBrowser();
const boardModelAssembly=createBoardScene({THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,roundedTile,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone,sculptedAssets});
const {arenaFloor,grassInstances,trackMeshes,basesGroup,kingdomGlow,batchStaticScene,slots:boardModelSlots,replacePart:replaceBoardPart}=boardModelAssembly;
window.__ludoModels={board:boardModelSlots,replaceBoardPart,registerBoardVariant:(name,variant,builder)=>boardModelAssembly.registerVariant(name,variant,builder),setBoardVariant:(name,variant)=>boardModelAssembly.setVariant(name,variant),environment:null,replaceEnvironmentPart:null,registerEnvironmentVariant:null,setEnvironmentVariant:null};
await yieldToBrowser();
setStartupStage('Building arena environment');
await yieldToBrowser();
// Defer decorative vegetation until after the first playable frame.
// The board itself is batched now; scenery is attached during idle time.
batchStaticScene();
setStartupStage('Finalizing arena scene');
await yieldToBrowser();
// Tiny fence posts around the colored gardens.
const tokenMeshes=[],classicTokens=[],tacticalTokens=[];const troopInstances=createTroopInstances(THREE,scene);window.__ludoInstanceStats=troopInstances.stats;let players=[],count=2,turn=0,dice=null,lastRoll=0,selected=null,rolling=false,gameOver=false,gameMode='cpu',difficulty='normal',cpuTimer=null,matchGeneration=0;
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
const dieMaterial=new THREE.MeshPhysicalMaterial({color:0xffffff,map:dieTexture,roughness:.88,metalness:0,clearcoat:0,envMapIntensity:.12});
const dieEdgeMaterial=new THREE.MeshPhysicalMaterial({color:0xb8893f,roughness:.92,metalness:0,clearcoat:0,envMapIntensity:.12});
const dieTargetColor=new THREE.Color(0xffffff),dieTargetEdgeColor=new THREE.Color(0xb8893f);
const dieCoatUniforms={uCoatColor:{value:new THREE.Color(COLORS[0])},uCoatProgress:{value:1},uCoatDirection:{value:1}};
let dieCoatOwner=-1,dieCoatElapsed=0;
dieMaterial.transparent=false;dieMaterial.opacity=1;dieMaterial.depthWrite=true;
dieEdgeMaterial.transparent=false;dieEdgeMaterial.opacity=1;dieEdgeMaterial.depthWrite=true;dieEdgeMaterial.metalness=0;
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
const {dieGroup,diePips,dieCube,dieColorMotes,dieFaceNormals,setDieFace}=createDiceModel({THREE,IS_MOBILE,scene,dieMaterial,dieEdgeMaterial});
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
const ventRim=new THREE.Mesh(new THREE.TorusGeometry(.205,.025,10,48),new THREE.MeshStandardMaterial({color:0xe5a52e,metalness:0,roughness:.9,emissive:0x8b4c08,emissiveIntensity:.8}));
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
const makeTacticalToken=createTacticalTroopFactory({THREE,scene,IS_MOBILE,COLORS,detailTextures,fabricTextures,sculptedAssets});
let browserStorage;try{browserStorage=window.localStorage}catch{}
const graphics=createArenaGraphics({THREE,renderer,scene,camera,mobile:IS_MOBILE,lights:[hemisphere,ambient,fill,sun],storage:browserStorage});
window.__ludoGraphics=graphics.stats;
const bakedLighting=createBakedLighting(THREE);window.__ludoBaked=bakedLighting.stats;
const graphicsSelect=document.querySelector('#graphicsQuality'),matchGraphics=document.querySelector('#matchGraphics');graphicsSelect.value=matchGraphics.value=graphics.quality;
const groundBasic=arenaFloor.material,groundColor=detailTextures.grass[0].clone(),groundNormal=detailTextures.grass[1].clone(),groundRough=detailTextures.grass[2].clone(),groundAO=detailTextures.grass[3].clone();
for(const map of [groundColor,groundNormal,groundRough,groundAO])map.repeat.set(9,9);
const groundPBR=new THREE.MeshStandardMaterial({color:0x77a94b,vertexColors:true,map:groundColor,normalMap:groundNormal,roughnessMap:groundRough,aoMap:groundAO,aoMapIntensity:.8,normalScale:new THREE.Vector2(.20,.20),roughness:1,side:THREE.DoubleSide,fog:false});
const troopPreview=createTroopPreview({THREE,container:document.querySelector('#troopPreview'),label:document.querySelector('#troopPreviewName'),fallback:document.querySelector('#troopPreviewFallback'),detailTextures,fabricTextures,sculptedAssets});
const lobby=installTacticalLobby({doc:document,storage:browserStorage,onPreview:id=>troopPreview.select(id),onMove:t=>{if(!players[turn]?.isCpu)moveToken(t)}});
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
 // Combat poses face the rival until the bloodless clash resolves.
 if(activeCombat){const {move,outcome}=activeCombat;let rival=null;
  if(move.p===player&&move.t===t)rival=outcome.defenders[0];
  else if(outcome.defenders.some(d=>d.player===player&&d.token===t))rival={player:move.p,token:move.t};
  if(rival){const self=tokenMeshes[players[player].color*4+t],other=tokenMeshes[players[rival.player].color*4+rival.token];if(self&&other){const dx=other.position.x-self.position.x,dz=other.position.z-self.position.z;if(Math.abs(dx)+Math.abs(dz)>.015)return Math.atan2(dx,dz);}}
 }
 // While a step is in progress, face the actual destination tile being approached.
 if(activeMove&&activeMove.p===player&&activeMove.t===t&&activeMove.warrior.userData.walking){from=activeMove.fromPos;to=activeMove.toPos;}
 else if(v<0){from=homePosition(color,t);to=new THREE.Vector3(0,0,0);}
 else if(v>=57){from=tokenPosition(player,t);to=new THREE.Vector3(0,0,0);}
 else {from=posCell(...tokenCell(color,v));to=posCell(...tokenCell(color,Math.min(57,v+1)));}
 const dx=to.x-from.x,dz=to.z-from.z;
 return Math.abs(dx)+Math.abs(dz)<.001?0:Math.atan2(dx,dz);
}
function updateTokenPositions(){players.forEach((pl,p)=>pl.tokens.forEach((v,t)=>{const g=tokenMeshes[pl.color*4+t];if(!g)return;const q=tokenPosition(p,t);g.userData.target=q;g.position.y=.45;g.userData.onBoard=v>=0;}))}
function makePlayers(){troopInstances.clear();graphics.reset();matchGeneration++;activeMove=null;activeCombat=null;rolling=false;dieThrowing=false;
 const slots=count===2?[0,2]:count===3?[0,1,2]:[0,1,2,3],classes=lobby.ruleset==='tactical'?lobby.deck:null;
 players=slots.map((color,index)=>({color,tokens:[-1,-1,-1,-1],classes:classes?[...classes]:null,isCpu:gameMode==='cpu'&&index>0}));
 turn=0;dice=null;lastRoll=0;selected=null;gameOver=false;clearTimeout(cpuTimer);cpuTimer=null;document.querySelector('#resultOverlay')?.classList.add('hidden');
 for(const g of [...classicTokens,...tacticalTokens])if(g)g.visible=false;
 tokenMeshes.length=0;tokenPickables.length=0;
 for(const pl of players)for(let t=0;t<4;t++){
  const index=pl.color*4+t,id=pl.classes?.[t],cache=id?tacticalTokens:classicTokens;
  let g=cache[index];
  if(!g||(id&&g.userData.troop!==id)){
   if(g){scene.remove(g);g.userData.aura?.material.dispose();}
   g=id?makeTacticalToken(pl.color,t,id):makeToken(pl.color,t);cache[index]=g;
  }
  if(id)makeTacticalToken.applyQuality(g,graphics.quality==='cinematic'||graphics.quality==='balanced'&&graphics.stats.hdr);
  tokenMeshes[index]=g;g.visible=true;g.userData.walking=false;g.userData.attackTime=0;g.userData.landTime=0;g.userData.abilityTime=0;g.userData.target=homePosition(pl.color,t);g.position.copy(g.userData.target);g.position.y=.45;
  g.traverse(o=>{if(o.isMesh&&o!==g.userData.aura)tokenPickables.push(o)});
 }
 renderHud();updateTokenPositions();troopInstances.rebuild(tokenMeshes);
}
function legalMoves(){return getLegalMoves({players,playerIndex:turn,roll:dice,starts:STARTS,safeSquares:SAFE}).map(m=>({...m,t:m.token,v:m.from}));}
function renderTroopMoves(){lobby.renderMoves(players[turn],dice,legalMoves(),rolling||gameOver||!!players[turn]?.isCpu);}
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
  renderTroopMoves();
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
 document.querySelector('#roll').disabled=gameOver||dice!==null||rolling||pl.isCpu;
 const finished=pl.tokens.filter(value=>value===57).length;
 const onBoard=pl.tokens.filter(value=>value>=0&&value<57).length;
 const owner=pl.isCpu?'CPU · '+difficulty.toUpperCase():'YOU';
 playerPanel.innerHTML='<div class="turn-chip" aria-live="polite"><span class="turn-chip-dot" style="background:#'+COLORS[pl.color].toString(16).padStart(6,'0')+'"></span><b>'+NAMES[pl.color]+'</b><span>'+owner+'</span><i></i><span>'+onBoard+' ACTIVE</span><span>'+finished+'/4 HOME</span></div>';
 placeTurnDie();
 renderTroopMoves();
}
function finishTurn(extra=false){dice=null;selected=null;if(!extra)turn=(turn+1)%players.length;renderHud();markLegal();scheduleComputerTurn()}
let activeMove=null,activeCombat=null;
function troopLabel(id){return TROOP_BY_ID[id]?.name??'Warrior';}
function moveToken(t){
 if(dice===null||rolling||activeMove||activeCombat)return;
 const move=legalMoves().find(m=>m.t===t);if(!move)return;
 const p=turn,{from,steps,to:target}=move,roll=dice,extraSix=roll===6,warrior=tokenMeshes[players[p].color*4+t],troop=TROOP_BY_ID[warrior.userData.troop];
 dice=null;rolling=true;selected=t;warrior.userData.walking=true;
 if(troop)document.querySelector('#message').textContent=troop.name+' moving '+steps+' step'+(steps===1?'':'s');
 players[p].tokens[t]=from===-1?0:from+1;const dest=tokenPosition(p,t);dest.y=.45;warrior.userData.target=dest.clone();
 activeMove={p,t,from,steps,target,roll,extraSix,warrior,step:0,elapsed:0,duration:troop?.tempo??.48,fromPos:warrior.position.clone(),toPos:dest};renderTroopMoves();
}
function completeMove(m,outcome){
 const didCapture=applyCombatOutcome(players,m.p,m.t,outcome);
 if(didCapture&&!outcome.tactical)m.warrior.userData.attackTime=.66;
 if(outcome)updateTokenPositions();
 const winner=players[m.p],won=winner.tokens.every(v=>v===57);
 rolling=false;selected=null;activeMove=null;activeCombat=null;
 if(won){gameOver=true;lobby.recordMatch(m.p===0);renderHud();document.querySelector('#resultTitle').textContent=NAMES[winner.color]+' wins the kingdom!';document.querySelector('#resultSubtitle').textContent=winner.isCpu?'The computer claimed all four home positions.':gameMode==='cpu'?'You brought all four warriors home.':NAMES[winner.color]+' brought all four warriors home.';document.querySelector('#resultOverlay').classList.remove('hidden');clearTimeout(cpuTimer);}
 else finishTurn(m.extraSix||didCapture||m.target===57);
}
function beginCombat(m,outcome){
 activeMove=null;activeCombat={move:m,outcome,elapsed:0};
 m.warrior.userData.attackTime=.66;m.warrior.userData.abilityTime=.72;
 for(const d of outcome.defenders){const defender=tokenMeshes[players[d.player].color*4+d.token];if(defender){defender.userData.attackTime=.66;defender.userData.abilityTime=.72;}}
 const enemy=outcome.defenders.map(d=>troopLabel(d.id)).join(', ');
 document.querySelector('#message').textContent=troopLabel(outcome.attacker)+' attacks '+enemy+' • rolled '+outcome.roll+', needs '+outcome.threshold;
 graphics.burst(m.warrior.position,COLORS[players[m.p].color],20);
}
function advanceCombat(delta){
 if(!activeCombat)return;
 activeCombat.elapsed+=delta;
 if(activeCombat.elapsed<.70)return;
 const {move:m,outcome}=activeCombat;
 document.querySelector('#message').textContent=outcome.kind==='capture'?troopLabel(outcome.attacker)+' wins the clash! Rival returns to base.':troopLabel(outcome.defenders[0].id)+' defends! Attacker returns to base.';
 graphics.burst(m.warrior.position,outcome.kind==='capture'?COLORS[players[m.p].color]:COLORS[players[outcome.defenders[0].player].color],28);
 completeMove(m,outcome);
}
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
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;if(IS_MOBILE&&w/h>1.2)camera.setViewOffset(w,h,Math.round(w*.075),Math.round(h*.047),w,h);else if(IS_MOBILE)camera.setViewOffset(w,h,0,Math.round(h*.035),w,h);else camera.clearViewOffset();camera.updateProjectionMatrix();graphics.resize(w,h);const v=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const dist=IS_MOBILE?27:Math.max(9/v,9/(v*camera.aspect))*1.02;const dir=new THREE.Vector3(IS_MOBILE?12:17,IS_MOBILE?34:20,IS_MOBILE?14:21).normalize();camera.position.copy(dir.multiplyScalar(dist));camera.lookAt(0,0,0);}addEventListener('resize',resize);resize();
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),tokenPickables=[];raycaster.layers.enable(TROOP_PICK_LAYER);
function setPointerRay(e){const r=renderer.domElement.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-(e.clientY-r.top)/r.height*2+1;raycaster.setFromCamera(pointer,camera);}
renderer.domElement.addEventListener('pointerdown',e=>{
 if(dieDragging||!players.length||players[turn]?.isCpu)return;
 setPointerRay(e);
 const tokenHits=raycaster.intersectObjects(tokenPickables.filter(o=>o.visible),true);
 // Once the die has been rolled, an actual ray hit on a legal troop must
 // win over the generous screen-space dice hit radius near the board center.
 if(dice!==null&&!rolling&&!gameOver&&tokenHits.length){
  for(const hit of tokenHits){let obj=hit.object;while(obj&&obj.userData.tokenIndex===undefined&&obj.parent)obj=obj.parent;
   if(obj?.userData.legal&&players[turn]?.color===obj.userData.color){e.preventDefault();e.stopImmediatePropagation();moveToken(obj.userData.tokenIndex);return;}}
 }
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
 let cameraRadius=IS_MOBILE?(camera.aspect>1.2?27:41):THREE.MathUtils.clamp(initialSpherical.radius,13,42);
 let cameraTheta=initialSpherical.theta;
 // Keep the camera above the board: never allow an underside/back-of-board view.
 let cameraPhi=IS_MOBILE?THREE.MathUtils.degToRad(45):THREE.MathUtils.clamp(initialSpherical.phi,THREE.MathUtils.degToRad(45),THREE.MathUtils.degToRad(75));
 const minCameraDistance=()=>IS_MOBILE?(camera.aspect>1.2?23:36):15,MAX_CAMERA_DISTANCE=IS_MOBILE?54:36;
 const MIN_CAMERA_PHI=THREE.MathUtils.degToRad(45),MAX_CAMERA_PHI=THREE.MathUtils.degToRad(75);
 function updateOrbitCamera(){cameraRadius=THREE.MathUtils.clamp(cameraRadius,minCameraDistance(),MAX_CAMERA_DISTANCE);cameraPhi=THREE.MathUtils.clamp(cameraPhi,MIN_CAMERA_PHI,MAX_CAMERA_PHI);camera.position.setFromSpherical(new THREE.Spherical(cameraRadius,cameraPhi,cameraTheta)).add(cameraTarget);camera.lookAt(cameraTarget);}
  function resetMobileCamera(){if(!IS_MOBILE)return;cameraRadius=camera.aspect>1.2?29:Math.min(MAX_CAMERA_DISTANCE,Math.max(41,41*.52/camera.aspect));cameraTheta=initialSpherical.theta;cameraPhi=THREE.MathUtils.degToRad(camera.aspect>1.2?50:45);updateOrbitCamera();}
 updateOrbitCamera();
 addEventListener('resize',()=>{if(IS_MOBILE)resetMobileCamera();else updateOrbitCamera();});
 function pointerDistance(){const p=[...activePointers.values()];return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}
 renderer.domElement.style.touchAction='none';
 renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
 renderer.domElement.addEventListener('pointerdown',e=>{if(dieDragging)return;renderer.domElement.setPointerCapture(e.pointerId);activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size===1)gesture={kind:'orbit',x:e.clientX,y:e.clientY,theta:cameraTheta,phi:cameraPhi};else if(activePointers.size===2)gesture={kind:'pinch',distance:Math.max(1,pointerDistance()),radius:cameraRadius};});
 renderer.domElement.addEventListener('pointermove',e=>{if(dieDragging||!activePointers.has(e.pointerId))return;activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size>=2&&gesture?.kind==='pinch'){const ratio=gesture.distance/Math.max(1,pointerDistance());cameraRadius=gesture.radius*ratio;updateOrbitCamera();}else if(activePointers.size===1&&gesture?.kind==='orbit'){const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;cameraTheta=gesture.theta-dx*.008;cameraPhi=gesture.phi+dy*.008;updateOrbitCamera();}});
 function endPointer(e){activePointers.delete(e.pointerId);if(activePointers.size===1){const p=[...activePointers.values()][0];gesture={kind:'orbit',x:p.x,y:p.y,theta:cameraTheta,phi:cameraPhi};}else if(activePointers.size===2){gesture={kind:'pinch',distance:Math.max(1,pointerDistance()),radius:cameraRadius};}else gesture=null;}
 renderer.domElement.addEventListener('pointerup',endPointer);renderer.domElement.addEventListener('pointercancel',endPointer);
 renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();cameraRadius*=e.deltaY>0?1.10:.90;updateOrbitCamera();},{passive:false});
 const frameClock=createFrameClock(IS_MOBILE?30:60,.10);
 function animate(now=0){requestAnimationFrame(animate);if(!gameStarted||document.hidden){frameClock.reset();return;}const delta=frameClock.tick(now);if(delta===null)return;const time=now*.001;if(dieCoatUniforms.uCoatProgress.value<100){dieCoatElapsed=Math.min(2,dieCoatElapsed+delta);dieCoatUniforms.uCoatProgress.value=Math.min(100,dieCoatElapsed*50);}kingdomGlow.forEach((entry,i)=>{const active=players[turn]?.color===i;const pulse=.5+.5*Math.sin(time*2.1+i*.7);entry.material.opacity=active?.105+pulse*.075:.035;entry.mesh.scale.setScalar(active?1+pulse*.006:1);});dieColorMotes.forEach((m,i)=>{const a=m.userData.seed+time*(.55+(i%4)*.08),u=m.userData.phase,radius=.39+.025*Math.sin(time*2+i);m.position.set(Math.cos(a)*radius,Math.sin(a*1.7+u*6)*.36,Math.sin(a)*radius);m.material.opacity=dieGroup.visible&&!dieThrowing?.48+.3*Math.sin(time*3+i):0;m.scale.setScalar(.55+.45*(.5+.5*Math.sin(time*4+i)));});if(dieGroup.visible&&!dieThrowing&&!dieDragging){dieGroup.position.x=0;dieGroup.position.z=0;dieGroup.position.y=dieHome.y+Math.sin(time*2.15)*.12;dieGroup.rotation.y= Math.sin(time*.75)*.12;}if(dieGroup.visible){dieVent.visible=true;const pulse=.5+.5*Math.sin(time*3.2);plumeNoiseUniforms.uTime.value=time;ventRim.material.emissiveIntensity=.45+pulse*.8;ventInner.material.opacity=.48+pulse*.42;ventPlume.material.opacity=.28+pulse*.12;ventPlume.scale.x=ventPlume.scale.z=.96+pulse*.18;airRings.forEach((ring,i)=>{ring.rotation.z=time*(i%2?-.72:.58);ring.scale.setScalar(.88+.12*Math.sin(time*2.4+i));ring.material.opacity=.34+.24*(.5+.5*Math.sin(time*3+i));});ventSparkles.forEach((p,i)=>{const phase=(time*.48+p.userData.phase)%1;const a=i*2.399+time*.35;p.position.set(Math.cos(a)*(.075+phase*.16),.12+phase*.98,Math.sin(a)*(.075+phase*.16));p.scale.setScalar(.45+.55*Math.sin(phase*Math.PI));});}else dieVent.visible=false;if(activeMove){const m=activeMove;m.elapsed+=delta;const progress=Math.min(1,m.elapsed/m.duration),eased=progress*progress*(3-2*progress);m.warrior.position.lerpVectors(m.fromPos,m.toPos,eased);m.warrior.position.y=.45+Math.sin(progress*Math.PI)*.075+Math.sin(progress*Math.PI*2)*.018;if(progress>=1){m.warrior.position.copy(m.toPos);m.warrior.position.y=.45;m.step++;updateTokenPositions();if(m.step<m.steps){m.elapsed=0;m.fromPos=m.toPos.clone();players[m.p].tokens[m.t]=m.from===-1?m.step:Math.min(57,m.from+m.step+1);m.toPos=tokenPosition(m.p,m.t);m.toPos.y=.45;m.warrior.userData.target=m.toPos.clone();}else{players[m.p].tokens[m.t]=m.target;m.warrior.userData.walking=false;m.warrior.userData.landTime=.24;m.warrior.userData.legs.forEach(v=>v.rotation.x=0);m.warrior.userData.arms.forEach(v=>v.rotation.x=0);const outcome=evaluateCombat({players,playerIndex:m.p,token:m.t,to:m.target,roll:m.roll,starts:STARTS,safeSquares:SAFE});
 if(outcome?.tactical){beginCombat(m,outcome);}else{graphics.burst(m.warrior.position,COLORS[players[m.p].color],outcome||m.target===57?28:12);completeMove(m,outcome);}}}}advanceCombat(delta);if(dieMoveActive&&!dieDragging&&!dieThrowing){dieGroup.position.x=THREE.MathUtils.damp(dieGroup.position.x,dieMoveTarget.x,3.8,delta);dieGroup.position.z=THREE.MathUtils.damp(dieGroup.position.z,dieMoveTarget.z,3.8,delta);dieGroup.position.y=THREE.MathUtils.damp(dieGroup.position.y,dieMoveTarget.y,3.8,delta);if(Math.abs(dieGroup.position.x-dieMoveTarget.x)+Math.abs(dieGroup.position.z-dieMoveTarget.z)<.025){dieGroup.position.copy(dieMoveTarget);dieMoveActive=false;}}tokenMeshes.forEach((g,i)=>{
 if(!g.visible)return;
 const target=g.userData.target;
 if(target&&(!activeMove||activeMove.warrior!==g)){g.position.x=THREE.MathUtils.damp(g.position.x,target.x,12,delta);g.position.z=THREE.MathUtils.damp(g.position.z,target.z,12,delta);}
 const walking=!!g.userData.walking,phase=walking&&activeMove?.warrior===g?(activeMove.elapsed/activeMove.duration+activeMove.step)*Math.PI*2:time*2.1+i*.83,idle=time*2.1+i*.83;
 if(g.userData.landTime>0){g.userData.landTime=Math.max(0,g.userData.landTime-delta);g.position.y=.45+Math.sin((1-g.userData.landTime/.24)*Math.PI)*.065;}else if(!activeMove||activeMove.warrior!==g)g.position.y=THREE.MathUtils.damp(g.position.y,.45,14,delta);
 if(g.userData.troop)updateTacticalPose({THREE,warrior:g,time,delta,walking,phase,idle});else updateWarriorPose({THREE,warrior:g,time,delta,walking,phase,idle});
 const owner=players.findIndex(pl=>pl.color===g.userData.color);if(owner>=0){const facing=tokenFacingAngle(owner,g.userData.tokenIndex);g.rotation.y=THREE.MathUtils.damp(g.rotation.y,facing,walking?15:8,delta);}else g.rotation.y=THREE.MathUtils.damp(g.rotation.y,0,7,delta);
 const pulse=g.userData.legal?1+.06*Math.sin(time*7):1;
 g.scale.set(.9*pulse,.76*pulse,.9*pulse);
});troopInstances.update();graphics.render(time,delta,tokenMeshes)}
function syncLobby(){
 document.querySelectorAll('[data-mode]').forEach(button=>button.classList.toggle('active',button.dataset.mode===gameMode));
 document.querySelectorAll('[data-count]').forEach(button=>button.classList.toggle('active',+button.dataset.count===count));
 document.querySelector('#difficultyRow').classList.toggle('hidden',gameMode!=='cpu');
 document.querySelector('#countLabel').textContent=gameMode==='cpu'?'TOTAL KINGDOMS (YOU + CPU)':'LOCAL PLAYERS';
 document.querySelector('#start').textContent=gameMode==='cpu'?'START VS COMPUTER':'START LOCAL MATCH';
 document.querySelector('#modeLabel').textContent=(lobby.ruleset==='tactical'?'tactical':'classic')+' • '+(gameMode==='cpu'?'vs computer':'local multiplayer');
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
 if(tab==='troops')troopPreview.start();else troopPreview.stop();
}));
document.querySelector('#rematch').addEventListener('click',()=>{gameStarted=false;startGameFromMenu();});
document.querySelector('#resultMenu').addEventListener('click',()=>{gameStarted=false;matchGeneration++;activeMove=null;activeCombat=null;rolling=false;dieThrowing=false;clearTimeout(cpuTimer);cpuTimer=null;document.querySelector('#resultOverlay').classList.add('hidden');document.querySelector('#setup').classList.remove('hidden');document.querySelector('#world').classList.add('hidden');document.querySelector('#hud').classList.add('hidden');document.querySelector('#bottomNav').classList.remove('hidden');window.__resetLudoStart?.();});
syncLobby();
let gameStarted=false;
function startGameFromMenu(){
 if(gameStarted)return;
 const setup=document.querySelector('#setup');
 const message=document.querySelector('#message');
 syncLobby();
 troopPreview.stop();
 applyGraphics();
 makePlayers();
 resetMobileCamera();
 gameStarted=true;
 setup.classList.add('hidden');
 document.querySelector('#resultOverlay').classList.add('hidden');
 document.querySelector('#world').classList.remove('hidden');
 document.querySelector('#hud').classList.remove('hidden');
 document.querySelector('#hud').classList.toggle('tactical-mode',lobby.ruleset==='tactical');
 document.querySelector('#bottomNav').classList.add('hidden');
 document.querySelector('#roll').disabled=false;
 message.textContent=lobby.ruleset==='tactical'?'Tactical battle: dice control movement. Class counters decide attacks on enemy landings.':gameMode==='cpu'?'You are Red. Defeat the computer kingdoms.':'A six gets a token out of its base.';
 markLegal();
}
function scheduleComputerTurn(){
 clearTimeout(cpuTimer);cpuTimer=null;
 if(!gameStarted||gameOver||!players[turn]?.isCpu)return;
 document.querySelector('#message').textContent=NAMES[players[turn].color]+' computer is thinking…';
 cpuTimer=setTimeout(()=>{if(gameStarted&&!gameOver&&players[turn]?.isCpu&&dice===null&&!rolling)rollDice();},850);
}
document.querySelector('#roll').onclick=()=>{if(!players[turn]?.isCpu)rollDice();};

// Deterministic scenario only in the separately built browser integration
// fixture. The normal production bundle excludes this entire block.
if(import.meta.env.MODE==='combat-test'){
 window.__ludoCombatTest={
  setup(attacker,defender,roll){
   if(!gameStarted||players.length!==2||gameMode!=='local'||lobby.ruleset!=='tactical')throw new Error('Start two-player tactical local match first');
   makePlayers();
   const t=players[0].classes.indexOf(attacker),u=players[1].classes.indexOf(defender);
   if(t<0||u<0)throw new Error('Choose the test classes in the deck');
   players[0].tokens[t]=11-roll;players[1].tokens[u]=37;dice=roll;lastRoll=roll;
   updateTokenPositions();for(const g of tokenMeshes){if(g?.userData.target){g.position.copy(g.userData.target);g.position.y=.45;}}
   renderHud();markLegal();return {t,u};
  },
  screenPoint(p,t){
   const g=tokenMeshes[players[p].color*4+t];g.updateMatrixWorld(true);camera.updateMatrixWorld(true);
   const rect=renderer.domElement.getBoundingClientRect(),testRay=new THREE.Raycaster();testRay.layers.enable(TROOP_PICK_LAYER);
   const candidates=[];
   g.traverse(o=>{if(o.isMesh&&o.visible&&o!==g.userData.aura){const point=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());point.project(camera);candidates.push(point);}});
   for(const point of candidates){testRay.setFromCamera(new THREE.Vector2(point.x,point.y),camera);
    const first=testRay.intersectObjects(tokenPickables.filter(o=>o.visible),true)[0];let owner=first?.object;while(owner&&owner.userData.tokenIndex===undefined&&owner.parent)owner=owner.parent;
    if(owner===g)return {x:rect.left+(point.x*.5+.5)*rect.width,y:rect.top+(-point.y*.5+.5)*rect.height,found:true};}
   throw new Error('No pickable point on troop');
  },
  state(){return {players:players.map(p=>[...p.tokens]),turn,rolling,combat:activeCombat?.outcome.kind??null,message:document.querySelector('#message').textContent};}
 };
}
window.__registerLudoStart(startGameFromMenu);
// Mobile compatibility fallback: preserve each material's real colour and diffuse maps,
// but avoid the Android standard/physical lighting shader that produced black surfaces.
const mobileMaterials=new Map(),convertedMaterials=new Map(),scenicMaterials=new Map(),shadowDefaults=new Map();
if(IS_MOBILE){
 scene.fog=null;
 scene.traverse(o=>{
  if(!o.isMesh||o===arenaFloor)return;
  const original=o.material,source=Array.isArray(original)?original:[original];
  const converted=source.map(m=>{
   if(!m||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial))return m;
   if(!convertedMaterials.has(m))convertedMaterials.set(m,new THREE.MeshBasicMaterial({color:m.color?.clone()??0xffffff,map:m.map?.isDataTexture?m.map:null,vertexColors:!!m.vertexColors,side:m.side,transparent:!!m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,depthWrite:m.depthWrite,depthTest:m.depthTest,wireframe:!!m.wireframe}));
   return convertedMaterials.get(m);
  });
  if(converted.some((m,i)=>m!==source[i]))mobileMaterials.set(o,{original,fallback:Array.isArray(original)?converted:converted[0]});
 });
}
// Scenic meshes share baked colors in the fast mode and PBR lighting in the
// explicit cinematic mode. Large lake/backdrop planes never cast shadows.
function applySceneryLighting(cinematic){
 const environment=window.__ludoModels.environment;
 const roots=[boardModelSlots.ground.value.dressing,...Object.values(environment||{}).map(slot=>slot.group)];
 for(const root of roots){if(!root)continue;root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  if(applyAssetQuality(mesh,cinematic))return;
  if(!scenicMaterials.has(mesh)&&mesh.material.isMeshBasicMaterial&&!mesh.material.transparent){
   const base=mesh.material,lit=new THREE.MeshStandardMaterial({color:base.color,map:base.map,vertexColors:base.vertexColors,roughness:.87,side:base.side});
   scenicMaterials.set(mesh,{base,lit});
  }
  const pair=scenicMaterials.get(mesh);if(pair)mesh.material=cinematic?pair.lit:pair.base;
  mesh.castShadow=cinematic;mesh.receiveShadow=cinematic;
 });}
 for(const name of ['track','territories','lanes','center'])boardModelSlots[name].group.traverse(mesh=>{
   if(!mesh.isMesh||mesh.material?.transparent)return;
   if(!shadowDefaults.has(mesh))shadowDefaults.set(mesh,{cast:mesh.castShadow,receive:mesh.receiveShadow});
   const orig=shadowDefaults.get(mesh);mesh.castShadow=cinematic||orig.cast;mesh.receiveShadow=cinematic||orig.receive;
 });
 arenaFloor.receiveShadow=cinematic;sun.castShadow=cinematic||!IS_MOBILE;
}
function ensureEnvironment(){
 if(window.__ludoModels.environment)return true;
 try{
  const environment=buildArenaVegetation({THREE,scene,IS_MOBILE,surfaceColorMap,surfaceNormalMap,mat});
  window.__ludoModels.environment=environment.slots;window.__ludoModels.replaceEnvironmentPart=environment.replacePart;window.__ludoModels.registerEnvironmentVariant=environment.registerVariant;window.__ludoModels.setEnvironmentVariant=environment.setVariant;
  return true;
 }catch(error){console.warn('Deferred scenery skipped:',error);return false;}
}
function bakedRoots(){
 const env=window.__ludoModels.environment;
 const casters=[boardModelSlots.ground.value.dressing,...['trees','bushes','rocks'].map(name=>env?.[name]?.group)].filter(Boolean);
 const board=['track','territories','lanes','center'].map(name=>boardModelSlots[name].group);
 return {casters,board};
}
function applyBakedArena(){
 const {casters,board}=bakedRoots();bakedLighting.apply(casters,board,[arenaFloor,...board]);
}
function prepareBakedArena(){
 const {casters,board}=bakedRoots();bakedLighting.prepare(casters,board);
}
function showGraphicsHint(quality){document.querySelector('#graphicsHint').textContent=quality==='cinematic'?'HDRI, bloom, reflection, SSAO & cinematic grade':quality==='balanced'?'Textured terrain, HDR lighting & particles':quality==='baked'?'Recommended: baked shadows, textured troops and glow':'Android-safe lightweight graphics';}
function applyGraphics(){
 bakedLighting.disable();
 const actual=graphics.apply(graphicsSelect.value);
 graphicsSelect.value=matchGraphics.value=actual;
 const cinematic=actual==='cinematic';
 if(actual==='baked')ensureEnvironment();
 for(const [mesh,{original,fallback}] of mobileMaterials)mesh.material=cinematic?original:fallback;
 // The plain Android floor is retained in Performance; Balanced uses a
 // textured unlit floor and Cinematic gets the full normal/roughness/AO set.
 groundBasic.map=groundColor;groundBasic.needsUpdate=true;
 arenaFloor.material=cinematic?groundPBR:groundBasic;
 applySceneryLighting(cinematic);
 if(actual==='baked')applyBakedArena();
 for(const token of tacticalTokens)if(token)makeTacticalToken.applyQuality(token,cinematic||actual==='balanced'&&graphics.stats.hdr);
 troopInstances.rebuild(tokenMeshes);
 showGraphicsHint(actual);
}
graphicsSelect.addEventListener('change',()=>showGraphicsHint(graphicsSelect.value));
matchGraphics.addEventListener('change',()=>{graphicsSelect.value=matchGraphics.value;applyGraphics();});
showGraphicsHint(graphicsSelect.value);
renderHud();animate();
// Precompute the static atlas during lobby idle. If the player starts instantly,
// ensureEnvironment() completes before the first bake, avoiding a second
// atlas generation (and a visible hitch) during the actual match.
const prepareScenery=()=>{
 if(!ensureEnvironment())return;
 if(gameStarted){
  if(graphics.quality!=='baked')applySceneryLighting(graphics.quality==='cinematic');
 }else if(graphicsSelect.value==='baked')prepareBakedArena();
};
if(typeof requestIdleCallback==='function')requestIdleCallback(prepareScenery,{timeout:1200});else setTimeout(prepareScenery,600);


}

bootGame().catch(error=>{window.__ludoStartupStage='Arena initialization failed';const status=document.querySelector('#startDiag');if(status)status.textContent='ARENA LOAD FAILED — '+String(error?.message||error).slice(0,180);window.__ludoGameLoadFailed?.(error);console.error('Arena initialization failed:',error);});
