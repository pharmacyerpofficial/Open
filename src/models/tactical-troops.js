import { batchStaticSiblings } from './batch-static-siblings.js';
import { TROOP_BY_ID } from '../tactical-rules.js';

// Six original miniature fantasy figures. Shared low-poly primitives keep the
// new collection far lighter than the detailed classic warriors on mobile.
export function createTacticalTroopFactory({THREE,scene,IS_MOBILE,COLORS,detailTextures,fabricTextures}) {
  const geometries=new Map(),materials=new Map(),qualityMaterials=new Map();
  const detail=IS_MOBILE?12:20;
  const cached=(key,make)=>{
    if(!geometries.has(key)){
      const geometry=make();
      // Bake a gentle directional light into mobile vertices. This keeps the
      // inexpensive, Android-safe unlit material while giving each shape depth.
      if(IS_MOBILE&&geometry.attributes.normal){
        const normals=geometry.attributes.normal,colors=new Float32Array(normals.count*3);
        for(let i=0;i<normals.count;i++){
          const facing=Math.max(0,normals.getX(i)*-.34+normals.getY(i)*.78+normals.getZ(i)*.52);
          const shade=.59+facing*.41;
          colors[i*3]=shade;colors[i*3+1]=shade;colors[i*3+2]=shade;
        }
        geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
      }
      geometries.set(key,geometry);
    }
    return geometries.get(key);
  };
  const material=(color,accent=false)=>{
    const key=color+':'+accent;
    if(!materials.has(key)){
      const maps=accent?detailTextures?.metal:color===wood?detailTextures?.wood:fabricTextures;
      const lit=new THREE.MeshStandardMaterial({color,roughness:accent?.34:.73,metalness:accent?.32:.04,
        ...(maps?{map:maps[0],normalMap:maps[1],roughnessMap:maps[2],aoMap:maps[3],aoMapIntensity:.5,normalScale:new THREE.Vector2(.13,.13)}:{})});
      const basic=IS_MOBILE?new THREE.MeshBasicMaterial({color,vertexColors:true}):lit;
      materials.set(key,basic);qualityMaterials.set(basic,{basic,lit});qualityMaterials.set(lit,{basic,lit});
    }
    return materials.get(key);
  };
  const gold=0xffcf68,cream=0xffecd1,dark=0x263445,wood=0x69473a,skin=0xdbaf7e,steel=0x77899e;
  function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
  function mesh(parent,geo,color,x=0,y=0,z=0,accent=false){const m=new THREE.Mesh(geo,material(color,accent));m.position.set(x,y,z);m.castShadow=!IS_MOBILE;m.receiveShadow=!IS_MOBILE;parent.add(m);return m;}
  function ball(parent,color,x,y,z,sx,sy=sx,sz=sx){const m=mesh(parent,cached('sphere',()=>new THREE.SphereGeometry(1,detail,Math.max(8,detail-4))),color,x,y,z);m.scale.set(sx,sy,sz);return m;}
  function box(parent,color,x,y,z,w,h,d,accent=false){return mesh(parent,cached(`box:${w}:${h}:${d}`,()=>new THREE.BoxGeometry(w,h,d)),color,x,y,z,accent);}
  function cylinder(parent,color,x,y,z,rt,rb,h,accent=false){return mesh(parent,cached(`cyl:${rt}:${rb}:${h}`,()=>new THREE.CylinderGeometry(rt,rb,h,detail,1)),color,x,y,z,accent);}
  function cone(parent,color,x,y,z,r,h){return cylinder(parent,color,x,y,z,0,r,h);}
  function ring(parent,color,x,y,z,r,thickness,rx=Math.PI/2,ry=0,rz=0){const m=mesh(parent,cached(`ring:${r}:${thickness}`,()=>new THREE.TorusGeometry(r,thickness,6,detail*2)),color,x,y,z,true);m.rotation.set(rx,ry,rz);return m;}
  function gem(parent,color,x,y,z,size){const m=mesh(parent,cached(`gem:${size}`,()=>new THREE.OctahedronGeometry(size,0)),color,x,y,z,true);return m;}
  function rod(parent,color,a,b,r=.02){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),length=d.length();const m=cylinder(parent,color,0,0,0,r,r,Math.round(length*10000)/10000);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;}
  function patch(parent,color,points,depth=.025){const key=`patch:${points.flat().join(':')}:${depth}`;return mesh(parent,cached(key,()=>{const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:1});}),color);}
  function rider(parent,color,x,y,z,helmet=true){const body=group(parent,x,y,z);ball(body,color,0,.13,0,.105,.15,.09);ball(body,skin,0,.32,.015,.09);if(helmet){ball(body,steel,0,.365,0,.105,.075,.10);box(body,gold,0,.39,.005,.035,.15,.055,true);}else ball(body,dark,0,.365,-.01,.105,.055,.09);for(const side of [-1,1])ball(body,dark,side*.035,.33,.095,.012);return body;}

  const builders={
    balloon(rig,color,parts){
      const air=group(rig,0,.52,0);parts.air=air;
      const envelope=group(air,0,.62,0);ball(envelope,color,0,0,0,.30,.37,.30);ball(envelope,cream,0,-.1,0,.24,.25,.24);
      for(let i=0;i<4;i++){const strap=ring(envelope,gold,0,0,0,.299,.012,0,i*Math.PI/2,0);strap.scale.y=1.22;}
      ring(envelope,gold,0,-.27,0,.20,.017);ring(envelope,gold,0,-.36,0,.10,.012);
      cylinder(air,gold,0,.14,0,.065,.045,.10,true);box(air,wood,0,-.14,0,.32,.19,.25);box(air,color,0,-.03,0,.35,.045,.27,true);
      for(const x of [-.13,.13])for(const z of [-.10,.10])rod(air,cream,[x,-.05,z],[x*.68,.28,z*.68],.012);
      rider(air,color,0,-.025,.02,false);parts.burner=gem(air,0xff963d,0,.16,0,.07);
    },
    horse(rig,color,parts){
      const mount=group(rig,0,.08,0);parts.mount=mount;parts.gait=[];
      ball(mount,wood,0,.43,0,.17,.23,.32);ball(mount,wood,0,.65,.19,.12,.20,.12);ball(mount,wood,0,.83,.27,.12,.13,.19);ball(mount,0xd39d70,0,.79,.40,.11,.085,.10);
      for(const x of [-.07,.07]){const ear=cone(mount,wood,x,.99,.20,.042,.13);ear.rotation.z=x*3;ball(mount,dark,x,.86,.40,.023);}
      box(mount,dark,0,.69,.07,.075,.27,.18);box(mount,color,0,.62,-.08,.34,.07,.33);box(mount,gold,0,.66,-.08,.27,.035,.24,true);
      for(const z of [-.23,.21])for(const x of [-.12,.12]){const leg=group(mount,x,.39,z);rod(leg,wood,[0,0,0],[0,-.29,.018],.046);box(leg,dark,0,-.30,.03,.11,.09,.12);parts.gait.push(leg);}
      parts.tail=group(mount,0,.48,-.31);rod(parts.tail,dark,[0,0,0],[0,-.23,-.17],.052);rider(mount,color,0,.62,-.05);rod(mount,gold,[.17,.67,-.12],[.17,1.15,-.12],.017);box(mount,color,.26,1.09,-.12,.17,.13,.025);
    },
    tank(rig,color,parts){
      const chassis=group(rig,0,.07,0);parts.chassis=chassis;parts.wheels=[];
      for(const x of [-.23,.23]){box(chassis,dark,x,.17,0,.14,.23,.62);for(let i=0;i<4;i++){const wheel=group(chassis,x+Math.sign(x)*.077,.17,-.21+i*.14);const tire=cylinder(wheel,steel,0,0,0,.083,.083,.035,true);tire.rotation.z=Math.PI/2;box(wheel,gold,Math.sign(x)*.022,0,0,.025,.10,.027,true);parts.wheels.push(wheel);}for(let j=0;j<4;j++)box(chassis,0x465364,x,.29,-.22+j*.15,.15,.03,.10);}
      box(chassis,color,0,.32,0,.46,.25,.61,true);box(chassis,gold,0,.45,.01,.41,.045,.57,true);box(chassis,steel,0,.28,.33,.35,.11,.05,true);
      const turret=group(chassis,0,.48,0);parts.turret=turret;cylinder(turret,color,0,.07,0,.18,.22,.17,true);cylinder(turret,gold,0,.17,0,.11,.11,.055,true);box(turret,steel,0,.08,.22,.13,.10,.24,true);ring(turret,cream,0,.08,.35,.059,.016,0);gem(turret,0x68e2d5,0,.185,0,.07);
    },
    wizard(rig,color,parts){
      const mage=group(rig,0,.08,0);parts.body=mage;
      cylinder(mage,color,0,.31,0,.12,.24,.48);ring(mage,gold,0,.15,0,.212,.018);box(mage,gold,0,.46,.09,.11,.065,.06,true);ball(mage,skin,0,.65,.015,.115);ball(mage,cream,0,.59,.073,.09,.10,.036);ball(mage,dark,-.043,.67,.11,.016);ball(mage,dark,.043,.67,.11,.016);
      cylinder(mage,dark,0,.77,0,.22,.22,.045);cone(mage,color,0,.93,-.03,.135,.34).rotation.z=-.15;ring(mage,gold,0,.79,0,.13,.014);
      const staff=group(mage,.22,.25,.045);parts.staff=staff;rod(staff,wood,[0,0,0],[0,.80,0],.024);ring(staff,gold,0,.79,0,.08,.015,0);parts.crystal=gem(staff,0x7ee9ff,0,.88,0,.095);rod(mage,color,[.08,.45,0],[.22,.36,.04],.05);rod(mage,color,[-.08,.45,0],[-.19,.33,.09],.05);
    },
    archer(rig,color,parts){
      const ranger=group(rig,0,.08,0);parts.body=ranger;parts.gait=[];
      cylinder(ranger,color,0,.47,0,.13,.19,.32);box(ranger,dark,0,.31,0,.27,.09,.13);ball(ranger,skin,0,.76,.03,.10);ball(ranger,color,0,.80,-.025,.13,.135,.11);ball(ranger,skin,0,.75,.089,.07,.07,.035);ball(ranger,dark,-.035,.77,.119,.013);ball(ranger,dark,.035,.77,.119,.013);
      for(const x of [-.08,.08]){const leg=group(ranger,x,.31,0);rod(leg,wood,[0,0,0],[0,-.22,0],.048);box(leg,dark,0,-.22,.035,.11,.09,.14);parts.gait.push(leg);}
      rod(ranger,color,[.10,.5,0],[.26,.55,.14],.048);rod(ranger,color,[-.1,.52,0],[-.16,.53,.19],.045);
      const bow=group(ranger,.25,.55,.12);parts.bow=bow;const nodes=[[0,-.26,0],[.12,-.18,0],[.17,0,0],[.12,.18,0],[0,.26,0]];for(let i=0;i<nodes.length-1;i++)rod(bow,wood,nodes[i],nodes[i+1],.022);rod(bow,cream,nodes[0],nodes[4],.008);ring(bow,gold,.17,0,0,.026,.009,0);rod(ranger,wood,[.09,.42,-.11],[.09,.79,-.11],.055);for(const x of [.065,.105,.145])rod(ranger,cream,[x,.65,-.11],[x,.87,-.11],.012);
    },
    dragon(rig,color,parts){
      const drake=group(rig,0,.30,0);parts.air=drake;parts.wings=[];
      ball(drake,color,0,.16,0,.17,.22,.31);ball(drake,cream,0,.07,.15,.14,.12,.18);ball(drake,color,0,.39,.19,.115,.20,.13);ball(drake,color,0,.57,.31,.15,.12,.15);box(drake,color,0,.51,.43,.18,.115,.22);ball(drake,cream,0,.46,.43,.10,.05,.13);
      for(const x of [-.09,.09]){ball(drake,0xffd76a,x,.59,.42,.026);ball(drake,dark,x,.59,.444,.012);const horn=cone(drake,cream,x,.70,.23,.037,.14);horn.rotation.x=-.4;}
      for(let i=0;i<4;i++){const spike=cone(drake,gold,0,.36-i*.035,.02-i*.12,.037,.11);spike.rotation.x=-.25;}
      for(const side of [-1,1]){const wing=group(drake,side*.14,.25,-.03);patch(wing,color,[[0,0],[side*.40,.11],[side*.30,-.14],[side*.21,-.08],[side*.13,-.19]],.035);rod(wing,gold,[0,0,.02],[side*.4,.11,.02],.019);rod(wing,gold,[0,0,.02],[side*.30,-.14,.02],.012);parts.wings.push(wing);ball(drake,dark,side*.10,-.04,.19,.065,.055,.085);}
      parts.tail=group(drake,0,.15,-.27);for(let i=0;i<4;i++){ball(parts.tail,color,0,-i*.025,-i*.095,.08-i*.013,.07-i*.012,.10);cone(parts.tail,gold,0,.05-i*.025,-i*.095,.025,.06);}const tip=cone(parts.tail,gold,0,-.07,-.37,.046,.11);tip.rotation.x=-Math.PI/2;
    }
  };
  function makeTacticalToken(colorIndex,index,id){
    if(!TROOP_BY_ID[id]||!builders[id])throw new Error('Unknown troop '+id);
    const g=new THREE.Group(),color=COLORS[colorIndex],parts={};g.name=`troop:${id}:${colorIndex}:${index}`;
    cylinder(g,dark,0,.01,0,.29,.31,.065);cylinder(g,color,0,.051,0,.26,.28,.04,true);ring(g,gold,0,.077,0,.27,.012);
    const rig=group(g,0,.08,0);builders[id](rig,color,parts);
    const pulseMaterial=new THREE.MeshBasicMaterial({color:0xffe19a,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});const aura=new THREE.Mesh(cached('aura',()=>new THREE.RingGeometry(.30,.36,detail*2)),pulseMaterial);aura.rotation.x=-Math.PI/2;aura.position.y=.105;g.add(aura);
    g.userData={color:colorIndex,tokenIndex:index,troop:id,parts,rig,aura,legs:[],arms:[],swords:[],walking:false,attackTime:0};
    // Rig nodes remain independent. The only individually animated meshes are
    // the burner/crystal/aura; all other repeated static siblings may batch.
    batchStaticSiblings({THREE,root:g,exclude:new Set([parts.burner,parts.crystal,aura].filter(Boolean))});scene.add(g);return g;
  }
  makeTacticalToken.applyQuality=(root,cinematic)=>root.traverse(o=>{const pair=qualityMaterials.get(o.material);if(pair)o.material=cinematic?pair.lit:pair.basic;});
  return makeTacticalToken;
}
