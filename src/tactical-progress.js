import { DEFAULT_DECK, validDeck } from './tactical-rules.js';
const KEY='ludo-kingdom-v2';
const cleanInt=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,1000000):0;
export function normalizeProfile(raw={}){
  const matches=cleanInt(raw?.matches),wins=Math.min(matches,cleanInt(raw?.wins));
  return {deck:validDeck(raw?.deck)?[...raw.deck]:[...DEFAULT_DECK],ruleset:raw?.ruleset==='classic'?'classic':'tactical',matches,wins,points:cleanInt(raw?.points)};
}
export function loadProfile(storage){try{return normalizeProfile(JSON.parse(storage.getItem(KEY)||'{}'));}catch{return normalizeProfile();}}
export function saveProfile(storage,profile){try{storage.setItem(KEY,JSON.stringify(normalizeProfile(profile)));}catch{/* private browsing/storage restrictions never block gameplay */}}
export function completeMatch(profile,won){const p=normalizeProfile(profile);return normalizeProfile({...p,matches:p.matches+1,wins:p.wins+(won?1:0),points:p.points+(won?25:5)});}
export function rankFor(points){const divisions=['Recruit','Bronze','Silver','Gold','Royal'];const level=Math.min(divisions.length-1,Math.floor(cleanInt(points)/100));return {label:divisions[level]+(level===4?'':' '+['I','II','III'][Math.floor((points%100)/34)]),progress:level===4?100:points%100,next:level===4?null:(level+1)*100};}
