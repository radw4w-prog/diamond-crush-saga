import {levelFor,makeBoard,validMoves,swap,resolveBoard,shuffleBoard,goalsFor,remainingGlass,rng,type Level} from '../packages/shared/src/index';
// Smoke simulation, not a solver: random legal moves are not a proof of solvability.
function run(l:Level):boolean{
 let board=makeBoard(l),score=0,moves=l.moves,ice=0,combos=0,pets=0;const counts=[0,0,0,0,0,0],random=rng(l.seed^0x5a5a5a5a);
 while(moves>0){const choices=validMoves(board);if(!choices.length)return false;const [a,b]=choices[Math.floor(random()*choices.length)],pair=Boolean(board[a.r][a.c].special&&board[b.r][b.c].special);const out=resolveBoard(swap(board,a,b),l.seed+score+moves*997,b,pair?[a,b]:undefined,undefined,undefined,l.rulesVersion,{goals:goalsFor(l),collected:counts,iceBroken:ice});board=out.board;if(!validMoves(board).length){const next=shuffleBoard(board,l.seed+score+moves+123);if(!next)return false;board=next}score+=out.score;moves--;ice+=out.iceBroken;pets+=out.petsRescued;combos+=out.combos>=2?1:0;out.clearedByKind.forEach((v,k)=>counts[k]+=v);if(goalsFor(l).every(g=>(g.type==='score'?score:g.type==='ice'?ice:g.type==='glass'?Math.max(0,g.target-remainingGlass(board)):g.type==='combo'?combos:g.type==='pet'?pets:counts[g.kind||0])>=g.target))return true;
 }return false;
}
const perLevel=Number(process.argv[2]||100);if(!Number.isInteger(perLevel)||perLevel<1||perLevel>10000)throw Error('invalid seed count');
for(let n=61;n<=120;n++){let wins=0,errors=0;for(let i=0;i<perLevel;i++){const base=levelFor(n),level={...base,seed:(base.seed+Math.imul(i,0x9e3779b9))>>>0};try{if(run(level))wins++}catch{errors++}}console.log(`level ${n}: ${wins}/${perLevel} random-policy wins, ${errors} errors`)}
