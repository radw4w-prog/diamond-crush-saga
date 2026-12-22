import type {Level,ReplayMove} from '@diamond/shared';
import {apiUrl} from './api';

export type ShadowAttempt={id:string;token:string;level:Level;actions:ReplayMove[]};
export type ShadowOutcome='matched'|'mismatch'|'unavailable';
const object=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null;
const integer=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
function levelFrom(v:unknown,n:number):Level|null{
 if(!object(v)||v.number!==n||!integer(v.seed,0,0xffffffff)||!integer(v.size,6,10)||!integer(v.moves,1,100)||!integer(v.target,1,100000000)||typeof v.hard!=='boolean'||v.timeLimit!==null||!integer(v.reward,0,1000000)||!integer(v.obstacles,0,50)||(v.rulesVersion!==undefined&&v.rulesVersion!==2&&v.rulesVersion!==3&&v.rulesVersion!==4&&v.rulesVersion!==5&&v.rulesVersion!==6&&v.rulesVersion!==7&&v.rulesVersion!==8&&v.rulesVersion!==9&&v.rulesVersion!==10&&v.rulesVersion!==11&&v.rulesVersion!==12&&v.rulesVersion!==13&&v.rulesVersion!==14&&v.rulesVersion!==15&&v.rulesVersion!==16&&v.rulesVersion!==17&&v.rulesVersion!==18&&v.rulesVersion!==19&&v.rulesVersion!==20&&v.rulesVersion!==21&&v.rulesVersion!==22))return null;
 return {number:n,seed:v.seed,size:v.size,moves:v.moves,target:v.target,hard:v.hard,timeLimit:null,reward:v.reward,obstacles:v.obstacles,...(v.rulesVersion===2||v.rulesVersion===3||v.rulesVersion===4||v.rulesVersion===5||v.rulesVersion===6||v.rulesVersion===7||v.rulesVersion===8||v.rulesVersion===9||v.rulesVersion===10||v.rulesVersion===11||v.rulesVersion===12||v.rulesVersion===13||v.rulesVersion===14||v.rulesVersion===15||v.rulesVersion===16||v.rulesVersion===17||v.rulesVersion===18||v.rulesVersion===19||v.rulesVersion===20||v.rulesVersion===21||v.rulesVersion===22?{rulesVersion:v.rulesVersion}:{})};
}
const headers=(token:string)=>({'Content-Type':'application/json',Authorization:`Bearer ${token}`});
/** Shadow mode never replaces the ordinary save or awards any server-side rewards. */
export async function startShadow(token:string,n:number):Promise<ShadowAttempt|null>{
 try{const r=await fetch(apiUrl('/api/replay-runs/start'),{method:'POST',headers:headers(token),body:JSON.stringify({level:n}),signal:AbortSignal.timeout(2500)});if(!r.ok)return null;const data:unknown=await r.json();if(!object(data)||typeof data.id!=='string'||!/^c[a-z0-9]{1,127}$/.test(data.id)||data.engineVersion!==1||data.rewardsEnabled!==false)return null;const level=levelFrom(data.level,n);if(!level)return null;return {id:data.id,token,level,actions:[]}}catch{return null}
}
export async function cancelShadow(attempt:ShadowAttempt):Promise<void>{try{await fetch(apiUrl(`/api/replay-runs/${attempt.id}/cancel`),{method:'POST',headers:headers(attempt.token),signal:AbortSignal.timeout(2500)})}catch{/* best effort; the server expires abandoned attempts */}}
export async function finishShadow(attempt:ShadowAttempt,expected:{won:boolean;score:number;stars:number;movesRemaining:number}):Promise<ShadowOutcome>{
 try{const r=await fetch(apiUrl(`/api/replay-runs/${attempt.id}/finish`),{method:'POST',headers:headers(attempt.token),body:JSON.stringify({actions:attempt.actions}),signal:AbortSignal.timeout(8000)});if(!r.ok)return 'unavailable';const data:unknown=await r.json();if(!object(data)||data.rewardsEnabled!==false||data.status!=='FINISHED')return 'mismatch';return data.result===(expected.won?'WIN':'LOST')&&data.score===expected.score&&data.stars===expected.stars&&data.movesRemaining===expected.movesRemaining?'matched':'mismatch'}catch{return 'unavailable'}
}
