"""GET /api/version → qué commit está publicado ahora (lo usa el admin para avisar "ya está en el sitio")."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _http import Base


class handler(Base):
    def do_GET(self):
        self.send_json(200, {'commit': os.environ.get('VERCEL_GIT_COMMIT_SHA', '')[:7]})
