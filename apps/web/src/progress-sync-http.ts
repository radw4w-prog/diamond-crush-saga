/** Experimental transport only. It does not start sync or modify game data. */
import {validSnapshot,type QueueApi,type SaveResponse,type SyncSnapshot} from './progress-sync-queue';
type Fetcher=typeof fetch;
type ReadResult={revision:number;snapshot:SyncSnapshot|null};
const revision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=2147483646;
const plain=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const serverSnapshot=(v:unknown)=>v===null||validSnapshot(v);
/** Explicit bounded timeout: a lost response is retried with the SAME operation by the queue. */
export class ProgressSyncHttp implements QueueApi{
 constructor(private readonly url:string,private readonly request:Fetcher=fetch,private readonly timeoutMs=10000){if(!Number.isFinite(timeoutMs)||timeoutMs<1||timeoutMs>60000)throw Error('invalid-timeout')}
 private async send(token:string,method:'GET'|'PUT',body?:unknown):Promise<{status:number;data:unknown}>{
  if(!token)throw Error('authentication-required');const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),this.timeoutMs);
  try{const response=await this.request(this.url,{method,headers:{Authorization:`Bearer ${token}`,...(method==='PUT'?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{}),signal:controller.signal,cache:'no-store'});let data:unknown;try{data=await response.json()}catch{throw Error('invalid-response')};return {status:response.status,data}}
  finally{clearTimeout(timer)}
 }
 async read(token:string):Promise<ReadResult>{const r=await this.send(token,'GET');if(r.status===401)throw Error('authentication-expired');if(r.status===404)throw Error('sync-unavailable');if(r.status!==200||!plain(r.data)||!revision(r.data.revision)||!serverSnapshot(r.data.snapshot))throw Error('invalid-response');return {revision:r.data.revision,snapshot:r.data.snapshot as SyncSnapshot|null}}
 async save(token:string,body:{operationId:string;expectedRevision:number;snapshot:SyncSnapshot}):Promise<SaveResponse>{
  if(!/^[A-Za-z0-9_-]{1,100}$/.test(body.operationId)||!revision(body.expectedRevision)||!validSnapshot(body.snapshot))throw Error('invalid-input');
  const r=await this.send(token,'PUT',body);if(r.status===401)throw Error('authentication-expired');if(r.status===404)throw Error('sync-unavailable');
  if(r.status===409&&plain(r.data)&&r.data.error==='Revision conflict'&&revision(r.data.revision)&&serverSnapshot(r.data.snapshot))return {kind:'conflict',revision:r.data.revision,snapshot:r.data.snapshot as SyncSnapshot|null};
  if(r.status===200&&plain(r.data)&&(r.data.status==='saved'||r.data.status==='replayed')&&revision(r.data.appliedRevision)&&r.data.appliedRevision===body.expectedRevision+1)return {kind:r.data.status,appliedRevision:r.data.appliedRevision};
  throw Error('invalid-response');
 }
}
