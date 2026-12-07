#!/usr/bin/env bash
set -euo pipefail
BASE=${BASE:-https://tapapp.click}
fail(){ printf 'FAIL %s\n' "$1" >&2; exit 1; }
pass(){ printf 'PASS %s\n' "$1"; }

body=$(curl -fsS "$BASE/")
grep -qF 'Внедрение AI-агентов и автоматизация бизнеса под ключ' <<<"$body" || fail 'new landing title on /'
grep -qF 'Рынок завален студентами с курсов' <<<"$body" || fail 'approach section'
grep -qF 'Что конкретно я могу построить' <<<"$body" || fail 'services section'
grep -qF 'Боевой продакшн' <<<"$body" || fail 'stack section'
grep -qF 'Как мы начнём работу за 3 шага' <<<"$body" || fail 'process section'
grep -qF 'Хватит кормить рутину' <<<"$body" || fail 'contact section'
pass 'landing content'

for spec in /sokolov-landing/assets/style.css:text/css /sokolov-landing/assets/script.js:javascript; do
  path=${spec%%:*}; want=${spec#*:}
  code=$(curl -sS -o /dev/null -w '%{http_code}' "$BASE$path")
  [ "$code" = 200 ] || fail "$path -> $code"
  ctype=$(curl -sS -o /dev/null -w '%{content_type}' "$BASE$path")
  case "$ctype" in *"$want"*) ;; *) fail "$path content-type: $ctype" ;; esac
done
pass 'landing assets'
