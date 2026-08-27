#!/usr/bin/env bash
set -euo pipefail

DATA_DIR="${MONGODB_DATA_DIR:-/tmp/mongodb/data}"
LOG_DIR="${MONGODB_LOG_DIR:-/tmp/mongodb/log}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

mkdir -p "$DATA_DIR" "$LOG_DIR"

if mongosh --quiet --eval "db.runCommand({ ping: 1 })" >/dev/null 2>&1; then
  echo "MongoDB already running"
else
  mongod \
    --dbpath "$DATA_DIR" \
    --logpath "$LOG_DIR/mongod.log" \
    --fork \
    --bind_ip 127.0.0.1 \
    --port 27017

  for _ in $(seq 1 30); do
    if mongosh --quiet --eval "db.runCommand({ ping: 1 })" >/dev/null 2>&1; then
      echo "MongoDB ready"
      break
    fi
    sleep 1
  done

  if ! mongosh --quiet --eval "db.runCommand({ ping: 1 })" >/dev/null 2>&1; then
    echo "MongoDB failed to start within 30s" >&2
    exit 1
  fi
fi

USER_COUNT="$(mongosh --quiet support_tickets --eval "db.users.countDocuments()" 2>/dev/null || echo "0")"
if [ "$USER_COUNT" = "0" ]; then
  echo "Seeding development database..."
  (cd "$ROOT/backend" && npm run seed)
else
  echo "Database already seeded ($USER_COUNT users)"
fi
