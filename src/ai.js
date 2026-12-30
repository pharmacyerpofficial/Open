import { getLegalMoves } from './tactical-rules.js';

export function chooseCpuMove({players,playerIndex,roll,starts,safeSquares,difficulty="normal",random=Math.random}) {
  const player=players[playerIndex];
  if(!player||!Array.isArray(player.tokens)||!Number.isInteger(roll)||roll<1||roll>6)return null;
  const legal=getLegalMoves({players,playerIndex,roll,starts,safeSquares});
  if(!legal.length)return null;
  if(difficulty==="easy")return legal[Math.floor(random()*legal.length)].token;
  const safe=new Set(safeSquares);
  const scoreMove=move=>{
    let score=move.from===-1?35:move.to*.45;
    if(move.combat?.kind==="capture")score+=difficulty==="hard"?260:190;
    if(move.combat?.kind==="repelled")score-=difficulty==="hard"?650:400;
    if(move.to===57)score+=10000;
    if(move.to>=52&&move.to<57)score+=38;
    if(move.to<52){
      const global=(starts[player.color]-move.to+52)%52;
      if(safe.has(global))score+=difficulty==="hard"?90:65;
      for(let p=0;p<players.length;p++){
        if(p===playerIndex)continue;
        const opponent=players[p];
        for(const value of opponent.tokens){
          if(value<0||value>=52)continue;
          const opponentGlobal=(starts[opponent.color]-value+52)%52;

          const distance=(opponentGlobal-global+52)%52;
          if(distance>=1&&distance<=6&&!safe.has(global))score-=difficulty==="hard"?22:10;
        }
      }
      const friends=player.tokens.filter(v=>v>=0&&v<52&&v!==move.from&&((starts[player.color]-v+52)%52)===global).length;
      if(friends)score+=difficulty==="hard"?24:12;
    }
    if(move.from===-1)score+=difficulty==="hard"?18:8;
    score+=random()*(difficulty==="hard"?1.5:9);
    return score;
  };
  const ranked=legal.map(move=>({move,score:scoreMove(move)}));
  ranked.sort((a,b)=>b.score-a.score);
  return ranked[0].move.token;
}
