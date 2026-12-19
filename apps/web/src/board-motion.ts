/** Pure interpolation helpers: animation is visual only and never changes game rules. */
export function easeSwap(progress:number):number{
 const t=Math.max(0,Math.min(1,progress));
 return t*t*(3-2*t);
}
export function easeFall(progress:number):number{
 const t=Math.max(0,Math.min(1,progress));
 // Gravity-led travel with a restrained, non-overshooting settling bounce.
 if(t<.72)return (t/.72)*(t/.72);
 const u=(t-.72)/.28;return 1-.045*Math.sin(Math.PI*u)*Math.pow(1-u,1.5);
}
export function gemPose(progress:number,falling:boolean,newGem:boolean){
 const t=Math.max(0,Math.min(1,progress));
 const travel=falling?easeFall(t):easeSwap(t);
 // A small landing squash, only while moving. Exactly neutral at rest.
 const landing=falling&&t>.68&&t<1?Math.sin(Math.PI*(t-.68)/.32)*.11:0;
 const reveal=newGem?Math.min(1,.86+travel*.14):1;
 return {travel,scaleX:reveal*(1+landing),scaleY:reveal*(1-landing)};
}
