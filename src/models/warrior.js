import { batchStaticSiblings } from './batch-static-siblings.js';
// Procedural warrior model factory. Materials and mesh construction live here;
// game.js only requests a warrior and owns its gameplay/animation state.
export function createWarriorFactory({THREE,scene,IS_MOBILE,surfaceColorMap,surfaceNormalMap,fabricTextures,COLORS,box,sphere}) {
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
const gold=new THREE.MeshPhysicalMaterial({color:0xf5c65e,metalness:.42,roughness:.28,clearcoat:.65,clearcoatRoughness:.2});
const leather=new THREE.MeshStandardMaterial({color:0x38251c,roughness:.9});
const eyeWhite=new THREE.MeshStandardMaterial({color:0xffe8cf,roughness:.5});
const eyeDark=new THREE.MeshStandardMaterial({color:0x211813,roughness:.42});
const irisMat=new THREE.MeshStandardMaterial({color:0x287c9c,roughness:.3,metalness:.04});
// Unit spheres are only scaled/rotated by each mesh; their vertices are immutable.
const ellipsoidGeometry=new THREE.SphereGeometry(1,IS_MOBILE?24:48,IS_MOBILE?16:32);
function makeToken(color,index){
 const g=new THREE.Group(),arms=[],legs=[];
 const mesh=(geo,material,parent,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=!IS_MOBILE;m.receiveShadow=!IS_MOBILE;parent.add(m);return m};
 const ellipsoid=(parent,material,x,y,z,sx,sy,sz)=>{const m=mesh(ellipsoidGeometry,material,parent,x,y,z);m.scale.set(sx,sy,sz);return m};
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
 // Classic figures also use matte surfaces; no plastic-style clearcoat.
 g.traverse(o=>{if(!o.isMesh)return;for(const m of (Array.isArray(o.material)?o.material:[o.material])){
  if(!m?.isMeshStandardMaterial&&!m?.isMeshPhysicalMaterial)continue;
  m.roughness=Math.max(.87,m.roughness??.87);m.roughnessMap=null;m.metalness=0;m.envMapIntensity=.13;
  if(m.isMeshPhysicalMaterial){m.clearcoat=0;m.sheen=0;m.specularIntensity=.12;}
 }});
 batchStaticSiblings({THREE,root:g,exclude:new Set([torso])});
 scene.add(g);return g;
}
return makeToken;
}
