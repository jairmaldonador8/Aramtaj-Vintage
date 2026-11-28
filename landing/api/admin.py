"""GET /admin → panel (con sesión) o pantalla del código."""
from _http import Base


class handler(Base):
    def do_GET(self):
        self.send_page('index.html' if self.authed() else 'login.html')
