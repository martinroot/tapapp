#!/usr/bin/env bash
# Run as root on the tapapp.click host:
#   sudo bash /home/tapapp/tapapp-work/lead-bot/deploy/fix-env-write.sh
set -euo pipefail

REPO="$(cd "$(dirname "$0")/../.." && pwd)"
UNIT=/etc/systemd/system/tapapp-lead-bot.service
STAMP=$(date +%Y%m%d%H%M%S)

[ "$(id -u)" -eq 0 ] || { echo "Run as root (sudo bash $0)" >&2; exit 1; }

echo "== Back up unit =="
cp -a "$UNIT" "$UNIT.bak-$STAMP"

echo "== Install unit with .env.tmp write permission =="
install -m 644 "$REPO/lead-bot/deploy/tapapp-lead-bot.service" "$UNIT"
grep -qF '/etc/tapapp-lead-bot.env.tmp' "$UNIT"

echo "== Ensure the temp file exists before systemd starts the unit =="
ENV_FILE=/etc/tapapp-lead-bot.env
touch "$ENV_FILE.tmp"
chown tapapp-lead:tapapp-lead "$ENV_FILE.tmp"
chmod 600 "$ENV_FILE.tmp"

echo "== Restart relay =="
systemctl daemon-reload
systemctl restart tapapp-lead-bot
systemctl is-active --quiet tapapp-lead-bot || { systemctl status tapapp-lead-bot --no-pager; exit 1; }

echo "== Verify =="
curl -fsS https://tapapp.click/api/lead/health; echo
systemctl show tapapp-lead-bot -p ReadWritePaths
echo "OK: admin form save should no longer return 502."
