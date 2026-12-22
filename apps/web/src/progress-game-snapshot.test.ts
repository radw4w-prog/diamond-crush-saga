import {describe,it,expect} from 'vitest';
import {snapshotFromGame} from './progress-game-snapshot';import {validSnapshot} from './progress-sync-queue';
const game=()=>({level:121,coins:555,stars:Object.fromEntries(Array.from({length:120},(_,i)=>[i+1,3])),outfits:['classic','scarf','cape'] as ('classic'|'scarf'|'cape')[],outfit:'cape' as const,lives:4,lifeAt:12345,lastDaily:4,streak:2,bestSurvival:50,bestScore:100,claimedBadges:['first'],token:'secret-never-export',username:'private'});
const missions=()=>({day:100,week:15,daily:{wins:1,gems:2},weekly:{wins:3,gems:4}});
describe('read-only game snapshot bridge',()=>{
 it('captures all 120 level stars and real game fields without credentials',()=>{const g=game(),m=missions(),s=snapshotFromGame(g,m);expect(validSnapshot(s)).toBe(true);expect(Object.keys(s.game.stars)).toHaveLength(120);expect(s.game.outfits).toEqual(g.outfits);expect(s.missions).toEqual(m);expect(JSON.stringify(s)).not.toContain('secret-never-export');expect(JSON.stringify(s)).not.toContain('private')});
 it('makes independent copies and never mutates the source',()=>{const g=game(),m=missions(),s=snapshotFromGame(g,m);s.game.stars['10']=1;s.game.outfits.push('glasses');s.missions!.daily.wins=99;expect(g.stars[10]).toBe(3);expect(g.outfits).not.toContain('glasses');expect(m.daily.wins).toBe(1)});
 it('handles old absent cosmetic fields using game defaults',()=>{const g={...game(),outfits:undefined,outfit:undefined};expect(snapshotFromGame(g,null).game).toMatchObject({outfits:['classic','scarf'],outfit:'classic'})});
 it('rejects invalid progress without changing it',()=>{const g={...game(),coins:-1};expect(()=>snapshotFromGame(g,missions())).toThrow('unsupported-game-progress');expect(g.coins).toBe(-1)});
 it('rejects invalid level keys rather than discard them',()=>{for(const key of ['0','01','121','10x']){const g={...game(),stars:{[key]:1}};expect(()=>snapshotFromGame(g,null)).toThrow('unsupported-game-progress')}});
});
