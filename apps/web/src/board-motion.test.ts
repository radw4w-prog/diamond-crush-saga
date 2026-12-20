import {describe,expect,it} from 'vitest';
import {easeFall,easeSwap,gemPose,fallProgress,spawnRow} from './board-motion';
describe('visual board interpolation',()=>{
 it('clamps and reaches exact stable endpoints',()=>{for(const f of [easeFall,easeSwap]){expect(f(-1)).toBe(0);expect(f(0)).toBe(0);expect(f(1)).toBe(1);expect(f(2)).toBe(1)}expect(gemPose(1,true,true)).toEqual({travel:1,scaleX:1,scaleY:1})});
 it('never overshoots the destination and finishes with no squash',()=>{for(let i=0;i<=100;i++){const p=gemPose(i/100,true,true);expect(p.travel).toBeGreaterThanOrEqual(0);expect(p.travel).toBeLessThanOrEqual(1);expect(p.scaleX).toBeGreaterThan(0);expect(p.scaleY).toBeGreaterThan(0)}});
 it('leads with the bottom and settles every gem exactly',()=>{expect(fallProgress(.2,6,0,7)).toBeGreaterThan(fallProgress(.2,0,0,7));for(let r=0;r<7;r++)expect(fallProgress(1,r,2,7)).toBe(1)});
 it('stacks spawned gems above their own column without crossing',()=>{const board=[[{id:1}],[{id:2}],[{id:3}],[{id:4}]],known=new Map([[4,{}]]);expect(spawnRow(board,known,2,0)).toBe(-1);expect(spawnRow(board,known,1,0)).toBe(-2);expect(spawnRow(board,known,0,0)).toBe(-3)});
 it('never moves a falling jewel upward during the landing',()=>{let previous=0;for(let i=0;i<=1000;i++){const value=easeFall(i/1000);expect(value).toBeGreaterThanOrEqual(previous-1e-12);previous=value}});
 it('does not squash a sideways swap',()=>{const p=gemPose(.5,false,false);expect(p.travel).toBe(.5);expect(p.scaleX).toBe(1);expect(p.scaleY).toBe(1)});
});
