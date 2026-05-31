#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:8000}"
IDEA='{"idea":"Build a YouTube analytics SaaS"}'

check_status() {
  local method="$1"
  local url="$2"
  local data="${3:-}"
  local expected="200"
  local code

  if [[ "$method" == "GET" ]]; then
    code=$(curl -sS -o /tmp/aisb_smoke_body.txt -w "%{http_code}" "$url")
  else
    code=$(curl -sS -o /tmp/aisb_smoke_body.txt -w "%{http_code}" -X "$method" "$url" -H "Content-Type: application/json" -d "$data")
  fi

  if [[ "$code" != "$expected" ]]; then
    echo "[FAIL] $method $url -> HTTP $code"
    echo "Response:"
    cat /tmp/aisb_smoke_body.txt
    exit 1
  fi

  echo "[OK] $method $url -> HTTP $code"
}

check_status "GET" "$BASE_URL/api/health"
check_status "GET" "$BASE_URL/health"
check_status "POST" "$BASE_URL/api/generate-sprint" "$IDEA"
check_status "POST" "$BASE_URL/generate-sprint" "$IDEA"

echo "Smoke test passed."
