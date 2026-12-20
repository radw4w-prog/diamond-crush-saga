import type {Board,Pos} from '@diamond/shared';
/** Coordinates of panes removed by this particular transition, not gems that moved. */
export function brokenGlass(before?:Board,after?:Board):Pos[]{
 if(!before||!after)return [];
 const out:Pos[]=[];
 before.forEach((row,r)=>row.forEach((g,c)=>{if(g.glass&&!after[r]?.[c]?.glass)out.push({r,c})}));
 return out;
}
