#!/bin/sh
set -e

if [ "${RUN_SEED}" = "true" ] && [ -f "./dist/database/seed.js" ]; then
  echo "[ServeStack] Ensuring PostgreSQL tables & demo seed data are initialized..."
  node dist/database/seed.js || echo "[ServeStack] Seed already applied or skipped."
fi

echo "[ServeStack] Starting NestJS Production API on port ${PORT:-3000}..."
exec node dist/main.js
