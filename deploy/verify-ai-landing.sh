#!/usr/bin/env bash
set -euo pipefail
BASE=${BASE:-https://tapapp.click}
fail(){ printf 'FAIL %s\n' "$1" >&2; exit 1; }
pass(){ printf 'PASS %s\n' "$1"; }

body=$(curl -fsS "$BASE/")
grep -qF 'Алексей Соколов — AI и автоматизация бизнеса' <<<"$body" || fail 'new landing title on /'
grep -qF 'Меньше рутины' <<<"$body" || fail 'hero section'
grep -qF 'Ручной работы' <<<"$body" || fail 'problems section'
grep -qF 'Технологии, которые' <<<"$body" || fail 'services section'
grep -qF 'ПЕРВЫЙ ШАГ' <<<"$body" || fail 'contact section'
pass 'landing content'

for spec in /ai-landing/assets/style.css:text/css /ai-landing/assets/script.js:javascript; do
  path=${spec%%:*}; want=${spec#*:}
  code=$(curl -sS -o /dev/null -w '%{http_code}' "$BASE$path")
  [ "$code" = 200 ] || fail "$path -> $code"
  ctype=$(curl -sS -o /dev/null -w '%{content_type}' "$BASE$path")
  case "$ctype" in *"$want"*) ;; *) fail "$path content-type: $ctype" ;; esac
done
pass 'landing assets'
