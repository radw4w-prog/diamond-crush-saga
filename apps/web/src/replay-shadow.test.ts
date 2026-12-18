import {afterEach,describe,expect,it,vi} from 'vitest';
import {levelFor} from '@diamond/shared';
import {startShadow,finishShadow,cancelShadow} from './replay-shadow';
const level=levelFor(1),ticket={id:'c123abc',level:{...level,timeLimit:null},engineVersion:1,rewardsEnabled:false};
afterEach(()=>vi.unstubAllGlobals());
describe('isolated replay shadow client',()=>{
 it('accepts a valid server-issued configuration',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify(ticket),{status:201})));const out=await startShadow('test-token',1);expect(out?.id).toBe(ticket.id);expect(out?.level).toEqual(level);expect(out?.actions).toEqual([])});
 it('falls back on unavailable or malformed responses',async()=>{const fetcher=vi.fn().mockResolvedValueOnce(new Response('',{status:404})).mockResolvedValueOnce(new Response(JSON.stringify({...ticket,rewardsEnabled:true}),{status:201})).mockRejectedValueOnce(new Error('offline'));vi.stubGlobal('fetch',fetcher);expect(await startShadow('token',1)).toBeNull();expect(await startShadow('token',1)).toBeNull();expect(await startShadow('token',1)).toBeNull()});
 it('compares the outcome and never treats shadow as reward',async()=>{const attempt={id:'c123abc',token:'token',level,actions:[]};const result={status:'FINISHED',result:'WIN',score:2000,stars:3,movesRemaining:20,rewardsEnabled:false};vi.stubGlobal('fetch',vi.fn().mockImplementation(async()=>new Response(JSON.stringify(result),{status:200})));expect(await finishShadow(attempt,{won:true,score:2000,stars:3,movesRemaining:20})).toBe('matched');expect(await finishShadow(attempt,{won:true,score:3000,stars:3,movesRemaining:20})).toBe('mismatch')});
 it('never throws on cancellation failure',async()=>{vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new Error('offline')));await expect(cancelShadow({id:'c123abc',token:'token',level,actions:[]})).resolves.toBeUndefined()});
});
