import {describe,it,expect} from 'vitest';
import {specialArtTier,specialArtColors} from './special-art-map';
describe('special jewel artwork',()=>{
 it('maps all six engine colors to the reference rows',()=>{expect(specialArtColors).toEqual(['violet','blue','red','yellow','green','orange'])});
 it('maps super/mega/astral to historical effects and keeps crossing distinguishable',()=>{expect(specialArtTier('laser')).toBe(0);expect(specialArtTier('laserV')).toBe(0);expect(specialArtTier('bomb')).toBe(1);expect(specialArtTier('burst')).toBe(1);expect(specialArtTier('nova')).toBe(2)});
});
import {resolveBoard,type Board} from '@diamond/shared';
for(let kind=0;kind<6;kind++)for(const [length,special,tier] of [[4,'laser',0],[5,'bomb',1],[6,'nova',2]] as const)it(`color ${kind}: ${length} creates a ${special} with artwork ${tier}`,()=>{
 const b:Board=Array.from({length:7},(_,r)=>Array.from({length:7},(_,c)=>({id:r*7+c,kind:(r*2+c)%6})));for(let c=0;c<length;c++){b[3][c].kind=kind;b[2][c].kind=(kind+1)%6;b[4][c].kind=(kind+2)%6}if(length<7)b[3][length].kind=(kind+3)%6;
 const result=resolveBoard(b,999,{r:3,c:0});const gem=result.frames[0].flat().find(g=>g.id===21);expect(gem?.kind).toBe(kind);expect(gem?.special).toBe(special);expect(specialArtTier(special)).toBe(tier);
});
