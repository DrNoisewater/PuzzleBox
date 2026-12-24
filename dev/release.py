#!/usr/bin/env python3
"""What has changed since the game last went live?

  python3 dev/release.py                 list the files to send, and any to remove
  python3 dev/release.py done VERSION    remember that everything here is now live as VERSION
"""
import hashlib, json, sys
from where import *
BOOK = HERE + '/released.json'; old = json.loads(read(BOOK)) if os.path.exists(BOOK) else dict(version=None, files={}); now = {}
TEXT = ('.js', '.json', '.html', '.css', '.txt')
for top in ('index.html', 'js', 'art', 'tex'):
    for d, _, F in os.walk(ROOT + '/' + top) if os.path.isdir(ROOT + '/' + top) else [(ROOT, [], [top])]:
        for f in F:
            with open(d + '/' + f, 'rb') as h: b = h.read()
            now[os.path.relpath(d + '/' + f, ROOT).replace('\\', '/')] = hashlib.sha256(b.replace(b'\r\n', b'\n') if f.endswith(TEXT) else b).hexdigest()[:16]
if sys.argv[1:2] == ['done']: write(BOOK, json.dumps(dict(version=sys.argv[2], files=dict(sorted(now.items()))), indent=0)); print(f'{len(now)} files are live as {sys.argv[2]}'); sys.exit()
send = sorted(f for f in now if old['files'].get(f) != now[f]); gone = sorted(set(old['files']) - set(now)); mb = sum(os.path.getsize(ROOT + '/' + f) for f in send) / 1e6
print(f'Live now: {old["version"]}\nTo send ({len(send)} files, {mb:.1f} MB):', *(send or ['nothing']), sep='\n  '); gone and print('To remove:', *gone, sep='\n  ')
