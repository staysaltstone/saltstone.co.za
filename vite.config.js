import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { getMarineForecast } from './netlify/functions/marine-forecast.mjs';
import weatherForecast from './netlify/functions/weather-forecast.mjs';

function registerForecasts(server) {
  for (const [path, handler] of Object.entries({
    '/api/marine-forecast': request => getMarineForecast(request, { allowFreeTestApi: true }),
    '/api/weather-forecast': weatherForecast,
  })) {
    server.middlewares.use(path, async (request, response) => {
      const result = await handler(new Request('http://localhost' + path, { method: request.method }));
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(await result.text());
    });
  }
}

export default defineConfig({
  plugins: [{
    name: 'saltstone-forecast-endpoints',
    configureServer: registerForecasts,
    configurePreviewServer: registerForecasts,
  }],
  build: {
    rollupOptions: {
      input: {
        home: resolve('index.html'),
        gallery: resolve('gallery.html'),
        explore: resolve('explore.html'),
        guests: resolve('guests.html'),
        activities: resolve('things-to-do.html'),
        restaurants: resolve('restaurants.html'),
      },
    },
  },
});
