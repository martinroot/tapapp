#!/usr/bin/env bash
# Run as root on the tapapp.click host:
#   sudo bash /tmp/tapapp-test/lead-bot/deploy/apply-lead-bot.sh
set -euo pipefail

REPO="$(cd "$(dirname "$0")/../.." && pwd)"
BOT_DIR="$REPO/lead-bot"
ENV_FILE=/etc/tapapp-lead-bot.env
INSTALL_DIR=/opt/tapapp-lead-bot
UNIT=/etc/systemd/system/tapapp-lead-bot.service
NGINX=/etc/nginx/sites-enabled/crm-tapapp.conf
STAMP=$(date +%Y%m%d%H%M%S)

[ "$(id -u)" -eq 0 ] || { echo "Run as root (sudo bash $0)" >&2; exit 1; }

echo "== 1/5 Service user and code =="
id -u tapapp-lead >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin tapapp-lead
install -d -m 755 -o tapapp-lead -g tapapp-lead "$INSTALL_DIR"
install -m 750 -o tapapp-lead -g tapapp-lead "$BOT_DIR/server.py" "$INSTALL_DIR/server.py"
install -m 644 -o tapapp-lead -g tapapp-lead "$BOT_DIR/admin-token-form.html" "$INSTALL_DIR/admin-token-form.html"
/usr/bin/python3 -m py_compile "$INSTALL_DIR/server.py"

echo "== 2/5 Server-side env file (no secrets in repo) =="
if [ ! -f "$ENV_FILE" ]; then
  password_note=$(/usr/bin/python3 "$INSTALL_DIR/server.py" init-env --env-file "$ENV_FILE" 2>&1 1>/dev/null)
else
  cp -a "$ENV_FILE" "$ENV_FILE.bak-$STAMP"
  password_note="Existing $ENV_FILE preserved."
fi
chown tapapp-lead:tapapp-lead "$ENV_FILE"
chmod 600 "$ENV_FILE"
# ReadWritePaths needs this path to exist at unit start, otherwise
# ProtectSystem=strict blocks save_env and the admin form returns 502.
touch "$ENV_FILE.tmp"
chown tapapp-lead:tapapp-lead "$ENV_FILE.tmp"
chmod 600 "$ENV_FILE.tmp"

echo "== 3/5 systemd =="
install -m 644 "$BOT_DIR/deploy/tapapp-lead-bot.service" "$UNIT"
systemctl daemon-reload
systemctl enable --now tapapp-lead-bot
systemctl is-active --quiet tapapp-lead-bot || { systemctl status tapapp-lead-bot --no-pager; exit 1; }

echo "== 4/5 nginx =="
cp -a "$NGINX" "$NGINX.bak-leadbot-$STAMP"
install -m 644 "$REPO/deploy/crm-tapapp.conf" "$NGINX"
nginx -t
systemctl reload nginx

echo "== 5/5 Verify =="
curl -fsS -o /dev/null -w 'lead health: %{http_code}\n' https://tapapp.click/api/lead/health

echo
echo "$password_note"
echo "Admin form: https://tapapp.click/admin/lead-bot"
echo "Do NOT paste the bot token into Telegram chat. Enter it in the admin form."
