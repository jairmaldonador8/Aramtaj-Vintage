"""POST /api/subscribe {email, source, lang} → lista privada de correos (repo privado LEDGER_REPO) y, si existe,
también a LAUNCH_LIST_WEBHOOK_URL (Klaviyo, Mailchimp…). Los correos nunca van al repo público."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, time, urllib.request
from _http import Base, core


class handler(Base):
    def do_POST(self):
        body = self.body_json()
        if str(body.get('company', '')).strip():  # honeypot: los bots llenan todo
            return self.send_json(200, {'ok': True})
        email = str(body.get('email', '')).strip().lower()
        if len(email) > 254 or not core.EMAIL_RE.match(email):
            return self.send_json(400, {'error': 'invalid'})
        source, lang = str(body.get('source', 'site'))[:30], str(body.get('lang', 'en'))[:2]
        saved = False
        if core.ledger_repo():
            try:
                core.gh_add_sub(email, source, lang)
                saved = True
            except Exception:  # noqa: BLE001
                pass
        hook = os.environ.get('LAUNCH_LIST_WEBHOOK_URL')
        if hook:
            try:
                entry = {'email': email, 'source': source, 'lang': lang, 'createdAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
                req = urllib.request.Request(hook, data=json.dumps(entry).encode('utf-8'), headers={'Content-Type': 'application/json'}, method='POST')
                with urllib.request.urlopen(req, timeout=10) as r:
                    saved = saved or 200 <= r.status < 300
            except Exception:  # noqa: BLE001
                pass
        if not (core.ledger_repo() or hook):
            return self.send_json(503, {'error': 'not-configured'})
        return self.send_json(200 if saved else 502, {'ok': saved})
