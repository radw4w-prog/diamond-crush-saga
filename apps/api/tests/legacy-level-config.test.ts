import {afterAll,beforeAll,describe,expect,it} from 'vitest';
import request from 'supertest';
import {levelFor,levelForV32,levelForV34,makeBoard} from '@diamond/shared';
import {legacySeedLevel,effectiveLevel} from '../src/level-config';
import type {app as App,db as Database} from '../src/app';
const url=process.env.API_TEST_DATABASE_URL;
if(!url||!/diamond_api_test(?:\.db)?(?:\?|$)/.test(url))throw Error('Dedicated test database required');
process.env.DATABASE_URL=url;process.env.JWT_SECRET='api-test-only-secret-with-over-32-characters';process.env.PERSISTENT_REPLAY_ENABLED='true';process.env.REPLAY_PREVIEW_ENABLED='true';
let app:typeof App,db:typeof Database,token:string,userId:string;
const tag=`legacy-level-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const originals=new Map<number,{config:string;forceHard:boolean}|null>();
beforeAll(async()=>{
 ({app,db}=await import('../src/app'));
 for(const n of [4,5,7,9,15]){const previous=await db.levelOverride.findUnique({where:{level:n}});originals.set(n,previous?{config:previous.config,forceHard:previous.forceHard}:null);await db.levelOverride.upsert({where:{level:n},create:{level:n,config:JSON.stringify(legacySeedLevel(n))},update:{config:JSON.stringify(legacySeedLevel(n)),forceHard:false}})}
 const r=await request(app).post('/api/auth/register').send({email:`${tag}@example.invalid`,password:'test-password-123',username:'Level test'});expect(r.status).toBe(200);token=r.body.token as string;userId=r.body.user.id as string;await db.user.update({where:{id:userId},data:{maxLevel:7}});
});
afterAll(async()=>{if(db){await db.user.deleteMany({where:{id:userId}});for(const [n,old] of originals){if(old)await db.levelOverride.update({where:{level:n},data:old});else await db.levelOverride.deleteMany({where:{level:n}})}await db.$disconnect()}});
describe('seeded legacy level compatibility',()=>{
 it('upgrades exact legacy seed values without altering database rows',async()=>{for(const n of [4,7]){const before=await db.levelOverride.findUniqueOrThrow({where:{level:n}});const response=await request(app).get(`/api/levels/${n}`);expect(response.status).toBe(200);expect(response.body).toEqual(levelFor(n));expect(response.body.rulesVersion).toBe(5);expect(makeBoard(response.body).flat().some(g=>g.pet)).toBe(true);if(n===7)expect(response.body.timeLimit).toBe(120);const after=await db.levelOverride.findUniqueOrThrow({where:{level:n}});expect(after.config).toBe(before.config);expect(after.forceHard).toBe(before.forceHard)}});
 it('upgrades old seeded level 15 to a pet objective without rewriting overrides',async()=>{const before=await db.levelOverride.findUniqueOrThrow({where:{level:15}});const response=await request(app).get('/api/levels/15');expect(response.status).toBe(200);expect(response.body.rulesVersion).toBe(6);expect(makeBoard(response.body).flat().filter(g=>g.pet)).toHaveLength(2);expect((await db.levelOverride.findUniqueOrThrow({where:{level:15}})).config).toBe(before.config)});
 it('recognizes older version 2 defaults in newly expanded levels',()=>{const current=levelFor(9),v2={...levelForV32(9),rulesVersion:2 as const,timeLimit:null};expect(effectiveLevel(9,{config:JSON.stringify(v2),forceHard:false})).toEqual(current)});
 it('maps exact v32 seeded pet defaults and retains customized values',()=>{for(const n of [4,7,9,12,15,48]){const old=levelForV32(n);expect(effectiveLevel(n,{config:JSON.stringify(old),forceHard:false})).toEqual(levelFor(n));const custom={...old,moves:old.moves+1};expect(effectiveLevel(n,{config:JSON.stringify(custom),forceHard:false})).toEqual(custom)}});
 it('upgrades exact v34 pet defaults but keeps custom v34 overrides',()=>{for(const n of [12,15,18,48]){const old=levelForV34(n);expect(effectiveLevel(n,{config:JSON.stringify(old),forceHard:false})).toEqual(levelFor(n));expect(effectiveLevel(n,{config:JSON.stringify({...old,moves:old.moves+1}),forceHard:false})).toEqual({...old,moves:old.moves+1})}});
 it('keeps genuinely customized values and forced hard modes',()=>{const custom={...legacySeedLevel(4),moves:19};expect(effectiveLevel(4,{config:JSON.stringify(custom),forceHard:false})).toEqual(custom);expect(effectiveLevel(4,{config:JSON.stringify(legacySeedLevel(4)),forceHard:true})).toEqual({...legacySeedLevel(4),hard:true});expect(effectiveLevel(4,{config:JSON.stringify({...legacySeedLevel(4),label:'custom'}),forceHard:false})).toHaveProperty('label','custom')});
 it('upgrades exact v2 defaults but preserves previously issued frozen levels',()=>{const {rulesVersion:_,...old}=levelForV32(4),v2={...old,rulesVersion:2 as const,timeLimit:null};expect(effectiveLevel(4,{config:JSON.stringify(v2),forceHard:false})).toEqual(levelFor(4));expect(makeBoard(v2).flat().some(g=>g.pet)).toBe(false)});
 it('uses the same effective configuration in preview and persistent run starts',async()=>{for(const endpoint of ['/api/replay-preview/start','/api/replay-runs/start']){const r=await request(app).post(endpoint).set('Authorization',`Bearer ${token}`).send({level:4});expect([200,201]).toContain(r.status);expect(r.body.level.rulesVersion).toBe(5);expect(makeBoard(r.body.level).flat().some(g=>g.pet)).toBe(true);expect(r.body.rewardsEnabled).toBe(false);const timed=await request(app).post(endpoint).set('Authorization',`Bearer ${token}`).send({level:7});expect(timed.status).toBe(422)}});
});
