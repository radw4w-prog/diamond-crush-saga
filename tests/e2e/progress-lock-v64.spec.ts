import {test,expect} from '@playwright/test';
test('two browser tabs serialize experimental queue operations with real Web Locks',async({browser})=>{
 const ctx=await browser.newContext(),a=await ctx.newPage(),b=await ctx.newPage();
 try{
  await Promise.all([a.goto('/'),b.goto('/')]);
  const setup=async(page:typeof a)=>page.evaluate(async()=>{
   const m=await (new Function("return import('/src/progress-sync-coordinator.ts')"))();
   const storage={read:(key:string)=>localStorage.getItem(key),write:(key:string,value:string)=>localStorage.setItem(key,value)};
   const api={save:()=>new Promise(resolve=>{(window as any).resolveSave=resolve})};
   (window as any).coordinator=new m.ProgressSyncCoordinator('two-tabs-test',storage,api,m.browserSyncLock());
  });
  await setup(a);await setup(b);
  const sample={schemaVersion:1,game:{level:2,coins:100,stars:{'1':1},outfits:['classic'],outfit:'classic',lives:5,lifeAt:1700000000000,lastDaily:-1,streak:0,bestSurvival:0,bestScore:0,claimedBadges:[]},missions:null};
  await a.evaluate(async(value)=>{localStorage.removeItem('diamond-sync-queue-v1:two-tabs-test');await (window as any).coordinator.initialize(0);await (window as any).coordinator.enqueue('first',value);(window as any).sending=(window as any).coordinator.flush('token','two-tabs-test')},sample);
  await expect.poll(()=>a.evaluate(()=>typeof (window as any).resolveSave)).toBe('function');
  await b.evaluate((value)=>{(window as any).queued=false;(window as any).later=(window as any).coordinator.enqueue('second',value).then(()=>{(window as any).queued=true})},sample);
  expect(await b.evaluate(()=>(window as any).queued)).toBe(false);
  await a.evaluate(()=>{(window as any).resolveSave({kind:'saved',appliedRevision:1})});
  expect(await a.evaluate(()=>(window as any).sending)).toBe('saved');await b.evaluate(()=>(window as any).later);
  const state=await b.evaluate(()=>(window as any).coordinator.inspect());expect(state.revision).toBe(1);expect(state.pending.map((p:{operationId:string})=>p.operationId)).toEqual(['second']);
 }finally{await ctx.close()}
});
