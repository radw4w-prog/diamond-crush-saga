import {test,expect} from '@playwright/test';
test('level introduction can return to main menu and resume',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await page.getByRole('button',{name:'Nivelul 1',exact:true}).click();
 await expect(page.locator('.intro-card')).toBeVisible();await page.locator('.intro-card').getByRole('button',{name:'Meniul principal'}).click();
 await expect(page.getByRole('heading',{name:'Aventura ta'})).toBeVisible();
 await page.getByRole('button',{name:'Înapoi la joc'}).first().click();await expect(page.locator('canvas.board')).toBeVisible();
});
