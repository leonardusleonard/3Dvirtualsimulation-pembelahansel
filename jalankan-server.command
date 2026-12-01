#!/bin/sh
# VIVABIOLOGY - Server Jaringan Lokal (macOS/Linux)
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js belum terpasang. Pasang dari https://nodejs.org (versi LTS), lalu jalankan lagi."
  exit 1
fi
node -v
node server.js
