/** A fresh local seed for each attempt, not a security or anti-cheat mechanism. */
export function nextAttemptSeed(previous?:number):number{
 let seed:number;
 try{const values=new Uint32Array(1);crypto.getRandomValues(values);seed=values[0]}
 catch{seed=(Math.random()*0x100000000)>>>0}
 // RNG maps zero to one; avoid repeating the last generated seed in this tab.
 if(seed===0)seed=1;
 if(seed===previous)seed=seed===0xffffffff?1:seed+1;
 return seed;
}
