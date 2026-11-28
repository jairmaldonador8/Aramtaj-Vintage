"""POST /api/translate {text} → español (MyMemory)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import Base, core


class handler(Base):
    def do_POST(self):
        if not self.authed():
            return self.deny()
        try:
            self.send_json(200, {'ok': True, 'es': core.translate(str(self.body_json().get('text', '')))})
        except Exception as e:  # noqa: BLE001
            self.send_json(400, {'error': str(e)})
