import {describe,it,expect} from 'vitest';
import {goalsFor,levelForV35 as levelFor,levelForV32,makeBoard,validMoves} from './index';
import {replaySwaps} from './replay';
describe('pet balance compatibility',()=>{
 it('gives pet levels eight additional moves without changing other settings',()=>{for(const n of [4,7,9,12,15,30,99]){const old=levelForV32(n),now=levelFor(n);expect(now).toEqual({...old,moves:old.moves+8,rulesVersion:n>=12?6:5});expect(goalsFor(now).some(x=>x.type==='pet')).toBe(true)}for(const n of [1,2,3,5,6,8,10,11,13])expect(levelFor(n)).toEqual(levelForV32(n))});
 it('keeps a frozen old attempt and its replay deterministic',()=>{const old={...levelForV32(9),seed:123456};const [a,b]=validMoves(makeBoard(old))[0];const result=replaySwaps(old,[{from:a,to:b}]);expect(result.movesRemaining).toBe(old.moves-1);expect(replaySwaps(old,[{from:a,to:b}])).toEqual(result)});
});
