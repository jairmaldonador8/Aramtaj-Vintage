"""GET /api/history → últimos cambios del admin. POST {id} → volver a como estaba antes de ese cambio (un commit nuevo; nada se borra)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import Base, core


class handler(Base):
    def do_GET(self):
        if not self.authed():
            return self.deny()
        try:
            self.send_json(200, {'items': core.gh_history(), 'online': True})
        except Exception as e:  # noqa: BLE001
            self.send_json(500, {'error': str(e)})

    def do_POST(self):
        if not self.authed():
            return self.deny()
        try:
            sha = core.gh_restore_before(str(self.body_json().get('id', '')))
            if not sha:
                return self.send_json(200, {'ok': True, 'note': 'Nothing to undo'})
            self.send_json(200, {'ok': True, 'commit': sha[:7], 'id': sha, 'online': True})
        except Exception as e:  # noqa: BLE001
            self.send_json(400, {'error': str(e)})
