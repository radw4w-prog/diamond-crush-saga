import type {EffectEvent} from '@diamond/shared';

export type TimelineEnvironment={mobile:boolean;reduced:boolean};
export type TimelineStep={phase:'impact'|'settle';frameIndex:number;duration:number};
export function swapDuration(env:TimelineEnvironment):number{return env.reduced?0:env.mobile?300:360}
/** Plan impacts and falling/birth for each cascade. No game state is changed here. */
export function buildResolutionTimeline(effects:readonly EffectEvent[],env:TimelineEnvironment):TimelineStep[]{
 const steps:TimelineStep[]=[];
 effects.forEach((event,frameIndex)=>{
  if(event.hits.length)steps.push({phase:'impact',frameIndex,duration:env.reduced?80:env.mobile?(event.activated.length?260:180):460});
  steps.push({phase:'settle',frameIndex,duration:env.reduced?80:env.mobile?(event.created.length?300:230):event.created.length?500:300});
 });return steps;
}
/** Callers provide cancellation and a clock; old levels cannot apply later stages. */
export async function playTimeline(steps:readonly TimelineStep[],active:()=>boolean,apply:(step:TimelineStep)=>void,wait:(milliseconds:number)=>Promise<void>):Promise<boolean>{
 for(const step of steps){if(!active())return false;apply(step);await wait(step.duration);if(!active())return false}return true;
}
