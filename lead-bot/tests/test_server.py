"""End-to-end tests for the TapApp lead-to-Telegram relay.

Run with: python3 -m unittest discover -s lead-bot/tests -v
"""
import base64
import http.client
import json
import os
import sys
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from server import create_server, hash_password  # noqa: E402

FAKE_TOKEN = "dummy-token-for-tests"
FAKE_CHAT = "424242"


class FakeTelegram(BaseHTTPRequestHandler):
    calls = []
    mode = "ok"

    def log_message(self, *args):
        pass

    def _send(self, status, payload):
        raw = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length).decode()
        self.calls.append((self.path, body))
        if self.mode == "fail":
            return self._send(400, {"ok": False, "description": "Bad Request: invalid token"})
        return self._send(200, {"ok": True, "result": {"message_id": 1}})

    def do_GET(self):
        self.calls.append((self.path, None))
        if self.mode == "fail":
            return self._send(400, {"ok": False, "description": "Bad Request: invalid token"})
        return self._send(200, {
            "ok": True,
            "result": [
                {"update_id": 10, "message": {"chat": {"id": int(FAKE_CHAT), "type": "private"}, "text": "/start"}},
                {"update_id": 9, "message": {"chat": {"id": 999, "type": "group"}, "text": "hi"}},
            ],
        })


class RelayTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        FakeTelegram.calls = []
        cls.tg = ThreadingHTTPServer(("127.0.0.1", 0), FakeTelegram)
        cls.tg_thread = threading.Thread(target=cls.tg.serve_forever, daemon=True)
        cls.tg_thread.start()
        cls.tg_port = cls.tg.server_address[1]

    @classmethod
    def tearDownClass(cls):
        cls.tg.shutdown()
        cls.tg.server_close()
        cls.tg_thread.join(timeout=3)

    def setUp(self):
        FakeTelegram.calls = []
        FakeTelegram.mode = "ok"
        self.tmp = tempfile.TemporaryDirectory()
        self.env_path = os.path.join(self.tmp.name, "lead.env")
        self.password = "correct horse battery staple"
        self._write_env({
            "TELEGRAM_BOT_TOKEN": FAKE_TOKEN,
            "TELEGRAM_CHAT_ID": FAKE_CHAT,
            "ADMIN_PASSWORD_HASH": hash_password(self.password),
        })
        self.server = create_server(
            env_path=self.env_path,
            telegram_base=f"http://127.0.0.1:{self.tg_port}",
            rate_limit_max=100,
        )
        self.port = self.server.server_address[1]
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=3)
        self.tmp.cleanup()

    def _write_env(self, values):
        lines = [f"{k}={v}" for k, v in values.items()]
        Path(self.env_path).write_text("\n".join(lines) + "\n", encoding="utf-8")
        os.chmod(self.env_path, 0o600)

    def _read_env(self):
        result = {}
        for raw in Path(self.env_path).read_text(encoding="utf-8").splitlines():
            if "=" in raw and not raw.startswith("#"):
                key, value = raw.split("=", 1)
                result[key] = value
        return result

    def request(self, method, path, body=None, headers=None, auth=False):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        all_headers = dict(headers or {})
        if auth:
            raw = f"admin:{self.password}".encode()
            all_headers["Authorization"] = "Basic " + base64.b64encode(raw).decode()
        if isinstance(body, dict):
            body = json.dumps(body).encode()
            all_headers["Content-Type"] = "application/json"
        elif isinstance(body, str):
            body = body.encode()
        conn.request(method, path, body=body, headers=all_headers)
        response = conn.getresponse()
        data = response.read().decode()
        status = response.status
        response_headers = dict(response.getheaders())
        conn.close()
        return status, response_headers, data

    def submit(self, task="Нужна автоматизация", contact="@testuser", website=""):
        return self.request("POST", "/api/lead/quick", {
            "task": task,
            "contact": contact,
            "website": website,
        })

    # --- RED → GREEN: public lead submission ---

    def test_lead_submission_sends_telegram_message_with_both_fields(self):
        status, _, body = self.submit(
            task="Автоматизировать Яндекс.Директ",
            contact="+7 900 000-00-00",
        )
        self.assertEqual(status, 200, body)
        self.assertEqual(json.loads(body), {"ok": True})

        self.assertEqual(len(FakeTelegram.calls), 1)
        path, raw_body = FakeTelegram.calls[0]
        self.assertIn(f"/bot{FAKE_TOKEN}/sendMessage", path)
        payload = json.loads(raw_body)
        self.assertEqual(payload["chat_id"], FAKE_CHAT)
        self.assertEqual(payload["disable_web_page_preview"], True)
        self.assertIn("Автоматизировать Яндекс.Директ", payload["text"])
        self.assertIn("+7 900 000-00-00", payload["text"])
        self.assertIn("Быстрая заявка", payload["text"])

    def test_lead_submission_rejects_empty_task_without_telegram_call(self):
        status, _, body = self.submit(task="   ")
        self.assertEqual(status, 400, body)
        self.assertEqual(FakeTelegram.calls, [])

    def test_honeypot_submission_pretends_success_without_telegram_call(self):
        status, _, body = self.submit(website="bot@example.com")
        self.assertEqual(status, 200, body)
        self.assertEqual(FakeTelegram.calls, [])

    def test_missing_telegram_config_returns_generic_503(self):
        self._write_env({"ADMIN_PASSWORD_HASH": hash_password(self.password)})
        status, _, body = self.submit()
        self.assertEqual(status, 503, body)
        self.assertNotIn(FAKE_TOKEN, body)
        self.assertEqual(FakeTelegram.calls, [])

    def test_telegram_api_error_returns_generic_502_without_token(self):
        FakeTelegram.mode = "fail"
        status, _, body = self.submit()
        self.assertEqual(status, 502, body)
        self.assertNotIn(FAKE_TOKEN, body)
        self.assertNotIn("invalid token", body)

    def test_rate_limit_blocks_repeated_submissions(self):
        self.server.app_rate_limit_max = 2
        for _ in range(2):
            status, _, _ = self.submit()
            self.assertEqual(status, 200)
        status, _, body = self.submit()
        self.assertEqual(status, 429, body)
        self.assertEqual(len(FakeTelegram.calls), 2)

    def test_health_endpoint_reports_configuration_status(self):
        status, _, body = self.request("GET", "/api/lead/health")
        self.assertEqual(status, 200, body)
        self.assertEqual(json.loads(body), {"ok": True, "configured": True})

    # --- RED → GREEN: admin token form ---

    def test_admin_form_requires_authentication(self):
        status, headers, body = self.request("GET", "/admin/lead-bot")
        self.assertEqual(status, 401, body)
        self.assertIn("Basic", headers.get("WWW-Authenticate", ""))
        self.assertNotIn(FAKE_TOKEN, body)

    def test_admin_form_masks_existing_token(self):
        status, _, body = self.request("GET", "/admin/lead-bot", auth=True)
        self.assertEqual(status, 200, body)
        self.assertIn("Быстрая заявка", body)
        self.assertNotIn(FAKE_TOKEN, body)
        self.assertIn("••••", body)

    def test_admin_form_saves_token_and_chat_without_echoing_token(self):
        new_token = "new-dummy-token"
        form = urlencode({"token": new_token, "chat_id": "777", "new_password": ""})
        status, headers, body = self.request(
            "POST", "/admin/lead-bot", form,
            {"Content-Type": "application/x-www-form-urlencoded"}, auth=True,
        )
        self.assertEqual(status, 303, body)
        self.assertEqual(headers.get("Location"), "/admin/lead-bot?saved=1")
        self.assertNotIn(new_token, body)
        saved = self._read_env()
        self.assertEqual(saved["TELEGRAM_BOT_TOKEN"], new_token)
        self.assertEqual(saved["TELEGRAM_CHAT_ID"], "777")

    def test_admin_form_detects_chat_id_from_get_updates(self):
        form = urlencode({"token": FAKE_TOKEN, "chat_id": "", "action": "detect"})
        status, _, body = self.request(
            "POST", "/admin/lead-bot", form,
            {"Content-Type": "application/x-www-form-urlencoded"}, auth=True,
        )
        self.assertEqual(status, 200, body)
        self.assertIn(f'value="{FAKE_CHAT}"', body)
        self.assertEqual(self._read_env()["TELEGRAM_CHAT_ID"], FAKE_CHAT)
        self.assertTrue(any(path.endswith("/getUpdates?limit=10") for path, _ in FakeTelegram.calls))

    def test_admin_json_api_saves_without_redirect(self):
        form = urlencode({"token": "json-dummy-token", "chat_id": "888", "new_password": ""})
        status, headers, body = self.request(
            "POST", "/admin/lead-bot", form,
            {"Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json"}, auth=True,
        )
        self.assertEqual(status, 200, body)
        self.assertEqual(json.loads(body), {"ok": True})
        self.assertEqual(self._read_env()["TELEGRAM_CHAT_ID"], "888")
        self.assertNotIn("json-dummy-token", body)

    def test_admin_json_api_detects_chat_id(self):
        form = urlencode({"token": FAKE_TOKEN, "chat_id": "", "action": "detect"})
        status, _, body = self.request(
            "POST", "/admin/lead-bot", form,
            {"Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json"}, auth=True,
        )
        self.assertEqual(status, 200, body)
        self.assertEqual(json.loads(body), {"ok": True, "chat_id": FAKE_CHAT})

    def test_save_env_preserves_owner_when_run_as_root(self):
        from unittest.mock import patch
        import server
        target = Path(self.env_path)
        target.write_text("KEEP=1\n", encoding="utf-8")
        os.chmod(target, 0o600)
        stat = target.stat()
        tmp = target.with_name(target.name + ".tmp")
        with patch.object(server.os, "geteuid", return_value=0), patch.object(server.os, "chown") as chown:
            server.save_env(self.env_path, {"KEEP": "2"})
        chown.assert_any_call(tmp, stat.st_uid, stat.st_gid)
        self.assertEqual(server.load_env(self.env_path)["KEEP"], "2")

    def test_admin_form_rejects_wrong_password(self):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        raw = base64.b64encode(b"admin:wrong").decode()
        conn.request("GET", "/admin/lead-bot", headers={"Authorization": "Basic " + raw})
        response = conn.getresponse()
        self.assertEqual(response.status, 401)
        response.read()
        conn.close()


if __name__ == "__main__":
    unittest.main()
