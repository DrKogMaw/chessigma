#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
node --check desktop/main.cjs
node --check desktop/preload.cjs
for file in core/*.cjs; do node --check "$file"; done
npm test
npm run build
