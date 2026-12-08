// Load the WASM engine explicitly: its CLI entry detection varies by Node runtime.
const enginePath=process.argv[2];process.argv=process.argv.slice(0,2);
const engine=require(enginePath)();
engine.listener=line=>process.stdout.write(String(line)+'\n');
const pending=[];let ready=false;
const readline=require('node:readline').createInterface({input:process.stdin,terminal:false});
readline.on('line',line=>{if(ready)engine.processCommand(line);else pending.push(line);});
const timer=setInterval(()=>{if(engine.onDoneSearching){clearInterval(timer);ready=true;for(const line of pending)engine.processCommand(line);}},5);
readline.on('close',()=>process.exit(0));
