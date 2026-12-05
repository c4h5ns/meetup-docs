import json
import math
import os
import socket
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

PORT = int(os.environ.get("PORT", "8080"))
VERSION = os.environ.get("APP_VERSION", "v1")
HOSTNAME = socket.gethostname()


def burn_cpu(duration_sec: float) -> None:
    end = time.monotonic() + duration_sec
    x = 0.0
    while time.monotonic() < end:
        x += math.sqrt(12345.6789)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/healthz":
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(b"ok\n")
            return

        if parsed.path == "/recommendations":
            qs = parse_qs(parsed.query)
            if qs.get("heavy") == ["1"]:
                burn_cpu(0.25)

            items = (
                ["クラウドネイティブ入門", "分散システム設計", "新着: マイクロサービス実践"]
                if VERSION != "v1"
                else ["クラウドネイティブ入門", "分散システム設計"]
            )

            payload = {
                "service": "recommend-service",
                "lang": "Python",
                "version": VERSION,
                "pod": HOSTNAME,
                "items": items,
            }
            data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return

        self.send_response(404)
        self.end_headers()


if __name__ == "__main__":
    print(f"recommend-service ({VERSION}) listening on :{PORT} (pod={HOSTNAME})", flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
