import { accentColor,createRadialTexture,createClassAccentMaterial,applySurfaceFinish } from './models/visual-style.js';

// A compact studio stage, shared by every troop. Geometry and materials are
// created once; selecting a class only changes the rune color.
export function createShowcaseStage(THREE,scene){
  const stage=new THREE.Group();stage.name='showcase-turntable';scene.add(stage);
  const metal=new THREE.MeshStandardMaterial({color:0x94774b});applySurfaceFinish(metal,'Gold');
  const slate=new THREE.MeshStandardMaterial({color:0x182739,roughness:.83,metalness:.08});
  function disc(r1,r2,height,y,mat){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,height,48),mat);m.position.y=y;m.receiveShadow=true;stage.add(m);return m;}
  disc(.47,.53,.075,.015,slate);disc(.50,.47,.027,.068,metal);disc(.462,.48,.055,.102,slate);
  const glow=createClassAccentMaterial(THREE,'horse',1.65);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.454,.011,8,48),glow);ring.rotation.x=Math.PI/2;ring.position.y=.135;stage.add(ring);
  const ticks=new THREE.InstancedMesh(new THREE.BoxGeometry(.024,.007,.052),glow,12),dummy=new THREE.Object3D();
  for(let i=0;i<12;i++){const a=i*Math.PI/6;dummy.position.set(Math.sin(a)*.405,.137,Math.cos(a)*.405);dummy.rotation.set(0,a,0);dummy.updateMatrix();ticks.setMatrixAt(i,dummy.matrix);}
  ticks.instanceMatrix.needsUpdate=true;stage.add(ticks);
  const radial=createRadialTexture(THREE);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(.81,.81),new THREE.MeshBasicMaterial({map:radial,color:0x080f18,transparent:true,opacity:.57,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.133;shadow.renderOrder=2;stage.add(shadow);
  const count=20,positions=new Float32Array(count*3);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  const dustMat=new THREE.PointsMaterial({map:radial,color:accentColor('horse'),size:.061,transparent:true,depthWrite:false,opacity:.75,blending:THREE.AdditiveBlending});
  const dust=new THREE.Points(geo,dustMat);dust.frustumCulled=false;scene.add(dust);
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;dust.visible=!reduced;
  return {height:.153,stage,setClass(id){const c=accentColor(id);glow.color.setHex(c);glow.emissive.setHex(c);dustMat.color.setHex(c);},update(time,yaw){
    stage.rotation.y=yaw;glow.emissiveIntensity=1.6+.15*Math.sin(time*1.8);
    if(reduced)return;
    for(let i=0;i<count;i++){const phase=i*2.399,timeShift=time*.22+i*.13,r=.56+(i%5)*.10;positions[3*i]=Math.cos(phase+timeShift)*r;positions[3*i+1]=.12+((time*.28+i*.123)%1)*1.25;positions[3*i+2]=Math.sin(phase+timeShift)*r;}
    geo.attributes.position.needsUpdate=true;
  }};
}
