import {describe,it,expect} from 'vitest';
import {levelForV57 as levelFor,levelForV51,makeBoard,validMoves,matches,worldOneComplete,playableLevel,currentPlayableLevel} from './index';
describe('world 2',()=>{
 it('requires every first-world star, not just a high frontier',()=>{const stars=Object.fromEntries(Array.from({length:30},(_,i)=>[i+1,1]));expect(worldOneComplete(stars)).toBe(true);expect(playableLevel(31,31,stars)).toBe(true);delete stars[7];expect(worldOneComplete(stars)).toBe(false);expect(playableLevel(31,31,stars)).toBe(false);expect(currentPlayableLevel(45,stars)).toBe(7);expect(playableLevel(30,45,stars)).toBe(true)});
 it('uses new rules for 31 to 60 and generates playable boards',()=>{for(let n=31;n<=60;n++){const l=levelFor(n);expect(l.rulesVersion).toBe(12);expect(l.timeLimit).toBeNull();for(let seed=1;seed<=15;seed++){const b=makeBoard({...l,seed});expect(matches(b).size).toBe(0);expect(validMoves(b).length).toBeGreaterThan(0)}}expect(levelForV51(31).rulesVersion).not.toBe(8)});
});
