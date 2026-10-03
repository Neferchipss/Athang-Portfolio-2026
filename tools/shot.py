"""Headless check of the live dev site: screenshots + frame timing.

  python tools/shot.py [out_dir]
Needs the dev server on :5180. Uses the real GPU (ANGLE/D3D11) so timings mean something.
"""
import sys, os, time
from playwright.sync_api import sync_playwright

OUT = sys.argv[1] if len(sys.argv) > 1 else 'shots'
os.makedirs(OUT, exist_ok=True)
FPS_JS = """async () => { const ts=[]; await new Promise(r=>{ function f(t){ ts.push(t); ts.length<61 ? requestAnimationFrame(f) : r(); } requestAnimationFrame(f); });
  const d = ts.slice(1).map((t,i)=>t-ts[i]).sort((a,b)=>a-b); return { median: d[30].toFixed(1), p95: d[57].toFixed(1) }; }"""

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1440, 'height': 860})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto('http://localhost:5180/')
    pg.wait_for_timeout(3000)
    print('gpu', pg.evaluate("(() => { const g=document.createElement('canvas').getContext('webgl2'); const e=g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL) })()"))
    for x, y in ((500, 300), (650, 360), (800, 420), (900, 380)):
        pg.mouse.move(x, y, steps=8)
    print('landing ms/frame', pg.evaluate(FPS_JS))
    pg.screenshot(path=f'{OUT}/0_landing.png')

    pg.click('.enter')
    pg.wait_for_timeout(2500)
    print('hall ms/frame', pg.evaluate(FPS_JS))
    pg.screenshot(path=f'{OUT}/1_entrance.png')
    for i, pid in enumerate(['fanverse', 'blytz', 'vaani', 'np', 'personal']):
        pg.click(f'#hud [data-go="{pid}"]')
        pg.wait_for_timeout(4500)
        pg.screenshot(path=f'{OUT}/{i + 2}_{pid}.png')
    pg.click('#hud [data-go="np"]')
    pg.wait_for_timeout(4500)
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(1200)
    pg.screenshot(path=f'{OUT}/7_gallery.png')
    print('errors', errs[:5])
    b.close()
