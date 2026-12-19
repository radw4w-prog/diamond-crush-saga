import {describe,it,expect} from 'vitest';
import {levelFor,levelForV35,withoutPets,goalsFor,makeBoard,matches,validMoves} from './index';
describe('active levels without animals',()=>{
 it('creates no pets or rescue goals across 150 levels and multiple seeds',()=>{for(let n=1;n<=150;n++)for(const seed of [1,42,9001]){const level={...levelFor(n),seed},board=makeBoard(level);expect(goalsFor(level).some(g=>g.type==='pet'),String(n)).toBe(false);expect(board.flat().some(g=>g.pet||g.pendingPets),String(n)).toBe(false);expect(matches(board).size).toBe(0);expect(validMoves(board).length).toBeGreaterThan(0)}});
 it('preserves frozen legacy rules while retiring live pet overrides',()=>{for(const n of [4,7,9,12,15,30]){const frozen=levelForV35(n);expect(makeBoard(frozen).flat().some(g=>g.pet)).toBe(true);expect(makeBoard(withoutPets(frozen)).flat().some(g=>g.pet)).toBe(false)}});
});
