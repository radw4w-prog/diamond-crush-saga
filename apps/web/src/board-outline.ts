import type {Board} from '@diamond/shared';

type Point={x:number;y:number};
/** Trace the outside edges of a connected board mask in grid coordinates. */
export function boardOutline(board:Board):Point[]{
 const n=board.length,active=(r:number,c:number)=>r>=0&&c>=0&&r<n&&c<n&&!board[r][c].void;
 const edges:{a:Point;b:Point}[]=[];
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(active(r,c)){
  if(!active(r-1,c))edges.push({a:{x:c,y:r},b:{x:c+1,y:r}});
  if(!active(r,c+1))edges.push({a:{x:c+1,y:r},b:{x:c+1,y:r+1}});
  if(!active(r+1,c))edges.push({a:{x:c+1,y:r+1},b:{x:c,y:r+1}});
  if(!active(r,c-1))edges.push({a:{x:c,y:r+1},b:{x:c,y:r}});
 }
 if(!edges.length)return [];
 const start=edges[0].a,points:Point[]=[start];let end=edges[0].b;const remaining=edges.slice(1);
 while((end.x!==start.x||end.y!==start.y)&&remaining.length){points.push(end);const i=remaining.findIndex(e=>e.a.x===end.x&&e.a.y===end.y);if(i<0)return [];end=remaining.splice(i,1)[0].b}
 return end.x===start.x&&end.y===start.y?points:[];
}
export function outlineClip(points:Point[],size:number):string{return `polygon(${points.map(p=>`${p.x/size*100}% ${p.y/size*100}%`).join(',')})`;}
