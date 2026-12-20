import {describe,it,expect} from 'vitest';import {levelFor,levelForV57,levelForV51,makeBoard,matches,validMoves,swap,resolveBoard} from './index';
describe('game',()=>{it('generates deterministic playable boards without matches',()=>{for(let n=1;n<=50;n++){const l=levelFor(n),b=makeBoard(l);expect(makeBoard(l)).toEqual(b);expect(matches(b).size).toBe(0);expect(validMoves(b).length).toBeGreaterThan(0);}});it('resolves a legal move',()=>{const b=makeBoard(levelFor(1)),[a,z]=validMoves(b)[0],out=resolveBoard(swap(b,a,z),123);expect(out.score).toBeGreaterThan(0);expect(matches(out.board).size).toBe(0);});it('preserves hard levels in historical configurations',()=>{expect(levelForV51(10).hard).toBe(true);expect(levelFor(10).hard).toBe(false);});});
import {matchGroups,type Board} from './index';
function fixture():Board{return Array.from({length:7},(_,r)=>Array.from({length:7},(_,c)=>({id:r*7+c,kind:(r*2+c)%6})));}
describe('special gems',()=>{
 for(const [count,special] of [[4,'laser'],[5,'bomb'],[6,'nova']] as const)it(`creates ${special} for ${count} in a row`,()=>{const b=fixture();for(let c=0;c<count;c++)b[3][c].kind=0;const result=resolveBoard(b,999,{r:3,c:0});expect(result.frames[0].flat().find(g=>g.id===21)?.special).toBe(special)});
 it('creates a vertical laser',()=>{const b=fixture();for(let r=0;r<4;r++)b[r][2].kind=0;expect(resolveBoard(b,2,{r:0,c:2}).frames[0].flat().find(g=>g.id===2)?.special).toBe('laserV')});
 it('identifies intersecting runs but keeps unrelated runs separate',()=>{const b=fixture();for(let c=0;c<3;c++)b[2][c].kind=5;for(let r=1;r<=3;r++)b[r][1].kind=5;const group=matchGroups(b).find(g=>g.cells.some(p=>p.r===2&&p.c===1));expect(group?.horizontal).toBeGreaterThanOrEqual(3);expect(group?.vertical).toBeGreaterThanOrEqual(3);expect(resolveBoard(b,7,{r:2,c:1}).frames[0].flat().find(g=>g.id===15)?.special).toBe('burst')});
 it('fires two swapped specials without a colour match',()=>{const b=fixture();b[3][3].special='laser';b[3][4].special='laserV';const result=resolveBoard(b,8,undefined,[{r:3,c:3},{r:3,c:4}]);expect(result.cleared).toBeGreaterThanOrEqual(13);expect(result.score).toBeGreaterThan(0)});
 it('has deterministic cascade output for the same input and seed',()=>{const b=fixture();for(let c=0;c<4;c++)b[2][c].kind=0;expect(resolveBoard(b,888)).toEqual(resolveBoard(b,888))});
});
import {goalsFor,shuffleBoard} from './index';
describe('objectives and safe shuffle',()=>{
 it('introduces beginner goals gradually',()=>{expect(goalsFor(levelFor(1)).map(g=>g.type)).toEqual(['score']);expect(goalsFor(levelFor(4)).map(g=>g.type)).toEqual(['score']);expect(goalsFor(levelForV57(5)).map(g=>g.type)).toEqual(['score','collect']);for(let n=1;n<=8;n++){expect(levelFor(n).obstacles).toBe(0);expect(makeBoard(levelFor(n)).flat().some(g=>g.ice)).toBe(false)}});
 it('keeps legacy frozen goals for replay snapshots without a rules version',()=>{const {rulesVersion,...old}=levelForV51(4);expect(rulesVersion).toBe(2);expect(goalsFor({...old,obstacles:1}).map(g=>g.type)).toEqual(['score','ice']);expect(goalsFor({...old,rulesVersion:2}).map(g=>g.type)).toEqual(['score','collect','collect']);expect(goalsFor(levelForV51(4)).map(g=>g.type)).toEqual(['score','collect','collect'])});
 it('creates exactly as many ice obstacles as promised',()=>{for(const n of [4,10,20,30]){const l=levelFor(n),b=makeBoard(l);expect(b.flat().filter(g=>g.ice).length).toBe(l.obstacles)}});
 it('tracks collected gems and destroyed ice',()=>{const b=fixture();for(let c=0;c<3;c++)b[2][c].kind=0;b[2][0].ice=1;const result=resolveBoard(b,50);expect(result.iceBroken).toBe(1);expect(result.clearedByKind.reduce((a,c)=>a+c,0)).toBe(result.cleared);expect(result.clearedByKind[0]).toBeGreaterThan(0)});
 it('shuffle retains each piece, special and obstacle without free matches',()=>{const b=makeBoard(levelForV57(10));b[0][0].special='nova';const out=shuffleBoard(b,919);expect(out).not.toBeNull();expect(matches(out!).size).toBe(0);expect(validMoves(out!).length).toBeGreaterThan(0);expect(out!.flat().sort((a,z)=>a.id-z.id)).toEqual(b.flat().sort((a,z)=>a.id-z.id));});
});
import {activateBooster} from './index';
describe('targeted boosters',()=>{
 it('hammer clears the targeted gem without a match',()=>{const b=fixture(),id=b[3][3].id,out=activateBooster(b,{r:3,c:3},'hammer',33);expect(out.cleared).toBeGreaterThanOrEqual(1);expect(out.board.flat().some(g=>g.id===id)).toBe(false)});
 it('laser clears a full row',()=>{const b=fixture(),out=activateBooster(b,{r:3,c:3},'laser',99);expect(out.cleared).toBeGreaterThanOrEqual(7)});
 it('does not leave a free laser behind when hitting ice',()=>{const b=fixture();b[3][3].ice=2;const id=b[3][3].id,out=activateBooster(b,{r:3,c:3},'laser',33),piece=out.board.flat().find(g=>g.id===id);if(piece)expect(piece.special).toBeUndefined()});
 it('nova clears selected colour and is deterministic',()=>{const b=fixture(),a=activateBooster(b,{r:3,c:3},'nova',8);expect(a.clearedByKind[b[3][3].kind]).toBeGreaterThanOrEqual(7);expect(a).toEqual(activateBooster(b,{r:3,c:3},'nova',8))});
});
describe('special animation events',()=>{
 for(const [count,special] of [[4,'laser'],[5,'bomb'],[6,'nova']] as const)it(`emits a birth event for ${count}`,()=>{const b=fixture();for(let c=0;c<count;c++)b[3][c].kind=0;const result=resolveBoard(b,999,{r:3,c:0});expect(result.effects[0].created.some(event=>event.special===special)).toBe(true)});
 it('reports the position and type of an activated special',()=>{const b=fixture();b[3][3].special='bomb';const r=resolveBoard(b,3,undefined,[{r:3,c:3},{r:3,c:3}]);expect(r.effects[0].activated).toContainEqual({pos:{r:3,c:3},special:'bomb'});expect(r.effects[0].hits.length).toBeGreaterThanOrEqual(9)});
});
describe('rope seal layers',()=>{
 it('requires two hits for a double seal and records one freed gem',()=>{const b=fixture();b[3][3].ice=2;const id=b[3][3].id;const first=activateBooster(b,{r:3,c:3},'hammer',42);expect(first.iceBroken).toBe(0);const pos=first.board.flatMap((row,r)=>row.map((g,c)=>({r,c,g}))).find(x=>x.g.id===id);expect(pos?.g.ice).toBe(1);if(!pos)throw Error('sealed gem lost');const second=activateBooster(first.board,{r:pos.r,c:pos.c},'hammer',43);expect(second.iceBroken).toBe(1);expect(second.board.flat().find(g=>g.id===id)?.ice).toBeUndefined()});
 it('preserves seals through shuffle',()=>{const b=makeBoard(levelFor(16)),out=shuffleBoard(b,123);expect(out).not.toBeNull();expect(out!.flat().filter(g=>g.ice).map(g=>[g.id,g.ice]).sort()).toEqual(b.flat().filter(g=>g.ice).map(g=>[g.id,g.ice]).sort())});
});

describe('locked gems and lava',()=>{
 it('never suggests swapping either endpoint of a locked gem',()=>{const b=makeBoard(levelFor(1));const [a,z]=validMoves(b)[0];b[a.r][a.c].ice=1;expect(validMoves(b).some(([x,y])=>[x,y].some(p=>p.r===a.r&&p.c===a.c))).toBe(false);expect(z).toBeDefined()});
 it('keeps locked gems fixed during shuffle',()=>{const b=makeBoard(levelFor(16));const locked=b.flatMap((row,r)=>row.flatMap((g,c)=>g.ice?[{r,c,id:g.id}]:[]));const out=shuffleBoard(b,512);expect(out).not.toBeNull();for(const p of locked)expect(out![p.r][p.c].id).toBe(p.id)});
 it('keeps an undamaged locked gem fixed when lower gems fall',()=>{const b=fixture();b[2][3].ice=2;const id=b[2][3].id;for(let c=0;c<3;c++)b[5][c].kind=0;const out=resolveBoard(b,69);expect(out.frames[0][2][3].id).toBe(id);expect(out.frames[0][2][3].ice).toBe(2)});
 it('lava hits the surrounding 3 by 3 area',()=>{const b=fixture();const out=activateBooster(b,{r:3,c:3},'lava',8);expect(out.effects[0].hits).toHaveLength(9);expect(out.effects[0].activated.some(e=>e.special==='bomb')).toBe(true)});
});
