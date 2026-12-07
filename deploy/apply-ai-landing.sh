#!/usr/bin/env bash
# Run as root on the tapapp.click host:
#   sudo bash /tmp/tapapp-test/deploy/apply-ai-landing.sh
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
WEB=/var/www/crm-admin/web
NGINX=/etc/nginx/sites-enabled/crm-tapapp.conf

echo "== 1/4 Backup and install landing =="
if [ -f "$WEB/promo.html" ] && [ ! -f "$WEB/promo-tapapp.html" ]; then
  cp -a "$WEB/promo.html" "$WEB/promo-tapapp.html"
fi
install -d -m 755 "$WEB/ai-landing/assets"
install -m 644 "$REPO/ai-landing/index.html" "$WEB/promo.html"
install -m 644 "$REPO/ai-landing/assets/style.css" "$WEB/ai-landing/assets/style.css"
install -m 644 "$REPO/ai-landing/assets/script.js" "$WEB/ai-landing/assets/script.js"
chown -R root:root "$WEB/ai-landing" "$WEB/promo.html" "$WEB/promo-tapapp.html"

echo "== 2/4 Configure nginx static/SPA routing =="
cp -a "$NGINX" "$NGINX.bak-ai-landing-$(date +%Y%m%d%H%M%S)"
install -m 644 "$REPO/deploy/crm-tapapp.conf" "$NGINX"
nginx -t
systemctl reload nginx

echo "== 3/4 Verify =="
curl -fsS -o /dev/null -w 'landing: %{http_code}\n' https://tapapp.click/
curl -sS -o /dev/null -w 'css:     %{http_code} %{content_type}\n' https://tapapp.click/ai-landing/assets/style.css
curl -sS -o /dev/null -w 'js:      %{http_code} %{content_type}\n' https://tapapp.click/ai-landing/assets/script.js

echo "== 4/4 Done =="
echo "AI consulting landing: https://tapapp.click/"
echo "Previous TapApp promo preserved as $WEB/promo-tapapp.html"
