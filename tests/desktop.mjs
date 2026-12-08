import {_electron as electron} from 'playwright';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'chessigma-desktop-'));fs.mkdirSync('test-results',{recursive:true});
const app=await electron.launch({args:['.'],env:{...process.env,DISPLAY:process.env.DISPLAY||':0',CHESSIGMA_TEST_DATA:dir}});
try{
  const page=await app.firstWindow();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.getByRole('heading',{name:'A closer look at your game.'}).waitFor();
  assert.equal(await page.evaluate(()=>typeof window.require),'undefined');
  await page.getByRole('button',{name:'Import game',exact:true}).first().click();await page.getByRole('button',{name:'PGN file or text'}).click();
  await page.getByLabel('Or paste PGN text').fill('[Event "Desktop integration test"]\n[White "LocalTester"]\n[Black "Opponent"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1');
  await page.getByRole('button',{name:'Import games',exact:true}).click();await page.getByRole('button',{name:'Analyze game',exact:true}).click();
  await page.getByRole('heading',{name:'Game accuracy',exact:true}).waitFor({timeout:60000});
  await page.getByRole('button',{name:'Moves 4'}).click();assert.equal(await page.locator('.move-cell').count(),4);
  await page.getByRole('button',{name:'Last position'}).click();assert.ok((await page.locator('.selected-move').innerText()).includes('Qh4#'));
  await page.keyboard.press('ArrowLeft');assert.ok((await page.locator('.selected-move').innerText()).includes('g4'));
  await page.getByRole('button',{name:'Flip board',exact:true}).click();
  await page.getByRole('button',{name:/Library/}).first().click();assert.ok((await page.locator('.library-table').innerText()).includes('LocalTester'));
  await page.getByRole('button',{name:'Analysis',exact:true}).click();
  await page.getByRole('button',{name:/CLASSIC GAME/}).click();await page.getByRole('heading',{name:'Game accuracy',exact:true}).waitFor();
  await page.getByRole('button',{name:/Strongest move/}).click();await page.getByRole('button',{name:'Flip board',exact:true}).click();await page.getByRole('button',{name:'Dismiss notification'}).click().catch(()=>{});
  await page.setViewportSize({width:1440,height:980});await page.screenshot({path:'test-results/desktop-1440.png',fullPage:true});
  await page.setViewportSize({width:1080,height:800});await page.screenshot({path:'test-results/desktop-1080.png',fullPage:true});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));assert.deepEqual(errors,[]);
  const library=await page.evaluate(()=>window.chessigma.library());assert.ok(library.reports[library.games.find(g=>g.white==='LocalTester').id]);
  await app.close();
  const reopened=await electron.launch({args:['.'],env:{...process.env,DISPLAY:process.env.DISPLAY||':0',CHESSIGMA_TEST_DATA:dir}});
  try{const p=await reopened.firstWindow();await p.getByRole('heading',{name:'Game accuracy',exact:true}).waitFor();assert.ok((await p.locator('.game-list').innerText()).includes('LocalTester'));}finally{await reopened.close();}
  console.log('Desktop integration passed: import → local analysis → move navigation → persistence → reopen. Screenshots saved.');
}finally{await app.close().catch(()=>{});fs.rmSync(dir,{recursive:true,force:true});}
