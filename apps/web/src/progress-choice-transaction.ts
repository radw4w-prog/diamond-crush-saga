import {validSnapshot,type SyncSnapshot,type QueueStorage} from './progress-sync-queue';
import type {ProgressChoice} from './ProgressChoiceDialog';

export type ChoiceBackup={version:1;accountId:string;operationId:string;serverRevision:number;choice:ProgressChoice;createdAt:number;local:SyncSnapshot;account:SyncSnapshot};
export type ChoiceApplyResult={status:'applied'}|{status:'conflict'};
type Params={accountId:string;verifiedAccountId:string;operationId:string;serverRevision:number;choice:ProgressChoice;confirmed:boolean;local:SyncSnapshot;account:SyncSnapshot;createdAt:number;storage:QueueStorage;apply:(decision:{choice:ProgressChoice;selected:SyncSnapshot;expectedRevision:number;operationId:string})=>Promise<ChoiceApplyResult>};
const id=(s:string)=>/^[A-Za-z0-9_-]{1,100}$/.test(s);
const clone=<T,>(value:T):T=>JSON.parse(JSON.stringify(value)) as T;
function stable(v:unknown):string{if(Array.isArray(v))return '['+v.map(stable).join(',')+']';if(v&&typeof v==='object'){const o=v as Record<string,unknown>;return '{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+stable(o[k])).join(',')+'}'}return JSON.stringify(v)}
/**
 * Isolated prototype: the caller must hold the cross-tab account lock, verify the
 * account and recheck the server revision atomically in `apply`. No network, store,
 * authentication, or live game is connected here.
 */
export async function applyConfirmedChoice(p:Params):Promise<{status:'cancelled'|'applied'|'conflict';backupKey?:string}>{
 if(!p.confirmed)return {status:'cancelled'};
 if(!id(p.accountId)||p.accountId!==p.verifiedAccountId||!id(p.operationId)||!Number.isSafeInteger(p.serverRevision)||p.serverRevision<0||p.serverRevision>2147483646||!Number.isSafeInteger(p.createdAt)||p.createdAt<0||p.createdAt>8640000000000000||(p.choice!=='local'&&p.choice!=='account')||!validSnapshot(p.local)||!validSnapshot(p.account))throw Error('invalid-choice');
 const backupKey=`diamond-progress-choice-v1:${p.accountId}:${p.operationId}`;
 const proposed:ChoiceBackup={version:1,accountId:p.accountId,operationId:p.operationId,serverRevision:p.serverRevision,choice:p.choice,createdAt:p.createdAt,local:clone(p.local),account:clone(p.account)};
 const existing=p.storage.read(backupKey);
 if(existing!==null){
  let data:unknown;try{data=JSON.parse(existing)}catch{throw Error('corrupt-backup')}
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('corrupt-backup');
  const value=data as Partial<ChoiceBackup>;
  if(value.version!==1||value.accountId!==proposed.accountId||value.operationId!==proposed.operationId||value.serverRevision!==proposed.serverRevision||value.choice!==proposed.choice||!validSnapshot(value.local)||!validSnapshot(value.account)||stable(value.local)!==stable(proposed.local)||stable(value.account)!==stable(proposed.account))throw Error('backup-id-reused');
 }else{
  const encoded=JSON.stringify(proposed);p.storage.write(backupKey,encoded);
  // If storage refused or changed the data, never proceed to an overwrite.
  if(p.storage.read(backupKey)!==encoded)throw Error('backup-not-durable');
 }
 const result=await p.apply({choice:p.choice,selected:clone(p.choice==='local'?p.local:p.account),expectedRevision:p.serverRevision,operationId:p.operationId});
 if(result.status!=='applied'&&result.status!=='conflict')throw Error('invalid-result');
 return {status:result.status,backupKey};
}
