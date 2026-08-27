#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

if [ ! -f "$ROOT/backend/.env" ]; then
  cat >"$ROOT/backend/.env" <<'EOF'
PORT=5001
MONGODB_URI=mongodb://localhost:27017/support_tickets
NODE_ENV=development
CLIENT_URL=http://localhost:5173
EOF
fi

if [ ! -f "$ROOT/frontend/.env" ]; then
  cat >"$ROOT/frontend/.env" <<'EOF'
VITE_API_URL=http://localhost:5001
EOF
fi

(cd "$ROOT/backend" && npm ci)
(cd "$ROOT/frontend" && npm ci)
