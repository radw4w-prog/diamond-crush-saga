import {describe,it,expect} from 'vitest';
import {makeBoard,levelFor,validMoves,matches,type Board} from '@diamond/shared';
import {ensurePlayable} from './auto-shuffle';
const kinds=[[0,1,0,2,1],[3,1,4,0,3],[3,2,3,5,4],[0,4,1,1,5],[2,0,2,3,2]];
function dead():Board{return kinds.map((row,r)=>row.map((kind,c)=>({id:r*5+c,kind})))}
describe('automatic safe shuffle',()=>{
 it('does not touch a playable board',()=>{const b=makeBoard(levelFor(1));const r=ensurePlayable(b,123,false);expect(r.state).toBe('ready');expect(r.board).toBe(b)});
 it('rearranges a dead board without changing pieces, score inputs or adding matches',()=>{const b=dead();expect(validMoves(b)).toHaveLength(0);const r=ensurePlayable(b,3,false);expect(r.state).toBe('shuffled');expect(validMoves(r.board).length).toBeGreaterThan(0);expect(matches(r.board).size).toBe(0);expect(r.board.flat().map(g=>g.id).sort((a,b)=>a-b)).toEqual(b.flat().map(g=>g.id).sort((a,b)=>a-b));expect(ensurePlayable(dead(),3,false)).toEqual(r)});
 it('reports blocked when all pieces are immovable, without deleting or charging anything',()=>{const b=dead();b.forEach(row=>row.forEach(g=>g.ice=2));const before=JSON.stringify(b);const r=ensurePlayable(b,4,false);expect(r.state).toBe('blocked');expect(JSON.stringify(r.board)).toBe(before);expect(JSON.stringify(b)).toBe(before)});
 it('keeps a void cell, a pet, special and obstacles conserved when a shuffle succeeds',()=>{const b=dead();b[0][0]={...b[0][0],kind:-2,void:true,pendingPets:1};b[1][0]={...b[1][0],kind:-1,pet:true};b[2][1].cage=true;b[4][1].ice=2;b[4][4].special='nova';const result=ensurePlayable(b,12,true);expect(result.board[0][0]).toEqual(b[0][0]);expect(result.board[1][0]).toEqual(b[1][0]);expect(result.board[2][1]).toEqual(b[2][1]);expect(result.board[4][1]).toEqual(b[4][1]);expect(result.board.flat().filter(g=>g.special==='nova')).toHaveLength(1);expect(result.board.flat().filter(g=>g.pet)).toHaveLength(1)});
});
