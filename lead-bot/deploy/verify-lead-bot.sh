#!/usr/bin/env bash
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
BOT_DIR="$REPO/lead-bot"
fail(){ printf 'FAIL %s\n' "$1" >&2; exit 1; }
pass(){ printf 'PASS %s\n' "$1"; }

python3 -m py_compile "$BOT_DIR/server.py" || fail 'server.py syntax'
python3 -m unittest discover -s "$BOT_DIR/tests" -q || fail 'relay tests'
pass 'relay tests (12 cases)'

grep -qF "fetch('/api/lead/quick'" "$REPO/sokolov-landing-v12/assets/script.js" || fail 'landing posts to relay'
if grep -qF 'api.telegram.org' "$REPO/sokolov-landing-v12/assets/script.js"; then fail 'Telegram API in client JS'; fi
if grep -qF 'api.telegram.org' "$REPO/sokolov-landing-v12/index.html"; then fail 'Telegram API in landing HTML'; fi
grep -qF 'id="websiteInput"' "$REPO/sokolov-landing-v12/index.html" || fail 'honeypot field'
pass 'client sends no secret'

grep -qF 'location = /api/lead/quick' "$REPO/deploy/crm-tapapp.conf" || fail 'nginx lead route'
grep -qF 'location = /admin/lead-bot' "$REPO/deploy/crm-tapapp.conf" || fail 'nginx admin route'
grep -qF 'ReadWritePaths=/etc/tapapp-lead-bot.env' "$BOT_DIR/deploy/tapapp-lead-bot.service" || fail 'systemd env path'
bash -n "$BOT_DIR/deploy/apply-lead-bot.sh" || fail 'deploy script syntax'
pass 'server routes and deploy scripts'
