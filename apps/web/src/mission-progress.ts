import {create} from 'zustand';
import {persist,createJSONStorage} from 'zustand/middleware';

/** UTC calendar periods. Weeks begin on Monday 00:00 UTC. */
const DAY=86_400_000;
export const dayKey=(now:number)=>Math.floor(now/DAY);
export const weekKey=(now:number)=>Math.floor((dayKey(now)+3)/7);
export type Counts={wins:number;gems:number};
export type MissionState={day:number;week:number;daily:Counts;weekly:Counts};
const zero=():Counts=>({wins:0,gems:0});
export function freshMissions(now:number):MissionState{return {day:dayKey(now),week:weekKey(now),daily:zero(),weekly:zero()}}
export function currentMissions(previous:MissionState,now:number):MissionState{
 const day=dayKey(now),week=weekKey(now);
 return {day,week,daily:previous.day===day?previous.daily:zero(),weekly:previous.week===week?previous.weekly:zero()};
}
/** Called only after a win; undo and losses never add gems. Replays count. */
export function withWin(previous:MissionState,now:number,gems:number):MissionState{
 const s=currentMissions(previous,now),count=Number.isFinite(gems)?Math.max(0,Math.floor(gems)):0;
 return {...s,daily:{wins:s.daily.wins+1,gems:s.daily.gems+count},weekly:{wins:s.weekly.wins+1,gems:s.weekly.gems+count}};
}
type MissionStore=MissionState&{recordWin:(now:number,gems:number)=>void;refresh:(now:number)=>void};
export const useMissions=create<MissionStore>()(persist((set)=>({
 ...freshMissions(Date.now()),recordWin:(now,gems)=>set(s=>withWin(s,now,gems)),refresh:now=>set(s=>currentMissions(s,now))
}),{name:'diamond-crush-missions-local-v1',storage:createJSONStorage(()=>localStorage),partialize:s=>({day:s.day,week:s.week,daily:s.daily,weekly:s.weekly})}));
