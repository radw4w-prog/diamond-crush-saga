import {test,expect} from '@playwright/test';

test('mobile menu is a bottom overlay and does not play through the backdrop',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await page.getByRole('button',{name:'Nivelul 1',exact:true}).click();await page.getByRole('button',{name:'Să jucăm!'}).click();await expect(page.locator('.intro-card')).toHaveCount(0);
 await page.getByRole('button',{name:'Deschide meniul'}).click();await page.waitForTimeout(300);const sheet=page.locator('.sidebar'),rect=await sheet.boundingBox();if(!rect)throw Error('Menu missing');expect(rect.width).toBeGreaterThan(350);expect(rect.y).toBeGreaterThan(300);expect(rect.y+rect.height).toBeLessThanOrEqual(844);await expect(page.getByRole('button',{name:'Harta nivelurilor'}).first()).toBeVisible();await page.getByRole('button',{name:'Închide meniul'}).click({position:{x:200,y:200}});await expect(sheet).toHaveCount(0);await expect(page.getByTestId('moves')).toHaveText('25');
});
test('mobile guest gesture requests fullscreen and tolerates denial',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const page=await context.newPage();
 await page.addInitScript(()=>{Object.defineProperty(document,'fullscreenEnabled',{configurable:true,value:true});Object.defineProperty(Element.prototype,'requestFullscreen',{configurable:true,value:()=>{document.documentElement.dataset.fullscreenAttempt='yes';return Promise.reject(new Error('denied'))}})});
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('data-fullscreen-attempt','yes');await expect(page.getByRole('heading',{name:'Harta aventurii'})).toBeVisible();await context.close();
});
