# Corresponding source for bundled engine

`stockfish.js-v19.0.1.tar.gz` is the unmodified source archive of nmrugg/stockfish.js tag `v19.0.1`, commit `0d5dd7944f88c817c07a26bc4fb1905d5f9c46d6`:

https://codeload.github.com/nmrugg/stockfish.js/tar.gz/refs/tags/v19.0.1

`nn-61e7af4bb97d.nnue` is the exact small neural network embedded in the Lite engine. SHA-256:

`61e7af4bb97d51eeeb25d322916f86513b5cd3a827ce189c98c6e31946f99e5b`

Original network URL: https://tests.stockfishchess.org/api/nn/nn-61e7af4bb97d.nnue

To rebuild, extract the archive, copy the network into its `src/` folder, install Node.js, Make, and Emscripten 6.0.9 (as specified by upstream), then:

```sh
tar -xzf stockfish.js-v19.0.1.tar.gz
cp nn-61e7af4bb97d.nnue stockfish.js-19.0.1/src/
cd stockfish.js-19.0.1
npm install
node build.js --lite --single-threaded --version=19
```

Consult the archive's README.md and `node build.js --help` for toolchain details. The engine is distributed unmodified from npm `stockfish@19.0.1`; the app's UCI adapter and worker are separate in `core/`. No cloud engine or source download is needed at runtime.
