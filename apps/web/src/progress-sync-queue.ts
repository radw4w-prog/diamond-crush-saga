/** Experimental queue. Not wired to account state or the live game. */
export type SyncSnapshot={schemaVersion:1;game:{level:number;coins:number;stars:Record<string,number>;outfits:('classic'|'scarf'|'cape'|'glasses')[];outfit:'classic'|'scarf'|'cape'|'glasses';lives:number;lifeAt:number;lastDaily:number;streak:number;bestSurvival:number;bestScore:number;claimedBadges:string[]};missions:{day:number;week:number;daily:{wins:number;gems:number};weekly:{wins:number;gems:number}}|null};
type Pending={operationId:string;expectedRevision:number|null;snapshot:SyncSnapshot};
type Conflict={serverRevision:number;server:SyncSnapshot|null};
type Backup={reason:'use-server'|'use-local';at:number;serverRevision:number;server:SyncSnapshot|null;pending:Pending[]};
export type QueueRecord={version:1;accountId:string;revision:number;pending:Pending[];conflict:Conflict|null;backups:Backup[]};
export interface QueueStorage {read(key:string):string|null;write(key:string,value:string):void}
export type SaveResponse={kind:'saved'|'replayed';appliedRevision:number}|{kind:'conflict';revision:number;snapshot:SyncSnapshot|null};
export interface QueueApi {save(token:string,body:{operationId:string;expectedRevision:number;snapshot:SyncSnapshot}):Promise<SaveResponse>}
const keyFor=(accountId:string)=>`diamond-sync-queue-v1:${accountId}`;
const integer=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const plain=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
const noExtras=(v:Record<string,unknown>,keys:string[])=>Object.keys(v).every(k=>keys.includes(k))&&keys.every(k=>Object.prototype.hasOwnProperty.call(v,k));
const outfits=['classic','scarf','cape','glasses'];
/** Keep credentials and unrecognised data out of local queue snapshots. */
export function validSnapshot(v:unknown):v is SyncSnapshot{
 if(!plain(v)||!noExtras(v,['schemaVersion','game','missions'])||v.schemaVersion!==1||!plain(v.game))return false;
 const g=v.game;if(!noExtras(g,['level','coins','stars','outfits','outfit','lives','lifeAt','lastDaily','streak','bestSurvival','bestScore','claimedBadges']))return false;
 if(!integer(g.level,1,121)||!integer(g.coins,0,100000000)||!integer(g.lives,0,5)||!integer(g.lifeAt,0,8640000000000000)||!integer(g.lastDaily,-1,100000000)||!integer(g.streak,0,1000000)||!integer(g.bestSurvival,0,100000000)||!integer(g.bestScore,0,100000000))return false;
 if(!plain(g.stars)||Object.keys(g.stars).length>120||Object.entries(g.stars).some(([k,n])=>!/^([1-9]|[1-9]\d|1[01]\d|120)$/.test(k)||!integer(n,1,3)))return false;
 if(!Array.isArray(g.outfits)||g.outfits.length<1||g.outfits.length>4||new Set(g.outfits).size!==g.outfits.length||g.outfits.some(x=>typeof x!=='string'||!outfits.includes(x))||typeof g.outfit!=='string'||!g.outfits.includes(g.outfit))return false;
 if(!Array.isArray(g.claimedBadges)||g.claimedBadges.length>100||g.claimedBadges.some(x=>typeof x!=='string'||!/^[a-zA-Z0-9_-]{1,40}$/.test(x)))return false;
 if(v.missions===null)return true;const m=v.missions;if(!plain(m)||!noExtras(m,['day','week','daily','weekly'])||!integer(m.day,0,100000000)||!integer(m.week,0,100000000))return false;
 return [m.daily,m.weekly].every(c=>plain(c)&&noExtras(c,['wins','gems'])&&integer(c.wins,0,1000000)&&integer(c.gems,0,100000000));
}
const validId=(s:unknown):s is string=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(s);
const copy=<T,>(x:T):T=>JSON.parse(JSON.stringify(x)) as T;
const validPending=(x:unknown):x is Pending=>plain(x)&&noExtras(x,['operationId','expectedRevision','snapshot'])&&validId(x.operationId)&&(x.expectedRevision===null||integer(x.expectedRevision,0,2147483646))&&validSnapshot(x.snapshot);
function validRecord(x:unknown,id:string):x is QueueRecord{
 if(!plain(x)||!noExtras(x,['version','accountId','revision','pending','conflict','backups'])||x.version!==1||x.accountId!==id||!integer(x.revision,0,2147483646)||!Array.isArray(x.pending)||x.pending.length>100||!x.pending.every(validPending))return false;
 if(new Set(x.pending.map(p=>p.operationId)).size!==x.pending.length)return false;
 if(x.conflict!==null&&(!plain(x.conflict)||!noExtras(x.conflict,['serverRevision','server'])||!integer(x.conflict.serverRevision,0,2147483646)||(x.conflict.server!==null&&!validSnapshot(x.conflict.server))))return false;
 if(!Array.isArray(x.backups)||x.backups.length>100||!x.backups.every(b=>plain(b)&&noExtras(b,['reason','at','serverRevision','server','pending'])&&(b.reason==='use-server'||b.reason==='use-local')&&integer(b.at,0,8640000000000000)&&integer(b.serverRevision,0,2147483646)&&(b.server===null||validSnapshot(b.server))&&Array.isArray(b.pending)&&b.pending.length<=100&&b.pending.every(validPending)))return false;
 return true;
}
/** One instance for one verified account; no raw auth tokens are written to storage. */
export class ProgressSyncQueue {
 private busy=false;
 private readonly storageKey:string;
 constructor(private readonly accountId:string,private readonly storage:QueueStorage,private readonly api:QueueApi){if(!validId(accountId))throw Error('invalid-account');this.storageKey=keyFor(accountId)}
 private read():QueueRecord|null{const raw=this.storage.read(this.storageKey);if(raw===null)return null;let data:unknown;try{data=JSON.parse(raw)}catch{throw Error('corrupt-queue')}if(!validRecord(data,this.accountId))throw Error('corrupt-queue');return data}
 private write(record:QueueRecord){if(!validRecord(record,this.accountId))throw Error('invalid-queue');this.storage.write(this.storageKey,JSON.stringify(record))}
 inspect():QueueRecord|null{const value=this.read();return value?copy(value):null}
 /** Call only after reading the authenticated server's current revision and explicit onboarding decision. */
 initialize(revision:number){if(!integer(revision,0,2147483646))throw Error('invalid-revision');if(this.read())throw Error('already-initialized');this.write({version:1,accountId:this.accountId,revision,pending:[],conflict:null,backups:[]})}
 enqueue(operationId:string,snapshot:SyncSnapshot){const r=this.read();if(!r)throw Error('not-initialized');if(r.conflict)throw Error('conflict-unresolved');if(!validId(operationId)||!validSnapshot(snapshot))throw Error('invalid-input');if(r.pending.length>=100)throw Error('queue-full');if((r.pending.some(p=>p.operationId===operationId)||r.backups.some(b=>b.pending.some(p=>p.operationId===operationId))))throw Error('duplicate-operation');r.pending.push({operationId,expectedRevision:null,snapshot:copy(snapshot)});this.write(r)}
 /** Persist expected revision before sending, so a timeout retries the same operation. */
 async flush(token:string,verifiedAccountId:string):Promise<'idle'|'saved'|'conflict'|'offline'>{
  if(this.busy)throw Error('queue-busy');if(!token||verifiedAccountId!==this.accountId)throw Error('account-mismatch');this.busy=true;
  try{let r=this.read();if(!r)throw Error('not-initialized');if(r.conflict)return 'conflict';if(!r.pending.length)return 'idle';
   const op=r.pending[0];if(op.expectedRevision===null){op.expectedRevision=r.revision;this.write(r)}
   let response:SaveResponse;try{response=await this.api.save(token,{operationId:op.operationId,expectedRevision:op.expectedRevision!,snapshot:copy(op.snapshot)})}catch{return 'offline'}
   // Reread to preserve actions enqueued while the request was in flight.
   r=this.read();if(!r||r.pending[0]?.operationId!==op.operationId||r.pending[0].expectedRevision!==op.expectedRevision)throw Error('queue-changed');
   if(response.kind==='conflict'){
    if(!integer(response.revision,0,2147483646)||(response.snapshot!==null&&!validSnapshot(response.snapshot)))throw Error('invalid-server-response');
    r.conflict={serverRevision:response.revision,server:response.snapshot===null?null:copy(response.snapshot)};this.write(r);return 'conflict';
   }
   if((response.kind!=='saved'&&response.kind!=='replayed')||response.appliedRevision!==op.expectedRevision!+1)throw Error('invalid-server-response');
   r.revision=response.appliedRevision;r.pending.shift();this.write(r);return 'saved';
  }finally{this.busy=false}
 }
 /** Only confirmed choices resolve a conflict. Local copies are retained before replacement. */
 resolveConflict(choice:'server'|'local',confirmed:boolean,newOperationId:string,now:number):{selected:SyncSnapshot|null}{
  if(this.busy)throw Error('queue-busy');const r=this.read();if(!r?.conflict)throw Error('no-conflict');if(confirmed!==true)throw Error('confirmation-required');if(!integer(now,0,8640000000000000))throw Error('invalid-time');if(r.backups.length>=100)throw Error('backup-full');
  const latest=r.pending[r.pending.length-1]?.snapshot;if(choice==='local'&&(!latest||!validId(newOperationId)||(r.pending.some(p=>p.operationId===newOperationId)||r.backups.some(b=>b.pending.some(p=>p.operationId===newOperationId)))))throw Error('invalid-operation');if(choice!=='local'&&choice!=='server')throw Error('invalid-choice');
  const selected=choice==='local'?copy(latest!):r.conflict.server===null?null:copy(r.conflict.server);
  r.backups.push({reason:choice==='server'?'use-server':'use-local',at:now,serverRevision:r.conflict.serverRevision,server:r.conflict.server===null?null:copy(r.conflict.server),pending:copy(r.pending)});r.revision=r.conflict.serverRevision;r.conflict=null;r.pending=choice==='local'?[{operationId:newOperationId,expectedRevision:null,snapshot:copy(latest!)}]:[];this.write(r);return {selected};
 }
}
