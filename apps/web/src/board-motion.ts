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

/** A falling column leads with its lowest gem; all pieces settle within the same frame. */
export function fallProgress(progress:number,row:number,column:number,size:number):number{
 const delay=Math.min(.24,Math.max(0,size-1-row)*.024+(column%3)*.008);
 return Math.max(0,Math.min(1,(progress-delay)/(1-delay)));
}
/** Stack newly spawned gems just above the board, in their final column order. */
export function spawnRow(board:readonly (readonly {id:number;void?:boolean}[])[],known:ReadonlyMap<number,unknown>,row:number,column:number):number{
 let below=0;
 for(let r=row+1;r<board.length;r++)if(!board[r][column].void&&!known.has(board[r][column].id))below++;
 return -1-below;
}
