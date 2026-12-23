import { surface, cube, sea } from './ascii.js';
import { PROJECTS, cardHTML } from './projects.js';

import { initTheme } from './theme.js';

const $ = s => document.querySelector(s);
initTheme();
surface($('#surface'));
document.querySelectorAll('.cube').forEach((c, i) => cube(c, i));
sea($('#sea'));

$('#cards').innerHTML = PROJECTS.map(p => `<article class="card">${cardHTML(p)}</article>`).join('');
if (matchMedia('(hover:none)').matches) $('#chainHint').textContent = 'Swipe along the chain. Tap one to open it.';

// The 3D parts load only when they are about to be seen. If they fail, the plain cards stay.
function when(el, run) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); run(); } }, { rootMargin: '900px' });
  io.observe(el);
}
when($('#projects'), () => import('./charms.js').then(m => m.start()).catch(e => {
  console.warn('Charms unavailable', e);
  $('#projects').classList.remove('hung'); $('#chain').hidden = true; $('#chainHint').hidden = true;
}));
when($('#room'), () => import('./room.js').then(m => m.start()).catch(e => {
  console.warn('Room unavailable', e);
  $('#rover').hidden = false; $('#rover').textContent = 'The 3D room could not load in this browser.';
}));
