// Independent silhouettes and motion profiles, never game-rule mutations.
export function updateTacticalPose({THREE,warrior:g,time,delta,walking,phase,idle}) {
  const {troop,parts,rig,aura,breathing}=g.userData;
  const wave=Math.sin(walking?phase:idle),attack=g.userData.attackTime>0?g.userData.attackTime/.66:0;
  const strike=Math.sin(attack*Math.PI);rig.position.y=.08;rig.position.z=strike*(troop==='horse'?.11:troop==='dragon'?.07:.025);
  if(parts.operator){parts.operator.rotation.x=-.07-strike*.24;parts.operator.rotation.z=wave*.04;}
  if(troop==='balloon'){
    parts.air.position.y=.52+Math.sin(idle*1.4)*.06+(walking?.11:0);
    parts.air.rotation.z=wave*.08+strike*.13;parts.air.rotation.x=-strike*.14;parts.burner.scale.setScalar(1+.22*Math.sin(time*7)+strike*.25);
  } else if(troop==='horse'){
    parts.mount.position.y=.08+(walking?Math.abs(wave)*.10:Math.sin(idle)*.015)+strike*.09;parts.mount.rotation.x=-strike*.17;
    parts.gait.forEach((leg,i)=>leg.rotation.x=walking?Math.sin(phase+(i%2)*Math.PI)*.62:0);
    parts.tail.rotation.y=Math.sin(idle*1.7)*.25;
  } else if(troop==='tank'){
    parts.chassis.position.y=.07+(walking?Math.abs(wave)*.016:0);parts.chassis.rotation.x=strike*.09;
    parts.wheels.forEach(wheel=>{if(walking)wheel.rotation.x+=delta*9;});
    parts.turret.rotation.y=THREE.MathUtils.damp(parts.turret.rotation.y,attack?Math.sin(attack*Math.PI)*.5:Math.sin(idle)*.11,7,delta);
  } else if(troop==='wizard'){
    parts.body.rotation.z=Math.sin(idle)*.025;parts.body.position.y=.08+(walking?Math.abs(wave)*.035:0);
    parts.staff.rotation.z=-.12+wave*(walking?.20:.05)-Math.sin(attack*Math.PI)*.62;
    parts.crystal.rotation.y+=delta*1.8;parts.crystal.scale.setScalar(1+attack*.24);
  } else if(troop==='archer'){
    parts.body.position.y=.08+(walking?Math.abs(wave)*.05:0);
    parts.gait.forEach((leg,i)=>leg.rotation.x=walking?Math.sin(phase+i*Math.PI)*.52:0);
    parts.bow.rotation.x=-.08+Math.sin(attack*Math.PI)*.48;parts.bow.rotation.y=wave*(walking?.1:.025);
  } else if(troop==='dragon'){
    parts.air.position.y=.30+Math.sin(idle*1.5)*.07+(walking?.13:0)+strike*.15;parts.air.rotation.x=-strike*.18;
    parts.wings.forEach((wing,i)=>{wing.rotation.z=(i===0?-1:1)*(.20+Math.sin(time*(walking?9:5))*(walking?.57:.34)+strike*.23);});parts.tail.rotation.y=Math.sin(idle*1.6)*.24;
  }
  if(breathing?.userData.restScale){const [x,y,z]=breathing.userData.restScale,b=walking?0:Math.sin(idle*1.3)*.015;breathing.scale.set(x*(1-b*.3),y*(1+b),z*(1+b*.5));}
  if(g.userData.attackTime>0)g.userData.attackTime=Math.max(0,g.userData.attackTime-delta);
  aura.material.opacity=attack*.7+(g.userData.abilityTime>0?.36*Math.min(1,g.userData.abilityTime):0);
  aura.scale.setScalar(1+attack*.6);g.userData.abilityTime=Math.max(0,(g.userData.abilityTime||0)-delta);
}
