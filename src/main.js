const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('#primary-nav');
const mobileNav = window.matchMedia('(max-width: 1020px)');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  primaryNav.classList.toggle('open', open);
}

menuToggle.addEventListener('click', event => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  setMenu(open);
  if (open && event.detail === 0) primaryNav.querySelector('a').focus();
});
primaryNav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !primaryNav.classList.contains('open')) return;
  setMenu(false);
  menuToggle.focus();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.header')) setMenu(false);
});
mobileNav.addEventListener('change', () => setMenu(false));
document.documentElement.classList.add('navigation-ready');

document.querySelector('#year').textContent = new Date().getFullYear();
