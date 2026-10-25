import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import fs from 'node:fs';

// Dev-only API for the temporary sorter page (sort.html).
// Moves files from public/raw/unsorted into public/projects/<folder>.
const ROOT = resolve(import.meta.dirname, 'public');
const DIRS = {
  unsorted: resolve(ROOT, 'raw/unsorted'),
  skip: resolve(ROOT, 'raw/skipped'),
  fanverse: resolve(ROOT, 'projects/fanverse'),
  blytz: resolve(ROOT, 'projects/blytz'),
  personal: resolve(ROOT, 'projects/personal'),
};
const IMG = /\.(png|jpe?g|webp|gif)$/i;
const list = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => IMG.test(f)).sort() : []);

function readJson(req) {
  return new Promise((ok, fail) => {
    let s = '';
    req.on('data', (c) => (s += c));
    req.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { fail(e); } });
  });
}

function sorterApi() {
  return {
    name: 'sorter-api',
    configureServer(server) {
      for (const d of Object.values(DIRS)) fs.mkdirSync(d, { recursive: true });
      server.middlewares.use('/api/state', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(Object.fromEntries(Object.entries(DIRS).map(([k, d]) => [k, list(d)]))));
      });
      // body: { file, from, to } — used for both sorting and undo
      server.middlewares.use('/api/move', async (req, res) => {
        try {
          const { file, from, to } = await readJson(req);
          const name = file.replace(/[\\/]/g, '');
          if (!DIRS[from] || !DIRS[to] || !IMG.test(name)) throw new Error('bad request');
          fs.renameSync(resolve(DIRS[from], name), resolve(DIRS[to], name));
          res.end('{"ok":true}');
        } catch (e) {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: String(e.message) }));
        }
      });
    },
  };
}

export default defineConfig({
  base: './', // relative URLs: works at / locally and under /Athang-Portfolio-2026/ on Pages
  plugins: [sorterApi()],
  server: { port: 5180 },
  build: {
    rollupOptions: {
      input: { main: resolve(import.meta.dirname, 'index.html') },
    },
  },
});
