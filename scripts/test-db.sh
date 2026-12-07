#!/usr/bin/env bash
# Runs every migration, the seed and the security tests against a throwaway Postgres in Docker.
set -euo pipefail
cd "$(dirname "$0")/.."
NAME=oja-test-pg
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" -e POSTGRES_PASSWORD=postgres postgres:15 >/dev/null
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT

echo "Waiting for Postgres..."
for i in $(seq 1 60); do
  n=$(docker logs "$NAME" 2>&1 | grep -c "database system is ready to accept connections" || true)
  [ "$n" -ge 2 ] && break
  sleep 1
done

run() { docker exec -i "$NAME" psql -v ON_ERROR_STOP=1 -U postgres -d postgres -q < "$1"; }
echo "Stubs";  run supabase/tests/00_stubs.sql
for f in $(ls supabase/migrations/*.sql | sort); do echo "Applying $(basename "$f")"; run "$f"; done
echo "Seed";   run supabase/seed.sql
echo "Security tests"; run supabase/tests/rls_smoke.sql
echo "All database checks passed"