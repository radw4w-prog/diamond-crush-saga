import {describe,expect,it} from 'vitest';
import {goalsFor,levelFor,levelForV34,makeBoard,matches,validMoves} from './index';
import {replaySwaps} from './replay';
describe('expanded pet levels',()=>{
 it('adds a pet every third level starting at 9 while retaining previous pet levels',()=>{for(const n of [4,7,9,12,15,18,21,24,27,30,48,99]){const l=levelForV34(n);expect(goalsFor(l).some(g=>g.type==='pet'),`level ${n}`).toBe(true);expect(makeBoard(l).flat().filter(g=>g.pet)).toHaveLength(1)}expect(goalsFor(levelFor(8)).some(g=>g.type==='pet')).toBe(false)});
 it('creates playable initial boards and never puts ice on the pet across 1200 seeds',()=>{for(const n of [9,12,15,18,21,30,48,99,120,150,300,999])for(let seed=1;seed<=100;seed++){const l={...levelForV34(n),seed},b=makeBoard(l),pets=b.flat().filter(g=>g.pet);expect(pets,`${n}:${seed}`).toHaveLength(1);expect(pets[0].ice).toBeUndefined();expect(matches(b).size).toBe(0);expect(validMoves(b).length).toBeGreaterThan(0)}});
 it('keeps older frozen v2 levels without a pet',()=>{const old={...levelFor(9),rulesVersion:2 as const};expect(goalsFor(old).some(g=>g.type==='pet')).toBe(false);expect(makeBoard(old).flat().some(g=>g.pet)).toBe(false)});
 it('replays the same seed and action deterministically',()=>{const l={...levelFor(15),seed:12345};const [a,b]=validMoves(makeBoard(l))[0];expect(replaySwaps(l,[{from:a,to:b}])).toEqual(replaySwaps(l,[{from:a,to:b}]))});
});
