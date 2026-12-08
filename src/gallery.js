import photos from './photos.json';

const featured = [
  'pool-courtyard-wide', 'bedroom-01-bed-and-windows', 'bedroom-02-bed-and-balcony',
  'bedroom-03-bed-and-wardrobes', 'bedroom-04-two-beds-and-balcony', 'bedroom-05-wide',
  'bathroom-01-double-vanity-and-shower', 'upstairs-lounge-wide', 'main-kitchen-toward-dining',
  'games-room-table-tennis', 'covered-ocean-terrace-framed-view-01', 'aerial-villa-exterior',
];
const ranks = new Map(featured.map((name, index) => [name + '.webp', index]));
const ordered = [...photos].sort((a, b) =>
  (ranks.get(a.src.split('/').at(-1)) ?? 999) - (ranks.get(b.src.split('/').at(-1)) ?? 999),
);
const groups = [
  ['all','All spaces'], ['bedrooms','Bedrooms'], ['bathrooms','Bathrooms'],
  ['living-spaces','Living spaces'], ['kitchen-dining','Kitchen & dining'],
  ['games-room','Games room'], ['pool-courtyard','Pool & courtyard'],
  ['outdoors-views','Terraces & gardens'], ['arrival-exterior','Arrival & exterior'],
];
const gallery = document.querySelector('#villa-gallery');
const space = document.querySelector('#gallery-space');
const room = document.querySelector('#gallery-room');
const roomField = document.querySelector('#gallery-room-field');
const count = document.querySelector('.gallery-count');
const more = document.querySelector('.gallery-more');
const viewer = document.querySelector('#photo-viewer');
const image = viewer.querySelector('img');
const stage = viewer.querySelector('.photo-stage');
const caption = document.querySelector('#photo-caption');
const position = document.querySelector('#photo-position');
const previous = viewer.querySelector('.photo-previous');
const next = viewer.querySelector('.photo-next');
const batchSize = 12;

let selected = [];
let shown = 0;
let photoIndex = 0;
let opener;
let renderId = 0;
let swipeStart;

function showPhoto(index) {
  const request = ++renderId;
  const photo = selected[index];
  photoIndex = index;
  caption.textContent = photo.caption;
  position.textContent = `${index + 1} / ${selected.length}`;
  image.hidden = false;
  image.alt = photo.alt;
  image.src = photo.thumb;

  const fullPhoto = new Image();
  fullPhoto.src = photo.src;
  fullPhoto.decode().then(() => {
    if (request === renderId) image.src = photo.src;
  }).catch(() => {
    // Keep the preview available if the full-size image cannot load.
  });
}

image.addEventListener('error', () => {
  const photo = selected[photoIndex];
  if (!photo) return;
  if (image.getAttribute('src') === photo.thumb) {
    image.src = photo.src;
  } else {
    image.hidden = true;
    caption.textContent = 'This photo could not be loaded.';
  }
});

function openPhoto(index, tile) {
  opener = tile;
  previous.hidden = next.hidden = selected.length < 2;
  showPhoto(index);
  viewer.showModal();
}

function movePhoto(direction) {
  if (selected.length > 1) showPhoto((photoIndex + direction + selected.length) % selected.length);
}

function createTile(photo, index) {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'gallery-photo';
  tile.setAttribute('aria-label', 'Enlarge photo: ' + photo.caption);
  tile.addEventListener('click', () => openPhoto(index, tile));

  const thumbnail = new Image();
  thumbnail.src = photo.thumb;
  thumbnail.alt = '';
  thumbnail.loading = 'lazy';
  thumbnail.decoding = 'async';
  thumbnail.width = photo.width;
  thumbnail.height = photo.height;
  thumbnail.addEventListener('error', () => {
    if (thumbnail.getAttribute('src') === photo.thumb) thumbnail.src = photo.src;
    else {
      thumbnail.hidden = true;
      tile.classList.add('photo-unavailable');
      tile.disabled = true;
    }
  });

  const label = document.createElement('span');
  label.className = 'gallery-photo-caption';
  label.textContent = photo.caption;
  const arrow = document.createElement('span');
  arrow.className = 'site-arrow site-arrow--external';
  arrow.setAttribute('aria-hidden', 'true');
  label.append(arrow);
  tile.append(thumbnail, label);
  return tile;
}

function loadMore() {
  const end = Math.min(shown + batchSize, selected.length);
  const tiles = selected.slice(shown, end).map((photo, offset) => createTile(photo, shown + offset));
  gallery.append(...tiles);
  shown = end;
  count.textContent = shown < selected.length
    ? `Showing ${shown} of ${selected.length} photos`
    : `${shown} ${shown === 1 ? 'photo' : 'photos'}`;
  more.hidden = shown >= selected.length;
  return tiles[0];
}

function filterPhotos() {
  selected = ordered.filter(photo => {
    const [category, roomId] = photo.category.split('/');
    return space.value === 'all' || category === space.value && (!room.value || roomId === room.value);
  });
  shown = 0;
  gallery.replaceChildren();
  loadMore();
}

space.append(...groups.map(([key, label]) => new Option(label, key)));
space.addEventListener('change', () => {
  const numbered = ['bedrooms', 'bathrooms'].includes(space.value);
  roomField.hidden = !numbered;
  const ids = [...new Set(ordered.filter(photo => photo.category.startsWith(space.value + '/'))
    .map(photo => photo.category.split('/')[1]))].sort();
  const kind = space.value === 'bedrooms' ? 'Bedroom' : 'Bathroom';
  room.replaceChildren(new Option('All rooms', ''), ...ids.map(id => new Option(`${kind} ${Number(id)}`, id)));
  filterPhotos();
});
room.addEventListener('change', filterPhotos);
more.addEventListener('click', () => loadMore()?.focus());
previous.addEventListener('click', () => movePhoto(-1));
next.addEventListener('click', () => movePhoto(1));
viewer.querySelector('.photo-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('close', () => {
  renderId++;
  opener?.focus();
});
viewer.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  movePhoto(event.key === 'ArrowLeft' ? -1 : 1);
});
stage.addEventListener('touchstart', event => {
  const { clientX, clientY } = event.changedTouches[0];
  swipeStart = [clientX, clientY];
}, { passive: true });
stage.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const { clientX, clientY } = event.changedTouches[0];
  const dx = clientX - swipeStart[0];
  const dy = clientY - swipeStart[1];
  swipeStart = undefined;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) movePhoto(dx < 0 ? 1 : -1);
}, { passive: true });
stage.addEventListener('touchcancel', () => { swipeStart = undefined; });
filterPhotos();
