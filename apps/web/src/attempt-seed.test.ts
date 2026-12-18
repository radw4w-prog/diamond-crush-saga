import {afterEach,describe,expect,it,vi} from 'vitest';
import {nextAttemptSeed} from './attempt-seed';
afterEach(()=>vi.unstubAllGlobals());
describe('per-attempt seed',()=>{
 it('uses browser randomness and avoids repeating the previous seed',()=>{vi.stubGlobal('crypto',{getRandomValues:(a:Uint32Array)=>{a[0]=42;return a}});expect(nextAttemptSeed()).toBe(42);expect(nextAttemptSeed(42)).toBe(43)});
 it('handles zero and overflow safely',()=>{vi.stubGlobal('crypto',{getRandomValues:(a:Uint32Array)=>{a[0]=0;return a}});expect(nextAttemptSeed()).toBe(1);vi.stubGlobal('crypto',{getRandomValues:(a:Uint32Array)=>{a[0]=0xffffffff;return a}});expect(nextAttemptSeed(0xffffffff)).toBe(1)});
 it('still works when crypto is unavailable',()=>{vi.stubGlobal('crypto',undefined);const value=nextAttemptSeed();expect(value).toBeGreaterThan(0);expect(value).toBeLessThanOrEqual(0xffffffff)});
});
