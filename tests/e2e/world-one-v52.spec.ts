import {test,expect} from '@playwright/test';
import {levelFor,makeBoard,validMoves} from '../../packages/shared/src';
for(const viewport of [{width:320,height:568},{width:844,height:390}])test(`Crystal Garden is bounded and sequential ${viewport.width}x${viewport.height}`,async({page})=>{
 await page.setViewportSize(viewport);await page.route('**/pagead2.googlesyndication.com/**',r=>r.abort());await page.goto('/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Play as guest'}).click();await page.getByRole('button',{name:'Level map'}).click();
 await expect(page.getByRole('heading',{name:'Crystal Garden'})).toBeVisible();await expect(page.locator('[data-level]')).toHaveCount(30);await expect(page.getByRole('button',{name:'Level 1',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Level 2 locked'})).toBeDisabled();await expect(page.getByRole('button',{name:/^Level 31/})).toHaveCount(0);
 expect(await page.locator('.crystal-garden-segment').first().evaluate(el=>getComputedStyle(el).backgroundImage)).toContain('crystal-garden-v56.jpg');await page.screenshot({path:`/home/user/world-one-${viewport.width}.png`});
});
test('old progress is not erased, and the last available level stays playable',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('diamond-crush-progress-v1',JSON.stringify({state:{level:31,coins:250,lang:'en',stars:{30:1}},version:0})));
 await page.route('**/pagead2.googlesyndication.com/**',r=>r.abort());await page.goto('/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Play as guest'}).click();await page.getByRole('button',{name:'Level map'}).click();await expect(page.getByRole('button',{name:'Level 30',exact:true})).toBeEnabled();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('diamond-crush-progress-v1')!).state.level)).toBe(31);
 await page.getByRole('button',{name:'Level 30',exact:true}).click();await expect(page.locator('.intro-card')).toContainText(/Crystal Garden/i);await expect(page.locator('.intro-card')).not.toContainText(/pet to rescue/i);
});
test('winning level one unlocks level two',async({page})=>{
 const level={...levelFor(1),target:1};
 await page.addInitScript(()=>Object.defineProperty(crypto,'getRandomValues',{configurable:true,value:(a:Uint32Array)=>{a[0]=2;return a}}));
 await page.route('**/api/levels/1',r=>r.fulfill({json:level}));await page.route('**/pagead2.googlesyndication.com/**',r=>r.abort());
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Play as guest'}).click();await page.getByRole('button',{name:'Continue adventure'}).click();await page.getByRole('button',{name:'Let’s play!'}).click();await expect(page.locator('.intro-card')).toHaveCount(0);
 const canvas=page.locator('canvas.board');await expect(canvas).toHaveAttribute('data-attempt-seed','2');const rect=await canvas.boundingBox();if(!rect)throw Error('missing board');const [a,b]=validMoves(makeBoard({...level,seed:2}))[0];for(const p of [a,b])await page.mouse.click(rect.x+(p.c+.5)*rect.width/level.size,rect.y+(p.r+.5)*rect.height/level.size);
 await expect(page.getByRole('heading',{name:'Level complete!'})).toBeVisible({timeout:30000});await page.locator('.result').getByRole('button',{name:'Level map'}).click();await expect(page.getByRole('button',{name:'Level 2',exact:true})).toBeEnabled();
});
