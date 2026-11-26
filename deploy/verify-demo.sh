#!/usr/bin/env bash
set -euo pipefail
BASE=${BASE:-https://tapapp.click}
fail(){ printf 'FAIL %s\n' "$1" >&2; exit 1; }
pass(){ printf 'PASS %s\n' "$1"; }

body=$(curl -fsS "$BASE/")
grep -q 'TapApp CRM — mobile app management' <<<"$body" || fail 'landing English title'
grep -q '>Demo<' <<<"$body" || fail 'Demo button in header'
grep -q 'href="/login"' <<<"$body" || fail 'Demo links to /login'
python3 -c 'import sys,re; s=sys.stdin.read(); sys.exit(1 if re.search(r"[А-Яа-яЁё]", s) else 0)' <<<"$body" || fail 'landing still Cyrillic'
pass 'landing'

login=$(curl -fsS "$BASE/login")
grep -q 'Sign in to TapApp CRM' <<<"$login" || fail 'English sign-in page'
grep -q 'Demo credentials' <<<"$login" || fail 'demo hint'
pass 'login'

dash=$(curl -fsS "$BASE/dashboard")
grep -q '/assets/index-C4ieqbKO.js' <<<"$dash" || fail 'SPA not served on /dashboard'
if grep -q 'TapApp CRM — mobile app management' <<<"$dash"; then fail 'landing served on /dashboard'; fi
pass 'dashboard'

ct=$(curl -sS -o /dev/null -w '%{content_type}' "$BASE/assets/index-C4ieqbKO.js")
case "$ct" in application/javascript*|text/javascript*) ;; *) fail "asset content-type: $ct" ;; esac
pass 'assets'

resp=$(curl -sS -X POST "$BASE/api/auth/login" -H 'Content-Type: application/json' \
  -d '{"email":"test","password":"test"}')
grep -q '"success":true' <<<"$resp" || fail "login API: $resp"
token=$(python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["accessToken"])' <<<"$resp")
me=$(curl -sS "$BASE/api/auth/me" -H "Authorization: Bearer ${token}")
grep -q '"username":"test"' <<<"$me" || fail "/api/auth/me: $me"
pass 'demo auth'
