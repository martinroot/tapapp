#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$REPO_ROOT/sokolov-landing-v2-preview/index.html"
WEB_ROOT="${WEB_ROOT:-/var/www/crm-admin/web}"
TARGET="$WEB_ROOT/redesign-v2"

if [[ "$WEB_ROOT" == "/var/www/crm-admin/web" && "$EUID" -ne 0 ]]; then
  printf 'ERROR: web root is root-owned. Run: sudo bash %s\n' "$0" >&2
  exit 1
fi
[[ -s "$SRC" ]] || { printf 'ERROR: missing source: %s\n' "$SRC" >&2; exit 1; }
[[ -d "$WEB_ROOT" ]] || { printf 'ERROR: missing web root: %s\n' "$WEB_ROOT" >&2; exit 1; }

if [[ -f "$TARGET/index.html" ]]; then
  backup="$TARGET/index.$(date +%Y%m%d%H%M%S).bak.html"
  cp -a "$TARGET/index.html" "$backup"
  printf 'Backup: %s\n' "$backup"
fi

if [[ "$EUID" -eq 0 ]]; then
  install -d -o root -g root -m 0755 "$TARGET"
  install -o root -g root -m 0644 "$SRC" "$TARGET/index.html"
else
  install -d -m 0755 "$TARGET"
  install -m 0644 "$SRC" "$TARGET/index.html"
fi
cmp -s "$SRC" "$TARGET/index.html" || { printf 'ERROR: installed file differs from source\n' >&2; exit 1; }
printf 'PASS installed /redesign-v2/index.html\n'

if [[ "${SKIP_LIVE_CHECK:-0}" != "1" ]]; then
  response_file="$(mktemp)"
  trap 'rm -f "$response_file"' EXIT
  status="$(curl -sS --max-time 20 -o "$response_file" -w '%{http_code}' "https://tapapp.click/redesign-v2/?v=$(date +%s)")"
  [[ "$status" == "200" ]] || { printf 'ERROR: live preview returned HTTP %s\n' "$status" >&2; exit 1; }
  grep -qF '<h1>Подключаю ИИ.' "$response_file" || { printf 'ERROR: live response is not the v2 preview\n' >&2; exit 1; }
  printf 'PASS live https://tapapp.click/redesign-v2/ (HTTP %s, v2 heading verified)\n' "$status"
fi
