import {describe,it,expect} from 'vitest';
import type {Board} from '@diamond/shared';
import {brokenGlass} from './glass-effects';
const board=(a:boolean,b:boolean):Board=>[[{id:1,kind:1,...(a?{glass:1}:{})},{id:2,kind:2,...(b?{glass:1}:{})}]];
describe('glass break visual selection',()=>{
 it('tracks panes removed at fixed coordinates, not moved gems',()=>{const before=board(true,true),after=board(false,true);after[0][1].id=1;expect(brokenGlass(before,after)).toEqual([{r:0,c:0}])});
 it('does not create shards for panes still present or for missing boards',()=>{expect(brokenGlass(board(true,false),board(true,false))).toEqual([]);expect(brokenGlass(undefined,board(false,false))).toEqual([])});
});
