import {describe,it,expect} from 'vitest';
import type {EffectEvent} from '@diamond/shared';
import {buildResolutionTimeline,playTimeline,swapDuration} from './animation-timeline';
const blank:EffectEvent={hits:[],created:[],activated:[]};
const special:EffectEvent={hits:[{r:1,c:2}],created:[{id:7,special:'nova'}],activated:[{pos:{r:0,c:1},special:'laser'}]};
describe('cascade timeline',()=>{
 it('orders impacts before settling and keeps frame indices',()=>{expect(buildResolutionTimeline([special,blank],{mobile:true,reduced:false})).toEqual([{phase:'impact',frameIndex:0,duration:260},{phase:'settle',frameIndex:0,duration:300},{phase:'settle',frameIndex:1,duration:230}])});
 it('shortens delays for reduced motion and disables swap travel',()=>{expect(swapDuration({mobile:true,reduced:true})).toBe(0);expect(buildResolutionTimeline([special],{mobile:false,reduced:true}).map(x=>x.duration)).toEqual([80,80])});
 it('does not apply later steps after a level is cancelled',async()=>{let active=true;const seen:string[]=[];const ok=await playTimeline(buildResolutionTimeline([special,blank],{mobile:false,reduced:false}),()=>active,step=>seen.push(step.phase),async()=>{active=false});expect(ok).toBe(false);expect(seen).toEqual(['impact'])});
 it('completes each planned phase once in order',async()=>{const seen:string[]=[];const ok=await playTimeline(buildResolutionTimeline([special,blank],{mobile:false,reduced:false}),()=>true,step=>seen.push(`${step.frameIndex}:${step.phase}`),async()=>{});expect(ok).toBe(true);expect(seen).toEqual(['0:impact','0:settle','1:settle'])});
});
