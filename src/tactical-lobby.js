import { TROOPS, TROOP_BY_ID, selectTroop } from './tactical-rules.js';
import { loadProfile, saveProfile, completeMatch, rankFor } from './tactical-progress.js';

// DOM presentation for local squads and progression. State is validated before
// being loaded from browser storage; no accounts, monetization or network calls.
export function installTacticalLobby({doc,storage,onMove,onPreview=()=>{}}) {
  let profile=loadProfile(storage),selectedSlot=0;
  const byId=id=>doc.getElementById(id);
  function node(tag,className,text){const el=doc.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
  function badge(button,active){button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));}
  function renderSquad() {
    const slots=byId('deckSlots'),grid=byId('troopGrid'),preview=byId('squadPreview');
    slots.replaceChildren();grid.replaceChildren();preview.replaceChildren();
    profile.deck.forEach((id,index)=>{
      const t=TROOP_BY_ID[id],slot=node('button','deck-slot',`${index+1} · ${t.icon}`);slot.type='button';slot.dataset.slot=String(index);slot.setAttribute('aria-label',`Squad slot ${index+1}: ${t.name}`);badge(slot,index===selectedSlot);slots.append(slot);
      const chip=node('span','squad-chip',t.icon+' '+t.name);preview.append(chip);
    });
    byId('deckHelp').textContent=`Editing slot ${selectedSlot+1}: choose any troop. All kingdoms use the same four-class squad.`;
    TROOPS.forEach(t=>{
      const card=node('button','tactical-card troop-'+t.id);card.type='button';card.dataset.troop=t.id;
      const inDeck=profile.deck.indexOf(t.id);
      card.append(node('span','troop-card-kicker',inDeck<0?'AVAILABLE':`SQUAD ${inDeck+1}`),node('span','troop-art',t.icon),node('strong','troop-name',t.name),node('small','troop-role',t.role),node('span','troop-strength','↑ '+t.ability),node('span','troop-weakness','↓ '+t.weakness));
      badge(card,profile.deck[selectedSlot]===t.id);grid.append(card);
    });
    for(const b of doc.querySelectorAll('[data-ruleset]'))badge(b,b.dataset.ruleset===profile.ruleset);
    byId('squadSummary').classList.toggle('hidden',profile.ruleset==='classic');
  }
  function renderProgress(){
    const rank=rankFor(profile.points),rate=profile.matches?Math.round(profile.wins/profile.matches*100):0;
    byId('localRank').textContent=rank.label;byId('honourPoints').textContent=String(profile.points);byId('rankMeter').style.width=rank.progress+'%';byId('rankNext').textContent=rank.next===null?'Royal division reached.':`${rank.next-profile.points} honour until the next division.`;
    byId('profileLevel').textContent=String(1+Math.floor(profile.points/100)).padStart(2,'0');byId('profileWins').textContent=String(profile.wins);byId('profileMatches').textContent=String(profile.matches);byId('profileRate').textContent=rate+'%';
  }
  byId('deckSlots').addEventListener('click',e=>{const slot=e.target.closest('[data-slot]');if(slot){selectedSlot=Number(slot.dataset.slot);onPreview(profile.deck[selectedSlot]);renderSquad();}});
  byId('troopGrid').addEventListener('click',e=>{const card=e.target.closest('[data-troop]');if(!card)return;const deck=selectTroop(profile.deck,selectedSlot,card.dataset.troop);if(deck){profile={...profile,deck};saveProfile(storage,profile);selectedSlot=(selectedSlot+1)%4;onPreview(card.dataset.troop);renderSquad();}});
  for(const b of doc.querySelectorAll('[data-ruleset]'))b.addEventListener('click',()=>{profile={...profile,ruleset:b.dataset.ruleset};saveProfile(storage,profile);renderSquad();});
  byId('openDeck').addEventListener('click',()=>doc.querySelector('[data-nav="troops"]').click());
  const moves=byId('troopControls');
  moves.addEventListener('click',e=>{const button=e.target.closest('[data-move]');if(button&&!button.disabled)onMove(Number(button.dataset.move));});
  renderSquad();renderProgress();onPreview(profile.deck[0]);
  return {
    get ruleset(){return profile.ruleset;},get deck(){return [...profile.deck];},
    recordMatch(won){profile=completeMatch(profile,won);saveProfile(storage,profile);renderProgress();},
    renderMoves(player,roll,legal,disabled){
      moves.classList.toggle('hidden',!player?.classes);moves.replaceChildren();if(!player?.classes)return;
      player.classes.forEach((id,index)=>{
        const troop=TROOP_BY_ID[id],v=player.tokens[index],move=legal.find(m=>m.t===index),button=node('button','troop-move');button.type='button';button.dataset.move=String(index);button.disabled=disabled||!move;
        button.append(node('span','move-icon',troop.icon),node('strong','move-name',troop.name),node('small','move-status',v===57?'Home':move?move.from===-1?'Deploy':move.combat?move.combat.kind==='capture'?`Attack · win (${move.combat.threshold}+)`:`Attack · lose (${move.combat.threshold}+)`:`Move ${move.steps}`:v===-1?'In base':roll==null?'Waiting':'Blocked'));
        button.title=move?.combat?`Attack roll ${move.combat.roll}; needs ${move.combat.threshold}. ${troop.ability} · ${troop.weakness}`:troop.ability+' · '+troop.weakness;moves.append(button);
      });
    }
  };
}
