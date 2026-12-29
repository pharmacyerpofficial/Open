// Per-frame procedural warrior posing. Movement state is calculated by game.js;
// this module only applies the visual pose to the supplied warrior.
export function updateWarriorPose({THREE,warrior:g,time,delta,walking,phase,idle}) {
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
}
