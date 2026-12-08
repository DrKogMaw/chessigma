# Chessigma
<!-- impeccable:product-schema 1 -->

## Platform
web

Electron desktop application targeting Linux, with packaging configuration for Windows and macOS.

## Stack
Implementation choice: React, TypeScript, Electron, chess.js, bundled Stockfish WASM. No incumbent code exists.

## Users and purpose
Chess players reviewing their Chess.com and Lichess games without subscriptions, accounts, or analysis limits.

## Capabilities and constraints
Local analysis, local opening database, persistent reports, per-move grades and recommendations, accuracy and key moments. PGN import always works offline. User authorized optional public-game downloads. No cloud evaluation service or telemetry. Brilliant and Great are transparent heuristic classifications, not proprietary Chess.com equivalence. Analysis duration depends on hardware and selected depth.

## Evidence
Lichess CC0 chess-openings dataset; public Lichess accuracy and winning-chance formulas; Stockfish 19 npm distribution.
