import {describe,it,expect} from 'vitest';
import {levelForV35 as levelFor,makeBoard,validMoves,swap,activateBooster,goalsFor,shuffleBoard,levelForV33,type Board} from './index';
import {replaySwaps} from './replay';
import {replayActions,type ReplayAction} from './replay-actions';
function board():Board{return Array.from({length:7},(_,r)=>Array.from({length:7},(_,c)=>({id:r*7+c,kind:(r*2+c)%6})))}
describe('rescue pet rules version 3',()=>{
 it('spawns a pet on selected levels and keeps older version free of pets',()=>{const v3=levelFor(4),v2={...v3,rulesVersion:2 as const};expect(makeBoard(v3).flat().filter(g=>g.pet)).toHaveLength(1);expect(makeBoard(v2).flat().filter(g=>g.pet)).toHaveLength(0);expect(goalsFor(v3).some(g=>g.type==='pet')).toBe(true);expect(goalsFor(v2).some(g=>g.type==='pet')).toBe(false)});
 it('cannot swap, shuffle or directly hammer the pet',()=>{const b=makeBoard(levelFor(4));const r=b.findIndex(row=>row.some(g=>g.pet)),c=b[r].findIndex(g=>g.pet),p={r,c},q={r:r+1,c};expect(swap(b,p,q)).toEqual(b);expect(validMoves(b).every(pair=>pair.every(x=>x.r!==p.r||x.c!==p.c))).toBe(true);expect(shuffleBoard(b,123)?.[r][c].pet).toBe(true);expect(()=>activateBooster(b,p,'hammer',1)).toThrow('Cannot target a pet')});
 it('rescues a pet when gravity lowers it to the bottom, only once',()=>{const b=board();b[5][3]={...b[5][3],kind:-1,pet:true};const result=activateBooster(b,{r:6,c:3},'hammer',15);expect(result.petsRescued).toBe(1);expect(result.board.flat().some(g=>g.pet)).toBe(false);expect(result.clearedByKind.every(Number.isFinite)).toBe(true)});
 it('does not rescue a pet when it stays above the bottom',()=>{const b=board();b[0][3]={...b[0][3],kind:-1,pet:true};const out=activateBooster(b,{r:6,c:3},'hammer',15);expect(out.petsRescued).toBe(0);expect(out.board.flat().some(g=>g.pet)).toBe(true)});
 it('undo restores a rescued pet and the rescue counter in action replay',()=>{
  const level=levelFor(4),actions:ReplayAction[]=[];let state=replayActions(level,actions);
  for(let i=0;i<6&&state.petsRescued===0;i++){
   const pet=state.board.flatMap((row,r)=>row.map((g,c)=>({r,c,g}))).find(x=>x.g.pet);if(!pet)throw Error('pet missing');
   actions.push({type:'booster',booster:'hammer',target:{r:pet.r+1,c:pet.c}});state=replayActions(level,actions);
  }
  expect(state.petsRescued).toBe(1);const undone=replayActions(level,[...actions,{type:'undo'}]);expect(undone.petsRescued).toBe(0);expect(undone.board.flat().some(g=>g.pet)).toBe(true);
 });
 it('rejects a replay move that tries to swap a pet',()=>{const l=levelForV33(4),b=makeBoard(l),r=b.findIndex(row=>row.some(g=>g.pet)),c=b[r].findIndex(g=>g.pet);expect(()=>replaySwaps(l,[{from:{r,c},to:{r:r+1,c}}])).toThrow(/locked-gem/)});
});
