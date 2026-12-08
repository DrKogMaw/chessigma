const {Chess}=require('chess.js');
const {winPercent,accuracy,grade,aggregate}=require('./grading.cjs');
const {key,identifyOpening}=require('./pgn.cjs');
const PRESETS={quick:{depth:12,nodes:60000},balanced:{depth:16,nodes:250000},deep:{depth:20,nodes:900000}};
const VALUES={p:1,n:3,b:3,r:5,q:9,k:0};
function pvSan(fen,pv) {
  const c=new Chess(fen),out=[];
  for(const u of pv.slice(0,8)) {try{out.push(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san);}catch{break;}}
  return out;
}
function offeredSacrifice(move,afterCp) {
  if(VALUES[move.piece]<3 || afterCp < -50 || VALUES[move.piece]-(VALUES[move.captured]||0)<2) return false;
  const c=new Chess(move.after);
  return c.moves({verbose:true}).some(m=>m.to===move.to && m.captured && VALUES[m.piece]<VALUES[move.piece]);
}
async function analyze(game,{engine,openings,cache,preset='balanced',onProgress=()=>{},isCancelled=()=>false}) {
  const config=PRESETS[preset]||PRESETS.balanced;
  const c=new Chess();c.loadPgn(game.pgn);const history=c.history({verbose:true});
  const positions=[history[0].before,...history.map(m=>m.after)], evaluations=[];
  let cacheHits=0;
  for(let i=0;i<positions.length;i++) {
    if(isCancelled()) throw new Error('Analysis cancelled.');
    const cacheKey=`sf19-lite-v1:${preset}:${positions[i]}`;
    let evaluation=cache[cacheKey];
    if(evaluation) cacheHits++; else {evaluation=await engine.evaluate(positions[i],config.depth,config.nodes);cache[cacheKey]=evaluation;}
    evaluations.push(evaluation);
    onProgress({gameId:game.id,completed:i+1,total:positions.length,cacheHits});
  }
  const moves=history.map((move,i)=>{
    const prev=evaluations[i],next=evaluations[i+1],sign=move.color==='w'?1:-1;
    const beforeWhite=prev.cp*sign,afterWhite=-next.cp*sign;
    const beforePov=prev.cp,afterPov=-next.cp;
    const loss=Math.max(0,winPercent(beforePov)-winPercent(afterPov));
    const uci=move.from+move.to+(move.promotion||'');
    const best=prev.best===uci;
    const gap=prev.second?winPercent(prev.cp)-winPercent(prev.second.cp):0;
    const label=grade({loss,isBest:best,book:openings.has(key(move.after)),sacrifice:offeredSacrifice(move,afterPov),gap,legalCount:new Chess(move.before).moves().length});
    return {ply:i+1,number:Number(move.before.split(' ')[5]),color:move.color,san:move.san,uci,from:move.from,to:move.to,before:move.before,after:move.after,grade:label,loss,accuracy:accuracy(loss),beforeCp:beforeWhite,afterCp:afterWhite,mate:next.mate===null?null:(next.mate===0?0:next.mate*-sign),best:pvSan(move.before,prev.pv)[0]||null,line:pvSan(move.before,prev.pv),depth:prev.depth};
  });
  const side=color=>{
    const ms=moves.filter(m=>m.color===color),counts={};
    for(const m of ms) counts[m.grade]=(counts[m.grade]||0)+1;
    return {accuracy:aggregate(ms),counts,averageLoss:ms.length?ms.reduce((s,m)=>s+m.loss,0)/ms.length:0};
  };
  const worst=[...moves].sort((a,b)=>b.loss-a.loss)[0];
  const best=[...moves].sort((a,b)=>(({'Brilliant':3,'Great':2,'Best':1}[b.grade]||0)-({'Brilliant':3,'Great':2,'Best':1}[a.grade]||0))||a.loss-b.loss)[0];
  return {version:1,gameId:game.id,preset,engine:'Stockfish 19 · Lite',createdAt:new Date().toISOString(),opening:identifyOpening(game.pgn,openings),moves,white:side('w'),black:side('b'),bestPly:best?.ply,worstPly:worst?.ply,cacheHits};
}
module.exports={analyze,PRESETS,pvSan};
