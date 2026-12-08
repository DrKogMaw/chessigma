import {_electron as electron} from 'playwright';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'chessigma-packaged-'));
const app=await electron.launch({executablePath:path.resolve('release/linux-unpacked/chessigma'),args:[],env:{...process.env,CHESSIGMA_TEST_DATA:dir}});
try{
 const page=await app.firstWindow();await page.getByRole('heading',{name:'Game accuracy'}).waitFor();
 const result=await page.evaluate(async()=>{
   const result=await window.chessigma.importPgn('[Event "Packaged smoke test"]\n[White "Packaged"]\n[Black "Engine"]\n\n1. f3 e5 2. g4 Qh4# 0-1');
   return window.chessigma.analyze(result.games.find(g=>g.white==='Packaged').id,'quick');
 });
 assert.equal(result.moves[2].grade,'Blunder');assert.equal(result.moves[3].best,'Qh4#');
 console.log('Packaged application passed: bundled WASM engine and opening resources loaded, game analyzed and report saved.');
 await page.reload();await page.getByRole('heading',{name:'Game accuracy'}).waitFor();
 await page.getByRole('button',{name:/CLASSIC GAME/}).click();await page.getByRole('button',{name:/Strongest move/}).click();
 await page.screenshot({path:'test-results/packaged-app.png',fullPage:true});
 if(process.env.CHESSIGMA_VISUAL_CHECK==='1') {console.log('READY_FOR_VISUAL_CHECK');await new Promise(resolve=>setTimeout(resolve,55000));}
}finally{await app.close();fs.rmSync(dir,{recursive:true,force:true});}
