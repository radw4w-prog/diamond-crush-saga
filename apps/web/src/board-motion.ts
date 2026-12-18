/** Pure interpolation helpers: animation is visual only and never changes game rules. */
export function easeSwap(progress:number):number{
 const t=Math.max(0,Math.min(1,progress));
 return t*t*(3-2*t);
}
export function easeFall(progress:number):number{
 const t=Math.max(0,Math.min(1,progress));
 return 1-Math.pow(1-t,3);
}
export function gemPose(progress:number,falling:boolean,newGem:boolean){
 const t=Math.max(0,Math.min(1,progress));
 const travel=falling?easeFall(t):easeSwap(t);
 // A small landing squash, only while moving. Exactly neutral at rest.
 const landing=falling?Math.sin(Math.PI*t)*Math.pow(t,2)*.075:0;
 const reveal=newGem?Math.min(1,.86+travel*.14):1;
 return {travel,scaleX:reveal*(1+landing),scaleY:reveal*(1-landing)};
}
