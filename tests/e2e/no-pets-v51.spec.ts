import {test,expect} from '@playwright/test';
import {levelForV35} from '../../packages/shared/src';
test('retired pets stay out of the hub, map avatars and old level responses',async({page})=>{
 const animalRequests:string[]=[];
 page.on('request',request=>{if(/\/pets-3d\/|\/royal-pets\/|\/menu-art\/pet\.png/.test(request.url()))animalRequests.push(request.url())});
 await page.addInitScript(()=>{localStorage.setItem('diamond-crush-progress-v1',JSON.stringify({state:{level:4,coins:250,lang:'en'},version:0}));localStorage.setItem('diamond-royal-pet-v1','2');localStorage.setItem('diamond-crush-avatar-v1','🐱')});
 await page.route('**/api/levels/4',r=>r.fulfill({json:levelForV35(4)}));
 await page.route('**/pagead2.googlesyndication.com/**',r=>r.abort());
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Play as guest'}).click();
 await expect(page.getByRole('button',{name:'Pets',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Level map'}).click();await page.getByRole('button',{name:'Character wardrobe'}).click();
 await expect(page.getByRole('dialog').getByText('🐱')).toHaveCount(0);await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Level 4',exact:true}).click();await expect(page.locator('.intro-card')).toBeVisible();
 await expect(page.locator('.intro-card')).not.toContainText(/pets? to rescue/i);await page.getByRole('button',{name:'Let’s play!'}).click();
 await expect(page.locator('canvas.board')).toBeVisible();expect(animalRequests).toEqual([]);
 expect(await page.evaluate(()=>localStorage.getItem('diamond-royal-pet-v1'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('diamond-crush-avatar-v1'))).toBeNull();
});
