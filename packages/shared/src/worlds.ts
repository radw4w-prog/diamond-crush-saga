/** Unlock based on actual completed levels, not merely the stored frontier. */
export function worldOneComplete(stars:Record<number,number>):boolean {
 return Array.from({length:30},(_,i)=>Number(stars[i+1])>=1).every(Boolean);
}
export function playableLevel(level:number,frontier:number,stars:Record<number,number>):boolean {
 return Number.isInteger(level)&&level>=1&&level<=60&&level<=frontier&&(level<=30||worldOneComplete(stars));
}
export function currentPlayableLevel(frontier:number,stars:Record<number,number>):number {
 if(frontier>30&&!worldOneComplete(stars))return Array.from({length:30},(_,i)=>i+1).find(n=>!(Number(stars[n])>=1))||30;
 return Math.max(1,Math.min(60,frontier));
}
