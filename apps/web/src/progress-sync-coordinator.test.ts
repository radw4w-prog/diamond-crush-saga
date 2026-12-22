import {describe,it,expect,vi,afterEach} from 'vitest';
import {ProgressSyncCoordinator,browserSyncLock,type SyncLock} from './progress-sync-coordinator';
import type {QueueApi,QueueStorage,SyncSnapshot} from './progress-sync-queue';
class Memory implements QueueStorage{map=new Map<string,string>();read(k:string){return this.map.get(k)??null}write(k:string,v:string){this.map.set(k,v)}}
class FakeLocks implements SyncLock{
 private tails=new Map<string,Promise<void>>();
 run<T>(name:string,work:()=>Promise<T>):Promise<T>{const previous=this.tails.get(name)||Promise.resolve();const result=previous.then(work);this.tails.set(name,result.then(()=>{},()=>{}));return result}
}
const save=(level:number):SyncSnapshot=>({schemaVersion:1,game:{level,coins:100,stars:{'1':1},outfits:['classic'],outfit:'classic',lives:5,lifeAt:1700000000000,lastDaily:-1,streak:0,bestSurvival:0,bestScore:0,claimedBadges:[]},missions:null});
afterEach(()=>vi.unstubAllGlobals());
describe('experimental cross-tab coordinator',()=>{
 it('serializes two tabs so an in-flight save cannot overwrite the other tab enqueue',async()=>{const storage=new Memory(),locks=new FakeLocks();let complete!:(value:{kind:'saved';appliedRevision:number})=>void;const api:QueueApi={save:vi.fn(()=>new Promise<{kind:'saved';appliedRevision:number}>(resolve=>{complete=resolve}))};const a=new ProgressSyncCoordinator('account',storage,api,locks),b=new ProgressSyncCoordinator('account',storage,api,locks);await a.initialize(0);await a.enqueue('first',save(2));const sending=a.flush('token','account');await vi.waitFor(()=>expect(api.save).toHaveBeenCalled());const queued=b.enqueue('second',save(3));complete({kind:'saved',appliedRevision:1});expect(await sending).toBe('saved');await queued;expect(await a.inspect()).toMatchObject({revision:1,pending:[{operationId:'second',snapshot:save(3)}]})});
 it('prevents simultaneous initialization of the same account queue',async()=>{const storage=new Memory(),locks=new FakeLocks(),api:QueueApi={save:vi.fn()},a=new ProgressSyncCoordinator('account',storage,api,locks),b=new ProgressSyncCoordinator('account',storage,api,locks);const results=await Promise.allSettled([a.initialize(0),b.initialize(1)]);expect(results.filter(r=>r.status==='fulfilled')).toHaveLength(1);expect(results.filter(r=>r.status==='rejected')).toHaveLength(1);expect((await a.inspect())?.revision).toBe(0)});
 it('does not silently continue if browser cross-tab locks are unavailable',()=>{vi.stubGlobal('navigator',{});expect(()=>browserSyncLock()).toThrow('cross-tab-lock-unavailable')});
});
