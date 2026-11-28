"""POST /api/logout → borra la cookie."""
from _http import Base, core


class handler(Base):
    def do_POST(self):
        self.send_json(200, {'ok': True}, cookie=core.session_cookie('', clear=True))
