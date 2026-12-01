#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
. bash/source-nvm.sh
export KEYSERVER=true
exec node --loader=./loader.mjs dist/scripts/repair-olm-accounts.js
