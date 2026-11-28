"""POST /api/login {code} → cookie de sesión firmada (12 h)."""
import time
from _http import Base, core


class handler(Base):
    def do_POST(self):
        code = str(self.body_json().get('code', ''))
        if not core.check_code(code):
            time.sleep(0.8)  # frena intentos a ciegas
            return self.send_json(401, {'error': 'Incorrect code'})
        self.send_json(200, {'ok': True}, cookie=core.session_cookie(core.new_session()))
