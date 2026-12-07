const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');
toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); nav.classList.toggle('open', open); });
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); }));
document.querySelector('#year').textContent = new Date().getFullYear();
const viewer = document.querySelector('#photo-viewer');
let photoOpener;
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
  photoOpener = button;
  const image = viewer.querySelector('img');
  image.src = button.dataset.photo;
  image.alt = button.querySelector('img').alt;
  document.querySelector('#photo-caption').textContent = button.dataset.caption;
  viewer.showModal();
}));
viewer.querySelector('.photo-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => photoOpener?.focus());
