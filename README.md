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
