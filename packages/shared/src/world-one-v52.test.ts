import {describe,expect,it} from 'vitest';
import {goalsFor,levelForV57 as levelFor,levelForV51,makeBoard,matches,validMoves} from './index';
import {replaySwaps} from './replay';
describe('Crystal Garden beginner world',()=>{
 it('progresses steadily without timers or rescue objectives',()=>{let previous=0;for(let n=1;n<=30;n++){const l=levelFor(n);expect(l.rulesVersion).toBe(11);expect(l.target).toBeGreaterThan(previous);previous=l.target;expect(l.timeLimit).toBeNull();expect(l.hard).toBe(false);expect(l.moves).toBeGreaterThanOrEqual(26);expect(goalsFor(l).some(g=>g.type==='pet')).toBe(false)}});
 it('generates playable boards for every level and many attempts',()=>{for(let n=1;n<=30;n++)for(let seed=1;seed<=30;seed++){const b=makeBoard({...levelFor(n),seed});expect(matches(b).size).toBe(0);expect(validMoves(b).length).toBeGreaterThan(0)}});
 it('retains deterministic frozen v51 replays and goals',()=>{const old={...levelForV51(4),seed:123456};expect(old.rulesVersion).toBe(2);const [a,b]=validMoves(makeBoard(old))[0],action=[{from:a,to:b}];expect(replaySwaps(old,action)).toEqual(replaySwaps(old,action));expect(goalsFor(old).map(x=>x.type)).toEqual(['score','collect','collect'])});
});
