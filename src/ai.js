export function chooseCpuMove({players,playerIndex,roll,starts,safeSquares,difficulty="normal",random=Math.random}) {
  const player=players[playerIndex];
  if(!player||!Array.isArray(player.tokens)||!Number.isInteger(roll)||roll<1||roll>6)return null;
  const legal=[];
  for(let token=0;token<player.tokens.length;token++){
    const from=player.tokens[token];
    if(from===-1){if(roll===6)legal.push({token,from,to:0});continue;}
    const to=from+roll;
    if(from<0||to>57)continue;
    let blocked=false;
    for(let step=from+1;step<=Math.min(to,51);step++){
      const global=(starts[player.color]-step+52)%52;
      const blockedByStack=players.some(other=>other.tokens.filter(v=>v>=0&&v<52&&(starts[other.color]-v+52)%52===global).length>=2);
      if(blockedByStack){blocked=true;break;}
    }
    if(!blocked)legal.push({token,from,to});
  }
  if(!legal.length)return null;
  if(difficulty==="easy")return legal[Math.floor(random()*legal.length)].token;
  const safe=new Set(safeSquares);
  const scoreMove=move=>{
    let score=move.from===-1?35:move.to*.45;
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
          if(opponentGlobal===global&&!safe.has(global))score+=difficulty==="hard"?260:190;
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
