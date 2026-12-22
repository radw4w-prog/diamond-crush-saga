import {beforeAll,afterAll,describe,it,expect} from 'vitest';
import request from 'supertest';
import {ProgressSyncQueue,type QueueApi,type QueueStorage,type SyncSnapshot} from '../../web/src/progress-sync-queue';
import type {app as App,db as Database} from '../src/app';
const url=process.env.API_TEST_DATABASE_URL;if(!url||!/diamond_api_test(?:\.db)?(?:\?|$)/.test(url))throw Error('Dedicated test database required');
process.env.DATABASE_URL=url;process.env.JWT_SECRET='api-test-only-secret-with-over-32-characters';process.env.PROGRESS_SNAPSHOT_EXPERIMENTAL='true';
let app:typeof App,db:typeof Database,userId:string,token:string;const email=`sync-integration-${Date.now()}-${Math.random().toString(36).slice(2)}@example.invalid`;
class Memory implements QueueStorage{m=new Map<string,string>();read(k:string){return this.m.get(k)??null}write(k:string,v:string){this.m.set(k,v)}}
const save=(level:number,coins:number):SyncSnapshot=>({schemaVersion:1,game:{level,coins,stars:{'1':1},outfits:['classic'],outfit:'classic',lives:5,lifeAt:1700000000000,lastDaily:-1,streak:0,bestSurvival:0,bestScore:0,claimedBadges:[]},missions:null});
const api:QueueApi={async save(t,body){const r=await request(app).put('/api/progress-snapshot').set('Authorization',`Bearer ${t}`).send(body);if(r.status===409&&r.body.error==='Revision conflict')return {kind:'conflict',revision:r.body.revision,snapshot:r.body.snapshot};if(r.status===200)return {kind:r.body.status,appliedRevision:r.body.appliedRevision};throw Error(`server-${r.status}`)}};
beforeAll(async()=>{({app,db}=await import('../src/app'));const r=await request(app).post('/api/auth/register').send({email,password:'test-password-123',username:'Sync test'});expect(r.status).toBe(200);userId=r.body.user.id;token=r.body.token});
afterAll(async()=>{if(db){await db.user.deleteMany({where:{email}});await db.$disconnect()}});
describe('experimental client/server backup integration',()=>{
 it('stops when two offline devices conflict and preserves both versions before a confirmed choice',async()=>{
  const a=new ProgressSyncQueue(userId,new Memory(),api),b=new ProgressSyncQueue(userId,new Memory(),api);a.initialize(0);b.initialize(0);a.enqueue('device-a',save(3,100));b.enqueue('device-b',save(4,70));expect(await a.flush(token,userId)).toBe('saved');expect(await b.flush(token,userId)).toBe('conflict');expect(b.inspect()?.conflict?.server).toEqual(save(3,100));expect(()=>b.resolveConflict('local',false,'new-b',123)).toThrow('confirmation-required');expect(b.resolveConflict('local',true,'new-b',123).selected).toEqual(save(4,70));expect(b.inspect()?.backups[0]).toMatchObject({server:save(3,100),pending:[{snapshot:save(4,70)}]});expect(await b.flush(token,userId)).toBe('saved');a.enqueue('device-a-2',save(5,10));expect(await a.flush(token,userId)).toBe('conflict');expect(a.resolveConflict('server',true,'',456).selected).toEqual(save(4,70));expect(a.inspect()?.backups[0].pending[0].snapshot).toEqual(save(5,10));
  const user=await db.user.findUniqueOrThrow({where:{id:userId},include:{progress:true}});expect(user.maxLevel).toBe(1);expect(user.coins).toBe(250);expect(user.progress).toEqual([]);
 });
 it('retries safely after the server commits but the response is lost',async()=>{
  const before=await request(app).get('/api/progress-snapshot').set('Authorization',`Bearer ${token}`);let calls=0;const flaky:QueueApi={async save(t,body){calls++;const response=await api.save(t,body);if(calls===1)throw Error('lost response');return response}};const q=new ProgressSyncQueue(userId,new Memory(),flaky);q.initialize(before.body.revision);q.enqueue('lost-response',save(6,40));expect(await q.flush(token,userId)).toBe('offline');expect(await q.flush(token,userId)).toBe('saved');const after=await request(app).get('/api/progress-snapshot').set('Authorization',`Bearer ${token}`);expect(after.body.revision).toBe(before.body.revision+1);expect(after.body.snapshot).toEqual(save(6,40));expect(calls).toBe(2);
 });
});
