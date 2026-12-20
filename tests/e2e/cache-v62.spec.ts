import {test,expect} from '@playwright/test';
import {createServer,type Server} from 'node:http';
import {readFileSync} from 'node:fs';
import type {AddressInfo} from 'node:net';

test('a new navigation sees current HTML after deploy, while offline uses cached HTML',async({browser})=>{
 const worker=readFileSync('apps/web/public/sw.js','utf8');let version='first';const server:Server=createServer((req,res)=>{const path=req.url||'/';if(path==='/sw.js'){res.setHeader('content-type','application/javascript');res.end(worker)}else if(path==='/'){res.setHeader('content-type','text/html');res.end(`<!doctype html><title>${version}</title><h1>${version}</h1>`)}else{res.setHeader('content-type','image/png');res.end('fixture')}});await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const port=(server.address() as AddressInfo).port;const context=await browser.newContext();
 try{const page=await context.newPage();await page.goto(`http://127.0.0.1:${port}/`);await page.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;await caches.open('different-application-cache')});await page.reload();await expect(page.locator('h1')).toHaveText('first');version='second';await page.reload();await expect(page.locator('h1')).toHaveText('second');await context.setOffline(true);await page.reload();await expect(page.locator('h1')).toHaveText('second');expect(await page.evaluate(()=>caches.has('different-application-cache'))).toBe(true)}finally{await context.close();await new Promise<void>((r,j)=>server.close(e=>e?j(e):r()))}
});

test('if the app script fails to load, the page offers a retry instead of remaining white',async({page})=>{
 await page.clock.install();await page.route('**/src/main.tsx',route=>route.abort());await page.goto('/');await expect(page.locator('#root')).toContainText('Loading the game');await page.clock.fastForward(13000);await expect(page.getByRole('button',{name:'Reîncearcă / Retry'})).toBeVisible();
});
