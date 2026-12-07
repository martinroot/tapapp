#!/usr/bin/env bash
set -euo pipefail
BASE=${BASE:-https://tapapp.click}
fail(){ printf 'FAIL %s\n' "$1" >&2; exit 1; }
pass(){ printf 'PASS %s\n' "$1"; }

body=$(curl -fsS "$BASE/")
grep -qF 'Внедрение AI-агентов, 1С и автоматизация бизнеса' <<<"$body" || fail 'new landing title on /'
grep -qF 'Что конкретно я могу внедрить в ваш бизнес' <<<"$body" || fail 'catalog section'
grep -qF 'Почему бизнес нанимает меня' <<<"$body" || fail 'why section'
grep -qF 'Как мы запустим автоматизацию' <<<"$body" || fail 'process section'
grep -qF 'Давайте обсудим вашу задачу' <<<"$body" || fail 'hire section'
grep -qF 'Быстрая заявка на внедрение' <<<"$body" || fail 'hire form'
pass 'landing content'

for spec in /sokolov-landing-v2/assets/style.css:text/css /sokolov-landing-v2/assets/script.js:javascript; do
  path=${spec%%:*}; want=${spec#*:}
  code=$(curl -sS -o /dev/null -w '%{http_code}' "$BASE$path")
  [ "$code" = 200 ] || fail "$path -> $code"
  ctype=$(curl -sS -o /dev/null -w '%{content_type}' "$BASE$path")
  case "$ctype" in *"$want"*) ;; *) fail "$path content-type: $ctype" ;; esac
done
pass 'landing assets'

script_tmp=$(mktemp --suffix=.js)
trap 'rm -f "$script_tmp"' EXIT
curl -fsS "$BASE/sokolov-landing-v2/assets/script.js" -o "$script_tmp"
node --check "$script_tmp" || fail 'script.js syntax'
pass 'script syntax'
