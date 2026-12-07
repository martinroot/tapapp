#!/usr/bin/env bash
set -euo pipefail
BASE=${BASE:-https://tapapp.click}
fail(){ printf 'FAIL %s\n' "$1" >&2; exit 1; }
pass(){ printf 'PASS %s\n' "$1"; }

body=$(curl -fsS "$BASE/")
grep -qF 'Проводник бизнеса в мир AI и автоматизации' <<<"$body" || fail 'new landing title on /'
grep -qF '50 точек роста' <<<"$body" || fail 'catalog section'
grep -qF 'Обучу ваших сотрудников работать с нейросетями' <<<"$body" || fail 'training section'
grep -qF 'Расскажите о задаче своими словами' <<<"$body" || fail 'contact section'
pass 'landing content'

for spec in /sokolov-landing-v4/assets/style.css:text/css /sokolov-landing-v4/assets/script.js:javascript /sokolov-landing-v4/assets/photo.jpg:image/jpeg; do
  path=${spec%%:*}; want=${spec#*:}
  code=$(curl -sS -o /dev/null -w '%{http_code}' "$BASE$path")
  [ "$code" = 200 ] || fail "$path -> $code"
  ctype=$(curl -sS -o /dev/null -w '%{content_type}' "$BASE$path")
  case "$ctype" in *"$want"*) ;; *) fail "$path content-type: $ctype" ;; esac
done
pass 'landing assets'

script_tmp=$(mktemp --suffix=.js)
trap 'rm -f "$script_tmp"' EXIT
curl -fsS "$BASE/sokolov-landing-v4/assets/script.js" -o "$script_tmp"
node --check "$script_tmp" || fail 'script.js syntax'
pass 'script syntax'
