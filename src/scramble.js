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

export function scrambleAll(root = document) {
  root.querySelectorAll('[data-scramble]').forEach((el, i) => {
    scramble(el, { delay: 120 + i * 70, speed: el.textContent.length > 40 ? 6 : 28 });
    el.addEventListener('mouseenter', () => scramble(el, { speed: 18 }));
  });
}
