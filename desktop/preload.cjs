const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('chessigma',{
  library:()=>ipcRenderer.invoke('library'),
  importPgn:text=>ipcRenderer.invoke('import-pgn',text),
  openPgn:()=>ipcRenderer.invoke('open-pgn'),
  download:input=>ipcRenderer.invoke('download',input),
  analyze:(id,preset)=>ipcRenderer.invoke('analyze',id,preset),
  cancel:()=>ipcRenderer.invoke('cancel'),
  remove:id=>ipcRenderer.invoke('remove',id),
  exportReport:id=>ipcRenderer.invoke('export-report',id),
  settings:settings=>ipcRenderer.invoke('settings',settings),
  onProgress:callback=>{const listener=(_,data)=>callback(data);ipcRenderer.on('progress',listener);return()=>ipcRenderer.removeListener('progress',listener);}
});
