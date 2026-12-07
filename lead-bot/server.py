#!/usr/bin/env python3
"""TapApp «Быстрая заявка» → Telegram DM relay.

No bot token is stored in this file or in the browser. The token and target
chat ID live in a root/dedicated-user-only env file (default:
/etc/tapapp-lead-bot.env) and are sent only from this server to Telegram.

Endpoints:
  GET  /api/lead/health        — liveness/config probe (no secrets)
  POST /api/lead/quick         — public lead submission
  GET  /admin/lead-bot         — Basic-auth protected config form
  POST /admin/lead-bot         — save token/chat/password or detect chat ID
"""
from __future__ import annotations

import argparse
import base64
import getpass
import hashlib
import hmac
import html
import json
import os
import re
import secrets
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlencode, urlparse
from urllib.request import Request, urlopen

DEFAULT_ENV_PATH = "/etc/tapapp-lead-bot.env"
DEFAULT_TELEGRAM_BASE = "https://api.telegram.org"
MAX_BODY_BYTES = 16 * 1024
PBKDF2_ITERATIONS = 120_000


# --------------------------------------------------------------------------- #
# Env file helpers (token never leaves this file / this process)
# --------------------------------------------------------------------------- #

def load_env(path: str) -> dict[str, str]:
    values: dict[str, str] = {}
    try:
        raw = Path(path).read_text(encoding="utf-8")
    except OSError:
        return values
    for line in raw.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip()
    return values


def save_env(path: str, updates: dict[str, str]) -> None:
    current = load_env(path)
    current.update({k: str(v) for k, v in updates.items()})
    target = Path(path)
    target.parent.mkdir(parents=True, exist_ok=True)
    content = "\n".join(f"{k}={v}" for k, v in sorted(current.items())) + "\n"
    # Write in place: ProtectSystem=strict allows writing an explicitly
    # allowed file, but os.replace() needs write access to the /etc directory
    # itself and would make the admin form return 502. Truncating the existing
    # inode also preserves its owner when a root-run CLI updates it.
    target.write_text(content, encoding="utf-8")
    os.chmod(target, 0o600)


# --------------------------------------------------------------------------- #
# Admin password helpers
# --------------------------------------------------------------------------- #

def hash_password(password: str, iterations: int = PBKDF2_ITERATIONS) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, iterations)
    return "pbkdf2_sha256${}${}${}".format(
        iterations,
        base64.b64encode(salt).decode(),
        base64.b64encode(digest).decode(),
    )


def verify_password(password: str, stored: str) -> bool:
    try:
        algorithm, iterations_raw, salt_raw, digest_raw = stored.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        digest = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode(),
            base64.b64decode(salt_raw),
            int(iterations_raw),
        )
        return hmac.compare_digest(digest, base64.b64decode(digest_raw))
    except Exception:
        return False


def generate_password() -> str:
    return secrets.token_urlsafe(18)


# --------------------------------------------------------------------------- #
# Telegram helpers
# --------------------------------------------------------------------------- #

def telegram_request(
    base: str,
    token: str,
    method: str,
    *,
    params: dict[str, Any] | None = None,
    payload: dict[str, Any] | None = None,
    timeout: int = 10,
) -> tuple[bool, Any, str]:
    """Return (ok, result, generic_error). Never returns the token in errors."""
    url = f"{base.rstrip('/')}/bot{token}/{method}"
    if params:
        url += "?" + urlencode(params)
    data = json.dumps(payload, ensure_ascii=False).encode() if payload is not None else None
    request = Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST" if data is not None else "GET",
    )
    try:
        with urlopen(request, timeout=timeout) as response:
            body = json.loads(response.read().decode("utf-8", "replace"))
    except HTTPError as exc:
        try:
            with exc:
                body = json.loads(exc.read().decode("utf-8", "replace"))
        except Exception:
            body = {}
    except (URLError, TimeoutError, ValueError, OSError):
        return False, None, "network error"
    if isinstance(body, dict) and body.get("ok"):
        return True, body.get("result"), ""
    return False, None, "telegram error"


def build_lead_text(task: str, contact: str) -> str:
    return (
        "Быстрая заявка с сайта tapapp.click\n\n"
        "Какая задача или решение из каталога заинтересовали?\n"
        f"{task}\n\n"
        "Ваш Telegram или телефон для связи:\n"
        f"{contact}"
    )


def detect_chat_id(base: str, token: str) -> str | None:
    ok, result, _ = telegram_request(
        base, token, "getUpdates", params={"limit": 10}
    )
    if not ok or not isinstance(result, list):
        return None
    private: list[tuple[int, int]] = []
    for update in result:
        try:
            chat = update["message"]["chat"]
            if chat.get("type") == "private" and chat.get("id"):
                private.append((int(update.get("update_id", 0)), int(chat["id"])))
        except (KeyError, TypeError, ValueError):
            continue
    if not private:
        return None
    return str(max(private)[1])


# --------------------------------------------------------------------------- #
# HTTP server
# --------------------------------------------------------------------------- #

class LeadServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

    app_env_path: str = DEFAULT_ENV_PATH
    app_telegram_base: str = DEFAULT_TELEGRAM_BASE
    app_rate_limit_max: int = 5
    app_rate_window: int = 60
    app_rate_buckets: dict[str, list[float]] = {}


class LeadHandler(BaseHTTPRequestHandler):
    server_version = "TapAppLeadBot/1.0"

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002 - stdlib signature
        # Never log bodies, headers or URLs that could contain a token.
        sys.stderr.write("%s - %s\n" % (self.address_string(), format % args))

    # ---- response helpers ------------------------------------------------- #

    def _send(self, status: int, body: bytes, content_type: str, extra: dict[str, str] | None = None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        for key, value in (extra or {}).items():
            self.send_header(key, value)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _json(self, status: int, payload: dict[str, Any], extra: dict[str, str] | None = None):
        body = json.dumps(payload, ensure_ascii=False).encode()
        self._send(status, body, "application/json; charset=utf-8", extra)

    def _html(self, status: int, markup: str, extra: dict[str, str] | None = None):
        self._send(status, markup.encode("utf-8"), "text/html; charset=utf-8", extra)

    def _redirect(self, location: str):
        self._send(303, b"", "text/plain; charset=utf-8", {"Location": location})

    def _body_bytes(self) -> bytes:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return b""
        if length <= 0 or length > MAX_BODY_BYTES:
            return b""
        return self.rfile.read(length)

    def _config(self) -> dict[str, str]:
        return load_env(self.server.app_env_path)

    # ---- rate limiting ---------------------------------------------------- #

    def _rate_allowed(self) -> bool:
        now = time.time()
        window = self.server.app_rate_window
        max_hits = self.server.app_rate_limit_max
        ip = self.client_address[0] if self.client_address else "unknown"
        buckets: dict[str, list[float]] = self.server.app_rate_buckets
        hits = [t for t in buckets.get(ip, []) if now - t < window]
        if len(hits) >= max_hits:
            buckets[ip] = hits
            return False
        hits.append(now)
        buckets[ip] = hits
        if len(buckets) > 1000:
            for key in list(buckets)[:200]:
                if not buckets[key] or now - buckets[key][-1] > window:
                    del buckets[key]
        return True

    # ---- admin auth ------------------------------------------------------- #

    def _admin_authenticated(self, config: dict[str, str]) -> bool:
        header = self.headers.get("Authorization", "")
        if not header.startswith("Basic "):
            return False
        try:
            decoded = base64.b64decode(header[6:], validate=True).decode("utf-8")
            _user, password = decoded.split(":", 1)
        except Exception:
            return False
        stored = config.get("ADMIN_PASSWORD_HASH", "")
        return bool(stored) and verify_password(password, stored)

    def _require_admin(self, config: dict[str, str]) -> bool:
        if self._admin_authenticated(config):
            return True
        self._send(
            401,
            b"Authentication required",
            "text/plain; charset=utf-8",
            {"WWW-Authenticate": 'Basic realm="TapApp Lead Bot"'},
        )
        return False

    # ---- admin HTML ------------------------------------------------------- #

    def _render_admin(self, config: dict[str, str], message: str = "", error: str = "", chat_id: str | None = None):
        token = config.get("TELEGRAM_BOT_TOKEN", "")
        masked = "•••• токен сохранён" if token else "токен не задан"
        current_chat = chat_id if chat_id is not None else config.get("TELEGRAM_CHAT_ID", "")
        notice = ""
        if message:
            notice += f'<p class="ok">{html.escape(message)}</p>'
        if error:
            notice += f'<p class="err">{html.escape(error)}</p>'
        markup = f"""<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Быстрая заявка — Telegram</title>
<style>
body{{font:16px/1.5 system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 20px;color:#14213d}}
h1{{font-size:24px}} label{{display:block;margin:18px 0 6px;font-weight:600}}
input{{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #ccd;border-radius:8px;font:inherit}}
button{{margin-top:20px;padding:11px 18px;border:0;border-radius:8px;background:#1d4ed8;color:#fff;font:inherit;cursor:pointer}}
button.secondary{{background:#475569;margin-left:8px}}
.ok{{color:#0a7f3f}}.err{{color:#b91c1c}} .hint{{color:#64748b;font-size:14px}}
code{{background:#f1f5f9;padding:2px 6px;border-radius:4px}}
</style></head><body>
<h1>Быстрая заявка — настройки Telegram</h1>
{notice}
<p class="hint">Токен хранится только на сервере, в файле с доступом только у сервиса. Он не отображается обратно в браузере и не попадает в код сайта.</p>
<form method="post" action="/admin/lead-bot">
<label for="token">Bot token (@leads_trk_bot)</label>
<input id="token" name="token" type="password" autocomplete="off" placeholder="{html.escape(masked)}">
<span class="hint">Оставьте пустым, чтобы сохранить текущий: {html.escape(masked)}</span>
<label for="chat_id">Chat ID получателя</label>
<input id="chat_id" name="chat_id" type="text" value="{html.escape(current_chat)}" placeholder="Например, 123456789">
<span class="hint">Откройте бота и нажмите Start, затем «Определить chat ID».</span>
<label for="new_password">Новый пароль админки (необязательно)</label>
<input id="new_password" name="new_password" type="password" autocomplete="new-password">
<button type="submit">Сохранить</button>
<button class="secondary" type="submit" name="action" value="detect">Определить chat ID</button>
</form>
<p class="hint">Проверка: <code>GET /api/lead/health</code> — без секретов.</p>
</body></html>"""
        self._html(200, markup)

    # ---- routing ---------------------------------------------------------- #

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        config = self._config()

        if path == "/api/lead/health":
            return self._json(200, {
                "ok": True,
                "configured": bool(config.get("TELEGRAM_BOT_TOKEN") and config.get("TELEGRAM_CHAT_ID")),
            })

        if path == "/admin/lead-bot":
            if not self._admin_authenticated(config):
                # A top-level 401 with WWW-Authenticate makes browsers show
                # their native login dialog over the page. Send people to the
                # standalone form instead; POST still returns a proper 401.
                self._send(302, b"", "text/plain; charset=utf-8",
                           {"Location": "/admin/token-form.html"})
                return
            query = parse_qs(urlparse(self.path).query)
            message = "Настройки сохранены." if query.get("saved") else ""
            return self._render_admin(config, message=message)

        return self._json(404, {"error": "not found"})

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        config = self._config()

        if path == "/api/lead/quick":
            return self._handle_lead(config)

        if path == "/admin/lead-bot":
            if not self._require_admin(config):
                return
            return self._handle_admin(config)

        return self._json(404, {"error": "not found"})

    # ---- public lead ------------------------------------------------------ #

    def _handle_lead(self, config: dict[str, str]) -> None:
        if not self._rate_allowed():
            return self._json(429, {"error": "Слишком много попыток. Попробуйте позже."})

        raw = self._body_bytes()
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            return self._json(400, {"error": "Некорректный запрос."})
        if not isinstance(data, dict):
            return self._json(400, {"error": "Некорректный запрос."})

        # Honeypot: real browsers never fill this field.
        if str(data.get("website") or "").strip():
            return self._json(200, {"ok": True})

        task = str(data.get("task") or "").strip()
        contact = str(data.get("contact") or "").strip()
        if not task or len(task) > 2000 or not contact or len(contact) > 500:
            return self._json(400, {"error": "Заполните задачу и контакт."})

        token = config.get("TELEGRAM_BOT_TOKEN", "")
        chat_id = config.get("TELEGRAM_CHAT_ID", "")
        if not token or not chat_id:
            return self._json(503, {"error": "Отправка временно недоступна. Напишите мне в Telegram напрямую."})

        ok, _result, _error = telegram_request(
            self.server.app_telegram_base,
            token,
            "sendMessage",
            payload={
                "chat_id": chat_id,
                "text": build_lead_text(task, contact),
                "disable_web_page_preview": True,
            },
        )
        if not ok:
            return self._json(502, {"error": "Не удалось отправить заявку. Напишите мне в Telegram напрямую."})
        return self._json(200, {"ok": True})

    # ---- admin form ------------------------------------------------------- #

    def _handle_admin(self, config: dict[str, str]) -> None:
        form = parse_qs(self._body_bytes().decode("utf-8", "replace"), keep_blank_values=True)
        wants_json = "application/json" in self.headers.get("Accept", "")
        action = (form.get("action") or ["save"])[0]
        new_token = (form.get("token") or [""])[0].strip()
        new_chat = (form.get("chat_id") or [""])[0].strip()
        new_password = (form.get("new_password") or [""])[0].strip()

        def error_page(message: str, status: int = 400):
            if wants_json:
                return self._json(status, {"error": message})
            return self._render_admin(config, error=message)

        if action == "detect":
            token = new_token or config.get("TELEGRAM_BOT_TOKEN", "")
            if not token:
                return error_page("Сначала сохраните токен бота.")
            chat_id = detect_chat_id(self.server.app_telegram_base, token)
            if not chat_id:
                return error_page(
                    "Не удалось определить chat ID. Проверьте токен и нажмите Start в боте.",
                    status=422,
                )
            save_env(self.server.app_env_path, {"TELEGRAM_CHAT_ID": chat_id})
            if wants_json:
                return self._json(200, {"ok": True, "chat_id": chat_id})
            config = self._config()
            return self._render_admin(
                config,
                message=f"Chat ID определён: {chat_id}. Сохранение подтвердите кнопкой «Сохранить».",
                chat_id=chat_id,
            )

        updates: dict[str, str] = {}
        if new_token:
            updates["TELEGRAM_BOT_TOKEN"] = new_token
        if new_chat:
            updates["TELEGRAM_CHAT_ID"] = new_chat
        if new_password:
            if len(new_password) < 12:
                return error_page("Пароль должен быть не короче 12 символов.")
            updates["ADMIN_PASSWORD_HASH"] = hash_password(new_password)
        if updates:
            save_env(self.server.app_env_path, updates)
        if wants_json:
            return self._json(200, {"ok": True})
        return self._redirect("/admin/lead-bot?saved=1")


def create_server(
    env_path: str = DEFAULT_ENV_PATH,
    telegram_base: str = DEFAULT_TELEGRAM_BASE,
    host: str = "127.0.0.1",
    port: int = 0,
    rate_limit_max: int = 5,
    rate_window_seconds: int = 60,
) -> LeadServer:
    server = LeadServer((host, port), LeadHandler)
    server.app_env_path = env_path
    server.app_telegram_base = telegram_base.rstrip("/")
    server.app_rate_limit_max = rate_limit_max
    server.app_rate_window = rate_window_seconds
    server.app_rate_buckets = {}
    return server


def main() -> None:
    parser = argparse.ArgumentParser(description="TapApp lead → Telegram relay")
    parser.add_argument("command", nargs="?", default="serve", choices=["serve", "hash-password", "init-env", "set-admin-password"])
    parser.add_argument("--env-file", default=os.environ.get("LEAD_BOT_ENV_FILE", DEFAULT_ENV_PATH))
    parser.add_argument("--host", default=os.environ.get("LEAD_BOT_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("LEAD_BOT_PORT", "3010")))
    parser.add_argument("--telegram-base", default=os.environ.get("TELEGRAM_API_BASE", DEFAULT_TELEGRAM_BASE))
    parser.add_argument("--rate-limit", type=int, default=int(os.environ.get("LEAD_BOT_RATE_LIMIT", "5")))
    parser.add_argument("--password", help="password for hash-password / init-env")
    args = parser.parse_args()

    if args.command == "hash-password":
        password = args.password or generate_password()
        print(hash_password(password))
        if not args.password:
            print("PASSWORD=" + password, file=sys.stderr)
        return

    if args.command == "init-env":
        password = args.password or generate_password()
        save_env(args.env_file, {
            "TELEGRAM_BOT_TOKEN": "",
            "TELEGRAM_CHAT_ID": "",
            "ADMIN_PASSWORD_HASH": hash_password(password),
        })
        print(f"Created {args.env_file} (mode 0600)")
        if not args.password:
            print("ADMIN_PASSWORD=" + password, file=sys.stderr)
        return

    if args.command == "set-admin-password":
        password = args.password or getpass.getpass("New admin password (min 12 chars): ")
        if len(password) < 12:
            print("Password must be at least 12 characters.", file=sys.stderr)
            raise SystemExit(2)
        save_env(args.env_file, {"ADMIN_PASSWORD_HASH": hash_password(password)})
        print(f"Admin password hash updated in {args.env_file}")
        return

    server = create_server(
        env_path=args.env_file,
        telegram_base=args.telegram_base,
        host=args.host,
        port=args.port,
        rate_limit_max=args.rate_limit,
    )
    sys.stderr.write(f"Lead bot relay on {args.host}:{args.port}, env={args.env_file}\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
