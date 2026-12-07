#!/usr/bin/env bash
set -euo pipefail
BASE=${BASE:-https://tapapp.click}
fail(){ printf 'FAIL %s\n' "$1" >&2; exit 1; }
pass(){ printf 'PASS %s\n' "$1"; }

body=$(curl -fsS "$BASE/")
grep -qF 'AI-агенты, 1С, аналитика и автоматизация' <<<"$body" || fail 'new landing title on /'
grep -qF '50 готовых внедрений для роста и экономии' <<<"$body" || fail 'catalog section'
grep -qF 'Обучу ваших сотрудников работать с AI' <<<"$body" || fail 'training section'
grep -qF 'Обсудить задачу' <<<"$body" || fail 'discuss section'
pass 'landing content'

for spec in /sokolov-landing-v3/assets/style.css:text/css /sokolov-landing-v3/assets/script.js:javascript; do
  path=${spec%%:*}; want=${spec#*:}
  code=$(curl -sS -o /dev/null -w '%{http_code}' "$BASE$path")
  [ "$code" = 200 ] || fail "$path -> $code"
  ctype=$(curl -sS -o /dev/null -w '%{content_type}' "$BASE$path")
  case "$ctype" in *"$want"*) ;; *) fail "$path content-type: $ctype" ;; esac
done
pass 'landing assets'

script_tmp=$(mktemp --suffix=.js)
trap 'rm -f "$script_tmp"' EXIT
curl -fsS "$BASE/sokolov-landing-v3/assets/script.js" -o "$script_tmp"
node --check "$script_tmp" || fail 'script.js syntax'
pass 'script syntax'
