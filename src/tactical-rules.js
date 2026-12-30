// Every class moves by the measured die. Tactical advantages only affect a
// contested landing; Classic retains its original unconditional capture.
const troop=(id,name,icon,role,ability,weakness,tempo,counters)=>Object.freeze({id,name,icon,role,ability,weakness,tempo,counters:Object.freeze(counters)});
export const TROOPS=Object.freeze([
  troop('balloon','Sky Captain','🎈','AIR • SIEGE','Aerial assault: strong against Iron Guardian and Rune Wizard','Vulnerable to Forest Archer and Ember Drake',.39,['tank','wizard']),
  troop('horse','Royal Rider','🐎','CAVALRY • CHARGE','Mounted charge: strong against Forest Archer and Rune Wizard','Vulnerable to Iron Guardian and Ember Drake',.32,['archer','wizard']),
  troop('tank','Iron Guardian','⚙','ARMOR • DEFENSE','Armoured defense: strong against Royal Rider and Forest Archer','Vulnerable to Sky Captain and Rune Wizard',.55,['horse','archer']),
  troop('wizard','Rune Wizard','✧','MAGIC • CONTROL','Arcane strike: strong against Ember Drake and Iron Guardian','Vulnerable to Sky Captain and Royal Rider',.44,['dragon','tank']),
  troop('archer','Forest Archer','🏹','RANGE • PRECISION','Aimed shot: strong against Sky Captain and Ember Drake','Vulnerable to Royal Rider and Iron Guardian',.41,['balloon','dragon']),
  troop('dragon','Ember Drake','🐉','AIR • FIRE','Dragon rider: strong against Sky Captain and Royal Rider','Vulnerable to Rune Wizard and Forest Archer',.36,['balloon','horse'])
]);
export const DEFAULT_DECK=Object.freeze(['horse','tank','wizard','dragon']);
export const TROOP_BY_ID=Object.freeze(Object.fromEntries(TROOPS.map(t=>[t.id,t])));
export function validDeck(value){return Array.isArray(value)&&value.length===4&&new Set(value).size===4&&value.every(id=>Object.hasOwn(TROOP_BY_ID,id));}
export function selectTroop(deck,slot,id){
  if(!validDeck(deck)||!Number.isInteger(slot)||slot<0||slot>3||!Object.hasOwn(TROOP_BY_ID,id))return null;
  const result=[...deck],existing=result.indexOf(id);
  if(existing>=0)[result[slot],result[existing]]=[result[existing],result[slot]];else result[slot]=id;return result;
}
export function stepsForTroop(_id,from,roll){
  if(!Number.isInteger(roll)||roll<1||roll>6)return 0;
  if(from===-1)return roll===6?1:0;
  if(from<0||from>=57)return 0;
  return roll;
}
// Symmetric counter table: each class has exactly two favorable and two
// unfavorable match-ups. The actual die also supplies the attack strength.
export function combatThreshold(attacker,defender){
  if(!TROOP_BY_ID[attacker]||!TROOP_BY_ID[defender])return 0; // Classic
  if(TROOP_BY_ID[attacker].counters.includes(defender))return 1;
  if(TROOP_BY_ID[defender].counters.includes(attacker))return 5;
  return 3;
}
const trackIndex=(starts,color,progress)=>(starts[color]-progress+52)%52;
function blockedAt(players,starts,global){
  return players.some(p=>p.tokens.filter(v=>v>=0&&v<52&&trackIndex(starts,p.color,v)===global).length>=2);
}
// Read-only forecast for the actual move. Safe squares, home lanes and base
// deployments are never combat. Compare to the same measured roll, no RNG.
export function evaluateCombat({players,playerIndex,token,to,roll,starts,safeSquares=[]}){
  const player=players[playerIndex];
  if(!player||to<0||to>=52||!Number.isInteger(roll)||roll<1||roll>6)return null;
  const global=trackIndex(starts,player.color,to),safe=new Set(safeSquares);
  if(safe.has(global))return null;
  const attacker=player.classes?.[token]??null,defenders=[];
  players.forEach((other,p)=>{
    if(p===playerIndex)return;
    other.tokens.forEach((v,t)=>{
      if(v>=0&&v<52&&trackIndex(starts,other.color,v)===global){
        const id=other.classes?.[t]??null;
        defenders.push({player:p,token:t,id,threshold:combatThreshold(attacker,id)});
      }
    });
  });
  if(!defenders.length)return null;
  const threshold=Math.max(...defenders.map(d=>d.threshold));
  return {kind:roll>=threshold?'capture':'repelled',attacker,defenders,threshold,roll,global,tactical:threshold>0};
}
// Only call after the move animation reaches its destination; never modify
// another square, safe territory, home lane or the non-losing pieces.
export function applyCombatOutcome(players,playerIndex,token,outcome){
  if(!outcome)return false;
  if(outcome.kind==='capture'){for(const d of outcome.defenders)players[d.player].tokens[d.token]=-1;return true;}
  if(outcome.kind==='repelled')players[playerIndex].tokens[token]=-1;
  return false;
}
export function getLegalMoves({players,playerIndex,roll,starts,safeSquares=[]}){
  const player=players[playerIndex];
  if(!player||!Number.isInteger(roll)||roll<1||roll>6)return [];
  const legal=[];
  player.tokens.forEach((from,token)=>{
    const id=player.classes?.[token],steps=stepsForTroop(id,from,roll);
    if(!steps)return;
    if(from===-1){legal.push({token,from,to:0,steps:1,troop:id??null,combat:null});return;}
    const to=from+steps;if(to>57)return;
    for(let step=from+1;step<=Math.min(to,51);step++)if(blockedAt(players,starts,trackIndex(starts,player.color,step)))return;
    const combat=evaluateCombat({players,playerIndex,token,to,roll,starts,safeSquares});
    legal.push({token,from,to,steps,troop:id??null,combat});
  });
  return legal;
}
