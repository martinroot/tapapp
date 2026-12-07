#!/usr/bin/env bash
# Run as root on the tapapp.click host:
#   sudo bash /tmp/tapapp-test/deploy/apply-ai-landing.sh
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
WEB=/var/www/crm-admin/web
NGINX=/etc/nginx/sites-enabled/crm-tapapp.conf
STAMP=$(date +%Y%m%d%H%M%S)

echo "== 1/4 Backup and install landing =="
cp -a "$WEB/promo.html" "$WEB/promo.prev-$STAMP.html"
install -d -m 755 "$WEB/sokolov-landing-v11/assets"
install -m 644 "$REPO/sokolov-landing-v11/index.html" "$WEB/promo.html"
install -m 644 "$REPO/sokolov-landing-v11/assets/style.css" "$WEB/sokolov-landing-v11/assets/style.css"
install -m 644 "$REPO/sokolov-landing-v11/assets/script.js" "$WEB/sokolov-landing-v11/assets/script.js"
install -m 644 "$REPO/sokolov-landing-v11/assets/photo.jpg" "$WEB/sokolov-landing-v11/assets/photo.jpg"
install -m 644 "$REPO/sokolov-landing-v11/assets/telegram-logo.svg" "$WEB/sokolov-landing-v11/assets/telegram-logo.svg"
install -m 644 "$REPO/sokolov-landing-v11/assets/max-logo.svg" "$WEB/sokolov-landing-v11/assets/max-logo.svg"
chown -R root:root "$WEB/sokolov-landing-v11" "$WEB/promo.html"

echo "== 2/4 Configure nginx static/SPA routing =="
cp -a "$NGINX" "$NGINX.bak-sokolov-$STAMP"
install -m 644 "$REPO/deploy/crm-tapapp.conf" "$NGINX"
nginx -t
systemctl reload nginx

echo "== 3/4 Verify =="
curl -fsS -o /dev/null -w 'landing: %{http_code}\n' https://tapapp.click/
curl -sS -o /dev/null -w 'css:     %{http_code} %{content_type}\n' https://tapapp.click/sokolov-landing-v11/assets/style.css
curl -sS -o /dev/null -w 'js:      %{http_code} %{content_type}\n' https://tapapp.click/sokolov-landing-v11/assets/script.js
curl -sS -o /dev/null -w 'photo:   %{http_code} %{content_type}\n' https://tapapp.click/sokolov-landing-v11/assets/photo.jpg
curl -sS -o /dev/null -w 'telegram logo: %{http_code} %{content_type}\n' https://tapapp.click/sokolov-landing-v11/assets/telegram-logo.svg
curl -sS -o /dev/null -w 'MAX logo:      %{http_code} %{content_type}\n' https://tapapp.click/sokolov-landing-v11/assets/max-logo.svg

echo "== 4/4 Done =="
echo "Sokolov AI landing v11: https://tapapp.click/"
echo "Previous landing preserved as $WEB/promo.prev-$STAMP.html"
