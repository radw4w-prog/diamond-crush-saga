import {activateBooster,goalsFor,matches,resolveBoard,remainingGlass,shuffleBoard,swap,validMoves,type Board,type Booster,type Level,type Pos} from './index';
import {InvalidReplayError,replaySwaps,type ReplayResult,type ReplayStatus} from './replay';

export type ReplayAction=
 |{type:'swap';from:Pos;to:Pos}
 |{type:'booster';booster:Booster;target:Pos}
 |{type:'shuffle';seed:number}
 |{type:'undo'};
export type ActionReplayResult=ReplayResult&{coinsSpent:number;undoUsed:boolean};
const prices:Record<Booster,number>={hammer:40,lava:85,laser:70,nova:100};
/** Simulation only: seed provenance, balances, elapsed time and action authenticity are NOT verified. */
export function replayActions(level:Level,actions:readonly ReplayAction[]):ActionReplayResult{
 if(!Array.isArray(actions)||actions.length>300)throw new InvalidReplayError('too-many-actions',-1);
 const initial=replaySwaps(level,[]);
 let {board,score,movesRemaining,iceBroken,comboCount,petsRescued,status}=initial;
 let collected=[...initial.collected],coinsSpent=0,undoUsed=false;
 let previous:{board:Board;score:number;movesRemaining:number;iceBroken:number;comboCount:number;petsRescued:number;collected:number[]}|null=null;
 const save=()=>({board:board.map(row=>row.map(g=>({...g}))),score,movesRemaining,iceBroken,comboCount,petsRescued,collected:[...collected]});
 const inside=(p:Pos|undefined):p is Pos=>Boolean(p&&Number.isInteger(p.r)&&Number.isInteger(p.c)&&p.r>=0&&p.r<board.length&&p.c>=0&&p.c<board.length);
 for(let i=0;i<actions.length;i++){
  if(status!=='playing')throw new InvalidReplayError('already-ended',i);
  const action:ReplayAction=actions[i];if(!action||typeof action!=='object')throw new InvalidReplayError('invalid-move',i);
  if(action.type==='undo'){
   if(!previous||undoUsed)throw new InvalidReplayError('invalid-move',i);
   ({board,score,movesRemaining,iceBroken,comboCount,petsRescued,collected}=previous);previous=null;undoUsed=true;continue;
  }
  if(action.type==='shuffle'){
   if(!Number.isInteger(action.seed)||action.seed<0||action.seed>0xffffffff)throw new InvalidReplayError('invalid-move',i);
   const shuffled=shuffleBoard(board,action.seed,(level.rulesVersion===5||level.rulesVersion===6));if(!shuffled)throw new InvalidReplayError('unavailable-board',i);
   board=shuffled;previous=null;coinsSpent+=50;continue;
  }
  let result;
  if(action.type==='swap'){
   const a=action.from,b=action.to;
   if(!inside(a)||!inside(b)||Math.abs(a.r-b.r)+Math.abs(a.c-b.c)!==1)throw new InvalidReplayError('invalid-move',i);
   if(board[a.r][a.c].empty||board[b.r][b.c].empty||board[a.r][a.c].ice||board[a.r][a.c].cage||board[b.r][b.c].ice||board[b.r][b.c].cage||board[a.r][a.c].void||board[b.r][b.c].void||((level.rulesVersion!==5&&level.rulesVersion!==6)&&(board[a.r][a.c].pet||board[b.r][b.c].pet))||(board[a.r][a.c].pet&&board[b.r][b.c].pet))throw new InvalidReplayError('locked-gem',i);
   const combined=Boolean(board[a.r][a.c].special&&board[b.r][b.c].special),next=swap(board,a,b,(level.rulesVersion===5||level.rulesVersion===6));
   if(!validMoves(board,(level.rulesVersion===5||level.rulesVersion===6)).some(([x,y])=>(x.r===a.r&&x.c===a.c&&y.r===b.r&&y.c===b.c)||(x.r===b.r&&x.c===b.c&&y.r===a.r&&y.c===a.c)))throw new InvalidReplayError('no-match',i);
   previous=save();result=resolveBoard(next,level.seed+score+movesRemaining*997,b,combined?[a,b]:undefined,undefined,undefined,level.rulesVersion,{goals:goalsFor(level),collected,iceBroken});
   board=result.board;if(!validMoves(board,(level.rulesVersion===5||level.rulesVersion===6)).length)board=shuffleBoard(board,level.seed+score+movesRemaining+123,(level.rulesVersion===5||level.rulesVersion===6))||board;
   movesRemaining--;
  }else if(action.type==='booster'){
   if(!inside(action.target)||(board[action.target.r][action.target.c].pet||board[action.target.r][action.target.c].void)||!Object.prototype.hasOwnProperty.call(prices,action.booster))throw new InvalidReplayError('invalid-move',i);
   const cost=prices[action.booster];previous=save();coinsSpent+=cost;
   result=activateBooster(board,action.target,action.booster,level.seed+score+movesRemaining*997+cost,level.rulesVersion,{goals:goalsFor(level),collected,iceBroken});
   board=result.board;if(!validMoves(board,(level.rulesVersion===5||level.rulesVersion===6)).length)board=shuffleBoard(board,level.seed+score+movesRemaining+cost,(level.rulesVersion===5||level.rulesVersion===6))||board;
  }else throw new InvalidReplayError('invalid-move',i);
  score+=result.score;iceBroken+=result.iceBroken;petsRescued+=result.petsRescued;comboCount+=result.combos>=2?1:0;
  result.clearedByKind.forEach((count,k)=>{collected[k]+=count});
  const done=goalsFor(level).every(g=>(g.type==='score'?score:g.type==='ice'?iceBroken:g.type==='glass'?Math.max(0,g.target-remainingGlass(board)):g.type==='combo'?comboCount:g.type==='pet'?petsRescued:collected[g.kind||0])>=g.target);
  if(done)status='won';else if(action.type==='swap'&&movesRemaining<=0)status='lost';
 }
 const stars=status==='won'?1+(movesRemaining>=level.moves*.35?1:0)+(movesRemaining>=level.moves*.65?1:0):0;
 return {board,score,movesRemaining,stars,collected,iceBroken,comboCount,petsRescued,status:status as ReplayStatus,coinsSpent,undoUsed};
}
