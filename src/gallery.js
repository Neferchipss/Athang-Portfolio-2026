// Project overlay: masonry of the project's images, click one for a full-size view.
const BLURB = {
  fanverse: 'Stadium experiences and live screenings — match-day posters for the Fanverse community. Placeholder copy.',
  blytz: 'Football and culture media brand — editorial covers, transfer drops and social campaigns. Placeholder copy.',
  vaani: 'Packaging and identity — potli designs, pattern work and product mockups. Placeholder copy.',
  np: 'National Permit — gig posters and line-up art for a live music series. Placeholder copy.',
  personal: 'Personal explorations and side projects. Placeholder copy.',
};

export function createGallery(root, manifest, { onClose } = {}) {
  const title = root.querySelector('.g-title');
  const meta = root.querySelector('.g-meta');
  const blurb = root.querySelector('.g-blurb');
  const grid = root.querySelector('.g-grid');
  const zoom = root.querySelector('.g-zoom');
  const zoomImg = zoom.querySelector('img');
  let items = [], zi = -1;

  function open(id, name, index) {
    items = manifest[id] ?? [];
    title.textContent = name;
    meta.textContent = `${String(index + 1).padStart(2, '0')} / 05 — ${items.length} ${items.length === 1 ? 'work' : 'works'}`;
    blurb.textContent = BLURB[id] ?? '';
    // a project's Drive subfolders (Personal: music, sports) become side-by-side sections
    const cats = [...new Set(items.map((it) => it.category).filter(Boolean))];
    items = [...cats.flatMap((c) => items.filter((it) => it.category === c)), ...items.filter((it) => !it.category)];
    const tile = (it) => `<button class="g-item" data-i="${items.indexOf(it)}" style="aspect-ratio:${it.w}/${it.h}"><img src="${it.thumb}" loading="lazy" alt=""></button>`;
    const loose = items.filter((it) => !it.category);
    grid.classList.toggle('g-split', cats.length > 0);
    grid.innerHTML = !items.length
      ? '<p class="g-empty">Work for this section is on its way.</p>'
      : cats.length
        ? cats.map((c) => {
            const its = items.filter((it) => it.category === c);
            return `<section class="g-cat"><h3>${c.toUpperCase()} <span>${its.length}</span></h3><div class="g-cols">${its.map(tile).join('')}</div></section>`;
          }).join('') + (loose.length ? `<div class="g-cols g-loose">${loose.map(tile).join('')}</div>` : '')
        : items.map(tile).join('');
    root.scrollTop = 0;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
  }

  function close() {
    if (zi >= 0) return showZoom(-1);
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    onClose?.();
  }

  function showZoom(i) {
    zi = i;
    zoom.classList.toggle('open', i >= 0);
    if (i >= 0) zoomImg.src = items[i].src;
  }

  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.g-item');
    if (b) showZoom(+b.dataset.i);
  });
  zoom.addEventListener('click', () => showZoom(-1));
  root.querySelector('.g-close').addEventListener('click', close);
  addEventListener('keydown', (e) => {
    if (!root.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (zi >= 0 && e.key === 'ArrowRight') showZoom((zi + 1) % items.length);
    if (zi >= 0 && e.key === 'ArrowLeft') showZoom((zi - 1 + items.length) % items.length);
  });

  return { open, close, isOpen: () => root.classList.contains('open') };
}
