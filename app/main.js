// Bootstrap: hash router. Every section is a link; the router renders the
// matching view into #view and marks the nav item active.

import { VIEWS } from './views.js';

const viewEl = document.getElementById('view');
const navLinks = [...document.querySelectorAll('.side a[data-route]')];

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1) || '/';
  const render = VIEWS[path] || VIEWS['/'];
  const { html, mount } = render();
  viewEl.innerHTML = html;
  navLinks.forEach((a) => a.classList.toggle('active', a.dataset.route === (VIEWS[path] ? path : '/')));
  document.title = 'Meridia National Statistics Office — ' + document.querySelector('#view h1')?.textContent;
  mount();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
