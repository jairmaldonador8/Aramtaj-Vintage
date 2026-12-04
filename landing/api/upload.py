"""POST /api/upload {name, data(base64 JPEG ya reducido en el navegador)} → commit de la foto a img/uploads/."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base64
from _http import Base, core


class handler(Base):
    def do_POST(self):
        if not self.authed():
            return self.deny()
        try:
            d = self.body_json()
            raw = base64.b64decode(d.get('data', '').split(',')[-1])
            if not raw or len(raw) > 3_500_000:
                raise ValueError('Photo is empty or too large')
            path = core.upload_name(d.get('name', 'photo'))
            core.gh_commit({path: raw}, f'Admin: upload {path}')
            self.send_json(200, {'ok': True, 'path': path})
        except Exception as e:  # noqa: BLE001
            self.send_json(400, {'error': str(e)})
