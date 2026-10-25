// Text scramble-in (like the reference): letters resolve left to right out of noise.
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/•.';

export function scramble(el, { delay = 0, speed = 28 } = {}) {
  const final = el.dataset.text ?? (el.dataset.text = el.textContent);
  const start = performance.now() + delay;
  return new Promise((done) => {
    function tick(now) {
      const settled = Math.max(0, Math.floor((now - start) / speed));
      let out = '';
      for (let i = 0; i < final.length; i++) {
        const ch = final[i];
        out += i < settled || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (settled < final.length) requestAnimationFrame(tick);
      else done();
    }
    requestAnimationFrame(tick);
  });
}

// resolves once every element has settled
export function scrambleAll(root = document) {
  const touch = matchMedia('(pointer: coarse)').matches;
  return Promise.all([...root.querySelectorAll('[data-scramble]')].map((el, i) => {
    // hover re-scramble is mouse-only: taps fire a compat mouseenter, and touch text is split for textwave.js
    if (!touch) el.addEventListener('mouseenter', () => scramble(el, { speed: 18 }));
    return scramble(el, { delay: 120 + i * 70, speed: el.textContent.length > 40 ? 6 : 28 });
  }));
}
