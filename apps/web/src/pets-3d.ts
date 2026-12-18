import type {Board} from '@diamond/shared';
export const pet3dNames=['Fox','ShibaInu','Husky','Deer'] as const;
export type Pet3DName=typeof pet3dNames[number];
/** Cosmetic identity only: same piece and attempt always get the same animal. */
export function pet3dFor(seed:number,id:number):Pet3DName{let x=(seed^Math.imul(id+1,0x9e3779b1))>>>0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;return pet3dNames[(x>>>0)%pet3dNames.length]}
export const pet3dImages:Partial<Record<Pet3DName,HTMLImageElement>>={};
export async function preparePet3DImages():Promise<void>{await Promise.all(pet3dNames.map(name=>new Promise<void>(resolve=>{const img=new Image();let done=false;const finish=(ok:boolean)=>{if(done)return;done=true;clearTimeout(timer);if(ok)pet3dImages[name]=img;resolve()};const timer=setTimeout(()=>finish(false),3000);img.onload=()=>finish(true);img.onerror=()=>finish(false);img.src=`/pets-3d/${name}.png`})))}
/** Compare adjacent settled frames to identify pets actually removed at an exit. */
export function rescuedPetIds(frames:readonly Board[],index:number):number[]{if(index<1)return [];const before=frames[index-1],after=frames[index],remaining=new Set(after.flat().filter(g=>g.pet).map(g=>g.id));return before[before.length-1].filter(g=>g.pet&&!remaining.has(g.id)).map(g=>g.id)}
