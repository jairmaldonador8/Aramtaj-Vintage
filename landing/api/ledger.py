"""GET/POST /api/ledger → cuentas privadas de Aram (repo privado LEDGER_REPO). Requiere sesión del admin."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import Base, core


class handler(Base):
    def do_GET(self):
        if not self.authed():
            return self.deny()
        try:
            data, _ = core.gh_ledger_read()
            return self.send_json(200, core.clean_ledger(data))
        except LookupError as e:
            return self.send_json(503, {'error': str(e)})
        except Exception as e:  # noqa: BLE001
            return self.send_json(500, {'error': str(e)})

    def do_POST(self):
        if not self.authed():
            return self.deny()
        try:
            core.gh_ledger_write(self.body_json())
            return self.send_json(200, {'ok': True})
        except LookupError as e:
            return self.send_json(503, {'error': str(e)})
        except Exception as e:  # noqa: BLE001
            return self.send_json(500, {'error': str(e)})
