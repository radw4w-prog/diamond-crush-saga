import {beforeAll,afterAll,describe,it,expect} from 'vitest';import request from 'supertest';import type {app as App,db as Database} from '../src/app';
const url=process.env.API_TEST_DATABASE_URL;if(!url||!/diamond_api_test(?:\.db)?(?:\?|$)/.test(url))throw Error('Dedicated test database required');process.env.DATABASE_URL=url;process.env.JWT_SECRET='api-test-only-secret-with-over-32-characters';process.env.REPLAY_PREVIEW_ENABLED='true';process.env.PERSISTENT_REPLAY_ENABLED='true';
let app:typeof App,db:typeof Database,id:string,token:string;
beforeAll(async()=>{({app,db}=await import('../src/app'));const r=await request(app).post('/api/auth/register').send({email:`world57-${Date.now()}-${Math.random().toString(36).slice(2)}@example.invalid`,password:'test-password-123',username:'New worlds test'});expect(r.status).toBe(200);id=r.body.user.id;token=r.body.token;await db.user.update({where:{id},data:{maxLevel:91}})});
afterAll(async()=>{if(db){await db.user.deleteMany({where:{id}});await db.$disconnect()}});
describe('new world gates on API',()=>{it('validates all earlier wins for sessions and both replay starts',async()=>{
 const session=(level:number)=>request(app).post('/api/sessions').set('Authorization',`Bearer ${token}`).send({level,score:4000,stars:1,duration:30,won:true});const start=(endpoint:string,level:number)=>request(app).post(endpoint).set('Authorization',`Bearer ${token}`).send({level});
 for(const endpoint of ['/api/replay-preview/start','/api/replay-runs/start'])expect((await start(endpoint,61)).status).toBe(403);expect((await session(61)).status).toBe(403);
 await db.levelProgress.createMany({data:Array.from({length:60},(_,i)=>({userId:id,level:i+1,stars:1,bestScore:100}))});expect((await session(61)).status).toBe(200);for(const endpoint of ['/api/replay-preview/start','/api/replay-runs/start'])expect([200,201]).toContain((await start(endpoint,61)).status);
 expect((await session(91)).status).toBe(403);for(const endpoint of ['/api/replay-preview/start','/api/replay-runs/start'])expect((await start(endpoint,91)).status).toBe(403);
 await db.levelProgress.createMany({data:Array.from({length:29},(_,i)=>({userId:id,level:i+62,stars:1,bestScore:100}))});expect((await session(91)).status).toBe(200);for(const endpoint of ['/api/replay-preview/start','/api/replay-runs/start'])expect([200,201]).toContain((await start(endpoint,91)).status);
});});
