import { createLanding } from './landing.js';
import { scrambleAll } from './scramble.js';

scrambleAll();
const landing = await createLanding(document.getElementById('particles'));

// Enter the hall on scroll / click. The hall itself lands in phase 3.
let entered = false;
function enter() {
  if (entered) return;
  entered = true;
  document.getElementById('landing').classList.add('leaving');
  document.getElementById('particles').style.opacity = 0;
  setTimeout(() => landing.dispose(), 900);
}
document.querySelectorAll('[data-enter]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); enter(); }));
addEventListener('wheel', (e) => { if (e.deltaY > 30) enter(); }, { passive: true });
