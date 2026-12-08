# Local analysis methodology and research

Sources inspected on 2026-12-07. Chessigma evaluates with the local Stockfish 19 Lite single-threaded WASM engine (`stockfish@19.0.1`), never an online evaluation API. Engine identity and preset are saved with each report. The app's own reports, grades, and overall game accuracy are not equivalent to Chess.com Game Review.

## Open resources researched

- [Stockfish.js 19.0.1](https://github.com/nmrugg/stockfish.js/tree/v19.0.1): GPL-3.0 chess engine, JavaScript/WASM wrapper and build scripts. Exact source commit `0d5dd7944f88c817c07a26bc4fb1905d5f9c46d6`.
- [Lichess accuracy explanation](https://lichess.org/page/accuracy).
- [Lichess AccuracyPercent.scala](https://github.com/lichess-org/lila/blob/master/modules/analyse/src/main/AccuracyPercent.scala): move accuracy formula and the distinct volatility-weighted aggregate used by Lichess (AGPL-3.0).
- [Scalachess eval.scala](https://github.com/lichess-org/scalachess/blob/master/core/src/main/scala/eval.scala): logistic conversion between centipawns and winning chances (GPL-3.0).
- [Lichess Advice.scala](https://github.com/lichess-org/lila/blob/master/modules/tree/src/main/Advice.scala): thresholds 0.1 / 0.2 / 0.3 on a -1 to +1 winning-chance scale correspond to 5 / 10 / 15 percentage points on a 0 to 100 scale. Lichess also has special mate advice rules, which Chessigma does not reproduce.
- [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings): CC0 opening dataset, 3,865 records from `a.tsv` through `e.tsv`; imported and bundled as `data/openings.json`.
- [Chess.com public data API](https://www.chess.com/news/view/published-data-api) and [Lichess game export API](https://lichess.org/api#tag/Games/operation/apiGamesUser): optional public-game retrieval only; no engine analysis is requested.

## Engine evaluations

Evaluate every position before and after each played move. Search uses MultiPV 2, one thread and 64 MB hash. Presets stop at either depth or node limit. The score returned by UCI is from the side-to-move perspective; it is converted to the mover's perspective for loss calculations and White's perspective for the graph. Each position gets one search, reused across adjacent moves. This efficient approach can yield small evaluation discrepancies due to search instability; negative losses are clamped to zero.

Mate scores are mapped to signed, very large centipawn values (100,000 minus distance × 100); terminal checkmate is negative for the side to move and terminal draws are zero. Winning-chance inputs are clamped to ±4,000 centipawns. Mate distance is also retained separately for display. This loses some nuance of mate speed and mate-to-winning-position transitions.

`winningPercent(cp) = 100 / (1 + exp(-0.00368208 × cp))`

`loss = max(0, winningPercent(beforeForMover) - winningPercent(afterForMover))`

These are model-derived estimates and not a prediction of a human player's outcome. Playing strength, time pressure, and positional difficulty are not modeled.

## Move grades, in precedence order

| Grade | Rule |
| --- | --- |
| Blunder | Loss ≥ 15 percentage points |
| Mistake | Loss ≥ 10 and < 15 |
| Inaccuracy | Loss ≥ 5 and < 10 |
| Book | Resulting position exists in local opening database |
| Brilliant | Engine's top move, loss ≤ 1, at least two legal moves, offers a non-pawn piece to a legal capture by a lower-value opponent piece, moved-piece value minus immediately captured value ≥ 2 pawns, evaluation after the move ≥ -0.50 pawns for the mover |
| Great | Engine's top move, loss ≤ 1, at least two legal moves, gap ≥ 10 winning-chance points over second engine candidate |
| Best | Engine's top move |
| Excellent | Loss ≤ 1 |
| Good | Remaining moves with loss < 5 |

Material values: pawn 1, knight/bishop 3, rook 5, queen 9. Sacrifice detection is intentionally heuristic: it does not prove a forced sacrifice, account for every recapture, or distinguish all tactical motifs. Great relies on a second candidate and can vary with depth. Forced only moves cannot be Brilliant or Great. These labels should invite investigation, not imply objective human creativity or proprietary grading parity.

Best/worst highlights rank strong labels then smallest loss for the strongest move, and largest loss for the biggest opportunity. They are global across both players. Equal-loss ties retain game order. A near-perfect game can still have a 'biggest opportunity' with negligible loss.

## Accuracy

Move accuracy uses the publicly documented exponential fit, including the current Lichess one-point uncertainty bonus:

`moveAccuracy = clamp(103.1668100711649 × exp(-0.04354415386753951 × loss) - 3.166924740191411 + 1, 0, 100)`

Zero or improving loss gives 100. Overall accuracy per player averages the arithmetic mean and harmonic mean of their move accuracies. The harmonic mean uses a 0.01 floor to avoid division by zero. This is a simpler independent aggregate, not Lichess's exact volatility-weighted score. Empty sides have no score.

## Local datasets and caching

Opening lines are replayed into normalized position keys (piece placement, turn, castling, legal en-passant square). The deepest recognized position in a played game supplies its opening name and ECO code; this recognizes transpositions. Unrecognized positions remain unclassified. Opening books are not used to skip engine evaluations.

Position cache keys include engine version, preset, and full FEN. Reports are stored per game with their preset. Cache capacity is 12,000 entries and evicts older inserted entries. The included sample report was generated locally using the Balanced preset. No move-rating dataset is claimed to exhaustively cover chess; engine evaluation supplies grades for unseen positions.
