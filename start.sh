#!/bin/bash
SCREEN_DIR="/mnt/c/Users/Administrator/Desktop/period/.superpowers/brainstorm/12-1775051605"
SCRIPTS_DIR="/mnt/c/Users/Administrator/.cursor/plugins/cache/cursor-public/superpowers/8ea39819eed74fe2a0338e71789f06b30e953041/skills/brainstorming/scripts"
mkdir -p "$SCREEN_DIR"
cd "$SCRIPTS_DIR"
nohup env BRAINSTORM_DIR="$SCREEN_DIR" BRAINSTORM_HOST=127.0.0.1 BRAINSTORM_URL_HOST=localhost node server.cjs > "$SCREEN_DIR/.server.log" 2>&1 &
echo $! > "$SCREEN_DIR/.server.pid"
sleep 3
cat "$SCREEN_DIR/.server.log"