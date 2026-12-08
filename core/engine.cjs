const {spawn} = require('node:child_process');
class Engine {
  constructor(enginePath) { this.path = enginePath; this.proc = null; this.buffer = ''; this.lines = []; this.waiter = null; }
  async start() {
    this.proc = spawn(process.execPath,[require('node:path').join(__dirname,'engine-worker.cjs'),this.path],{env:{...process.env,ELECTRON_RUN_AS_NODE:'1'},stdio:['pipe','pipe','pipe'],windowsHide:true});
    this.proc.stdout.setEncoding('utf8');
    this.proc.stdout.on('data',chunk => {
      this.buffer += chunk;
      let index;
      while((index=this.buffer.indexOf('\n'))>=0) {
        const line=this.buffer.slice(0,index).trim(); this.buffer=this.buffer.slice(index+1);
        if(this.waiter) this.waiter.line(line);
      }
    });
    this.proc.stderr.on('data',()=>{});
    this.proc.on('error',e=>this.fail(e));
    this.proc.on('exit',()=>this.fail(new Error('Local engine stopped. Try analyzing again.')));
    const ready=this.until('uciok'); this.send('uci'); await ready;
    this.send('setoption name Threads value 1'); this.send('setoption name Hash value 64');
    this.send('setoption name MultiPV value 2');
    const idle=this.until('readyok'); this.send('isready'); await idle;
  }
  fail(e) {if(this.waiter) {this.waiter.reject(e);this.waiter=null;}}
  send(s) {if(this.proc?.stdin.writable) this.proc.stdin.write(s+'\n');}
  until(prefix,onLine=()=>{}) {
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{this.waiter=null;reject(new Error('Engine timed out. Try a lower analysis depth.'));this.stop();},45000);
      const finish=(fn,v)=>{clearTimeout(timer);this.waiter=null;fn(v);};
      this.waiter={reject:e=>finish(reject,e),line:line=>{onLine(line);if(line.startsWith(prefix)) finish(resolve,line);}};
    });
  }
  async evaluate(fen, depth=12, nodes=180000) {
    const variations=new Map();
    this.send('position fen '+fen);
    const done=this.until('bestmove',line=>{
      const match=line.match(/info depth (\d+).*?multipv (\d+).*?score (cp|mate) (-?\d+).*? pv (.+)/);
      if(match && !/upperbound|lowerbound/.test(line)) {
        const [,d,m,type,val,pv]=match;
        const n=Number(val); const cp=type==='mate' ? (n===0?-100000:Math.sign(n)*(100000-Math.abs(n)*100)) : n;
        variations.set(Number(m),{depth:Number(d),cp,mate:type==='mate'?n:null,pv:pv.split(' ')});
      }
    });
    this.send(`go depth ${depth} nodes ${nodes}`);
    const best=await done;
    const first=variations.get(1);
    if(!first) {
      const {Chess}=require('chess.js');const c=new Chess(fen);
      if(c.isGameOver()) return {cp:c.isCheckmate()?-100000:0,mate:c.isCheckmate()?0:null,pv:[],depth:0,second:null,best:null};
      throw new Error('Stockfish returned no evaluation. Try again.');
    }
    return {...first,second:variations.get(2)||null,best:best.split(' ')[1]};
  }
  stop() { this.fail(new Error('Analysis cancelled.')); if(this.proc){this.send('quit');this.proc.kill();this.proc=null;} }
}
module.exports = {Engine};
