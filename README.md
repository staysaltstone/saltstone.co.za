# Saltstone

Responsive website for Saltstone Beach Villa in Ballito. Booking links go to https://stay.saltstone.co.za.

## Development

Node.js 24 is verified. From this directory:

```sh
npm ci --cache /tmp/saltstone-npm-cache
npm run dev
```

Vite listens on port 3000. `npm run build` produces the static site in `dist/`, suitable for a static hosting provider. The custom domain has not been deployed or configured by this project.

## Validation

`npx playwright test` checks desktop, tablet, and mobile layouts, booking destinations, villa details, FAQ interaction, mobile navigation, loaded images, and browser errors. The cloud configuration uses `/usr/bin/chromium`; adjust the Playwright executable path for another machine.

## Content

Edit `index.html` for copy, amenities, and booking links. Styles are in `src/style.css`, mobile navigation in `src/main.js`.

Villa photography was supplied by the owner in Saltstone Pics PT1.zip. Responsive WebP copies are in public/images/. Original full-resolution files are preserved outside the checkout at /workspace/saltstone-originals/pt1 and are not committed. Five-star rating and villa specifications were supplied by the owner. No guest reviews or official grading-body affiliation are claimed.

Fonts are locally hosted DM Sans and Manrope from Google Fonts, under their included SIL Open Font Licenses.

## Photo library and guest guides

The owner's 80 supplied WebP photos are organised under `public/images/villa/`: bedrooms and bathrooms have numbered subfolders; other folders group living spaces, kitchen/dining, games room, pool/courtyard, outdoors/views, and arrival/exterior. `src/photos.json` records every image path, caption, dimensions, and category. Small thumbnails are in `public/images/villa/thumbs/`. The source ZIP is preserved in `assets/source/`, outside the publicly served directory. The previous three-photo derivatives have been replaced.

The homepage starts with a representative selection of 12 images. Filters expose all 80 photos, with numbered room filters and a Show more button. Full photos open in a keyboard-dismissible viewer.

`guests.html` welcomes guests and links to `things-to-do.html` and `restaurants.html`. All four pages are included in the Vite production build. The guest page is publicly accessible with a noindex hint, not access-controlled: do not add Wi-Fi passwords, entry codes, or other private information.

Owner input still needed: full house rules, arrival/departure times, official estate rules and internal map, guest contact, and personal recommendations. Estate/venue websites could not be accessed under the current environment network policy. Directory entries link to map/contact listings; current direct phone numbers, opening hours, and official details remain unverified. The embedded map provides area orientation only. Do not present generic guidance as official estate policy.
