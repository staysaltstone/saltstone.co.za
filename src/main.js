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
import photos from './photos.json';
const featured = ['pool-courtyard-wide','bedroom-01-bed-and-windows','bedroom-02-bed-and-balcony','bedroom-03-bed-and-wardrobes','bedroom-04-two-beds-and-balcony','bedroom-05-wide','bathroom-01-double-vanity-and-shower','upstairs-lounge-wide','main-kitchen-toward-dining','games-room-table-tennis','covered-ocean-terrace-framed-view-01','aerial-villa-exterior'];
photos.sort((a,b) => { const rank = p => { const n=featured.findIndex(f=>p.src.endsWith('/'+f+'.webp')); return n<0?999:n; };return rank(a)-rank(b); });
const gallery = document.querySelector('#villa-gallery');
if (gallery) {
  const groups = [['all','All spaces'],['bedrooms','Bedrooms'],['bathrooms','Bathrooms'],['living-spaces','Living spaces'],['kitchen-dining','Kitchen & dining'],['games-room','Games room'],['pool-courtyard','Pool & courtyard'],['outdoors-views','Terraces & gardens'],['arrival-exterior','Arrival & exterior']];
  const filters = document.querySelector('.gallery-filters');
  let active = 'all', room = '', visible = 12;
  const roomFilters = document.createElement('div'); roomFilters.className='room-filters'; filters.after(roomFilters);
  function render() {
    filters.replaceChildren(...groups.map(([key,label]) => { const b=document.createElement('button'); b.type='button'; b.textContent=label; b.setAttribute('aria-pressed',String(active===key)); b.onclick=()=>{active=key;room='';visible=12;render();};return b; }));
    roomFilters.replaceChildren();
    if (['bedrooms','bathrooms'].includes(active)) {
      const rooms=[...new Set(photos.filter(p=>p.category.startsWith(active+'/')).map(p=>p.category.split('/')[1]))].sort();
      for (const id of ['',...rooms]) { const b=document.createElement('button');b.type='button';b.textContent=id?`${active==='bedrooms'?'Bedroom':'Bathroom'} ${Number(id)}`:'All rooms';b.setAttribute('aria-pressed',String(room===id));b.onclick=()=>{room=id;visible=12;render();};roomFilters.append(b); }
    }
    const selected=photos.filter(p=>active==='all'||(p.category.split('/')[0]===active&&(!room||p.category.endsWith('/'+room))));
    gallery.replaceChildren(...selected.slice(0,visible).map(p=>{const figure=document.createElement('figure');const button=document.createElement('button');button.type='button';button.className='gallery-photo';button.dataset.photo=p.src;button.dataset.caption=p.caption;button.setAttribute('aria-label','Enlarge photo: '+p.caption);const img=new Image();img.src=p.thumb;img.alt=p.alt;img.loading='lazy';img.addEventListener('error',()=>{if(img.getAttribute('src')===p.thumb)img.src=p.src;else{img.hidden=true;button.classList.add('photo-unavailable');button.setAttribute('aria-label',p.caption+' — photo unavailable');button.disabled=true;} });img.width=p.width;img.height=p.height;button.append(img);const badge=document.createElement('span');badge.className='gallery-photo-badge';badge.setAttribute('aria-hidden','true');const icon=document.createElement('span');icon.className='site-arrow site-arrow--external';badge.append(icon);button.append(badge);const caption=document.createElement('figcaption');caption.textContent=p.caption;figure.append(button,caption);return figure;}));
    document.querySelector('.gallery-count').textContent=`Showing ${Math.min(visible,selected.length)} of ${selected.length} photos`;
    document.querySelector('.gallery-more').hidden=visible>=selected.length;
  }
  document.querySelector('.gallery-more').onclick=()=>{visible+=12;render();};render();
}
const viewer = document.querySelector('#photo-viewer');
if (viewer) {
 let opener;
 document.addEventListener('click', event => {const button=event.target.closest('[data-photo]');if(!button)return;opener=button;const img=viewer.querySelector('img');img.src=button.dataset.photo;img.alt=button.querySelector('img').alt;document.querySelector('#photo-caption').textContent=button.dataset.caption;viewer.showModal();});
 const image=viewer.querySelector('img');
 image.addEventListener('error',()=>{image.hidden=true;document.querySelector('#photo-caption').textContent='This photo could not be loaded.';});
 image.addEventListener('load',()=>{image.hidden=false;});
 viewer.querySelector('.photo-close').onclick=()=>viewer.close();
 viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close();});
 viewer.addEventListener('close',()=>opener?.focus());
}
