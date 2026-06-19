#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB_DIR="$ROOT_DIR/kotatsu-desk"
OUT_DIR="$ROOT_DIR/data/webUI"

echo "==> Building KotatsuDesk web UI"
cd "$WEB_DIR"
npm install
npm run build

echo "==> Deploying built UI to $OUT_DIR"
mkdir -p "$OUT_DIR"
rm -rf "$OUT_DIR"/*
cp -r dist/* "$OUT_DIR"/

echo "==> Done. Start the server with: docker compose up -d"
echo "    Open http://localhost:4567 in your browser"
