import {describe,it,expect} from 'vitest';
import {levelFor,makeBoard,royalPower,type Board} from './index';
const plain=():Board=>Array.from({length:5},(_,r)=>Array.from({length:5},(_,c)=>({id:r*5+c,kind:(r*2+c)%6})));
describe('royal powers',()=>{
 it('crown targets only its colour and unlocks cages while preserving pets',()=>{const b=plain();b[1][1].kind=b[0][0].kind;b[1][1].cage=true;b[4][2]={id:99,kind:-1,pet:true};const result=royalPower(b,{r:0,c:0},'crown',82);expect(result.effects[0].hits).toContainEqual({r:1,c:1});expect(result.effects[0].hits).not.toContainEqual({r:4,c:2});expect(result.clearedByKind[b[0][0].kind]).toBeGreaterThanOrEqual(2);expect(b[1][1].cage).toBe(true)});
 it('cross hits a row and column, damaging ice once',()=>{const b=plain();b[2][1].ice=2;b[3][3].ice=2;const result=royalPower(b,{r:2,c:2},'amethyst',21);expect(result.effects[0].hits).toHaveLength(9);const g=result.frames[0].flat().find(x=>x.id===b[2][1].id);expect(g?.ice).toBe(1);expect(result.frames[0].flat().find(x=>x.id===b[3][3].id)?.ice).toBe(2)});
 it('alchemy creates five deterministic specials without touching pets or locked gems',()=>{const b=makeBoard(levelFor(12));b[1][2].ice=2;const a=royalPower(b,{r:2,c:2},'alchemy',11);const again=royalPower(b,{r:2,c:2},'alchemy',11);expect(a).toEqual(again);expect(a.effects[0].created).toHaveLength(5);expect(a.board.flat().filter(g=>g.pet)).toEqual(b.flat().filter(g=>g.pet));expect(a.board[1][2].ice).toBe(2)});
});
