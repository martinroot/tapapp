# Быстрая заявка → Telegram

Заявка с лендинга уходит не в браузерный `t.me`, а на серверный ретранслятор,
который вызывает Telegram Bot API `sendMessage`. Токен бота и chat ID хранятся
только на сервере в `/etc/tapapp-lead-bot.env` (режим `0600`), не попадают в
HTML/JS, репозиторий или логи.

## Как развернуть

1. Обновить лендинг и nginx:
   ```bash
   sudo bash /tmp/tapapp-test/deploy/apply-ai-landing.sh
   ```
2. Установить ретранслятор:
   ```bash
   sudo bash /tmp/tapapp-test/lead-bot/deploy/apply-lead-bot.sh
   ```
   Скрипт единственный раз покажет пароль админки — сохраните его.
3. Открыть `https://tapapp.click/admin/token-form.html` (или встроенную форму
   `/admin/lead-bot`), ввести логин/пароль и:
   - вставить **новый** токен бота (полученный через BotFather; не из чата);
   - открыть бота в Telegram и нажать **Start**;
   - нажать **«Определить chat ID»**, затем **«Сохранить»**.
4. Проверить `https://tapapp.click/api/lead/health` — должно быть
   `{"ok":true,"configured":true}`.
5. Отправить тестовую заявку с лендинга и подтвердить получение DM.

## Endpoint'ы

- `POST /api/lead/quick` — публичная заявка. JSON: `task`, `contact`, `website`
  (honeypot). Ограничение: 5 запросов в минуту с IP.
- `GET /api/lead/health` — проверка доступности без секретов.
- `GET/POST /admin/lead-bot` — защищённая Basic Auth форма настройки токена,
  chat ID и пароля. Токен не отображается обратно.

## Безопасность

- Публичной формы ввода токена нет намеренно: это раскрыло бы секрет.
- При ошибке Telegram клиент получает общее сообщение без токена и деталей.
- В форму добавлен скрытый honeypot; заполненные ботом заявки молча игнорируются.
- Логи сервера не содержат тела запросов, заголовков и URL с токеном.

- Пароль админки не зашит в HTML. Задать его интерактивно (без вывода в историю
  команд) можно так:
  ```bash
  sudo python3 /opt/tapapp-lead-bot/server.py set-admin-password \
    --env-file /etc/tapapp-lead-bot.env
  ```
  Пароль должен быть не короче 12 символов.

## Проверки

```bash
bash /tmp/tapapp-test/lead-bot/deploy/verify-lead-bot.sh
bash /tmp/tapapp-test/deploy/verify-ai-landing.sh
```

Реальную доставку в Telegram нельзя подтвердить без действующего токена и
подтверждённого chat ID — только после шагов 2–5.
