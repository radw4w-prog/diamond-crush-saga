import {describe,it,expect} from 'vitest';
import {pet3dFor,pet3dNames,rescuedPetIds} from './pets-3d';
import {activateBooster,levelFor,makeBoard} from '@diamond/shared';
describe('random pet appearance',()=>{
 it('is stable for an animal during the attempt and varies across attempts',()=>{expect(pet3dFor(123,9)).toBe(pet3dFor(123,9));expect(new Set(Array.from({length:100},(_,i)=>pet3dFor(i,9))).size).toBe(4);for(let i=0;i<100;i++)expect(pet3dNames).toContain(pet3dFor(i,100))});
 it('identifies rescued pets by disappearance from bottom across cascade frames',()=>{let b=makeBoard({...levelFor(4),seed:42}),found:number[]=[];for(let i=0;i<8&&!found.length;i++){const pet=b.flatMap((row,r)=>row.map((g,c)=>({r,c,g}))).find(x=>x.g.pet)!;const out=activateBooster(b,{r:pet.r+1,c:pet.c},'hammer',100+i);for(let j=0;j<out.frames.length;j++)found.push(...rescuedPetIds(out.frames,j));b=out.board}expect(found.length).toBe(1)});
});
