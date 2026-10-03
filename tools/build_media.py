"""Make web-sized copies of every project image + a manifest the site reads.

Re-run after sorting:  python tools/build_media.py
  public/projects/<id>/*  ->  public/media/<id>/<name>.webp (max 1800px) + <name>.thumb.webp (640px)
  public/media/manifest.json  ->  { id: [{ src, thumb, w, h }, ...] }
"""
import json, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')
PROJECTS = ['fanverse', 'blytz', 'vaani', 'np', 'personal']
IMG = ('.png', '.jpg', '.jpeg', '.webp')


def save(im, path, size):
    im = im.copy()
    im.thumbnail((size, size), Image.LANCZOS)
    im.save(path, 'WEBP', quality=82, method=5)
    return im.size


manifest = {}
for pid in PROJECTS:
    src_dir = os.path.join(ROOT, 'projects', pid)
    out_dir = os.path.join(ROOT, 'media', pid)
    os.makedirs(out_dir, exist_ok=True)
    items, keep = [], set()
    files = sorted(f for f in os.listdir(src_dir) if f.lower().endswith(IMG)) if os.path.isdir(src_dir) else []
    for f in files:
        stem = os.path.splitext(f)[0].replace(' ', '-')
        big, small = f'{stem}.webp', f'{stem}.thumb.webp'
        keep |= {big, small}
        bp, sp = os.path.join(out_dir, big), os.path.join(out_dir, small)
        src = os.path.join(src_dir, f)
        if not (os.path.exists(bp) and os.path.getmtime(bp) >= os.path.getmtime(src)):
            im = Image.open(src).convert('RGB')
            save(im, bp, 1800)
            save(im, sp, 640)
        w, h = Image.open(bp).size
        items.append({'src': f'/media/{pid}/{big}', 'thumb': f'/media/{pid}/{small}', 'w': w, 'h': h})
    # drop outputs whose source was moved away (e.g. re-sorted)
    for f in os.listdir(out_dir):
        if f not in keep:
            os.remove(os.path.join(out_dir, f))
    manifest[pid] = items
    print(f'{pid:9s} {len(items):3d} images')

with open(os.path.join(ROOT, 'media', 'manifest.json'), 'w') as fh:
    json.dump(manifest, fh, indent=1)
