import {describe,it,expect} from 'vitest';
import {freshMissions,currentMissions,withWin,dayKey,weekKey} from './mission-progress';
const monday=Date.UTC(2026,11,14),tuesday=Date.UTC(2026,11,15),nextMonday=Date.UTC(2026,11,21);
describe('local missions',()=>{
 it('uses UTC days and weeks starting Monday',()=>{expect(dayKey(tuesday)).toBe(dayKey(monday)+1);expect(weekKey(monday)).toBe(weekKey(tuesday));expect(weekKey(nextMonday)).toBe(weekKey(monday)+1)});
 it('counts wins and final cleared gems, including repeated levels',()=>{const s=withWin(withWin(freshMissions(monday),monday,12),monday,8);expect(s.daily).toEqual({wins:2,gems:20});expect(s.weekly).toEqual({wins:2,gems:20})});
 it('resets daily without losing weekly at midnight UTC',()=>{const s=currentMissions(withWin(freshMissions(monday),monday,7),tuesday);expect(s.daily).toEqual({wins:0,gems:0});expect(s.weekly).toEqual({wins:1,gems:7})});
 it('resets both at the next UTC week',()=>{const s=currentMissions(withWin(freshMissions(monday),monday,7),nextMonday);expect(s.daily.wins).toBe(0);expect(s.weekly.wins).toBe(0)});
 it('rejects invalid gem counts without awarding currency',()=>{const s=withWin(freshMissions(monday),monday,NaN);expect(s.daily).toEqual({wins:1,gems:0});expect(s).not.toHaveProperty('coins')});
});
