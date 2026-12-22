import {settleAroundObstacles} from './gravity-v58';
import {planFusion} from './fusions';
import type {FusionPlan} from './fusions';
export type Gem = { id:number; kind:number; special?:'laser'|'laserV'|'bomb'|'burst'|'nova'; ice?:number; cage?:boolean; pet?:boolean; void?:boolean; pendingPets?:number; glass?:number; empty?:boolean };
export type Board = Gem[][];
export type Pos = {r:number;c:number};
export type Level = {number:number;seed:number;size:number;moves:number;target:number;hard:boolean;timeLimit:number|null;reward:number;obstacles:number;rulesVersion?:2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22};
export function levelForV32(n:number):Level { n=Math.max(1,Math.floor(n)); const hard=n%10===0; const phase=(n-1)%10; const base=25+Math.min(5,Math.floor(n/20))-Math.floor(phase/3); return {number:n,seed:(n*2654435761)>>>0,size:n<10?7:hard&&n>=30?9:8,moves:hard?Math.max(12,Math.floor((base+1)*.7)):base,target:900+n*220+(hard?1200:0),hard,timeLimit:n===7||n===11||hard&&n%20===0?120:null,reward:hard?100:50,obstacles:n<=12?0:n<4?0:Math.min(hard?14:8,Math.floor(n/3)),...(n===4||n===7?{rulesVersion:3 as const}:n>=9&&n%3===0?{rulesVersion:4 as const}:n<=12?{rulesVersion:2 as const}:{})}; }
/** More moves for pet levels; the frozen level object keeps old replays unchanged. */
export function levelForV33(n:number):Level {const level=levelForV32(n);return level.rulesVersion===3||level.rulesVersion===4?{...level,moves:level.moves+8}:level;}
export function levelForV34(n:number):Level {const level=levelForV33(n);return level.rulesVersion===3||level.rulesVersion===4?{...level,rulesVersion:5}:level;}
/** Historical v35 configuration is retained only for frozen replays and regression tests. */
export function levelForV35(n:number):Level {const level=levelForV34(n);return level.rulesVersion===5&&level.number>=12?{...level,rulesVersion:6}:level;}
/** Retire animal objectives for active games, without rewriting saved replay snapshots. */
export function withoutPets(level:Level):Level {return level.rulesVersion===3||level.rulesVersion===4||level.rulesVersion===5||level.rulesVersion===6?{...level,rulesVersion:2}:level;}
export function levelForV51(n:number):Level {return withoutPets(levelForV35(n));}
/** Crystal Garden is versioned separately so historical frozen replays retain their original goals. */
export function levelForV53(n:number):Level {
 n=Math.max(1,Math.floor(n));if(n>60)return levelForV51(n);
 if(n>30){const i=n-31;return {number:n,seed:(n*2654435761)>>>0,size:8,moves:27-Math.floor(i/10),target:3100+i*70,hard:false,timeLimit:null,reward:60,obstacles:5+Math.floor(i/10),rulesVersion:8};}
 return {number:n,seed:(n*2654435761)>>>0,size:n<=12?7:8,moves:32-Math.floor((n-1)/5),target:750+(n-1)*75,hard:false,timeLimit:null,reward:50,obstacles:n<=8?0:Math.min(5,1+Math.floor((n-9)/5)),rulesVersion:7};
}
/** Versioned gravity: old frozen configurations keep their original settling rules. */
export function levelForV54(n:number):Level {const l=levelForV53(n);return l.rulesVersion===7?{...l,rulesVersion:9}:l.rulesVersion===8?{...l,rulesVersion:10}:l;}
export function levelForV57(n:number):Level {n=Math.max(1,Math.floor(n));if(n>=61&&n<=120){const world=n<=90?3:4,i=(n-1)%30;return {number:n,seed:(n*2654435761)>>>0,size:8,moves:(world===3?28:27)-Math.floor(i/10),target:(world===3?5200:7200)+i*70,hard:false,timeLimit:null,reward:world===3?70:80,obstacles:(world===3?7:8)+Math.floor(i/10),rulesVersion:world===3?13:14};}const l=levelForV54(n);return l.rulesVersion===9?{...l,rulesVersion:11}:l.rulesVersion===10?{...l,rulesVersion:12}:l;}
export function glassForLevel(n:number):number{return n<5?0:Math.min(16,3+Math.floor((n-5)/8))}
export function levelForV58(n:number):Level{const old=levelForV57(n);if(n<1||n>120)return old;return {...old,target:750+(n-1)*75,moves:Math.max(25,32-Math.floor((n-1)/18)),obstacles:Math.min(10,Math.floor((n-1)/12)),rulesVersion:(14+Math.ceil(n/30)) as 15|16|17|18}}
/** Current rules are versioned; V58 boards and replays retain their exact rules. */
export function levelFor(n:number):Level{const previous=levelForV58(n);if(n<1||n>120)return previous;const world=Math.ceil(n/30);return {...previous,target:Math.round(previous.target*(1+world*.035)),moves:Math.max(24,previous.moves-(n>=15?1:0)),rulesVersion:(18+world) as 19|20|21|22}}
export function isV63(v:Level['rulesVersion']):boolean{return v===19||v===20||v===21||v===22}
export function isV58(v:Level['rulesVersion']):boolean{return v===15||v===16||v===17||v===18||isV63(v)}
export function remainingGlass(b:Board):number{return b.flat().reduce((sum,g)=>sum+(g.glass?1:0),0)}
export function petTarget(level:Level):number{return level.rulesVersion===6?2+((Math.max(4,Math.floor(level.number/3))-4)%3):1;}

export function rng(seed:number):()=>number { let x=seed>>>0||1; return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;}; }
type MatchGroup = {cells:Pos[]; horizontal:number; vertical:number};
const key=(p:Pos)=>`${p.r},${p.c}`;
/** Groups overlapping runs, keeping unrelated simultaneous matches separate. */
export function matchGroups(b:Board):MatchGroup[] {
 const n=b.length, runs:{cells:Pos[]; horizontal:number; vertical:number}[]=[];
 for(let r=0;r<n;r++)for(let c=0;c<n;){let end=c+1;while(end<n&&b[r][end].kind===b[r][c].kind)end++;if(end-c>=3&&b[r][c].kind>=0)runs.push({cells:Array.from({length:end-c},(_,i)=>({r,c:c+i})),horizontal:end-c,vertical:0});c=end;}
 for(let c=0;c<n;c++)for(let r=0;r<n;){let end=r+1;while(end<n&&b[end][c].kind===b[r][c].kind)end++;if(end-r>=3&&b[r][c].kind>=0)runs.push({cells:Array.from({length:end-r},(_,i)=>({r:r+i,c})),horizontal:0,vertical:end-r});r=end;}
 const groups:MatchGroup[]=[];
 for(const run of runs){let merged={...run,cells:[...run.cells]};for(let i=groups.length-1;i>=0;i--){if(groups[i].cells.some(p=>merged.cells.some(q=>key(p)===key(q)))){const other=groups.splice(i,1)[0];merged={cells:[...merged.cells,...other.cells.filter(p=>!merged.cells.some(q=>key(p)===key(q)))],horizontal:Math.max(merged.horizontal,other.horizontal),vertical:Math.max(merged.vertical,other.vertical)};i=groups.length;}}groups.push(merged)}return groups;
}
export function matches(b:Board):Set<string> { return new Set(matchGroups(b).flatMap(g=>g.cells.map(key))); }
/** Old rule sets keep pets immovable. A v5 pet swap is only accepted after a match is verified. */
export function swap(b:Board,a:Pos,z:Pos,allowPet=false):Board {const copy=b.map(row=>row.map(g=>({...g})));const x=copy[a.r][a.c],y=copy[z.r][z.c];if(x.void||y.void||x.empty||y.empty||x.ice||y.ice||x.cage||y.cage||((x.pet||y.pet)&&(!allowPet||Boolean(x.pet&&y.pet))))return copy;const xGlass=x.glass,yGlass=y.glass;delete x.glass;delete y.glass;[copy[a.r][a.c],copy[z.r][z.c]]=[{...y,...(xGlass?{glass:xGlass}:{})},{...x,...(yGlass?{glass:yGlass}:{})}];return copy;}
export function validMoves(b:Board,allowPet=false):[Pos,Pos][] {const out:[Pos,Pos][]=[],n=b.length;for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const [dr,dc] of [[0,1],[1,0]]){const rr=r+dr,cc=c+dc;if(rr>=n||cc>=n)continue;const a=b[r][c],z=b[rr][cc];if(a.void||z.void||a.empty||z.empty||a.cage||z.cage||a.ice||z.ice||((a.pet||z.pet)&&(!allowPet||Boolean(a.pet&&z.pet))))continue;const x=swap(b,{r,c},{r:rr,c:cc},allowPet),matched=matches(x),gemPos=a.pet?`${r},${c}`:z.pet?`${rr},${cc}`:null;if(gemPos?matched.has(gemPos):matched.size||a.special&&z.special)out.push([{r,c},{r:rr,c:cc}]);}return out;}
export function makeBoard(level:Level):Board {const random=rng(level.seed);let id=0;for(let attempt=0;attempt<200;attempt++){const b:Board=[];for(let r=0;r<level.size;r++){b[r]=[];for(let c=0;c<level.size;c++){let kind=Math.floor(random()*6);while((c>=2&&b[r][c-1].kind===kind&&b[r][c-2].kind===kind)||(r>=2&&b[r-1][c].kind===kind&&b[r-2][c].kind===kind))kind=(kind+1)%6;b[r][c]={id:id++,kind};}}if(level.rulesVersion===6||(level.rulesVersion===5&&level.number>=9)){for(const [r,c] of [[0,0],[0,1],[0,level.size-2],[0,level.size-1],[1,0],[1,level.size-1]])b[r][c]={id:id++,kind:-2,void:true};}if(level.rulesVersion===3||level.rulesVersion===4||level.rulesVersion===5||level.rulesVersion===6){const petCol=(level.rulesVersion===4||level.rulesVersion===5||level.rulesVersion===6?level.seed:level.number*3)%level.size,petRow=2;b[petRow][petCol].pet=true;b[petRow][petCol].kind=-1;if(level.rulesVersion===6){const total=petTarget(level),initial=total>=3?2:1;if(initial===2){const other=(petCol+Math.floor(level.size/2))%level.size;b[petRow][other].pet=true;b[petRow][other].kind=-1}b[0][0].pendingPets=total-initial;}}if(validMoves(b,level.rulesVersion===5||level.rulesVersion===6).length){const slots=Array.from({length:level.size*level.size},(_,i)=>i).filter(i=>!b[Math.floor(i/level.size)][i%level.size].void&&(level.rulesVersion!==4&&level.rulesVersion!==5&&level.rulesVersion!==6||!b[Math.floor(i/level.size)][i%level.size].pet));if(isV58(level.rulesVersion)){for(let i=0;i<level.obstacles;i++){const candidates=slots.filter(k=>{const r=Math.floor(k/level.size),c=k%level.size;return r>0&&!b[r][c].ice&&(c===0||!b[r][c-1].ice)&&(c===level.size-1||!b[r][c+1].ice)});if(!candidates.length)break;const k=candidates[Math.floor(random()*candidates.length)],r=Math.floor(k/level.size),c=k%level.size;b[r][c].ice=1;}}else for(let i=0;i<Math.min(level.obstacles,slots.length);i++){const j=i+Math.floor(random()*(slots.length-i));[slots[i],slots[j]]=[slots[j],slots[i]];const r=Math.floor(slots[i]/level.size),c=slots[i]%level.size;b[r][c].ice=level.hard&&i%3===0?2:1;}if(isV58(level.rulesVersion)){const eligible=Array.from({length:level.size*level.size},(_,i)=>({r:Math.floor(i/level.size),c:i%level.size})).filter(p=>!b[p.r][p.c].ice&&!b[p.r][p.c].cage&&!b[p.r][p.c].void).sort((a,z)=>Math.abs(a.r-(level.size-1)/2)+Math.abs(a.c-(level.size-1)/2)-Math.abs(z.r-(level.size-1)/2)-Math.abs(z.c-(level.size-1)/2)||a.r-z.r||a.c-z.c);for(const p of eligible.slice(0,glassForLevel(level.number)))b[p.r][p.c].glass=1;}if(validMoves(b,level.rulesVersion===5||level.rulesVersion===6).length)return b;}}throw Error('Unable to generate playable board');}
export type Goal={type:'score'|'collect'|'ice'|'combo'|'pet'|'glass';target:number;kind?:number};
// Explicit beginner objectives are versioned: historical frozen levels without
// rulesVersion retain the original goals for replay compatibility.
const BEGINNER_GOALS:Readonly<Record<number,readonly Goal[]>>={
 1:[],2:[{type:'collect',kind:2,target:6}],3:[{type:'collect',kind:3,target:8}],
 4:[{type:'collect',kind:2,target:7},{type:'collect',kind:4,target:7}],
 5:[{type:'collect',kind:0,target:8},{type:'combo',target:1}],
 6:[{type:'collect',kind:1,target:9},{type:'collect',kind:5,target:7}],
 7:[{type:'collect',kind:4,target:10},{type:'collect',kind:2,target:8}],
 8:[{type:'collect',kind:3,target:10},{type:'combo',target:1}],
 9:[{type:'collect',kind:0,target:10},{type:'collect',kind:1,target:9}],
 10:[{type:'collect',kind:2,target:11},{type:'collect',kind:4,target:10}],
 11:[{type:'collect',kind:5,target:11},{type:'combo',target:2}],
 12:[{type:'collect',kind:1,target:11},{type:'collect',kind:3,target:10}]
};
export function goalsFor(l:Level):Goal[]{const goals:Goal[]=[{type:'score',target:l.target}];if(isV63(l.rulesVersion)){const n=l.number,world=Math.ceil(n/30);if(n>=5)goals.push({type:'collect',kind:n%6,target:6+Math.floor((n-5)/8)});const glass=glassForLevel(n);if(glass)goals.push({type:'glass',target:glass});if(world>=2&&l.obstacles)goals.push({type:'ice',target:Math.min(l.obstacles,1+Math.floor((n-25)/30))});if(world>=3&&n%3===0)goals.push({type:'combo',target:1});if(world===4&&n%3===1)goals.push({type:'collect',kind:(n+2)%6,target:8+Math.floor((n-91)/10)});return goals;}if(isV58(l.rulesVersion)){if(l.number>=5)goals.push({type:'collect',kind:l.number%6,target:6+Math.floor((l.number-5)/8)});const glass=glassForLevel(l.number);if(glass)goals.push({type:'glass',target:glass});if(l.number>=25&&l.obstacles)goals.push({type:'ice',target:Math.min(l.obstacles,1+Math.floor((l.number-25)/30))});return goals;}if(l.rulesVersion===13||l.rulesVersion===14){const i=(l.number-1)%30;goals.push({type:'collect',kind:l.number%6,target:12+Math.floor(i/10)});goals.push({type:'ice',target:3+Math.floor(i/15)});return goals;}if(l.rulesVersion===8||l.rulesVersion===10||l.rulesVersion===12){goals.push({type:'collect',kind:l.number%6,target:10+Math.floor((l.number-31)/8)});goals.push({type:'ice',target:2+Math.floor((l.number-31)/15)});return goals;}if(l.rulesVersion===7||l.rulesVersion===9||l.rulesVersion===11){if(l.number>=5)goals.push({type:'collect',kind:l.number%6,target:6+Math.floor((l.number-5)/5)});if(l.number>=16&&l.obstacles>0)goals.push({type:'ice',target:Math.min(l.obstacles,l.number>=25?2:1)});return goals;}if((l.rulesVersion===2||l.rulesVersion===3||l.rulesVersion===4||l.rulesVersion===5||l.rulesVersion===6)&&BEGINNER_GOALS[l.number])return goals.concat(BEGINNER_GOALS[l.number].map(goal=>({...goal})),l.rulesVersion===3||l.rulesVersion===4||l.rulesVersion===5||l.rulesVersion===6?[{type:'pet',target:petTarget(l)}]:[]);if(l.hard||l.number>=3&&l.number%3===0)goals.push({type:'collect',kind:l.number%6,target:Math.min(24,8+Math.floor(l.number/4))});if(l.obstacles>0&&(l.hard||l.number>=4&&l.number%3===1))goals.push({type:'ice',target:Math.min(l.obstacles,l.size*l.size)});if(!l.hard&&l.number>=5&&l.number%3===2)goals.push({type:'combo',target:l.number<10?1:2});if(l.rulesVersion===4||l.rulesVersion===5||l.rulesVersion===6)goals.push({type:'pet',target:petTarget(l)});return goals;}
/** Shuffle the existing gems without losing obstacles or special pieces. */
export function shuffleBoard(board:Board,seed:number,allowPet=false):Board|null{const random=rng(seed),n=board.length,positions:Pos[]=[],items:Gem[]=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!board[r][c].ice&&!board[r][c].cage&&!board[r][c].pet&&!board[r][c].void&&!board[r][c].empty){positions.push({r,c});{const item={...board[r][c]};delete item.glass;items.push(item)}}for(let attempt=0;attempt<500;attempt++){for(let i=items.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}const candidate=board.map(row=>row.map(g=>({...g})));positions.forEach((p,i)=>{candidate[p.r][p.c]={...items[i],...(board[p.r][p.c].glass?{glass:board[p.r][p.c].glass}:{})}});if(!matches(candidate).size&&validMoves(candidate,allowPet).length)return candidate}return null;}
export type EffectEvent={hits:Pos[];activated:{pos:Pos;special:NonNullable<Gem['special']>}[];created:{id:number;special:NonNullable<Gem['special']>}[];fusion?:FusionPlan;settleStep?:boolean};
export type ResolveResult={board:Board;score:number;cleared:number;combos:number;frames:Board[];effects:EffectEvent[];clearedByKind:number[];iceBroken:number;petsRescued:number};
/** Resolve all cascades. Passing swapped special positions triggers their combined effect. */
export function resolveBoard(input:Board,seed:number,preferred?:Pos,specialCombo?:[Pos,Pos],temporary?:{id:number;original:Gem['special']},initialHits?:{positions:Pos[];unlockCages?:boolean;forceClear?:boolean},rulesVersion?:Level['rulesVersion'],objectives?:{goals:Goal[];collected:number[];iceBroken:number}):ResolveResult {
 let b=input.map(row=>row.map(g=>({...g}))),score=0,cleared=0,combos=0,iceBroken=0,petsRescued=0;const clearedByKind=[0,0,0,0,0,0];
 const random=rng(seed),n=b.length,frames:Board[]=[],effects:EffectEvent[]=[];let id=Math.max(...b.flat().map(g=>g.id))+1;
 for(let loops=0;loops<50;loops++){
  const modern=rulesVersion===11||rulesVersion===12||rulesVersion===13||rulesVersion===14||isV58(rulesVersion);const priorityKinds=objectives?.goals.filter(g=>g.type==='collect'&&g.kind!==undefined&&(objectives.collected[g.kind]||0)+clearedByKind[g.kind]<g.target).map(g=>g.kind!)||[];const needIce=objectives?objectives.goals.some(g=>g.type==='ice'&&objectives.iceBroken+iceBroken<g.target):true;const needGlass=objectives?objectives.goals.some(g=>g.type==='glass'&&remainingGlass(b)>0):false;const fusion=modern&&loops===0&&specialCombo?planFusion(b,specialCombo[0],specialCombo[1],priorityKinds,needIce,needGlass):null;const unlock=new Set<string>();
  const specialAffected=new Set<string>();const groups=fusion?[]:matchGroups(b),matchedCells=new Set(groups.flatMap(g=>g.cells.map(key))),marked=new Set(matchedCells);const activated:EffectEvent['activated']=[],created:EffectEvent['created']=[];
  if(fusion){for(const p of fusion.positions)specialAffected.add(key(p));for(const p of fusion.converted)b[p.r][p.c].special=fusion.name==='ray-storm'?((p.r+p.c)%2?'laser':'laserV'):'bomb';for(const p of fusion.positions)marked.add(key(p));}
  if(loops===0&&specialCombo){for(const p of specialCombo)marked.add(key(p));}
  if(loops===0&&initialHits)for(const p of initialHits.positions)marked.add(key(p));
  if(!marked.size)break;combos++;
  const creations:{pos:Pos;special:NonNullable<Gem['special']>}[]=[];
  for(const group of groups){let special:Gem['special'];const max=Math.max(group.horizontal,group.vertical);
   if(max>=6||modern&&group.cells.length>=6)special='nova';else if(max>=5||modern&&group.cells.length>=5)special='bomb';else if(group.horizontal>=3&&group.vertical>=3)special='burst';else if(max>=4)special=group.horizontal>=4?'laser':'laserV';
   if(special){const pos=(loops===0&&preferred&&group.cells.some(p=>key(p)===key(preferred))?preferred:group.cells.find(p=>!b[p.r][p.c].special&&!b[p.r][p.c].ice&&!b[p.r][p.c].cage))||group.cells[0];creations.push({pos,special});}
  }
  // Queue allows specials reached by another special to fire as well.
  const queue=[...marked],processed=new Set<string>();
  while(queue.length){const k=queue.shift()!;if(processed.has(k))continue;processed.add(k);const [r,c]=k.split(',').map(Number),g=b[r][c];if(!g.special)continue;specialAffected.add(k);if(fusion&&specialCombo?.some(p=>p.r===r&&p.c===c))continue;activated.push({pos:{r,c},special:g.special});
   const add=(rr:number,cc:number)=>{if(rr>=0&&rr<n&&cc>=0&&cc<n){const k2=`${rr},${cc}`;specialAffected.add(k2);if(!marked.has(k2)){marked.add(k2);queue.push(k2)}}};
   if(g.special==='laser'||(!modern&&g.special==='burst'))for(let j=0;j<n;j++)add(r,j);
   if(g.special==='laserV'||(!modern&&g.special==='burst'))for(let i=0;i<n;i++)add(i,c);
   if(g.special==='bomb'||modern&&g.special==='burst'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)add(r+dr,c+dc);if(modern){const candidates:Pos[]=[];for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++)if(!b[rr][cc].void&&!b[rr][cc].pet&&!b[rr][cc].empty&&!marked.has(`${rr},${cc}`))candidates.push({r:rr,c:cc});const rank=(p:Pos)=>(needIce&&(b[p.r][p.c].ice||b[p.r][p.c].cage)||needGlass&&b[p.r][p.c].glass)?0:priorityKinds.includes(b[p.r][p.c].kind)?1:2;candidates.sort((a,z)=>rank(a)-rank(z)||Math.abs(a.r-r)+Math.abs(a.c-c)-Math.abs(z.r-r)-Math.abs(z.c-c)||a.r-z.r||a.c-z.c);for(const p of candidates.slice(0,2))add(p.r,p.c)}}
   if(g.special==='nova')for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(b[i][j].kind===g.kind){add(i,j);if(modern)unlock.add(`${i},${j}`);}
  }
  const removed=new Set<string>();for(const k of marked){const [r,c]=k.split(',').map(Number),g=b[r][c];if(g.pet||g.void)continue;if(isV58(rulesVersion)&&g.glass&&(matchedCells.has(k)||isV63(rulesVersion)&&specialAffected.has(k)))delete g.glass;if(g.empty)continue;if((unlock.has(k)||loops===0&&initialHits?.unlockCages)&&g.cage)delete g.cage;if(loops===0&&initialHits?.forceClear&&g.ice){delete g.ice;iceBroken++}if(g.ice){g.ice--;if(!g.ice){delete g.ice;iceBroken++}continue}if(g.cage){delete g.cage;continue}removed.add(k)}
  for(const {pos,special} of creations){const k=key(pos);if(removed.has(k)&&!b[pos.r][pos.c].special){b[pos.r][pos.c].special=special;created.push({id:b[pos.r][pos.c].id,special});removed.delete(k)}}
  if(loops===0&&temporary){const gem=b.flat().find(g=>g.id===temporary.id);if(gem){if(temporary.original)gem.special=temporary.original;else delete gem.special}}for(const k of removed){const [r,c]=k.split(',').map(Number);clearedByKind[b[r][c].kind]++}score+=removed.size*60*combos;cleared+=removed.size;
  if(isV58(rulesVersion)){
   for(const k of removed){const [r,c]=k.split(',').map(Number),glass=b[r][c].glass;b[r][c]={id:-(r*n+c+1),kind:-3,empty:true,...(glass?{glass}:{})}}
   frames.push(b.map(row=>row.map(g=>({...g}))));effects.push({hits:[...marked].map(k=>{const [r,c]=k.split(',').map(Number);return {r,c}}),activated,created,...(fusion?{fusion}:{})});
   const steps=settleAroundObstacles(b,()=>({id:id++,kind:Math.floor(random()*6)}));for(const step of steps){b=step.board;frames.push(b.map(row=>row.map(g=>({...g}))));effects.push({hits:[],activated:[],created:[],settleStep:true})}
   continue;
  }
  if(rulesVersion===9||rulesVersion===10||rulesVersion===11||rulesVersion===12||rulesVersion===13||rulesVersion===14){
   // Fixed cells remain in place; existing gems fall through the remaining column slots.
   // New gems are only introduced at the uppermost available positions.
   for(let c=0;c<n;c++){const slots:number[]=[],survivors:Gem[]=[];for(let r=n-1;r>=0;r--){const cell=b[r][c];if(cell.void||cell.ice||cell.cage)continue;slots.push(r);if(!removed.has(`${r},${c}`))survivors.push(cell)}while(survivors.length<slots.length)survivors.push({id:id++,kind:Math.floor(random()*6)});slots.forEach((r,i)=>{b[r][c]=survivors[i]})}
  }else{
  for(let c=0;c<n;c++){let bottom=n-1;while(bottom>=0){if(b[bottom][c].void||b[bottom][c].ice||b[bottom][c].cage){bottom--;continue}let top=bottom;while(top>0&&!b[top-1][c].void&&!b[top-1][c].ice&&!b[top-1][c].cage)top--;const col:Gem[]=[];for(let r=bottom;r>=top;r--)if(!removed.has(`${r},${c}`))col.push(b[r][c]);while(col.length<bottom-top+1)col.push({id:id++,kind:Math.floor(random()*6)});for(let r=bottom;r>=top;r--)b[r][c]=col[bottom-r];bottom=top-1}}
  }
  // Show the landing before replacing the pet, so it visibly reaches the exit.
  const exits:number[]=[];for(let c=0;c<n;c++)if(b[n-1][c].pet)exits.push(c);
  frames.push(b.map(row=>row.map(g=>({...g}))));effects.push({hits:[...marked].map(k=>{const [r,c]=k.split(',').map(Number);return {r,c}}),activated,created,...(fusion?{fusion}:{})});
  if(exits.length){for(const c of exits){petsRescued++;b[n-1][c]={id:id++,kind:Math.floor(random()*6)}}frames.push(b.map(row=>row.map(g=>({...g}))));effects.push({hits:[],activated:[],created:[]});
   // v6 queue lives on a permanent void cell, so replay and undo preserve it.
   let pending=b[0][0].void?(b[0][0].pendingPets||0):0;const beforeSpawn=pending;
   for(let k=0;k<exits.length&&pending>0;k++){let target:Pos|undefined;for(let pass=0;pass<2&&!target;pass++)for(let r=0;r<n&&!target;r++)for(let c=0;c<n;c++){const g=b[r][c];if(!g.void&&!g.pet&&!g.ice&&!g.cage&&(pass===1||!g.special)){target={r,c};break}}if(!target)break;b[target.r][target.c]={id:id++,kind:-1,pet:true};pending--;b[0][0].pendingPets=pending}
   if(pending<beforeSpawn){frames.push(b.map(row=>row.map(g=>({...g}))));effects.push({hits:[],activated:[],created:[]})}
  }
 }
 return {board:b,score,cleared,combos,frames,effects,clearedByKind,iceBroken,petsRescued};
}
export type Booster='hammer'|'laser'|'nova'|'lava';
/** A booster consumes no move. A hammer hits one cell, laser a row, and nova all gems of the selected colour. */
export function activateBooster(board:Board,target:Pos,type:Booster,seed:number,rulesVersion?:Level['rulesVersion'],objectives?:{goals:Goal[];collected:number[];iceBroken:number}):ResolveResult {
 const n=board.length;if(target.r<0||target.r>=n||target.c<0||target.c>=n)throw Error('Booster target outside board');
 if(board[target.r][target.c].pet||board[target.r][target.c].void||board[target.r][target.c].empty)throw Error('Cannot target a pet or empty cell');const clone=board.map(row=>row.map(g=>({...g})));const gem=clone[target.r][target.c];
 if(type==='laser')gem.special='laser';if(type==='nova')gem.special='nova';if(type==='lava')gem.special='bomb';
 return resolveBoard(clone,seed,undefined,[target,target],type==='hammer'?undefined:{id:gem.id,original:board[target.r][target.c].special},undefined,rulesVersion,objectives);
}

export {replaySwaps,InvalidReplayError} from './replay';
export type {ReplayMove,ReplayStatus,ReplayResult} from './replay';
export {replayActions} from './replay-actions';
export type {ReplayAction,ActionReplayResult} from './replay-actions';

/** New royal powers are separate from historical Booster types and replay rules. */
export type RoyalPower='crown'|'amethyst'|'alchemy';
export function royalPower(board:Board,target:Pos,type:RoyalPower,seed:number,rulesVersion?:Level['rulesVersion'],objectives?:{goals:Goal[];collected:number[];iceBroken:number}):ResolveResult {
 const n=board.length;if(target.r<0||target.c<0||target.r>=n||target.c>=n)throw Error('Invalid target');
 const selected=board[target.r][target.c];if(selected.pet||selected.void||selected.empty||selected.kind<0)throw Error('Invalid target');
 if(type==='crown'){
  const positions:Pos[]=[];board.forEach((row,r)=>row.forEach((g,c)=>{if(!g.pet&&!g.void&&g.kind===selected.kind)positions.push({r,c})}));
  return resolveBoard(board,seed,undefined,undefined,undefined,{positions,unlockCages:true,forceClear:true},rulesVersion,objectives);
 }
 if(type==='amethyst'){
  const positions:Pos[]=[];for(let i=0;i<n;i++){positions.push({r:target.r,c:i});if(i!==target.r)positions.push({r:i,c:target.c})}
  return resolveBoard(board,seed,undefined,undefined,undefined,{positions},rulesVersion,objectives);
 }
 const random=rng(seed),eligible:Pos[]=[];board.forEach((row,r)=>row.forEach((g,c)=>{if(!g.pet&&!g.void&&!g.ice&&!g.cage&&!g.special&&g.kind>=0)eligible.push({r,c})}));
 if(!eligible.length)throw Error('No ordinary gems to transform');
 for(let i=eligible.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[eligible[i],eligible[j]]=[eligible[j],eligible[i]]}
 const clone=board.map(row=>row.map(g=>({...g}))),created:EffectEvent['created']=[];for(const [i,p] of eligible.slice(0,5).entries()){const special:NonNullable<Gem['special']>=i%2?'bomb':'laser';clone[p.r][p.c].special=special;created.push({id:clone[p.r][p.c].id,special})}
 return {board:clone,score:0,cleared:0,combos:0,frames:[clone],effects:[{hits:[],activated:[],created}],clearedByKind:[0,0,0,0,0,0],iceBroken:0,petsRescued:0};
}

export * from './worlds';

export {fusionName,planFusion,specialTier} from './fusions';
export type {FusionName,FusionPlan} from './fusions';
