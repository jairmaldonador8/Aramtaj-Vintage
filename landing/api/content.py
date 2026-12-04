"""GET /api/content → contenido editable (desde la rama de GitHub). POST → aplica y guarda en un commit."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import Base, core


class handler(Base):
    def do_GET(self):
        if not self.authed():
            return self.deny()
        try:
            data = core.read_content(core.gh_read('index.html'), core.gh_read('catalog.js'))
            data['mode'] = 'online'
            self.send_json(200, data)
        except Exception as e:  # noqa: BLE001
            self.send_json(500, {'error': str(e)})

    def do_POST(self):
        if not self.authed():
            return self.deny()
        try:
            data = self.body_json()
            src, js = core.gh_read('index.html'), core.gh_read('catalog.js')
            new_src, new_js = core.apply_content(src, js, data)
            files = {}
            if new_src != src:
                files['index.html'] = new_src
            if new_js != js:
                files['catalog.js'] = new_js
            if not files:
                return self.send_json(200, {'ok': True, 'note': 'No changes'})
            sha = core.gh_commit(files, 'Admin: ' + core.note_line(data.get('_note')) + '\n\n' + core.ADMIN_TAG)
            self.send_json(200, {'ok': True, 'commit': sha[:7], 'id': sha, 'online': True})
        except Exception as e:  # noqa: BLE001
            self.send_json(400, {'error': str(e)})
