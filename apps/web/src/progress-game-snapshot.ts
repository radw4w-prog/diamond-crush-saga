/** Read-only bridge from the actual game stores. Never imports or mutates the stores. */
import {validSnapshot,type SyncSnapshot} from './progress-sync-queue';
import type {Outfit,useStore} from './store';
import type {MissionState} from './mission-progress';
type Game=ReturnType<typeof useStore.getState>;
type GameFields=Pick<Game,'level'|'coins'|'stars'|'outfits'|'outfit'|'lives'|'lifeAt'|'lastDaily'|'streak'|'bestSurvival'|'bestScore'|'claimedBadges'>;
/** Invalid or incomplete legacy data is rejected; never silently normalize/lose progress. */
export function snapshotFromGame(game:GameFields,missions:MissionState|null):SyncSnapshot{
 const owned:Outfit[]=game.outfits===undefined?['classic','scarf']:[...game.outfits];
 const value:SyncSnapshot={schemaVersion:1,game:{level:game.level,coins:game.coins,stars:{...game.stars},outfits:owned,outfit:game.outfit===undefined?'classic':game.outfit,lives:game.lives,lifeAt:game.lifeAt,lastDaily:game.lastDaily,streak:game.streak,bestSurvival:game.bestSurvival,bestScore:game.bestScore,claimedBadges:[...game.claimedBadges]},missions:missions===null?null:{day:missions.day,week:missions.week,daily:{...missions.daily},weekly:{...missions.weekly}}};
 if(!validSnapshot(value))throw Error('unsupported-game-progress');
 return value;
}
