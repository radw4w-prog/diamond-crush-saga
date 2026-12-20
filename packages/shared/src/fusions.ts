import type {Board,Gem,Pos} from './index';
export type FusionName='astral-cross'|'triple-ray'|'crystal-supernova'|'ray-storm'|'royal-chain'|'supreme-eclipse';
type Special=NonNullable<Gem['special']>;
export function specialTier(s:Special):'super'|'mega'|'astral'{return s==='nova'?'astral':s==='bomb'||s==='burst'?'mega':'super'}
export function fusionName(a:Special,b:Special):FusionName{
 const p=[specialTier(a),specialTier(b)].sort().join('+');
 return p==='super+super'?'astral-cross':p==='mega+super'?'triple-ray':p==='mega+mega'?'crystal-supernova':p==='astral+super'?'ray-storm':p==='astral+mega'?'royal-chain':'supreme-eclipse';
}
export type FusionPlan={name:FusionName;center:Pos;positions:Pos[];converted:Pos[];bolts:Pos[];color:number};
/** Deterministic geometry on the post-swap board. Effects are applied once per cell. */
export function planFusion(board:Board,a:Pos,b:Pos,priorityKinds:number[]=[],needIce=true,needGlass=false):FusionPlan|null{
 const ga=board[a.r]?.[a.c],gb=board[b.r]?.[b.c];if((a.r===b.r&&a.c===b.c)||!ga?.special||!gb?.special)return null;
 const name=fusionName(ga.special,gb.special),center=b,n=board.length,marked=new Set<string>(),converted:Pos[]=[],bolts:Pos[]=[];
 const add=(r:number,c:number)=>{if(r>=0&&c>=0&&r<n&&c<n&&!board[r][c].void&&!board[r][c].pet)marked.add(`${r},${c}`)};
 const color=specialTier(ga.special)==='astral'?gb.kind:ga.kind;
 add(a.r,a.c);add(b.r,b.c);
 const cross=(r:number,c:number)=>{for(let i=0;i<n;i++){add(r,i);add(i,c)}};
 if(name==='astral-cross')cross(center.r,center.c);
 else if(name==='triple-ray')for(let d=-1;d<=1;d++)cross(center.r+d,center.c+d);
 else if(name==='crystal-supernova')for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++)add(center.r+dr,center.c+dc);
 else if(name==='supreme-eclipse')for(let r=0;r<n;r++)for(let c=0;c<n;c++)add(r,c);
 else for(let r=0;r<n;r++)for(let c=0;c<n;c++){const g=board[r][c];if(g.kind!==color||g.void||g.pet||g.empty)continue;if(!g.ice&&!g.cage&&!g.special)converted.push({r,c});add(r,c)}
 const count=name==='triple-ray'?1:name==='crystal-supernova'?3:0;
 const candidates:Pos[]=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!board[r][c].void&&!board[r][c].pet&&!board[r][c].empty&&!marked.has(`${r},${c}`))candidates.push({r,c});
 const rank=(p:Pos)=>(needIce&&(board[p.r][p.c].ice||board[p.r][p.c].cage)||needGlass&&board[p.r][p.c].glass)?0:priorityKinds.includes(board[p.r][p.c].kind)?1:2;
 candidates.sort((x,y)=>rank(x)-rank(y)||Math.abs(x.r-center.r)+Math.abs(x.c-center.c)-Math.abs(y.r-center.r)-Math.abs(y.c-center.c)||x.r-y.r||x.c-y.c);
 for(const p of candidates.slice(0,count)){bolts.push(p);add(p.r,p.c)}
 return {name,center:{...center},positions:[...marked].map(k=>{const [r,c]=k.split(',').map(Number);return{r,c}}),converted,bolts,color};
}
