export function buildBoardGround(args){
const {THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone}=args;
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
return {arenaFloor,grassInstances};
}
