// Touch hint: page text ripples as a wave ring passes through it (taps, idle pulses from the name).
// Letters are split into spans once; a ring's travel speed matches the particle shockwave in landing.js.
const SPEED = 760, WIDTH = 46, AMP = 7, LIFE = 2; // px/s, px, px, s

function split(el) {
  const text = el.textContent;
  el.textContent = '';
  el.setAttribute('aria-label', text);
  const letters = [];
  for (const word of text.split(/(\s+)/)) {
    if (/^\s+$/.test(word) || !word) { el.append(word); continue; }
    const w = document.createElement('span');
    w.className = 'tw-word';
    w.setAttribute('aria-hidden', 'true');
    for (const ch of word) {
      const s = document.createElement('span');
      s.className = 'tw-ch';
      s.textContent = ch;
      w.append(s);
      letters.push(s);
    }
    el.append(w);
  }
  return letters;
}

export function createTextWave(els) {
  const letters = els.flatMap(split).map((el) => ({ el, x: 0, y: 0, on: false }));
  function measure() {
    for (const l of letters) {
      l.el.style.transform = '';
      const r = l.el.getBoundingClientRect();
      l.x = r.left + r.width / 2; l.y = r.top + r.height / 2;
    }
  }
  measure();
  addEventListener('resize', measure);

  const waves = [];
  let raf = 0;
  function frame() {
    const now = performance.now() / 1000;
    while (waves.length && now - waves[0].t > LIFE) waves.shift();
    for (const l of letters) {
      let dy = 0;
      for (const w of waves) {
        const age = now - w.t, d = Math.hypot(l.x - w.x, l.y - w.y) - age * SPEED;
        if (Math.abs(d) > WIDTH * 3) continue;
        // one crest-and-trough as the ring crosses, fading with age
        dy += Math.sin(d / WIDTH * Math.PI) * Math.exp(-(d * d) / (2 * WIDTH * WIDTH)) * AMP * w.s * Math.exp(-age * 1.4);
      }
      if (dy || l.on) { l.el.style.transform = dy ? `translateY(${dy.toFixed(2)}px)` : ''; l.on = !!dy; }
    }
    raf = waves.length ? requestAnimationFrame(frame) : 0;
  }

  return {
    emit(x, y, s = 1) {
      waves.push({ x, y, s, t: performance.now() / 1000 });
      if (!raf) raf = requestAnimationFrame(frame);
    },
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', measure);
      for (const l of letters) l.el.style.transform = '';
    },
  };
}
