#!/bin/bash
SCREEN_DIR='/mnt/c/Users/Administrator/Desktop/period/.superpowers/brainstorm/12-1775051605'
SCRIPTS_DIR='/mnt/c/Users/Administrator/.cursor/plugins/cache/cursor-public/superpowers/8ea39819eed74fe2a0338e71789f06b30e953041/skills/brainstorming/scripts'

cd "$SCRIPTS_DIR"

# Clear old log
echo "" > "$SCREEN_DIR/.server.log"

# Start with nohup
nohup env BRAINSTORM_DIR="$SCREEN_DIR" BRAINSTORM_HOST="127.0.0.1" BRAINSTORM_URL_HOST="localhost" node server.cjs >> "$SCREEN_DIR/.server.log" 2>&1 &
echo $! > "$SCREEN_DIR/.server.pid"

sleep 3

# Get the port from log
PORT=$(grep -o '"port":[0-9]*' "$SCREEN_DIR/.server.log" | tail -1 | grep -o '[0-9]*')
echo "Server started on port: $PORT"

# Update server-info
cat "$SCREEN_DIR/.server.log" | grep "server-started" | tail -1 > "$SCREEN_DIR/.server-info"

# Test connection
curl -s "http://localhost:$PORT/" > /dev/null && echo "Server is reachable!" || echo "Server not reachable"
