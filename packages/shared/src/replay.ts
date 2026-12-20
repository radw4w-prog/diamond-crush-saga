import {goalsFor,makeBoard,matches,resolveBoard,remainingGlass,shuffleBoard,swap,validMoves,type Board,type Level,type Pos} from './index';

/** Swap-only replay. A trusted caller supplies a frozen server-side level; the caller must not accept a level from the player. */
export type ReplayMove={from:Pos;to:Pos};
export type ReplayStatus='playing'|'won'|'lost'|'stuck';
export type ReplayResult={board:Board;score:number;movesRemaining:number;stars:number;collected:number[];iceBroken:number;comboCount:number;petsRescued:number;status:ReplayStatus};
export class InvalidReplayError extends Error {
 constructor(readonly code:'invalid-level'|'too-many-actions'|'invalid-move'|'locked-gem'|'no-match'|'already-ended'|'unavailable-board',readonly actionIndex:number){super(`${code} at action ${actionIndex}`);this.name='InvalidReplayError'}
}

/**
 * Deterministically reconstruct a standard level using only adjacent swaps.
 * It does not implement boosters, manual shuffle, undo, timers or survival.
 * It does not authorise rewards or prove that a human played the moves.
 */
export function replaySwaps(level:Level,actions:readonly ReplayMove[]):ReplayResult{
 if(!Number.isInteger(level.number)||level.number<1||level.number>1_000_000||!Number.isInteger(level.seed)||level.seed<0||level.seed>0xffffffff||!Number.isInteger(level.size)||level.size<6||level.size>10||!Number.isInteger(level.moves)||level.moves<1||level.moves>100||!Number.isInteger(level.target)||level.target<1||!Number.isInteger(level.obstacles)||level.obstacles<0||level.obstacles>50)throw new InvalidReplayError('invalid-level',-1);
 if(!Array.isArray(actions)||actions.length>level.moves)throw new InvalidReplayError('too-many-actions',-1);
 let board:Board;try{board=makeBoard(level)}catch{throw new InvalidReplayError('unavailable-board',-1)}
 let score=0,movesRemaining=level.moves,iceBroken=0,comboCount=0,petsRescued=0,status:ReplayStatus='playing';
 const collected=[0,0,0,0,0,0];
 for(let i=0;i<actions.length;i++){
  if(status!=='playing')throw new InvalidReplayError('already-ended',i);
  const action=actions[i],a=action?.from,b=action?.to,n=board.length;
  const validPos=(p:Pos|undefined):p is Pos=>Boolean(p&&Number.isInteger(p.r)&&Number.isInteger(p.c)&&p.r>=0&&p.r<n&&p.c>=0&&p.c<n);
  if(!validPos(a)||!validPos(b)||Math.abs(a.r-b.r)+Math.abs(a.c-b.c)!==1)throw new InvalidReplayError('invalid-move',i);
  if(board[a.r][a.c].empty||board[b.r][b.c].empty||board[a.r][a.c].ice||board[a.r][a.c].cage||board[b.r][b.c].ice||board[b.r][b.c].cage||board[a.r][a.c].void||board[b.r][b.c].void||((level.rulesVersion!==5&&level.rulesVersion!==6)&&(board[a.r][a.c].pet||board[b.r][b.c].pet))||(board[a.r][a.c].pet&&board[b.r][b.c].pet))throw new InvalidReplayError('locked-gem',i);
  const specialCombo=Boolean(board[a.r][a.c].special&&board[b.r][b.c].special),swapped=swap(board,a,b,(level.rulesVersion===5||level.rulesVersion===6));
  if(!validMoves(board,(level.rulesVersion===5||level.rulesVersion===6)).some(([x,y])=>(x.r===a.r&&x.c===a.c&&y.r===b.r&&y.c===b.c)||(x.r===b.r&&x.c===b.c&&y.r===a.r&&y.c===a.c)))throw new InvalidReplayError('no-match',i);
  const resolved=resolveBoard(swapped,level.seed+score+movesRemaining*997,b,specialCombo?[a,b]:undefined,undefined,undefined,level.rulesVersion,{goals:goalsFor(level),collected,iceBroken});
  board=resolved.board;
  if(!validMoves(board,(level.rulesVersion===5||level.rulesVersion===6)).length){const shuffled=shuffleBoard(board,level.seed+score+movesRemaining+123,(level.rulesVersion===5||level.rulesVersion===6));if(shuffled)board=shuffled;else status='stuck'}
  score+=resolved.score;movesRemaining--;iceBroken+=resolved.iceBroken;petsRescued+=resolved.petsRescued;comboCount+=resolved.combos>=2?1:0;
  resolved.clearedByKind.forEach((count,k)=>{collected[k]+=count});
  const done=goalsFor(level).every(g=>(g.type==='score'?score:g.type==='ice'?iceBroken:g.type==='glass'?Math.max(0,g.target-remainingGlass(board)):g.type==='combo'?comboCount:g.type==='pet'?petsRescued:collected[g.kind||0])>=g.target);
  if(done)status='won';else if(movesRemaining<=0)status='lost';
 }
 const stars=status==='won'?1+(movesRemaining>=level.moves*.35?1:0)+(movesRemaining>=level.moves*.65?1:0):0;
 return {board,score,movesRemaining,stars,collected,iceBroken,comboCount,petsRescued,status};
}
