// Adaptive cinematic quality is driven by actual presented frame cadence,
// never by device model, guessed hardware, or gameplay state.
export const MOBILE_CINEMATIC_TIERS=Object.freeze([
  {scale:1,aoScale:.46,bloomScale:.55,normalEvery:2,reflectEvery:4,shadowEvery:3},
  {scale:.91,aoScale:.42,bloomScale:.50,normalEvery:3,reflectEvery:5,shadowEvery:4},
  {scale:.82,aoScale:.38,bloomScale:.46,normalEvery:3,reflectEvery:6,shadowEvery:5},
  {scale:.74,aoScale:.34,bloomScale:.42,normalEvery:4,reflectEvery:8,shadowEvery:6}
]);
export const DESKTOP_CINEMATIC_TIER=Object.freeze({scale:1,aoScale:.60,bloomScale:.70,normalEvery:1,reflectEvery:2,shadowEvery:1});
export function createAdaptiveBudget({mobile=true}={}){
  let tier=0,last=null,lastChange=-Infinity,mean=0,slow=0,fast=0;
  function reset(){tier=0;last=null;lastChange=-Infinity;mean=0;slow=0;fast=0;}
  return {
    reset,get tier(){return tier;},get meanMs(){return mean;},get profile(){return mobile?MOBILE_CINEMATIC_TIERS[tier]:DESKTOP_CINEMATIC_TIER;},
    tick(now){
      if(!Number.isFinite(now))return false;
      if(last===null){last=now;return false;}
      const dt=now-last;last=now;
      if(dt<=0||dt>4000){mean=0;slow=fast=0;return false;}
      mean=mean?mean*.82+dt*.18:dt;
      if(!mobile)return false;
      if(mean>43){slow++;fast=0;}else if(mean<36){fast++;slow=Math.max(0,slow-1);}else{slow=Math.max(0,slow-1);fast=0;}
      if(slow>=6&&tier<MOBILE_CINEMATIC_TIERS.length-1&&now-lastChange>=1000){
        tier++;lastChange=now;slow=fast=0;return true;
      }
      // Long stable recovery prevents expensive oscillating render-target reallocations.
      if(fast>=120&&tier>0&&now-lastChange>=6000){
        tier--;lastChange=now;slow=fast=0;return true;
      }
      return false;
    }
  };
}
export function createRefreshGate(){
  let last=-Infinity;
  return {reset(){last=-Infinity;},shouldRefresh(frame,interval=1,force=false){
    if(force||frame-last>=interval){last=frame;return true;}return false;
  }};
}
