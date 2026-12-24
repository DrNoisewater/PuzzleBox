#!/usr/bin/env python3
"""Play the game on this computer:   python3 dev/serve.py          then open the address it prints
On your phone too, on the same Wi-Fi: python3 dev/serve.py --lan

The other tools use this file as well, to open the game in a browser without a screen."""
import functools, glob, http.server, io, os, shutil, socket, sys, tarfile, threading, urllib.request
from where import *
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
def serve(host='127.0.0.1', port=0): return http.server.ThreadingHTTPServer((host, port), functools.partial(Quiet, directory=ROOT))
URL = ''
def three():                                             # the 3D library, fetched once from npm; the live page loads the same version from a CDN
    f = CACHE + '/three.module.min.js'
    if not os.path.exists(f):
        with urllib.request.urlopen('https://registry.npmjs.org/three/-/three-0.170.0.tgz') as r, tarfile.open(fileobj=io.BytesIO(r.read())) as t: d = t.extractfile('package/build/three.module.min.js').read()
        with open(f, 'wb') as h: h.write(d)
    return f
def chrome():
    for c in ('google-chrome', 'chromium', 'chromium-browser'):
        if shutil.which(c): return shutil.which(c)
    f = glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome')); return f[-1] if f else None        # None: the browser that `playwright install chromium` fetched
def open_page(p, path='/index.html', w=390, h=780, dpr=2, touch=True):
    global URL
    if not URL: v = serve(); threading.Thread(target=v.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{v.server_port}'
    b = p.chromium.launch(executable_path=chrome(), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=touch, is_mobile=touch); g = c.new_page(); g.errors = []
    if os.environ.get('SNUG_SLOW'): c.new_cdp_session(g).send('Emulation.setCPUThrottlingRate', dict(rate=float(os.environ['SNUG_SLOW'])))      # SNUG_SLOW=4 plays the tests like a slow phone
    g.route('**/three.module.min.js', lambda r: r.fulfill(path=three(), content_type='text/javascript')); g.route('**/fonts.g*/**', lambda r: r.abort()); g.on('pageerror', lambda e: g.errors.append(str(e))); g.on('console', lambda m: g.errors.append(m.text[:300]) if m.type == 'error' and 'ERR_' not in m.text else None); g.goto(URL + path); return b, g
if __name__ == '__main__':
    lan = '--lan' in sys.argv; v = serve('0.0.0.0' if lan else '127.0.0.1', 8000); print('Open http://localhost:8000')
    if lan: u = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); u.connect(('10.255.255.255', 1)); print(f'On your phone: http://{u.getsockname()[0]}:8000')
    print('Press Ctrl+C to stop.'); 
    try: v.serve_forever()
    except KeyboardInterrupt: pass
