/** A new world unlocks only when all levels in preceding worlds have stars. */
export const PLAYABLE_LEVELS=120;
export function completedThrough(stars:Record<number,number>,level:number):boolean{return Array.from({length:level},(_,i)=>Number(stars[i+1])>=1).every(Boolean)}
export function worldOneComplete(stars:Record<number,number>):boolean{return completedThrough(stars,30)}
export function worldUnlocked(world:number,stars:Record<number,number>):boolean{return Number.isInteger(world)&&world>=1&&world<=4&&(world===1||completedThrough(stars,(world-1)*30))}
export function playableLevel(level:number,frontier:number,stars:Record<number,number>):boolean{return Number.isInteger(level)&&level>=1&&level<=PLAYABLE_LEVELS&&level<=frontier&&worldUnlocked(Math.ceil(level/30),stars)}
export function currentPlayableLevel(frontier:number,stars:Record<number,number>):number{const n=Math.max(1,Math.min(PLAYABLE_LEVELS,frontier)),required=(Math.ceil(n/30)-1)*30;for(let i=1;i<=required;i++)if(!(Number(stars[i])>=1))return i;return n}
