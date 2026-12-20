import type {Board,Gem,Pos} from './index';
export type FallMove={id:number;from:Pos;to:Pos;via?:Pos};
export type FallFrame={board:Board;moves:FallMove[]};
const copy=(board:Board):Board=>board.map(row=>row.map(g=>({...g})));
const fixed=(g:Gem)=>!!(g.ice||g.cage||g.void||g.pet);
const open=(g:Gem)=>!!g.empty&&!fixed(g);
const vacant=(r:number,c:number,n:number,glass?:number):Gem=>({id:-(r*n+c+1),kind:-3,empty:true,...(glass?{glass}: {})});
const transfer=(board:Board,a:Pos,z:Pos)=>{const source=board[a.r][a.c],destination=board[z.r][z.c],n=board.length;const piece={...source};delete piece.glass;board[z.r][z.c]={...piece,...(destination.glass?{glass:destination.glass}:{})};board[a.r][a.c]=vacant(a.r,a.c,n,source.glass)};
/** Adjacent steps never pass through a fixed cell. Sideways routing reserves the empty side cell. */
export function settleAroundObstacles(input:Board,newGem:()=>Gem):FallFrame[]{
 const board=copy(input),n=board.length,frames:FallFrame[]=[];
 for(let tick=0;tick<n*n*n*2;tick++){
  const moves:FallMove[]=[],reserved=new Set<string>(),moved=new Set<number>();
  for(let r=n-2;r>=0;r--)for(let c=0;c<n;c++){
   const src=board[r][c];if(fixed(src)||src.empty||reserved.has(`${r},${c}`))continue;
   const below=board[r+1][c];let to:Pos|undefined,via:Pos|undefined;
   if(open(below)&&!reserved.has(`${r+1},${c}`))to={r:r+1,c};
   else if(fixed(below))for(const dc of [-1,1]){const cc=c+dc;if(cc>=0&&cc<n&&open(board[r][cc])&&!reserved.has(`${r},${cc}`)&&open(board[r+1][cc])&&!reserved.has(`${r+1},${cc}`)){via={r,c:cc};to={r:r+1,c:cc};break}}
   if(to){const id=src.id;transfer(board,{r,c},to);if(via)reserved.add(`${via.r},${via.c}`);moved.add(id);moves.push({id,from:{r,c},to,...(via?{via}:{})})}
  }
  // Fill a vacancy immediately below a fixed cell from a neighbouring column.
  // Pull only from a column whose cell above is open, so gaps cannot oscillate
  // endlessly between adjacent blocked columns.
  for(let r=n-1;r>0;r--)for(let c=0;c<n;c++){
   if(!open(board[r][c])||!fixed(board[r-1][c])||reserved.has(`${r},${c}`))continue;
   for(const dc of [-1,1]){const cc=c+dc;if(cc<0||cc>=n)continue;const src=board[r][cc];if(fixed(src)||src.empty||fixed(board[r-1][cc])||moved.has(src.id)||reserved.has(`${r},${cc}`))continue;const id=src.id;transfer(board,{r,c:cc},{r,c});moved.add(id);moves.push({id,from:{r,c:cc},to:{r,c}});break}
  }
  for(let c=0;c<n;c++)if(open(board[0][c])&&!reserved.has(`0,${c}`)){const g=newGem(),glass=board[0][c].glass;board[0][c]={...g,...(glass?{glass}:{})};moves.push({id:g.id,from:{r:-1,c},to:{r:0,c}})}
  if(!moves.length)return frames;frames.push({board:copy(board),moves});
 }
 throw Error('Gravity safety limit exceeded');
}
