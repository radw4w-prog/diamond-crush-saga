import {describe,expect,it} from 'vitest';
import {levelFor,makeBoard,validMoves,swap,resolveBoard,shuffleBoard,replaySwaps,InvalidReplayError,type ReplayMove} from './index';

describe('swap replay groundwork',()=>{
 it('matches the game calculation after a legitimate swap',()=>{
  const level=levelFor(1),board=makeBoard(level),[a,b]=validMoves(board)[0],result=resolveBoard(swap(board,a,b),level.seed+level.moves*997,b);
  let expected=result.board;if(!validMoves(expected).length)expected=shuffleBoard(expected,level.seed+level.moves+123)||expected;
  const replay=replaySwaps(level,[{from:a,to:b}]);
  expect(replay.board).toEqual(expected);expect(replay.score).toBe(result.score);expect(replay.movesRemaining).toBe(level.moves-1);expect(replay.collected).toEqual(result.clearedByKind);
 });
 it('is deterministic over multiple moves and does not mutate the inputs',()=>{
  const level=levelFor(1),actions:ReplayMove[]=[];let state=replaySwaps(level,actions);
  for(let i=0;i<3&&state.status==='playing';i++){const [a,b]=validMoves(state.board)[0];actions.push({from:a,to:b});state=replaySwaps(level,actions)}
  const copy=structuredClone({level,actions});expect(replaySwaps(level,actions)).toEqual(state);expect({level,actions}).toEqual(copy);
 });
 it('replays legal action sequences deterministically across 100 levels',()=>{for(let n=1;n<=100;n++){const level=levelFor(n),actions:ReplayMove[]=[];let state=replaySwaps(level,actions);for(let step=0;step<3&&state.status==='playing';step++){const moves=validMoves(state.board);expect(moves.length).toBeGreaterThan(0);const [from,to]=moves[step%moves.length];actions.push({from,to});state=replaySwaps(level,actions)}expect(replaySwaps(level,actions)).toEqual(state)}});
 it('rejects non-adjacent, out-of-bounds, and non-matching moves',()=>{
  const level=levelFor(1),board=makeBoard(level),known=validMoves(board),good=new Set(known.map(([a,b])=>`${a.r},${a.c}:${b.r},${b.c}`));
  expect(()=>replaySwaps(level,[{from:{r:0,c:0},to:{r:0,c:3}}])).toThrowError(InvalidReplayError);
  expect(()=>replaySwaps(level,[{from:{r:-1,c:0},to:{r:0,c:0}}])).toThrowError(InvalidReplayError);
  const nonmatch=Array.from({length:board.length},(_,r)=>Array.from({length:board.length-1},(_,c)=>({from:{r,c},to:{r,c:c+1}}))).flat().find(a=>!good.has(`${a.from.r},${a.from.c}:${a.to.r},${a.to.c}`));
  expect(nonmatch).toBeDefined();expect(()=>replaySwaps(level,[nonmatch!])).toThrowError(/no-match/);
 });
 it('rejects locked gem swaps',()=>{const level=levelFor(16),board=makeBoard(level);let p={r:0,c:0};board.forEach((row,r)=>row.forEach((g,c)=>{if(g.ice)p={r,c}}));const q={r:p.r,c:p.c===0?1:p.c-1};expect(()=>replaySwaps(level,[{from:p,to:q}])).toThrowError(/locked-gem/)});
 it('rejects actions after victory and reports stars',()=>{const level={...levelFor(1),target:1},[a,b]=validMoves(makeBoard(level))[0],action={from:a,to:b};const out=replaySwaps(level,[action]);expect(out.status).toBe('won');expect(out.stars).toBe(3);expect(()=>replaySwaps(level,[action,action])).toThrowError(/already-ended/)});
 it('rejects oversized action lists and invalid level configuration',()=>{const level=levelFor(1),[a,b]=validMoves(makeBoard(level))[0];expect(()=>replaySwaps(level,Array.from({length:level.moves+1},()=>({from:a,to:b})))).toThrowError(/too-many-actions/);expect(()=>replaySwaps({...level,size:100},[])).toThrowError(/invalid-level/)});
});
