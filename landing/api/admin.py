"""GET /admin → panel (con sesión) o pantalla del código."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import Base


class handler(Base):
    def do_GET(self):
        self.send_page('index.html' if self.authed() else 'login.html')
