"""POST /api/subscribe {email, source, lang} → "The Aram Taj Circle" (lista de correos).
Reenvía a LAUNCH_LIST_WEBHOOK_URL (Klaviyo, Mailchimp, Zapier, Google Apps Script…). Sin webhook: 503,
y la tarjeta ofrece mandar el correo por WhatsApp. Los correos nunca se guardan en el repo (es público)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, re, time, urllib.request
from _http import Base

EMAIL = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]{2,}$')


class handler(Base):
    def do_POST(self):
        body = self.body_json()
        if str(body.get('company', '')).strip():  # honeypot: los bots llenan todo
            return self.send_json(200, {'ok': True})
        email = str(body.get('email', '')).strip().lower()
        if len(email) > 254 or not EMAIL.match(email):
            return self.send_json(400, {'error': 'invalid'})
        hook = os.environ.get('LAUNCH_LIST_WEBHOOK_URL')
        if not hook:
            return self.send_json(503, {'error': 'not-configured'})
        entry = {'email': email, 'source': str(body.get('source', 'site'))[:40], 'lang': str(body.get('lang', 'en'))[:2],
                 'createdAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
        try:
            req = urllib.request.Request(hook, data=json.dumps(entry).encode('utf-8'), headers={'Content-Type': 'application/json'}, method='POST')
            with urllib.request.urlopen(req, timeout=10) as r:
                ok = 200 <= r.status < 300
        except Exception:  # noqa: BLE001
            ok = False
        return self.send_json(200 if ok else 502, {'ok': ok} if ok else {'error': 'failed'})
