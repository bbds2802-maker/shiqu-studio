#!/bin/zsh
set -e
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")/web"
url=http://127.0.0.1:4389/
if curl -fsS --max-time 2 "${url}state" >/dev/null 2>&1; then
   open "$url"
   exit
fi
if [ ! -x .workbench/engine/inspect ] || [ ! -x .workbench/engine/whisper-cli ] || [ ! -f .workbench/engine/small.bin ]; then
   bash ../scripts/setup-speech.sh
fi
if [ ! -f node_modules/@openai/codex-sdk/package.json ]; then
   npm ci --ignore-scripts --no-audit --no-fund
fi
node studio/service.mjs
open "$url"
