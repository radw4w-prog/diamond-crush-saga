import {test,expect,type Page} from '@playwright/test';
import {levelFor} from '../../packages/shared/src';
async function intro(page:Page){
 await page.addInitScript(()=>localStorage.setItem('diamond-crush-progress-v1',JSON.stringify({state:{level:4},version:0})));
 await page.route('**/api/levels/4',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(levelFor(4))}));
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Continuă aventura'}).click();await page.getByRole('button',{name:'Nivelul 4',exact:true}).click();await expect(page.locator('.intro-card')).toBeVisible();
}
test('choose a supplied royal pet and retain it after reload',async({page})=>{
 await intro(page);await page.getByRole('button',{name:/Schimbă/}).click();await expect(page.getByRole('group',{name:'Alege pet-ul'}).getByRole('button')).toHaveCount(10);await page.getByRole('button',{name:'Alege Dragon'}).click();await expect(page.getByRole('button',{name:/Dragon · Schimbă/})).toBeVisible();await page.getByRole('button',{name:'Să jucăm!'}).click();await expect(page.locator('canvas.board')).toHaveAttribute('data-pet-art','dragon');await expect(page.getByLabel('Pet-uri salvate: 0 / 1')).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('diamond-royal-pet-v1'))).toBe('2');
 await page.reload();await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Continuă aventura'}).click();await page.getByRole('button',{name:'Nivelul 4',exact:true}).click();await expect(page.getByRole('button',{name:/Dragon · Schimbă/})).toBeVisible();
});
test('pet art failures retain a playable fallback',async({page})=>{
 await page.route('**/royal-pets/**',r=>r.abort());await intro(page);await page.getByRole('button',{name:'Să jucăm!'}).click();await expect(page.locator('canvas.board')).toHaveAttribute('data-pet-art','fallback');await expect(page.getByLabel('Pet-uri salvate: 0 / 1')).toBeVisible();
});
test('logo failure retains the title and entry controls',async({page})=>{
 await page.route('**/royal-logo.png',r=>r.abort());await page.goto('/');await expect(page.getByRole('heading',{name:/DIAMOND/})).toBeVisible();await expect(page.getByRole('button',{name:'Joacă drept invitat'})).toBeVisible();
});
test('pet choices fit small screens and do not push the play button outside the dialog',async({page})=>{
 await page.setViewportSize({width:320,height:568});await intro(page);await page.getByRole('button',{name:/Schimbă/}).click();await expect(page.getByRole('button',{name:'Alege Vulpiță'})).toBeVisible();const r=await page.getByRole('button',{name:'Să jucăm!'}).boundingBox();expect(r).not.toBeNull();if(!r)throw Error('play button missing');expect(r.y+r.height).toBeLessThanOrEqual(568);await page.getByRole('button',{name:'Alege Vulpiță'}).click();await expect(page.getByRole('button',{name:/Vulpiță · Schimbă/})).toBeVisible();
});
