import {describe,it,expect} from 'vitest';
import {levelFor,makeBoard} from '@diamond/shared';
import {boardOutline,outlineClip} from './board-outline';
describe('board outline',()=>{
 it('traces each exposed grid edge including cut corners',()=>{const board=makeBoard(levelFor(9)),p=boardOutline(board);expect(p.length).toBeGreaterThan(4);expect(p).toContainEqual({x:2,y:0});expect(p).toContainEqual({x:0,y:2});expect(p).toContainEqual({x:board.length,y:board.length});expect(outlineClip(p,board.length)).toMatch(/^polygon\(/)});
 it('traces the full square when there are no missing cells',()=>{const board=makeBoard(levelFor(1)),p=boardOutline(board);expect(p).toContainEqual({x:0,y:0});expect(p).toContainEqual({x:7,y:7})});
});
