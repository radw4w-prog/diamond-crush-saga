import {ProgressSyncQueue,type QueueApi,type QueueRecord,type QueueStorage,type SyncSnapshot} from './progress-sync-queue';

/** A single shared lock must cover *all* queue reads and writes for an account. */
export interface SyncLock {run<T>(name:string,work:()=>Promise<T>):Promise<T>}
/** Refuse unsafe fallback: without cross-tab Web Locks, sync must stay unavailable. */
export function browserSyncLock():SyncLock{
 if(typeof navigator==='undefined'||!navigator.locks||typeof navigator.locks.request!=='function')throw Error('cross-tab-lock-unavailable');
 return {run:async <T,>(name:string,work:()=>Promise<T>):Promise<T>=>await navigator.locks.request(name,{mode:'exclusive'},async()=>await work())};
}
/** Experimental adapter; still not connected to the game's UI, storage or authentication. */
export class ProgressSyncCoordinator{
 private readonly queue:ProgressSyncQueue;
 private readonly lockName:string;
 constructor(accountId:string,storage:QueueStorage,api:QueueApi,private readonly locks:SyncLock){
  this.queue=new ProgressSyncQueue(accountId,storage,api);this.lockName=`diamond-sync-lock-v1:${accountId}`;
 }
 inspect():Promise<QueueRecord|null>{return this.locks.run(this.lockName,async()=>this.queue.inspect())}
 initialize(revision:number):Promise<void>{return this.locks.run(this.lockName,async()=>this.queue.initialize(revision))}
 enqueue(operationId:string,snapshot:SyncSnapshot):Promise<void>{return this.locks.run(this.lockName,async()=>this.queue.enqueue(operationId,snapshot))}
 flush(token:string,verifiedAccountId:string):Promise<'idle'|'saved'|'conflict'|'offline'>{return this.locks.run(this.lockName,()=>this.queue.flush(token,verifiedAccountId))}
 resolveConflict(choice:'server'|'local',confirmed:boolean,newOperationId:string,now:number):Promise<{selected:SyncSnapshot|null}>{return this.locks.run(this.lockName,async()=>this.queue.resolveConflict(choice,confirmed,newOperationId,now))}
}
