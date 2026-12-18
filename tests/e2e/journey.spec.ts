import {test,expect} from '@playwright/test';
import {levelFor,makeBoard,validMoves} from '../../packages/shared/src';

test('guest starts at welcome, can switch language, sees map and locked levels',async({page})=>{
 await page.goto('/');await expect(page.getByRole('heading',{name:/DIAMOND/})).toBeVisible();await expect(page.locator('canvas.board')).toHaveCount(0);
 await page.getByRole('button',{name:'EN',exact:true}).click();await expect(page.getByRole('button',{name:'Play as guest'})).toBeVisible();await page.getByRole('button',{name:'Play as guest'}).click();await page.getByRole('button',{name:'Continue adventure'}).click();
 await expect(page.getByRole('heading',{name:'Adventure map'})).toBeVisible();await expect(page.getByRole('button',{name:'Level 1',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Level 2 locked'})).toBeDisabled();
 await page.getByRole('button',{name:'Level 1',exact:true}).click();await expect(page.getByRole('button',{name:'Let’s play!'})).toBeVisible();await page.getByRole('button',{name:'Let’s play!'}).click();await expect(page.locator('canvas.board')).toBeVisible();
});
test('avatar is selectable and persists on the current unlocked level',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('diamond-crush-progress-v1',JSON.stringify({state:{level:8,stars:{1:3,2:2}},version:0})));
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByLabel('Poziția ta')).toHaveText('🦊');
 await page.getByRole('button',{name:'Alege avatarul'}).click();await page.getByRole('button',{name:'Avatar 2'}).click();await expect(page.getByLabel('Poziția ta')).toHaveText('🐼');
 await expect(page.getByRole('button',{name:'Nivelul 8',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Nivelul 9 blocat'})).toBeDisabled();
 await page.reload();await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByLabel('Poziția ta')).toHaveText('🐼');
});
test('high level players can navigate to earlier levels and replay them',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('diamond-crush-progress-v1',JSON.stringify({state:{level:29,stars:{1:3}},version:0})));
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByRole('button',{name:'Nivelul 29',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Nivelul 30 blocat'})).toBeDisabled();
 await page.getByRole('button',{name:'Caută nivel'}).click();await page.getByLabel('Numărul nivelului').fill('1');await page.getByRole('button',{name:'Arată pe hartă'}).click();await page.getByRole('button',{name:'Nivelul 1',exact:true}).click();await expect(page.locator('.intro-card')).toContainText('Nivelul 1');
});
test('login retrieves server progress before displaying the map',async({page,request})=>{
 const email=`journey-${Date.now()}-${Math.random().toString(36).slice(2)}@example.invalid`,password='testing-password-123';const register=await request.post('http://127.0.0.1:3001/api/auth/register',{data:{email,password,username:'Jucator test'}});expect(register.status()).toBe(200);
 await page.goto('/');await page.getByRole('button',{name:'Conectare / Cont nou'}).click();await expect(page.getByText(/progresul de invitat nu se transferă încă/)).toBeVisible();await page.getByLabel('Email').fill(email);await page.getByLabel('Parolă',{exact:true}).fill(password);await page.getByRole('dialog').getByRole('button',{name:'Conectare',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Aventura ta'})).toBeVisible();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByRole('heading',{name:'Harta aventurii'})).toBeVisible();await expect(page.getByText(/Nivel deblocat 1 · Jucator test/)).toBeVisible();await expect(page.getByRole('button',{name:'Nivelul 2 blocat'})).toBeDisabled();
});
test('failed account load preserves guest progress',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('diamond-crush-progress-v1',JSON.stringify({state:{level:9,coins:999},version:0})));
 await page.route('**/api/auth/login',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({token:'fake',user:{username:'Other'}})}));
 await page.route('**/api/me',route=>route.fulfill({status:503,body:'unavailable'}));await page.goto('/');await page.getByRole('button',{name:'Conectare / Cont nou'}).click();await page.getByLabel('Email').fill('test@example.invalid');await page.getByLabel('Parolă',{exact:true}).fill('test-password');await page.getByRole('dialog').getByRole('button',{name:'Conectare',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Nu am putut încărca');await page.getByRole('button',{name:'Închide',exact:true}).click();await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByRole('button',{name:'Nivelul 9',exact:true})).toBeEnabled();
});

test('returning account refreshes progress without refilling local lives',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('diamond-crush-progress-v1',JSON.stringify({state:{token:'stored-token',username:'Explorer',level:4,lives:2,lifeAt:Date.now(),lastDaily:123},version:0})));
 await page.route('**/api/me',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({coins:500,maxLevel:7,progress:[{level:1,stars:2}]})}));
 await page.goto('/');await page.getByRole('button',{name:'Continuă ca Explorer'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByRole('button',{name:'Nivelul 7',exact:true})).toBeEnabled();const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('diamond-crush-progress-v1')||'{}').state as {lives:number;lastDaily:number});expect(state.lives).toBe(2);expect(state.lastDaily).toBe(123);
});
for(const [width,height] of [[320,568],[844,390]] as const)test(`welcome and map controls fit ${width}x${height}`,async({page})=>{
 await page.setViewportSize({width,height});await page.goto('/');const guest=page.getByRole('button',{name:'Joacă drept invitat'});await expect(guest).toBeVisible();const rect=await guest.boundingBox();if(!rect)throw Error('guest button missing');expect(rect.x).toBeGreaterThanOrEqual(0);expect(rect.y+rect.height).toBeLessThanOrEqual(height);await guest.click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByRole('heading',{name:'Harta aventurii'})).toBeVisible();await expect(page.getByRole('button',{name:'Nivelul 1',exact:true})).toBeVisible();const controls=await page.locator('.map-controls').boundingBox();if(!controls)throw Error('map controls missing');expect(controls.y+controls.height).toBeLessThanOrEqual(height+1);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});

test('winning unlocks the next level and moves the avatar',async({page})=>{
 const level={...levelFor(1),target:1};await page.route('**/api/levels/1',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(level)}));
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await page.getByRole('button',{name:'Nivelul 1',exact:true}).click();await page.getByRole('button',{name:'Să jucăm!'}).click();await expect(page.locator('.intro-card')).toHaveCount(0);
 level.seed=Number(await page.locator('canvas.board').getAttribute('data-attempt-seed'));const [from,to]=validMoves(makeBoard(level))[0],rect=await page.locator('canvas.board').boundingBox();if(!rect)throw Error('No board');for(const p of [from,to])await page.mouse.click(rect.x+(p.c+.5)*rect.width/level.size,rect.y+(p.r+.5)*rect.height/level.size);
 await expect(page.getByRole('heading',{name:'Nivel complet!'})).toBeVisible();await page.getByRole('button',{name:'Harta nivelurilor'}).last().click();await expect(page.getByRole('button',{name:'Nivelul 2',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Nivelul 3 blocat'})).toBeDisabled();await expect(page.locator('.journey-node-wrap').filter({has:page.getByRole('button',{name:'Nivelul 2',exact:true})}).getByLabel('Poziția ta')).toBeVisible();
});

test('map uses a continuous scroll and bounded segments without page navigation',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('diamond-crush-progress-v1',JSON.stringify({state:{level:150},version:0})));
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByRole('button',{name:'Nivelul 150',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Înainte',exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'Înapoi',exact:true})).toHaveCount(0);await expect(page.locator('.journey-path')).toHaveCount(0);
 const map=page.locator('.journey-scroll');const initialLow=await page.locator('.island-segment').last().getAttribute('data-segment');for(let i=0;i<6;i++){await map.evaluate(e=>{e.scrollTop=e.scrollHeight});await page.waitForTimeout(140)}expect(await page.locator('.island-segment').count()).toBeLessThanOrEqual(5);const finalLow=await page.locator('.island-segment').last().getAttribute('data-segment');expect(Number(finalLow)).toBeLessThan(Number(initialLow));
 await page.getByRole('button',{name:'Caută nivel'}).click();await page.getByLabel('Numărul nivelului').fill('1');await page.getByRole('button',{name:'Arată pe hartă'}).click();await expect(page.getByRole('button',{name:'Nivelul 1',exact:true})).toBeEnabled();await page.getByRole('button',{name:'Poziția mea'}).click();await expect(page.getByRole('button',{name:'Nivelul 150',exact:true})).toBeEnabled();
});
