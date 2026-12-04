"""Servidor local para ver la web mientras se edita: igual que `python3 -m http.server`,
pero le dice al navegador que no guarde copias (así siempre ves la última versión)."""
import http.server
import json
import os
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5179


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if self.path.split('?')[0] == '/api/fx':   # tipo de cambio del día, igual que en Vercel
            sys.path.insert(0, os.path.join(ROOT, 'api'))
            from _fx import usd_mxn
            d = usd_mxn()
            body = json.dumps(d or {'error': 'rate unavailable'}).encode()
            self.send_response(200 if d else 503)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path.startswith('/p/'):   # ficha con vista previa para compartir, igual que en Vercel (/p/<id>)
            sys.path.insert(0, os.path.join(ROOT, 'api'))
            import _preview as preview
            from urllib.parse import urlparse, parse_qs
            u = urlparse(self.path)
            code, hdrs, body = preview.render(f'http://{self.headers.get("Host")}', u.path[3:].strip('/'),
                                              (parse_qs(u.query).get('l') or [''])[0] == 'es')
            self.send_response(code)
            for k, v in hdrs.items():
                if k != 'Cache-Control':
                    self.send_header(k, v)
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Expires', '0')
        super().end_headers()


if __name__ == '__main__':
    http.server.ThreadingHTTPServer(('', PORT), NoCacheHandler).serve_forever()
