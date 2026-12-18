import {beforeAll,afterAll,describe,it,expect} from 'vitest';
import request from 'supertest';
import type {app as App,db as Database} from '../src/app';

const url=process.env.API_TEST_DATABASE_URL;
if(!url || !/diamond_api_test(?:\.db)?(?:\?|$)/.test(url))throw Error('API_TEST_DATABASE_URL must point to a dedicated diamond_api_test database. Never use production data.');
process.env.DATABASE_URL=url;
process.env.JWT_SECRET='api-test-only-secret-with-over-32-characters';
let app:typeof App,db:typeof Database,token:string,userId:string;
const marker=`api-test-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const win={level:1,score:1400,stars:2,duration:20,won:true};
beforeAll(async()=>{({app,db}=await import('../src/app'));const r=await request(app).post('/api/auth/register').send({email:`${marker}@example.invalid`,password:'test-password-123',username:'Test API'});expect(r.status).toBe(200);token=r.body.token as string;userId=r.body.user.id as string});
afterAll(async()=>{if(db){await db.user.deleteMany({where:{email:`${marker}@example.invalid`}});await db.$disconnect()}});
const send=(body:unknown)=>request(app).post('/api/sessions').set('Authorization',`Bearer ${token}`).send(body);
describe('session protection — unverified prototype scores',()=>{
 it('requires authentication',async()=>{expect((await request(app).post('/api/sessions').send(win)).status).toBe(401)});
 it('rejects inconsistent or implausibly short wins and locked levels',async()=>{expect((await send({...win,duration:2})).status).toBe(400);expect((await send({...win,stars:0})).status).toBe(400);expect((await send({...win,won:false})).status).toBe(400);expect((await send({...win,level:2})).status).toBe(403)});
 it('rewards the first win exactly once, without paying for replays',async()=>{const a=await send(win);expect(a.status).toBe(200);expect(a.body.rewarded).toBe(true);const b=await send({...win,score:3000,stars:3});expect(b.status).toBe(200);expect(b.body.rewarded).toBe(false);const u=await db.user.findUniqueOrThrow({where:{id:userId},include:{progress:true}});expect(u.coins).toBe(300);expect(u.xp).toBe(100);expect(u.maxLevel).toBe(2);expect(u.progress[0].stars).toBe(3);expect(u.progress[0].bestScore).toBe(3000)});
 it('applies a per-user request limit',async()=>{let r=await send({...win,won:false,stars:0});for(let i=0;i<32&&r.status!==429;i++)r=await send({...win,won:false,stars:0});expect(r.status).toBe(429)});
});

describe.skipIf(!url?.startsWith('postgresql:'))('concurrent PostgreSQL first wins',()=>{
 it('awards coins and XP once across concurrent requests',async()=>{const email=`${marker}-race@example.invalid`;const r=await request(app).post('/api/auth/register').send({email,password:'test-password-123',username:'Race test'});expect(r.status).toBe(200);const raceToken=r.body.token as string,raceId=r.body.user.id as string;try{const results=await Promise.all(Array.from({length:8},()=>request(app).post('/api/sessions').set('Authorization',`Bearer ${raceToken}`).send(win)));expect(results.every(x=>x.status===200)).toBe(true);expect(results.filter(x=>x.body.rewarded===true)).toHaveLength(1);const u=await db.user.findUniqueOrThrow({where:{id:raceId}});expect(u.coins).toBe(300);expect(u.xp).toBe(100);expect(u.maxLevel).toBe(2)}finally{await db.user.deleteMany({where:{id:raceId}})}});
});

describe('legacy partially saved progress',()=>{
 it('advances without a second reward if progress exists at the frontier',async()=>{const email=`${marker}-legacy@example.invalid`;const r=await request(app).post('/api/auth/register').send({email,password:'test-password-123',username:'Legacy test'});expect(r.status).toBe(200);const id=r.body.user.id as string;try{await db.levelProgress.create({data:{userId:id,level:1,stars:1,bestScore:1200}});const result=await request(app).post('/api/sessions').set('Authorization',`Bearer ${r.body.token as string}`).send(win);expect(result.status).toBe(200);expect(result.body.rewarded).toBe(false);const u=await db.user.findUniqueOrThrow({where:{id}});expect(u.coins).toBe(250);expect(u.xp).toBe(0);expect(u.maxLevel).toBe(2)}finally{await db.user.deleteMany({where:{id}})}});
});
