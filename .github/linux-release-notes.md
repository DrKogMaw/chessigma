Chessigma is a Linux x86-64 desktop chess analyzer with local Stockfish 19 Lite, a bundled neural network, and 3,865 opening lines.

- Analyze imported PGNs offline without signup, subscriptions, or daily analysis limits.
- Optionally download up to 20 public games from Chess.com or Lichess by username. Analysis stays local.
- Review accuracy, per-move grades, openings, key moments, engine recommendations, and evaluation graphs.
- Save reports locally and export full JSON reports.

Downloads include the AppImage, portable Linux archive, matching source archive, and SHA-256 checksums. Make the AppImage executable and launch it, or extract the portable archive and run `chessigma`. If FUSE is unavailable, extract the AppImage using `--appimage-extract` and run `squashfs-root/AppRun`.

Linux builds are unsigned. Windows and macOS packaging configuration is included but has not been built or tested. Brilliant/Great are independent heuristics, not Chess.com's private classifications; overall accuracy may differ from other services. See the repository's methodology and license notices for details.

The release workflow runs the core regression suite, Electron import/review/persistence tests, and a packaged local-engine smoke test before publishing. The application code is GPL-3.0-or-later; third-party resources retain their documented licenses.
