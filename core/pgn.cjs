const { Chess } = require('chess.js');
const crypto = require('node:crypto');
const key = fen => fen.split(' ').slice(0,4).join(' ');
function parseGames(text, source = 'PGN') {
  if (typeof text !== 'string' || Buffer.byteLength(text) > 20*1024*1024) throw new Error('Choose a PGN file smaller than 20 MB.');
  // A new Event tag is the normal boundary. Fallback also supports headerless single games.
  const chunks = text.replace(/^\uFEFF/,'').split(/(?=^\[Event\s)/m).filter(s => s.trim());
  if (chunks.length > 500) throw new Error('Import at most 500 games at once.');
  const games = [], errors = [];
  for (const [i, pgn] of chunks.entries()) {
    try {
      const chess = new Chess(); chess.loadPgn(pgn);
      const h = chess.getHeaders();
      if (h.Variant && !/^(standard|chess)$/i.test(h.Variant)) throw new Error('Only standard chess is supported.');
      const history = chess.history({verbose:true});
      if (!history.length) throw new Error('This game contains no moves.');
      if (history.length > 1200) throw new Error('Game exceeds 1,200 half-moves.');
      const canonical = chess.pgn();
      games.push({id:crypto.createHash('sha256').update(canonical).digest('hex').slice(0,24),pgn:canonical,white:h.White||'White',black:h.Black||'Black',whiteElo:h.WhiteElo,blackElo:h.BlackElo,result:h.Result||'*',date:(h.UTCDate||h.Date||'Unknown date').replaceAll('.','-'),timeControl:h.TimeControl||'—',event:h.Event||'Imported game',source,moves:history.length,initialFen:history[0].before,opening:null});
    } catch(e) { errors.push(`Game ${i+1}: ${e.message}`); }
  }
  if (!games.length) throw new Error(errors[0] || 'No games found. Paste a valid PGN or choose a .pgn file.');
  return {games,errors};
}
function compileOpenings(rows) {
  const openings = new Map();
  for (const row of rows) {
    const c = new Chess();
    try { c.loadPgn(row.pgn); openings.set(key(c.fen()), {eco:row.eco,name:row.name}); } catch {}
  }
  return openings;
}
function identifyOpening(pgn, openings) {
  const c = new Chess(); c.loadPgn(pgn); let found = null;
  for (const move of c.history({verbose:true})) if (openings.has(key(move.after))) found = openings.get(key(move.after));
  return found;
}
module.exports = {parseGames,key,compileOpenings,identifyOpening};
