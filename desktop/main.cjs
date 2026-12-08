const {app,BrowserWindow,ipcMain,dialog,net}=require('electron');
const fs=require('node:fs');const path=require('node:path');
const {Store}=require('../core/store.cjs');const {Engine}=require('../core/engine.cjs');
const {parseGames,compileOpenings,identifyOpening}=require('../core/pgn.cjs');
const {analyze,PRESETS}=require('../core/analyzer.cjs');const {downloadGames}=require('../core/download.cjs');
if(process.env.CHESSIGMA_TEST_DATA) app.setPath('userData',process.env.CHESSIGMA_TEST_DATA);
let store,openings,win,active=null;
const enginePath=()=>app.isPackaged?path.join(process.resourcesPath,'engine','stockfish-19-lite-single.js'):path.join(__dirname,'../node_modules/stockfish/bin/stockfish-19-lite-single.js');
function importText(text,source='PGN') {const result=parseGames(text,source);for(const g of result.games)g.opening=identifyOpening(g.pgn,openings);const added=store.add(result.games);return {added,errors:result.errors,games:store.data.games};}
function register() {
  ipcMain.handle('library',()=>({...store.data,openingCount:openings.size}));
  ipcMain.handle('import-pgn',(_,text)=>importText(text));
  ipcMain.handle('open-pgn',async()=>{const result=await dialog.showOpenDialog(win,{filters:[{name:'Chess games',extensions:['pgn']}],properties:['openFile','multiSelections']});if(result.canceled)return null;let added=0,errors=[];for(const file of result.filePaths){if(fs.statSync(file).size>20*1024*1024) throw new Error('Choose files smaller than 20 MB.');const r=importText(fs.readFileSync(file,'utf8'));added+=r.added;errors.push(...r.errors);}return{added,errors,games:store.data.games};});
  ipcMain.handle('download',async(_,input)=>importText(await downloadGames(input,net.fetch),input.site==='lichess'?'Lichess':'Chess.com'));
  ipcMain.handle('settings',(_,settings)=>{if(!PRESETS[settings.preset])throw new Error('Invalid analysis preset.');store.data.settings={preset:settings.preset};store.save();return store.data.settings;});
  ipcMain.handle('analyze',async(_,id,preset)=>{
    if(active)throw new Error('Another game is being analyzed. Cancel it first.');
    if(!PRESETS[preset])throw new Error('Choose a valid analysis depth.');
    const game=store.data.games.find(g=>g.id===id);if(!game)throw new Error('Game not found. Import it again.');
    if(store.data.reports[id]?.preset===preset)return store.data.reports[id];
    const engine=new Engine(enginePath()),job={engine,cancelled:false};active=job;
    try {await engine.start();const report=await analyze(game,{engine,openings,cache:store.cache,preset,isCancelled:()=>job.cancelled,onProgress:progress=>{if(!win.isDestroyed())win.webContents.send('progress',progress);}});store.data.reports[id]=report;store.save();return report;}
    finally{engine.stop();store.saveCache();active=null;}
  });
  ipcMain.handle('cancel',()=>{if(active){active.cancelled=true;active.engine.stop();}});
  ipcMain.handle('remove',(_,id)=>{if(active)throw new Error('Finish or cancel analysis before deleting games.');store.data.games=store.data.games.filter(g=>g.id!==id);delete store.data.reports[id];store.save();return store.data.games;});
  ipcMain.handle('export-report',async(_,id)=>{const report=store.data.reports[id],game=store.data.games.find(g=>g.id===id);if(!report||!game)throw new Error('Analyze this game before exporting.');const result=await dialog.showSaveDialog(win,{defaultPath:`chessigma-${id}.json`,filters:[{name:'Analysis report',extensions:['json']}]});if(result.canceled)return false;fs.writeFileSync(result.filePath,JSON.stringify({game,report},null,2));return true;});
}
app.whenReady().then(()=>{
  store=new Store(app.getPath('userData'));
  openings=compileOpenings(require('../data/openings.json'));
  if(!store.data.games.length && !fs.existsSync(path.join(store.dir,'initialized'))) {const imported=importText(fs.readFileSync(path.join(__dirname,'../data/demo.pgn'),'utf8'),'Sample');const samplePath=path.join(__dirname,'../data/demo-report.json');if(fs.existsSync(samplePath)){const sample=JSON.parse(fs.readFileSync(samplePath,'utf8'));if(imported.games.some(g=>g.id===sample.gameId)){store.data.reports[sample.gameId]=sample;store.save();}}fs.writeFileSync(path.join(store.dir,'initialized'),'1');}
  register();
  win=new BrowserWindow({width:1440,height:980,minWidth:1080,minHeight:760,title:'Chessigma',backgroundColor:'#171d1a',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',(event,url)=>{if(!url.startsWith('file://'))event.preventDefault();});
  win.webContents.session.webRequest.onHeadersReceived((details,callback)=>callback({responseHeaders:{...details.responseHeaders,'Content-Security-Policy':["default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'"]}}));
  win.loadFile(path.join(__dirname,'../dist/index.html'));
});
app.on('window-all-closed',()=>{active?.engine.stop();app.quit();});
