#!/usr/bin/env bash
set -euo pipefail
BASE=${BASE:-https://tapapp.click}
fail(){ printf 'FAIL %s\n' "$1" >&2; exit 1; }
pass(){ printf 'PASS %s\n' "$1"; }

body=$(curl -fsS "$BASE/")
grep -qF 'Проводник бизнеса в мир AI и автоматизации' <<<"$body" || fail 'new landing title on /'
grep -qF 'Автоматизации, которые экономят время и помогают продавать' <<<"$body" || fail 'new catalog heading'
grep -qF 'Практические сценарии внедрения' <<<"$body" || fail 'catalog intro'
grep -qF 'Решения' <<<"$body" || fail 'navigation'
grep -qF 'Обучу ваших сотрудников работать с нейросетями' <<<"$body" || fail 'training section'
grep -qF 'Расскажите о задаче своими словами' <<<"$body" || fail 'contact section'
if grep -qE '50 точек роста|Трафик и Ads|Внедрить →|Обсудить сценарий' <<<"$body"; then fail 'obsolete catalog copy'; fi
grep -qF 'https://mc.yandex.ru/metrika/tag.js?id=114933517' <<<"$body" || fail 'Yandex.Metrika loader'
grep -qF "ym(114933517,'init'" <<<"$body" || fail 'Yandex.Metrika init'
grep -qF 'mc.yandex.ru/watch/114933517' <<<"$body" || fail 'Yandex.Metrika noscript'
grep -qF 'referrer:document.referrer' <<<"$body" && fail 'unsupported referrer init option'
grep -qF 'url:location.href' <<<"$body" && fail 'unsupported url init option'
grep -qF 'Написать в Telegram' <<<"$body" || fail 'Telegram contact button'
grep -qF 'href="https://t.me/martinroot"' <<<"$body" || fail 'Telegram direct profile link'
[ "$(grep -oF 'href="https://t.me/martinroot"' <<<"$body" | wc -l)" -eq 2 ] || fail 'Telegram links count'
grep -qF 'Написать в MAX' <<<"$body" || fail 'MAX contact button'
grep -qF 'hero-messenger' <<<"$body" || fail 'top MAX contact button'
grep -qF '<span>Написать в Telegram</span>' <<<"$body" || fail 'top Telegram contact button'
[ "$(grep -oF 'hero-messenger-logo' <<<"$body" | wc -l)" -eq 2 ] || fail 'top messenger logos'
grep -qF '+7 (985) 858-49-24' <<<"$body" || fail 'MAX contact number'
grep -qF 'Отправить</button>' <<<"$body" || fail 'simple form submit button'
grep -qF 'Заявка придёт мне в Telegram' <<<"$body" || fail 'form submit wording'
if grep -qF 'Откроется Telegram с готовым сообщением' <<<"$body"; then fail 'obsolete Telegram deep-link hint'; fi
grep -qF 'telegram-logo.svg' <<<"$body" || fail 'Telegram logo reference'
grep -qF 'max-logo.svg' <<<"$body" || fail 'MAX logo reference'
grep -qF 'class="hero-proof"' <<<"$body" || fail '150+ trust line'
grep -qF 'реализованных ИИ-сценариев, инструментов, скриптов и сервисов.' <<<"$body" || fail '150+ trust copy'
pass 'landing content'

for spec in /sokolov-landing-v12/assets/style.css:text/css /sokolov-landing-v12/assets/script.js:javascript /sokolov-landing-v12/assets/photo.jpg:image/jpeg /sokolov-landing-v12/assets/telegram-logo.svg:image/svg+xml /sokolov-landing-v12/assets/max-logo.svg:image/svg+xml; do
  path=${spec%%:*}; want=${spec#*:}
  code=$(curl -sS -o /dev/null -w '%{http_code}' "$BASE$path")
  [ "$code" = 200 ] || fail "$path -> $code"
  ctype=$(curl -sS -o /dev/null -w '%{content_type}' "$BASE$path")
  case "$ctype" in *"$want"*) ;; *) fail "$path content-type: $ctype" ;; esac
done
pass 'landing assets'

script_tmp=$(mktemp --suffix=.js)
trap 'rm -f "$script_tmp"' EXIT
curl -fsS "$BASE/sokolov-landing-v12/assets/script.js" -o "$script_tmp"
python3 - "$script_tmp" <<'PY'
import json, re, sys
text = open(sys.argv[1], encoding='utf-8').read()
match = re.search(r'const CASES = (\[.*?\]);\s*\n\s*const grid', text, re.S)
if not match:
    raise SystemExit('FAIL catalog data block')
cases = json.loads(match.group(1))
if len(cases) != 100:
    raise SystemExit(f'FAIL expected 100 practical scenarios, got {len(cases)}')
if len({item['cat'] for item in cases}) != 10:
    raise SystemExit('FAIL expected 10 scenario categories')
if any('badge' in item for item in cases):
    raise SystemExit('FAIL obsolete badge-based catalog schema')
if 'Внедрить →' in text or 'Обсудить сценарий' in text:
    raise SystemExit('FAIL obsolete implementation CTA')
if 'api.telegram.org' in text or 'bot-token' in text.lower():
    raise SystemExit('FAIL Telegram secret/API reference in client JS')
if "fetch('/api/lead/quick'" not in text:
    raise SystemExit('FAIL quick form does not POST to relay')
if 'window.open(`https://t.me/' in text:
    raise SystemExit('FAIL obsolete Telegram deep-link submit')
for goal in ('discuss_task', 'select_solution', 'phone_click', 'lead_sent'):
    if f"reachGoal('{goal}'" not in text:
        raise SystemExit(f'FAIL Metrika goal {goal} not wired')
if "window.ym(METRIKA_ID, 'reachGoal'" not in text:
    raise SystemExit('FAIL Metrika reachGoal call')
print('PASS 100 scenarios across 10 categories and Metrika goals')
PY
node --check "$script_tmp" || fail 'script.js syntax'
pass 'script syntax'
