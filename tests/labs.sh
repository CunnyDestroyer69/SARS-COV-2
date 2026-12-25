#!/bin/sh
# Runs the lab checks as three parallel shards. Usage: sh tests/labs.sh [shots-dir]
cd "$(dirname "$0")/.."; d=$(mktemp -d); pids=
for i in 1 2 3; do node tests/labs.cjs --shard $i/3 ${1:+--shots "$1"} > "$d/$i" 2>&1 & pids="$pids $!"; done
code=0; for p in $pids; do wait $p || code=1; done; cat "$d/1" "$d/2" "$d/3"; rm -r "$d"; exit $code
