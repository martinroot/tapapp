#!/usr/bin/env bash
# Run as root on the tapapp.click host:
#   sudo bash /tmp/tapapp-test/deploy/apply-demo.sh
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
WEB=/var/www/crm-admin/web
ENVFILE=/var/www/crm-admin/apps/api/.env
NGINX=/etc/nginx/sites-enabled/crm-tapapp.conf
HASH='$2a$12$gFEMmImW7IJnJLHhIbah9uCsI3ehKnXTu11AlrWZ5TSTU.HttfIPi'

echo "== 1/4 Install site files =="
install -m 644 "$REPO/promo.html" "$WEB/promo.html"
install -m 644 "$REPO/stub.html"  "$WEB/stub.html"
install -m 644 "$REPO/index.html" "$WEB/index.html"
chown root:root "$WEB/promo.html" "$WEB/stub.html" "$WEB/index.html"

echo "== 2/4 Configure nginx =="
cp -a "$NGINX" "$NGINX.bak-demo-$(date +%Y%m%d%H%M%S)"
install -m 644 "$REPO/deploy/crm-tapapp.conf" "$NGINX"
nginx -t
systemctl reload nginx

echo "== 3/4 Create demo user test/test =="
DBURL="$(python3 -c 'import sys;print(next(l.split("=",1)[1].strip().strip(chr(34)+chr(39)) for l in open(sys.argv[1]) if l.startswith("DATABASE_URL=")))' "$ENVFILE")"
CREDS="$(mktemp)"
python3 - "$DBURL" "$CREDS" <<'PY'
import sys, urllib.parse
u = urllib.parse.urlparse(sys.argv[1])
with open(sys.argv[2], 'w') as f:
    f.write('[client]\n')
    f.write('user=%s\n' % urllib.parse.unquote(u.username or ''))
    f.write('password=%s\n' % urllib.parse.unquote(u.password or ''))
    f.write('host=%s\n' % (u.hostname or '127.0.0.1'))
    f.write('port=%s\n' % (u.port or 3306))
    f.write('database=%s\n' % (u.path.lstrip('/') or 'track'))
PY
chmod 600 "$CREDS"
mysql --defaults-extra-file="$CREDS" <<SQL
UPDATE users
SET password='${HASH}', is_active=1, role='admin', access_dashboard=1, access_users=1
WHERE username='test';
INSERT INTO users (id, username, password, email, role, is_active, access_dashboard,
  access_users, access_subs, access_ts, access_ts_v2, access_geo, access_cr,
  access_app_rep, access_ab, access_ab_new, access_dataset, access_dataset_new,
  access_app_setup, access_offer_link, access_postback_setup, access_logs,
  access_other, postback)
SELECT COALESCE(MAX(id),0)+1, 'test', '${HASH}', NULL, 'admin', 1, 1,
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1
FROM users
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username='test');
SQL
rm -f "$CREDS"

echo "== 4/4 Verify =="
curl -fsS -o /dev/null -w 'landing: %{http_code}\n' https://tapapp.click/
curl -fsS -o /dev/null -w 'login:   %{http_code}\n' https://tapapp.click/login
curl -fsS -o /dev/null -w 'dashboard: %{http_code}\n' https://tapapp.click/dashboard
curl -fsS -X POST https://tapapp.click/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"test","password":"test"}' -w '\nlogin api: %{http_code}\n'
echo "Done. Demo: https://tapapp.click/login  (test / test)"
