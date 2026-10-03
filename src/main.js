import { createLanding } from './landing.js';
import { scrambleAll, scramble } from './scramble.js';
import { createHall, PROJECTS } from './hall.js';
import { createGallery } from './gallery.js';

scrambleAll();
const landingReady = createLanding(document.getElementById('particles'));

// the hall loads behind the landing so entering is instant
const $ = (s) => document.querySelector(s);
const prompt = $('.prompt'), promptName = $('.prompt b'), bar = $('.progress i');
const navButtons = [...document.querySelectorAll('#hud [data-go]')];
let gallery;

const hallReady = (async () => {
  const manifest = await fetch('/media/manifest.json').then((r) => r.json());
  gallery = createGallery($('#gallery'), manifest, { onClose: () => hall.resume() });
  const hall = await createHall($('#hall'), {
    onStop(s) {
      prompt.classList.toggle('on', !!s);
      if (s) { promptName.dataset.text = s.title; scramble(promptName, { speed: 22 }); }
      navButtons.forEach((b) => b.classList.toggle('on', b.dataset.go === s?.id));
    },
  });
  // progress bar follows the walk
  (function tick() { bar.style.width = `${(hall.progress() * 100).toFixed(2)}%`; requestAnimationFrame(tick); })();
  return hall;
})();

function openProject(id) {
  const i = PROJECTS.findIndex((p) => p.id === id);
  hallReady.then((hall) => { hall.pause(); gallery.open(id, PROJECTS[i].title, i); });
}

let entered = false;
async function enter(goTo) {
  if (entered) { if (goTo) (await hallReady).goTo(goTo); return; }
  entered = true;
  const hall = await hallReady;
  document.getElementById('landing').classList.add('leaving');
  document.getElementById('particles').style.opacity = 0;
  document.body.classList.add('in-hall');
  $('#hud').setAttribute('aria-hidden', 'false');
  hall.start();
  if (goTo) setTimeout(() => hall.goTo(goTo), 600);
  setTimeout(() => landingReady.then((l) => l.dispose()), 900);
}

document.querySelectorAll('[data-enter]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); enter(); }));
document.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); enter(el.dataset.go); }));
addEventListener('wheel', (e) => { if (!entered && e.deltaY > 30) enter(); }, { passive: true });
addEventListener('touchmove', () => { if (!entered) enter(); }, { passive: true });

// click in the hall: a hovered screen opens directly; otherwise the screen you're standing at
$('#hall').addEventListener('click', async () => {
  const hall = await hallReady;
  if (gallery.isOpen()) return;
  const h = hall.hovered();
  if (h) openProject(h.id);
});
prompt.addEventListener('click', async () => { const c = (await hallReady).current(); if (c) openProject(c.id); });
addEventListener('keydown', async (e) => {
  if (!entered || gallery?.isOpen()) return;
  if (e.key === 'Enter') { const c = (await hallReady).current(); if (c) openProject(c.id); }
});
$('[data-home]').addEventListener('click', () => location.reload());
