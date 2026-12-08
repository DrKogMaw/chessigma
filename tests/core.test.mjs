import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const require=createRequire(import.meta.url);
const {winPercent,accuracy,grade,aggregate}=require('../core/grading.cjs');
const {parseGames,compileOpenings,identifyOpening}=require('../core/pgn.cjs');
const {downloadGames}=require('../core/download.cjs');const {Store}=require('../core/store.cjs');
const {analyze}=require('../core/analyzer.cjs');const {Engine}=require('../core/engine.cjs');
const sample=fs.readFileSync(new URL('../data/demo.pgn',import.meta.url),'utf8');
test('winning-chance conversion is symmetric, bounded; grades use percentage loss',()=>{
  assert.equal(winPercent(0),50);assert.ok(Math.abs(winPercent(200)+winPercent(-200)-100)<1e-8);assert.ok(winPercent(100000)<100);assert.equal(accuracy(0),100);assert.ok(accuracy(15)<60);
  for(const [loss,label] of [[15,'Blunder'],[10,'Mistake'],[5,'Inaccuracy'],[1,'Excellent'],[4,'Good']])assert.equal(grade({loss}),label);
  assert.equal(grade({loss:0,isBest:true,sacrifice:true,legalCount:1}),'Best');assert.equal(grade({loss:0,isBest:true,sacrifice:true}),'Brilliant');assert.equal(grade({loss:0,isBest:true,gap:11}),'Great');assert.equal(grade({loss:15,book:true}),'Blunder');assert.equal(aggregate([]),null);
});
test('PGN parsing supports multiple games, legal moves, FEN setups, and skips invalid entries',()=>{
  const out=parseGames(sample+'\n\n'+sample.replace('Paul Morphy','Another player'));assert.equal(out.games.length,2);assert.equal(out.games[0].moves,33);
  assert.throws(()=>parseGames('[Event "Bad"]\n\n1. e4 e5 2. Qh9'),/Game 1/);
  const fen='[Event "Setup"]\n[SetUp "1"]\n[FEN "7k/8/5KQ1/8/8/8/8/8 w - - 0 35"]\n\n35. Qg7# 1-0';assert.equal(parseGames(fen).games[0].moves,1);
  assert.throws(()=>parseGames(sample.replace('[Site "Paris"]','[Variant "Chess960"]')),/standard/);
});
test('opening lookup uses positions and recognizes the sample opening',()=>{
  const openings=compileOpenings(require('../data/openings.json'));assert.ok(openings.size>3000);const opening=identifyOpening(sample,openings);assert.ok(opening.name.includes('Philidor'));
});
test('library deduplicates and persists reports, settings, and position cache',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'chessigma-store-'));try{const s=new Store(dir),games=parseGames(sample).games;assert.equal(s.add([...games,...games]),1);assert.equal(s.add(games),0);s.data.settings.preset='deep';s.data.reports[games[0].id]={saved:true};s.cache.position={cp:100};s.save();s.saveCache();const next=new Store(dir);assert.equal(next.data.games.length,1);assert.equal(next.data.settings.preset,'deep');assert.equal(next.cache.position.cp,100);assert.ok(next.data.reports[games[0].id].saved);}finally{fs.rmSync(dir,{recursive:true});}
});
test('public imports validate usernames and never request analysis or untrusted hosts',async()=>{
  const urls=[];const fake=async(url)=>{urls.push(url);return{ok:true,text:async()=>url.endsWith('archives')?JSON.stringify({archives:['https://untrusted.invalid/2026/12']}):JSON.stringify({games:[{rules:'chess',pgn:sample}]})};};
  const result=await downloadGames({site:'chesscom',username:'test_player'},fake);assert.ok(result.includes('Morphy'));assert.ok(urls.every(u=>u.startsWith('https://api.chess.com/')));
  await assert.rejects(()=>downloadGames({site:'lichess',username:'../private'},fake),/valid username/);
  await assert.rejects(()=>downloadGames({site:'lichess',username:'player'},async()=>({ok:false,status:429})),/rate limiting/);
});
test('real local engine analyzes terminal mate, correct mover perspective and reusable cache',async()=>{
  const engine=new Engine(path.resolve('node_modules/stockfish/bin/stockfish-19-lite-single.js'));
  try{await engine.start();const game=parseGames('[Event "Short"]\n\n1. f3 e5 2. g4 Qh4# 0-1').games[0],cache={};
    const r=await analyze(game,{engine,openings:new Map(),cache,preset:'quick'});assert.equal(r.moves.length,4);assert.ok(r.moves[2].loss>15);assert.equal(r.moves[2].grade,'Blunder');assert.equal(r.moves[3].mate,0);assert.ok(r.moves[3].afterCp<0);assert.equal(r.moves[3].best,'Qh4#');
    const rerun=await analyze(game,{engine:{evaluate(){throw new Error('Cache miss');}},openings:new Map(),cache,preset:'quick'});assert.equal(rerun.cacheHits,5);
    await assert.rejects(()=>analyze(game,{engine,openings:new Map(),cache,isCancelled:()=>true}),/cancelled/);
  }finally{engine.stop();}
});
