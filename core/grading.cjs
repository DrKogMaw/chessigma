// See docs/METHODOLOGY.md. Independent implementation of documented formulas.
const winPercent = cp => 100 / (1 + Math.exp(-0.00368208 * Math.max(-4000, Math.min(4000, cp))));
const accuracy = loss => loss <= 0 ? 100 : Math.max(0, Math.min(100, 103.1668100711649 * Math.exp(-0.04354415386753951 * loss) - 3.166924740191411 + 1));
function grade({loss, isBest, book, sacrifice, gap = 0, legalCount = 2}) {
  if (loss >= 15) return 'Blunder';
  if (loss >= 10) return 'Mistake';
  if (loss >= 5) return 'Inaccuracy';
  if (book) return 'Book';
  if (isBest && legalCount > 1 && sacrifice && loss <= 1) return 'Brilliant';
  if (isBest && legalCount > 1 && gap >= 10 && loss <= 1) return 'Great';
  if (isBest) return 'Best';
  if (loss <= 1) return 'Excellent';
  return 'Good';
}
function aggregate(moves) {
  if (!moves.length) return null;
  const vals = moves.map(m => Math.max(0.01, m.accuracy));
  // A mean of arithmetic and harmonic move accuracy, not Lichess's volatility-weighted game score.
  return (vals.reduce((a,b)=>a+b,0)/vals.length + vals.length/vals.reduce((a,b)=>a+1/b,0))/2;
}
module.exports = {winPercent, accuracy, grade, aggregate};
