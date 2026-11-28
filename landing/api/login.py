"""POST /api/login {code} → cookie de sesión firmada (12 h)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import time
from _http import Base, core


class handler(Base):
    def do_POST(self):
        code = str(self.body_json().get('code', ''))
        if not core.check_code(code):
            time.sleep(0.8)  # frena intentos a ciegas
            return self.send_json(401, {'error': 'Incorrect code'})
        try:
            tok = core.new_session()
        except PermissionError as e:
            return self.send_json(503, {'error': str(e)})
        self.send_json(200, {'ok': True}, cookie=core.session_cookie(tok))
