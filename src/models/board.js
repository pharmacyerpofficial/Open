// Board geometry and static arena assembly. Gameplay state remains in game.js.
export function createBoardScene({THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,roundedTile,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone}) {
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
return {arenaFloor,grassInstances,trackMeshes,basesGroup,kingdomGlow,batchStaticScene};
}
