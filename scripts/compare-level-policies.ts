import {goalsFor,levelFor,makeBoard,resolveBoard,rng,shuffleBoard,swap,validMoves,type Level,type Board,type Pos} from '../packages/shared/src/index';

// Offline diagnostic only. It cannot establish human difficulty or prove solvability.
type State={board:Board; score:number; moves:number; pets:number; ice:number; combos:number; collected:number[]};
type Choice=[Pos,Pos];
function progress(level:Level,s:State):number {
 return goalsFor(level).reduce((sum,g)=>{const v=g.type==='score'?s.score:g.type==='pet'?s.pets:g.type==='ice'?s.ice:g.type==='combo'?s.combos:s.collected[g.kind??0]; return sum+Math.min(1,v/g.target)},0);
}
function finished(level:Level,s:State):boolean{return progress(level,s)>=goalsFor(level).length-1e-9;}
function apply(level:Level,s:State,[a,b]:Choice):State {
 const pair=Boolean(s.board[a.r][a.c].special&&s.board[b.r][b.c].special);
 const r=resolveBoard(swap(s.board,a,b,(level.rulesVersion===5||level.rulesVersion===6)),level.seed+s.score+s.moves*997,b,pair?[a,b]:undefined,undefined,undefined,level.rulesVersion);
 return {board:r.board,score:s.score+r.score,moves:s.moves-1,pets:s.pets+r.petsRescued,ice:s.ice+r.iceBroken,combos:s.combos+(r.combos>=2?1:0),collected:s.collected.map((x,i)=>x+r.clearedByKind[i])};
}
function run(level:Level,policy:'random'|'greedy'):{won:boolean;stuck:boolean} {
 let s:State={board:makeBoard(level),score:0,moves:level.moves,pets:0,ice:0,combos:0,collected:[0,0,0,0,0,0]};const random=rng(level.seed^0x5a5a5a5a);
 while(s.moves>0){const options=validMoves(s.board,(level.rulesVersion===5||level.rulesVersion===6));if(!options.length)return {won:false,stuck:true};
  let next:State;
  if(policy==='random')next=apply(level,s,options[Math.floor(random()*options.length)]);
  else {let best=-Infinity;next=apply(level,s,options[0]);for(const choice of options){const candidate=apply(level,s,choice);const petDistance=candidate.board.flatMap((row,r)=>row.filter(g=>g.pet).map(()=>r)).reduce((a,b)=>a+b,0);const score=progress(level,candidate)+petDistance/(100*level.size)+candidate.score/1e9;if(score>best){best=score;next=candidate}}}
  // Mirrors the game's shuffle seed, which uses the pre-move score and moves.
  if(!validMoves(next.board,(level.rulesVersion===5||level.rulesVersion===6)).length){const shuffled=shuffleBoard(next.board,level.seed+s.score+s.moves+123,(level.rulesVersion===5||level.rulesVersion===6));if(shuffled)next.board=shuffled;else return {won:finished(level,next),stuck:true}}
  s=next;if(finished(level,s))return {won:true,stuck:false};
 }return {won:false,stuck:false};
}
if(process.argv[2]==='--case'){
 const n=Number(process.argv[3]),seed=Number(process.argv[4]);
 if(!Number.isInteger(n)||n<1||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('usage: --case LEVEL SEED');
 const level={...levelFor(n),seed};for(const policy of ['random','greedy'] as const)console.log(JSON.stringify({level:n,seed,policy,...run(level,policy)}));
}else{
const count=Number(process.argv[2]||10);if(!Number.isInteger(count)||count<1||count>1000)throw Error('seed count must be 1..1000');
for(const n of [1,2,3,4,5,6,7,8,9,10,11,12]){const stats={random:0,greedy:0,stuck:0,errors:0};for(let i=0;i<count;i++){const base=levelFor(n),level={...base,seed:(base.seed+Math.imul(i,0x9e3779b9))>>>0};try{const random=run(level,'random'),greedy=run(level,'greedy');stats.random+=Number(random.won);stats.greedy+=Number(greedy.won);stats.stuck+=Number(random.stuck)+Number(greedy.stuck)}catch(e){stats.errors++;console.error(`level ${n} seed ${level.seed}:`,e)}}console.log(`level ${n}: random ${stats.random}/${count}; greedy ${stats.greedy}/${count}; stuck ${stats.stuck}; errors ${stats.errors}`)}

}
