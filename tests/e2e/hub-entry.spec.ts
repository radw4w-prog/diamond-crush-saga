import {test,expect} from '@playwright/test';
test('guest enters animated hub before map and can use shop without starting a level',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await expect(page.getByRole('heading',{name:'Aventura ta'})).toBeVisible();await expect(page.getByRole('heading',{name:'Harta aventurii'})).toHaveCount(0);await expect(page.getByRole('button',{name:/Alege un nivel/})).toBeVisible();
 await page.getByRole('button',{name:/Magazin/}).click();await expect(page.getByRole('heading',{name:'Comori strălucitoare'})).toBeVisible();await page.getByRole('dialog',{name:'Secțiune meniu'}).getByRole('button',{name:'Meniu principal'}).click();await expect(page.getByRole('heading',{name:'Aventura ta'})).toBeVisible();
 await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.getByRole('heading',{name:'Harta aventurii'})).toBeVisible();
});
test('login loads account before showing hub',async({page})=>{
 await page.route('**/api/auth/login',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({token:'fake',user:{username:'Cristal'}})}));
 await page.route('**/api/me',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({coins:450,maxLevel:3,progress:[]})}));
 await page.goto('/');await page.getByRole('button',{name:'Conectare / Cont nou'}).click();await page.getByLabel('Email').fill('test@example.invalid');await page.getByLabel('Parolă',{exact:true}).fill('some-password');await page.getByRole('dialog').getByRole('button',{name:'Conectare',exact:true}).click();await expect(page.getByRole('heading',{name:/Cristal/})).toBeVisible();await expect(page.getByText('Nivel deblocat 3')).toBeVisible();await expect(page.getByRole('heading',{name:'Harta aventurii'})).toHaveCount(0);
});
test('reduced motion disables ambient menu animation',async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await expect(page.locator('.kingdom-node-icon').first()).toHaveCSS('animation-name','none')});
