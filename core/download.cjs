const USER=/^[A-Za-z0-9_-]{1,40}$/;
async function request(url,fetchImpl=fetch,accept='application/json'){
  const res=await fetchImpl(url,{signal:AbortSignal.timeout(30000),headers:{Accept:accept,'User-Agent':'Chessigma-Desktop/0.1 (public game import)'}});
  if(!res.ok) throw new Error(res.status===429?'The chess site is rate limiting downloads. Wait a minute and retry.':res.status===404?'Player or game archive not found. Check the username.':`Download failed (${res.status}). Import a PGN file or try again later.`);
  const text=await res.text();if(Buffer.byteLength(text)>20*1024*1024) throw new Error('Download exceeds 20 MB. Import a smaller PGN export.');return text;
}
async function downloadGames({site,username},fetchImpl=fetch){
  if(!USER.test(username||'')) throw new Error('Enter a valid username using letters, numbers, underscores, or hyphens.');
  if(site==='lichess') return request(`https://lichess.org/api/games/user/${encodeURIComponent(username)}?max=20&perfType=bullet,blitz,rapid,classical,correspondence&clocks=false&evals=false&opening=false`,fetchImpl,'application/x-chess-pgn');
  if(site!=='chesscom') throw new Error('Choose Chess.com or Lichess.');
  const base=`https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}/games`;
  const {archives}=JSON.parse(await request(base+'/archives',fetchImpl));
  if(!Array.isArray(archives)||!archives.length) throw new Error('No public game archives found for this player.');
  // Never follow untrusted archive URLs; derive the last month under the fixed host.
  const month=archives.at(-1).match(/\/(\d{4}\/\d{2})$/)?.[1];
  if(!month) throw new Error('The public archive format was not recognized. Import a PGN instead.');
  const archive=JSON.parse(await request(`${base}/${month}`,fetchImpl));
  const games=(archive.games||[]).filter(g=>g.rules==='chess'&&typeof g.pgn==='string').slice(-20);
  if(!games.length) throw new Error('No standard chess games found in the latest archive.');
  return games.reverse().map(g=>g.pgn).join('\n\n');
}
module.exports={downloadGames};
