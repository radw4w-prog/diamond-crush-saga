import {test,expect} from '@playwright/test';
import {levelFor,makeBoard,validMoves} from '../../packages/shared/src';

test('new backdrop is available and applied without covering the board',async({page,request})=>{
 const response=await request.get('/vip-chamber.jpg');expect(response.ok()).toBeTruthy();
 await page.goto('/');await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await page.getByRole('button',{name:'Nivelul 1',exact:true}).click();await page.getByRole('button',{name:'Să jucăm!'}).click();await expect(page.locator('.intro-card')).toHaveCount(0);await expect(page.locator('canvas.board')).toBeVisible();
 await expect(page.locator('.app')).toHaveCSS('background-image',/vip-chamber/);
});
test('reduced-motion mode remains playable',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await page.getByRole('button',{name:'Joacă drept invitat'}).click();await page.getByRole('button',{name:'Harta nivelurilor',exact:true}).click();await page.getByRole('button',{name:'Nivelul 1',exact:true}).click();await page.getByRole('button',{name:'Să jucăm!'}).click();await expect(page.locator('.intro-card')).toHaveCount(0);
 const board=makeBoard({...levelFor(1),seed:Number(await page.locator('canvas.board').getAttribute('data-attempt-seed'))}),[from,to]=validMoves(board)[0],rect=await page.locator('canvas.board').boundingBox();
 if(!rect)throw Error('Board missing');
 for(const p of [from,to])await page.mouse.click(rect.x+(p.c+.5)*rect.width/board.length,rect.y+(p.r+.5)*rect.height/board.length);
 await expect.poll(async()=>Number((await page.getByTestId('score').innerText()).replace(/\D/g,'')),{timeout:12000}).toBeGreaterThan(0);
 await expect(page.getByTestId('moves')).toHaveText('24');
});
