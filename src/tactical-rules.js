// The tactical roster uses the same path, base-entry and exact-home rules as
// Classic. Modifiers apply only on the shared track; the measured die still
// controls extra turns, and every kingdom uses the same selected squad.
const troop = (id,name,icon,role,ability,weakness,tempo,modifiers,extras={}) => Object.freeze({id,name,icon,role,ability,weakness,tempo,modifiers:Object.freeze(modifiers),...extras});
export const TROOPS = Object.freeze([
  troop('balloon','Sky Captain','🎈','AIR • WIND','Tailwind: roll 2 moves 4','Headwind: rolls 4–5 move one less',.39,{2:2,4:-1,5:-1}),
  troop('horse','Royal Rider','🐎','CAVALRY • SPEED','Charge: rolls 4–5 move one extra','Fatigue: rolls 2–3 move one less',.32,{4:1,5:1,2:-1,3:-1}),
  troop('tank','Iron Guardian','⚙','ARMOR • DEFENSE','Armor: enemy rolls 1–2 cannot land on it off safe squares','Heavy: rolls 4–6 move one less',.55,{4:-1,5:-1,6:-1},{armor:true}),
  troop('wizard','Rune Wizard','✧','MAGIC • CONTROL','Rune step: rolls 1–2 move one extra','Drained: rolls 5–6 move one less',.44,{1:1,2:1,5:-1,6:-1}),
  troop('archer','Forest Archer','🏹','RANGE • PRECISION','Precision: rolls 3–4 move one extra','Unsteady: rolls 2 and 6 move one less',.41,{3:1,4:1,2:-1,6:-1}),
  troop('dragon','Ember Drake','🐉','AIR • FLIGHT','Soar: roll 3 moves 5 and can pass over stacks, never land on one','Wing fatigue: rolls 5–6 move one less',.36,{3:2,5:-1,6:-1},{flightRoll:3}),
]);
export const DEFAULT_DECK=Object.freeze(['horse','tank','wizard','dragon']);
export const TROOP_BY_ID=Object.freeze(Object.fromEntries(TROOPS.map(t=>[t.id,t])));
export function validDeck(value){return Array.isArray(value)&&value.length===4&&new Set(value).size===4&&value.every(id=>Object.hasOwn(TROOP_BY_ID,id));}
export function selectTroop(deck,slot,id){
  if(!validDeck(deck)||!Number.isInteger(slot)||slot<0||slot>3||!Object.hasOwn(TROOP_BY_ID,id))return null;
  const result=[...deck],existing=result.indexOf(id);
  if(existing>=0)[result[slot],result[existing]]=[result[existing],result[slot]];
  else result[slot]=id;
  return result;
}
export function stepsForTroop(id,from,roll){
  if(!Number.isInteger(roll)||roll<1||roll>6)return 0;
  if(from===-1)return roll===6?1:0;
  if(from<0||from>=57)return 0;
  if(from>=52)return roll;
  return Math.max(1,roll+(TROOP_BY_ID[id]?.modifiers?.[roll]??0));
}
const trackIndex=(starts,color,progress)=>(starts[color]-progress+52)%52;
function blockedAt(players,starts,global){return players.some(p=>p.tokens.filter(v=>v>=0&&v<52&&trackIndex(starts,p.color,v)===global).length>=2);}
function armorAt(players,playerIndex,starts,global,roll,safe){
  if(roll>2||safe.has(global))return false;
  return players.some((p,i)=>i!==playerIndex&&p.tokens.some((v,t)=>v>=0&&v<52&&trackIndex(starts,p.color,v)===global&&TROOP_BY_ID[p.classes?.[t]]?.armor));
}
export function getLegalMoves({players,playerIndex,roll,starts,safeSquares=[]}){
  const player=players[playerIndex];
  if(!player||!Number.isInteger(roll)||roll<1||roll>6)return [];
  const safe=new Set(safeSquares),legal=[];
  player.tokens.forEach((from,token)=>{
    const id=player.classes?.[token],steps=stepsForTroop(id,from,roll);
    if(!steps)return;
    if(from===-1){legal.push({token,from,to:0,steps:1,modifier:0,troop:id??null});return;}
    const to=from+steps;
    if(to>57)return;
    const flying=from<52&&TROOP_BY_ID[id]?.flightRoll===roll;
    for(let step=from+1;step<=Math.min(to,51);step++){
      const global=trackIndex(starts,player.color,step);
      if(blockedAt(players,starts,global)&&(!flying||step===to))return;
    }
    if(to<52&&armorAt(players,playerIndex,starts,trackIndex(starts,player.color,to),roll,safe))return;
    legal.push({token,from,to,steps,modifier:steps-roll,troop:id??null});
  });
  return legal;
}
