import {describe,expect,it} from 'vitest';
import {easeFall,easeSwap,gemPose} from './board-motion';
describe('visual board interpolation',()=>{
 it('clamps and reaches exact stable endpoints',()=>{for(const f of [easeFall,easeSwap]){expect(f(-1)).toBe(0);expect(f(0)).toBe(0);expect(f(1)).toBe(1);expect(f(2)).toBe(1)}expect(gemPose(1,true,true)).toEqual({travel:1,scaleX:1,scaleY:1})});
 it('never overshoots the destination and finishes with no squash',()=>{for(let i=0;i<=100;i++){const p=gemPose(i/100,true,true);expect(p.travel).toBeGreaterThanOrEqual(0);expect(p.travel).toBeLessThanOrEqual(1);expect(p.scaleX).toBeGreaterThan(0);expect(p.scaleY).toBeGreaterThan(0)}});
 it('does not squash a sideways swap',()=>{const p=gemPose(.5,false,false);expect(p.travel).toBe(.5);expect(p.scaleX).toBe(1);expect(p.scaleY).toBe(1)});
});
