"""Sync Athang's Drive portfolio into public/projects/<id>/ (the folder is link-public).

    python tools/fetch_drive.py && python tools/build_media.py

Each top-level Drive folder is one project. Its subfolders (e.g. PERSONAL/MUSIC, PERSONAL/SPORTS)
become categories: public/projects/<id>/<category>/ (deeper levels fold into the category).
Loose files at the Drive root are only counted. Drive is the source of truth:
images no longer in a project's Drive folder are removed locally. PDFs are skipped.
"""
import html, os, re, urllib.request, concurrent.futures as cf

ROOT_ID = '1XZjlXCexPjqhXWSRg2aqfRMgxNavYqCE'
PUBLIC = os.path.join(os.path.dirname(__file__), '..', 'public')
# Drive folder name (lower-case) -> project id
FOLDERS = {'blytz': 'blytz', 'np': 'np', 'vaani1': 'vaani', 'vaani': 'vaani', 'personal': 'personal',
           'fanverse': 'fanverse', 'logos': 'logos'}
# hall.js points at these names, so logos keep them
LOGO_NAMES = {'1QoC2n6EiPltlJn_5MFAYZOB1QYzGig3M': 'np-logo-whatsapp.jpg', '1un1DXUnlCqIKB1MBpK2eJahpnA0qLL9a': 'blytz.jpg',
              '1lBVj3NBZVNy34_MUxLzSjnjIjNJ4pB1R': 'vaani.png', '1xq4lfHCw0Z-hzeOgDEJIIfcU7bVu9cXj': 'fanverse.png'}
IMG = ('.png', '.jpg', '.jpeg', '.webp')
ENTRY = re.compile(r'id="entry-([^"]+)".*?href="([^"]*)".*?flip-entry-title">([^<]*)', re.S)


def ls(fid):
    """[(id, name, is_folder)] for one public Drive folder."""
    page = urllib.request.urlopen(f'https://drive.google.com/embeddedfolderview?id={fid}').read().decode('utf8')
    return [(i, html.unescape(n).strip(), '/folders/' in href) for i, href, n in ENTRY.findall(page)]


def walk(fid, cat=''):
    for i, name, is_dir in ls(fid):
        if is_dir:
            yield from walk(i, cat or name.lower())
        elif name.lower().endswith(IMG):
            yield i, name, cat


def local_name(fid, name, used):
    stem, ext = os.path.splitext(name)
    stem = re.sub(r'[^A-Za-z0-9]+', '-', stem).strip('-')[:48].strip('-') or fid[:8]
    out, n = f'{stem}{ext.lower()}', 2
    while out in used:
        out, n = f'{stem}-{n}{ext.lower()}', n + 1
    used.add(out)
    return out


jobs, wanted, loose = [], {}, 0
for fid, name, is_dir in ls(ROOT_ID):
    if not is_dir:
        loose += 1
        continue
    pid = FOLDERS.get(name.lower())
    if not pid:
        print('ignoring Drive folder', name)
        continue
    d = os.path.join(PUBLIC, 'projects', pid)
    files = list(walk(fid))
    cats = sorted({c for *_, c in files if c})
    print(f'{name:>10} -> {pid}: {len(files)} images' + (f' in {", ".join(cats)}' if cats else ''))
    for i, n, cat in files:
        sub = os.path.join(d, cat) if cat else d
        used = wanted.setdefault(sub, set())
        out = LOGO_NAMES.get(i) or local_name(i, n, used)
        used.add(out)
        jobs.append((i, os.path.join(sub, out)))
    wanted.setdefault(d, set())

if loose:
    print(loose, 'loose files at the Drive root (not in a project folder) - left alone')

for d in [k for k in wanted if os.path.dirname(os.path.normpath(k)).endswith('projects')]:
    for cur, _, fs in os.walk(d):
        for f in fs:
            if f.lower().endswith(IMG) and f not in wanted.get(cur, set()):
                os.remove(os.path.join(cur, f))
                print('removed stale', os.path.relpath(os.path.join(cur, f), PUBLIC))


def get(job):
    fid, path = job
    if os.path.exists(path):
        return 'skip'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    urllib.request.urlretrieve(f'https://drive.usercontent.google.com/download?id={fid}&export=download', path)
    return 'ok'


with cf.ThreadPoolExecutor(8) as ex:
    res = list(ex.map(get, jobs))
print(len(jobs), 'files;', res.count('ok'), 'downloaded')
