# Saltstone

Responsive website for Saltstone Beach Villa in Ballito. Booking links go to the Saltstone Airbnb listing.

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

Edit `index.html` for homepage copy, amenities, and the three gallery previews. The full villa gallery is at `gallery.html`. Styles are in `src/style.css`, mobile navigation in `src/main.js`.

Villa photography was supplied by the owner in Saltstone Pics PT1.zip. Responsive WebP copies are in public/images/. Original full-resolution files are preserved outside the checkout at /workspace/saltstone-originals/pt1 and are not committed. Five-star rating and villa specifications were supplied by the owner. No guest reviews or official grading-body affiliation are claimed.

Fonts are locally hosted DM Sans and Manrope from Google Fonts, under their included SIL Open Font Licenses.

## Photo library and guest guides

The owner's 80 supplied WebP photos are organised under `public/images/villa/`: bedrooms and bathrooms have numbered subfolders; other folders group living spaces, kitchen/dining, games room, pool/courtyard, outdoors/views, and arrival/exterior. `src/photos.json` records every image path, caption, dimensions, and category. Small thumbnails are in `public/images/villa/thumbs/`. The source ZIP is preserved in `assets/source/`, outside the publicly served directory. The previous three-photo derivatives have been replaced.

The homepage starts with a representative selection of 12 images. Filters expose all 80 photos, with numbered room filters and a Show more button. Full photos open in a keyboard-dismissible viewer.

`guests.html` welcomes guests and links to `things-to-do.html` and `restaurants.html`. All four pages are included in the Vite production build. The guest page is publicly accessible with a noindex hint, not access-controlled: do not add Wi-Fi passwords, entry codes, or other private information.

Owner input still needed: any additional house rules, arrival/departure times, official estate rules and internal map, guest contact, and personal recommendations. Estate/venue websites could not be accessed under the current environment network policy. Directory entries link to map/contact listings; current direct phone numbers, opening hours, and official details remain unverified. The embedded map provides area orientation only. Do not present generic guidance as official estate policy.

## Map, rules and live forecast

`explore.html` has a bundled Leaflet/OpenStreetMap map, preloaded area markers, and seven-day hourly sea-level forecasts. Individual venue directions are linked from the local guides. The house section uses the supplied address of 12 Weavers Pond, Zimbali Beach Estate for Google Maps search and directions. The Google Maps result could not be independently checked from this workspace. OpenStreetMap services must be accessible from the visitor's browser. Directions remain available when map tiles fail.

House rules now include the owner's strict indoor smoking/vaping ban, no pets, respect for the property, and general considerate-use guidance. Official estate rules and the internal estate map remain pending.

The Vercel and Netlify builds include `/api/marine-forecast` and `/api/weather-forecast`. Vite dev and preview serve the same routes. The weather function calls MET Norway Locationforecast with a site-identifying user agent and requires no key. Both routes must be available on the production host. Configure a commercial Open-Meteo subscription key as `OPEN_METEO_API_KEY` in the hosting provider's secure environment settings. Never put it in a VITE_ variable, frontend code, or Git. Other hosting providers must implement the same endpoint or adapt the included server handler. Pure static hosting will show the honest unavailable state until the endpoint is configured. No external account or subscription was created.

Saltstone currently uses the Vercel deployment of `main` for development testing. That deployment, Vercel Preview/Development, Netlify Deploy Previews, and local Vite dev/preview use the free Marine API when no key is configured. A configured key takes precedence and selects the customer endpoint. Before commercial launch, configure the commercial key and remove the main-branch test allowance. All requests use the same Ballito coordinates, keep credentials server-side, and cache responses for up to 30 minutes. The client refreshes every 30 minutes and on returning to an out-of-date tab. It exposes the fetch timestamp, seven-day selector, chart, hourly table, and estimated high/low points identified from adjacent hourly measurements. Failed refreshes explicitly mark previously fetched data as potentially outdated. No fabricated or demo forecast is used in production.

This is a sea-level model forecast relative to mean sea level, not a chart-datum high/low tide table. A regional Durban tide-forecast link is provided and labelled as a different location. Browser tests use intercepted forecasts to verify both rendering and failures. The swim guidance directs readers to staffed beaches and local lifeguards.
