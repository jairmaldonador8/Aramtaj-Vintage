"""Base para las funciones del admin en Vercel."""
import json
import os
import sys
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _core as core  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))


class Base(BaseHTTPRequestHandler):
    def send_json(self, code, obj, cookie=None):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Robots-Tag', 'noindex')
        if cookie:
            self.send_header('Set-Cookie', cookie)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_page(self, name):
        body = open(os.path.join(HERE, '_admin', name), 'rb').read()
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Robots-Tag', 'noindex')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def authed(self):
        try:
            return core.session_from_cookie(self.headers.get('Cookie'))
        except PermissionError:  # falta ADMIN_SECRET en Vercel: nadie entra, pero la página no se cae
            return False

    def body_json(self):
        n = int(self.headers.get('Content-Length') or 0)
        try:
            return json.loads(self.rfile.read(n).decode('utf-8') or '{}')
        except ValueError:
            return {}

    def deny(self):
        self.send_json(401, {'error': 'Access code required'})

    def log_message(self, *a):  # sin ruido en los logs
        pass
