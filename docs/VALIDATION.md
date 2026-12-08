# Validation

Linux x86-64 validation in the build workspace, 2026-12-08.

- Six core regression tests cover winning-chance conversion and thresholds; forced-only-move grading; legal/malformed/multiple PGNs and setup FEN; opening lookup; duplicate imports and persistent settings/reports/cache; safe provider URLs and rate-limit errors; real Stockfish checkmate evaluation and cache reuse; cancellation.
- Electron integration imports a short legal PGN through the UI, analyzes it with Stockfish, navigates moves with controls and keyboard, flips the board, opens the library and sample report, and reopens the application with the persisted report.
- TypeScript checking and Vite production build pass.
- Desktop captures at 1,440 and 1,080 pixels were reviewed inline. Fixed a chart icon sizing rule, legibility of supporting report text, and report overview reset when switching games. No independent reviewer agent was used; the review and design documentation were performed inline.
- The actual download module retrieved and parsed 20 public games from Lichess and 20 from Chess.com, with zero invalid entries. The Chess.com archive listing returned 156 monthly archives. Provider requests can be rate limited or blocked; PGN import remains available.

- The packaged Linux application loaded its resources from the installer layout, analyzed a four-ply checkmate game with the bundled WASM engine, and saved its report.

Windows and macOS packaging is configured, but has not been built or tested on those platforms. Linux binaries are unsigned. Overall accuracy and Brilliant/Great labels are independent heuristics as documented in METHODOLOGY.md.
