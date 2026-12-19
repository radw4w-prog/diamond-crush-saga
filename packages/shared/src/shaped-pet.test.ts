import {describe,it,expect} from 'vitest';
import {levelForV35 as levelFor,levelForV33,makeBoard,matches,validMoves,swap,resolveBoard,shuffleBoard,type Board} from './index';
import {replaySwaps} from './replay';
import {replayActions} from './replay-actions';
describe('v5 movable pets and board shape',()=>{
 it('recognizes a pet swap only when the displaced gem makes a match',()=>{
  const b:Board=Array.from({length:7},(_,r)=>Array.from({length:7},(_,c)=>({id:r*7+c,kind:(r*2+c)%6})));
  b[3][3]={...b[3][3],kind:-1,pet:true};b[3][2].kind=1;b[3][4].kind=1;b[2][3].kind=1;
  const p={r:3,c:3},q={r:2,c:3};expect(swap(b,p,q)).toEqual(b);expect(validMoves(b,true).some(([a,z])=>a.r===2&&a.c===3&&z.r===3&&z.c===3)).toBe(true);
  const next=swap(b,p,q,true);expect(next[2][3].pet).toBe(true);expect(matches(next).has('3,3')).toBe(true);expect(resolveBoard(next,123).board.flat().filter(g=>g.pet)).toHaveLength(1);
 });
 it('keeps void cells and the pet intact through cascades and shuffle for many seeds',()=>{for(let seed=1;seed<=100;seed++){const l={...levelFor(9),seed};let b=makeBoard(l);expect(b[0][0].void).toBe(true);expect(b[0][l.size-1].void).toBe(true);expect(matches(b).size).toBe(0);const moves=validMoves(b,true);expect(moves.length).toBeGreaterThan(0);const [a,z]=moves[0];b=resolveBoard(swap(b,a,z,true),seed).board;expect(b[0][0].void).toBe(true);expect(b[0][l.size-1].void).toBe(true);expect(b.flat().filter(g=>g.pet).length).toBeLessThanOrEqual(1);const shuffled=shuffleBoard(b,seed,true);if(shuffled){expect(shuffled[0][0].void).toBe(true);expect(shuffled[0][l.size-1].void).toBe(true)}}});
 it('replays valid pet swaps under new rules but rejects them with frozen old rules',()=>{let found=false;for(let seed=1;seed<500&&!found;seed++){const level={...levelFor(7),seed},board=makeBoard(level),pair=validMoves(board,true).find(([a,b])=>board[a.r][a.c].pet||board[b.r][b.c].pet);if(!pair)continue;found=true;const [from,to]=pair,actions=[{from,to}];expect(replaySwaps(level,actions)).toEqual(replaySwaps(level,actions));expect(replayActions(level,[{type:'swap',from,to}]).board).toEqual(replaySwaps(level,actions).board);const old={...levelForV33(7),seed};expect(()=>replaySwaps(old,actions)).toThrow();}expect(found).toBe(true)});
});
