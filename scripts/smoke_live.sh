#!/usr/bin/env bash
# Post-deploy smoke for the web shell + API. Fails loudly (exit 1) if sign-in plumbing is broken.
# Usage: scripts/smoke_live.sh [WEB_URL] [API_URL]
set -u
WEB=${1:-https://dental.locumjom.com}
API=${2:-https://zrfgvwlnnnfthlpajldr.supabase.co/functions/v1/api}
fail=0; ok(){ echo "ok   $1"; }; bad(){ echo "FAIL $1"; fail=1; }
html=$(curl -fsS -m 20 "$WEB/") || { bad "web index unreachable"; exit 1; }
js=$(echo "$html" | grep -o 'assets/index-[^"]*\.js' | head -1)
[ -n "$js" ] && curl -fsS -m 20 -o /dev/null "$WEB/$js" && ok "bundle $js" || bad "bundle missing"
echo "$html" | grep -q 'telegram-web-app.js' && ok "Mini App SDK tag" || bad "Mini App SDK tag missing"
if echo "$html" | grep -q 'Content-Security-Policy'; then
  echo "$html" | grep -o "script-src[^;]*" | grep -q "unsafe-eval" && ok "CSP present (allows widget eval)" || bad "CSP present WITHOUT unsafe-eval: Telegram Login Widget breaks"
else ok "no CSP (default)"; fi
curl -fsS -m 20 "$API/regions" | grep -q '"level"' && ok "API /regions" || bad "API /regions"
h=$(curl -sS -m 20 -i -X OPTIONS "$API/auth" -H "origin: $WEB" -H 'access-control-request-method: POST')
echo "$h" | grep -qi "access-control-allow-origin: $WEB" && ok "CORS allows $WEB" || bad "CORS does not allow $WEB"
code=$(curl -sS -m 20 -o /dev/null -w '%{http_code}' -X POST "$API/auth" -H 'content-type: application/json' -H "origin: $WEB" -d '{"initData":"x"}')
[ "$code" = 401 ] && ok "POST /auth rejects bad data with 401" || bad "POST /auth returned $code (expected 401)"
exit $fail
