// Reusable procedural dice geometry and pip layout. Roll state and animation stay in game.js.
export function createDiceModel({THREE,IS_MOBILE,scene,dieMaterial,dieEdgeMaterial}) {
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
return {dieGroup,diePips,dieCube,dieColorMotes,dieFaceNormals,setDieFace};
}
